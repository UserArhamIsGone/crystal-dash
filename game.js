(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
const $=id=>document.getElementById(id);
const VW=450,VH=280,WORLD=2700,TILE=16,GRAVITY=900;
canvas.width=VW;canvas.height=VH;ctx.imageSmoothingEnabled=false;
const keys=new Set(),touch=new Set();
let state='menu',level=1,score=0,lives=3,best=0,last=0,frameId=0,camera=0,shake=0,soundOn=true,audio=null;
let fps=0,fpsFrames=0,fpsElapsed=0,debugVisible=false;
let player,platforms=[],gems=[],enemies=[],particles=[],goal=null,checkpoint=0,levelGems=0,jumpWasDown=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function beep(f=500,d=.07,type='square'){if(!soundOn)return;try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.025,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
function readBest(){try{best=Number(localStorage.getItem('crystalDashBest'))||0}catch{best=0}$('best').textContent=best}
function hud(){$('score').innerHTML=score+' <i>PTS</i>';$('level').textContent=String(level).padStart(2,'0');$('lives').textContent='♥ '.repeat(lives).trim()||'—';$('best').textContent=best}
function overlay(title,msg,button){$('overlayTitle').textContent=title;$('overlayText').textContent=msg;$('startBtn').textContent=button;$('overlay').classList.remove('hidden')}
function saveBest(){try{localStorage.setItem('crystalDashBest',String(best))}catch{}window.CrystalDashDB?.put('scores',{id:'best',value:best,updatedAt:Date.now()}).catch(()=>{})}
function rect(x,y,w,h,type){platforms.push({x,y,w,h,type})}
function gem(x,y){gems.push({x,y,got:false,phase:rand(0,6)})}
function enemy(x,y,min,max){enemies.push({x,y,w:14,h:13,vx:rand(24,38),min,max,alive:true,phase:rand(0,6)})}
function buildWorld(){
 platforms=[];gems=[];enemies=[];particles=[];
 // Ground is intentionally interrupted to make jumping and route planning essential.
 rect(0,248,390,32,'ground');rect(430,248,350,32,'ground');rect(825,248,350,32,'ground');
 rect(1220,248,410,32,'ground');rect(1675,248,350,32,'ground');rect(2070,248,630,32,'ground');
 [[72,204,72],[190,166,64],[300,205,70],[480,202,76],[590,158,68],[700,194,58],
 [850,204,70],[965,164,70],[1080,204,70],[1240,198,70],[1350,150,70],[1470,190,76],
 [1690,202,70],[1800,158,68],[1915,196,66],[2090,200,72],[2210,154,70],[2340,190,74],[2490,158,90]]
 .forEach(([x,y,w])=>rect(x,y,w,10,'ledge'));
 for(let x=46;x<2650;x+=rand(94,130)){const y=rand(116,190);gem(x,y)}
 [[260,235,365],[530,235,750],[900,235,1140],[1290,235,1580],[1740,235,1990],[2150,235,2600]]
 .forEach(([x,y,max])=>enemy(x,y,x,max));
 goal={x:2620,y:178,w:22,h:70};
 checkpoint=0;levelGems=0;
}
function start(){score=0;lives=3;level=1;camera=0;jumpWasDown=false;player={x:28,y:190,w:12,h:20,vx:0,vy:0,face:1,onGround:false,coyote:0,jumpBuffer:0,inv:0};buildWorld();state='playing';$('overlay').classList.add('hidden');keys.clear();touch.clear();last=performance.now();hud();beep(660,.12)}
function respawn(){lives--;if(lives<=0){finish(false);return}player.x=checkpoint||28;player.y=180;player.vx=0;player.vy=0;player.inv=1.5;camera=clamp(player.x-100,0,WORLD-VW);hud();beep(150,.16,'sawtooth')}
function finish(win){state=win?'won':'over';if(score>best){best=score;saveBest()}hud();overlay(win?'STAGE CLEAR!':'GAME OVER',win?'You reached the crystal gate! Ready for the next stage?':'You ran out of energy. Try the jumps again! ',win?'NEXT STAGE →':'RETRY →');beep(win?880:130,.2)}
function nextLevel(){level++;lives=Math.min(5,lives+1);player.x=28;player.y=190;player.vx=0;player.vy=0;player.inv=1;buildWorld();state='playing';$('overlay').classList.add('hidden');hud();last=performance.now()}
function solidAt(x,y,w,h){return platforms.some(p=>x<p.x+p.w&&x+w>p.x&&y<p.y+p.h&&y+h>p.y)}
function onPlatform(){return platforms.some(p=>player.x+player.w>p.x&&player.x<p.x+p.w&&Math.abs(player.y+player.h-p.y)<2)}
function spawnBurst(x,y,color,n=9){for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(20,90),life=rand(.2,.5);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,max:life,color})}}
function activePad(){return navigator.getGamepads?.().find(p=>p&&p.connected)||null}
function inputAxis(){let x=0;if(keys.has('arrowleft')||keys.has('a')||touch.has('left'))x--;if(keys.has('arrowright')||keys.has('d')||touch.has('right'))x++;const pad=activePad();if(pad){const stick=pad.axes?.[0]||0;const dpad=(pad.buttons?.[15]?.pressed?1:0)-(pad.buttons?.[14]?.pressed?1:0);if(Math.abs(stick)>.2)x=stick;else if(dpad)x=dpad}return clamp(x,-1,1)}
function jumpPressed(){const pad=activePad();return keys.has(' ')||keys.has('arrowup')||keys.has('w')||keys.has('z')||touch.has('jump')||!!(pad&&(pad.buttons?.[0]?.pressed||pad.buttons?.[12]?.pressed))}
function update(dt){
 const axis=inputAxis(),p=player;
 p.vx=axis*104;if(axis)p.face=Math.sign(axis);
 if(p.onGround)p.coyote=.105;else p.coyote=Math.max(0,p.coyote-dt);
 const held=jumpPressed();
 // Buffer only the initial press: holding jump must not auto-bounce on landing.
 if(held&&!jumpWasDown)p.jumpBuffer=.12;else p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
 jumpWasDown=held;
 if(p.jumpBuffer>0&&p.coyote>0){p.vy=-310;p.onGround=false;p.coyote=0;p.jumpBuffer=0;beep(300,.045)}
 // Variable jump height: releasing jump cuts upward velocity.
 if(!held&&p.vy< -110)p.vy*=.78;
 p.vy=Math.min(390,p.vy+GRAVITY*dt);
 let nx=p.x+p.vx*dt;
 if(!solidAt(nx,p.y,p.w,p.h))p.x=nx;else p.vx=0;
 let ny=p.y+p.vy*dt;p.onGround=false;
 if(!solidAt(p.x,ny,p.w,p.h)){
   p.y=ny;
   if(p.vy>=0&&onPlatform()){const plat=platforms.filter(q=>p.x+p.w>q.x&&p.x<q.x+q.w&&Math.abs(p.y+p.h-q.y)<2).sort((a,b)=>a.y-b.y)[0];if(plat){p.y=plat.y-p.h;p.vy=0;p.onGround=true;}}
 }else if(p.vy>0){const hit=platforms.filter(q=>p.x+p.w>q.x&&p.x<q.x+q.w&&p.y+p.h<=q.y+8&&p.y+p.h+p.vy*dt>=q.y).sort((a,b)=>a.y-b.y)[0];if(hit){p.y=hit.y-p.h;p.vy=0;p.onGround=true}}else{p.vy=0}
 if(p.y>VH+100){respawn();return}
 p.x=clamp(p.x,0,WORLD-p.w);p.inv=Math.max(0,p.inv-dt);
 // A permanent midpoint checkpoint makes the long stage fairer on later attempts.
 if(checkpoint===0&&p.x>=1180){checkpoint=1220;spawnBurst(checkpoint,226,'#8fffc1',14);beep(760,.12)}
 for(const g of gems){if(!g.got&&p.x<g.x+8&&p.x+p.w>g.x-4&&p.y<g.y+8&&p.y+p.h>g.y-4){g.got=true;score+=100;levelGems++;spawnBurst(g.x,g.y,'#68fff0');beep(650+levelGems*12,.05);hud()}}
 for(const e of enemies){if(!e.alive)continue;e.x+=e.vx*dt*(1+Math.min(level-1,5)*.12);if(e.x<e.min||e.x+e.w>e.max){e.vx*=-1;e.x=clamp(e.x,e.min,e.max-e.w)}
 const overlap=p.x<e.x+e.w&&p.x+p.w>e.x&&p.y<e.y+e.h&&p.y+p.h>e.y;
 if(overlap&&p.vy>35&&p.y+p.h-e.y<9){e.alive=false;p.vy=-205;score+=200;spawnBurst(e.x+7,e.y,'#c28aff',12);beep(190,.08);hud()}
 else if(overlap&&p.inv<=0){p.inv=1.35;respawn();return}}
 if(p.x>goal.x-10&&p.x<goal.x+goal.w&&p.y+p.h>goal.y){finish(true);return}
 for(let i=particles.length-1;i>=0;i--){const q=particles[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=100*dt;q.life-=dt;if(q.life<=0)particles.splice(i,1)}
 const target=clamp(p.x-120,0,WORLD-VW);camera+=(target-camera)*Math.min(1,dt*6);shake=Math.max(0,shake-dt*20);
}
function tile(x,y,w,h,top='#63bd74',side='#34734f'){ctx.fillStyle=side;ctx.fillRect(x,y,w,h);ctx.fillStyle=top;ctx.fillRect(x,y,w,4);ctx.fillStyle='#9be58a';for(let i=4;i<w;i+=16)ctx.fillRect(x+i,y+4,3,2);ctx.fillStyle='#234d48';for(let i=7;i<w;i+=24)ctx.fillRect(x+i,y+10,4,3)}
function drawWorld(t){
 ctx.fillStyle='#283f78';ctx.fillRect(0,0,VW,VH);
 // layered parallax mountains and clouds
 for(let layer=0;layer<3;layer++){const off=(camera*(.12+layer*.1))%180;ctx.fillStyle=['#405a91','#354c7d','#293d69'][layer];for(let x=-180-off;x<VW+180;x+=180){ctx.beginPath();ctx.moveTo(x,248);ctx.lineTo(x+90,layer===0?95:layer===1?130:160);ctx.lineTo(x+180,248);ctx.fill()}}
 for(let i=0;i<7;i++){const x=((i*93-camera*.22)%(VW+90)+VW+90)%(VW+90)-30,y=34+(i%3)*25;ctx.fillStyle='#d4e9e8';ctx.fillRect(x,y,28,7);ctx.fillRect(x+6,y-5,14,6)}
 ctx.save();ctx.translate(-Math.floor(camera),0);
 // background scenery
 for(let x=20;x<WORLD;x+=230){ctx.fillStyle='#243c63';ctx.fillRect(x,210,9,38);ctx.fillStyle='#386b62';ctx.fillRect(x-9,194,27,18);ctx.fillStyle='#57906d';ctx.fillRect(x-4,185,17,12)}
 for(const p of platforms)tile(p.x,p.y,p.w,p.h);
 // gems
 for(const g of gems)if(!g.got){const bob=reduced.matches?0:Math.sin(t*.005+g.phase)*2;ctx.fillStyle='#2b7eaa';ctx.fillRect(g.x-4,g.y-4+bob,12,12);ctx.fillStyle='#76fff0';ctx.fillRect(g.x-2,g.y-5+bob,8,10);ctx.fillStyle='#eaffff';ctx.fillRect(g.x,g.y-4+bob,3,5)}
 // enemy slimes with simple pixel shading
 for(const e of enemies)if(e.alive){ctx.fillStyle='#513b86';ctx.fillRect(e.x,e.y+4,e.w,e.h-4);ctx.fillStyle='#b18af0';ctx.fillRect(e.x+2,e.y,e.w-4,e.h-3);ctx.fillStyle='#f3e9ff';ctx.fillRect(e.x+3,e.y+5,3,3);ctx.fillRect(e.x+9,e.y+5,3,3);ctx.fillStyle='#29214b';ctx.fillRect(e.x+4,e.y+6,2,2);ctx.fillRect(e.x+10,e.y+6,2,2)}
 // Midpoint checkpoint flag changes color after activation.
 ctx.fillStyle=checkpoint?'#8fffc1':'#e5d8a3';ctx.fillRect(1210,207,3,41);ctx.fillStyle=checkpoint?'#8fffc1':'#8a9aaf';ctx.fillRect(1213,207,15,10);
 // goal flag
 ctx.fillStyle='#e5d8a3';ctx.fillRect(goal.x,goal.y,3,70);ctx.fillStyle='#ffcf66';ctx.fillRect(goal.x+3,goal.y,24,15);ctx.fillStyle='#fff1b3';ctx.fillRect(goal.x+3,goal.y,9,5);
 drawPlayer(t);
 ctx.restore();
 // HUD strip inside playfield
 ctx.fillStyle='#111a3dcc';ctx.fillRect(7,7,130,16);ctx.fillStyle='#fff4d6';ctx.font='8px monospace';ctx.fillText('GEMS '+levelGems+'   '+(gems.length-levelGems)+' LEFT',12,18);
}
function drawPlayer(t){const p=player;if(!p)return;ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));if(p.inv>0&&Math.floor(t/80)%2===0)ctx.globalAlpha=.4;
 // scarf + boots + 16-bit hero sprite
 ctx.fillStyle='#653d35';ctx.fillRect(2,17,4,3);ctx.fillRect(8,17,4,3);
 ctx.fillStyle='#315b9c';ctx.fillRect(1,8,11,10);ctx.fillStyle='#4d8bd0';ctx.fillRect(2,8,9,8);
 ctx.fillStyle='#e8b58c';ctx.fillRect(2,1,9,8);ctx.fillStyle='#70452f';ctx.fillRect(1,0,10,3);ctx.fillRect(0,3,3,3);
 ctx.fillStyle='#f8e6bb';ctx.fillRect(p.face>0?8:3,4,2,2);
 ctx.fillStyle='#e04e68';ctx.fillRect(p.face>0?0:9,9,5,3);ctx.fillRect(p.face>0?4:3,11,5,2);
 ctx.restore()}
function draw(t){ctx.clearRect(0,0,VW,VH);ctx.save();if(shake&&!reduced.matches)ctx.translate(rand(-shake,shake),rand(-shake,shake));drawWorld(t);for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x-camera,p.y,3,3)}ctx.globalAlpha=1;ctx.restore();if(state==='paused'){ctx.fillStyle='#111a3dcc';ctx.fillRect(0,0,VW,VH);ctx.fillStyle='#fff4d6';ctx.font='bold 20px monospace';ctx.textAlign='center';ctx.fillText('PAUSED',VW/2,VH/2);ctx.textAlign='left'}}
function frame(t){
 const rawDt=Math.max((t-last)/1000,0),dt=Math.min(rawDt,.033);
 last=t;
 if(rawDt>0){
  fpsFrames++;fpsElapsed+=rawDt;
  if(fpsElapsed>=.5){
   fps=Math.round(fpsFrames/fpsElapsed);fpsFrames=0;fpsElapsed=0;
   const counter=$('fpsCounter');if(counter)counter.textContent=fps+' FPS';
   const debugFps=$('debugFps');if(debugFps)debugFps.textContent=fps;
  }
 }
 if(state==='playing')update(dt);
 draw(t);
 frameId=requestAnimationFrame(frame);
}
function togglePause(){if(state==='playing'){state='paused';keys.clear()}else if(state==='paused'){state='playing';last=performance.now()} }
function toggleDebug(){debugVisible=!debugVisible;$('debugPanel').classList.toggle('hidden',!debugVisible);$('debugToggle').setAttribute('aria-pressed',String(debugVisible));}
async function toggleFullscreen(){try{if(!document.fullscreenElement){await $('stageWrap').requestFullscreen();}else{await document.exitFullscreen();}}catch(error){console.warn('Fullscreen request was not available:',error)} }
function updateFullscreenButton(){const active=!!document.fullscreenElement;$('fullscreenBtn').textContent=active?'EXIT FULLSCREEN':'FULL SCREEN';$('fullscreenBtn').setAttribute('aria-pressed',String(active));}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='f3'){e.preventDefault();if(!e.repeat)toggleDebug();return}if(['arrowleft','arrowright','arrowup',' ','z'].includes(k))e.preventDefault();if((k==='escape'||k==='p')&&!e.repeat){if(document.fullscreenElement&&k==='escape')return;togglePause();return}keys.add(k)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();touch.clear()});
document.querySelectorAll('[data-dir]').forEach(b=>{const dir=b.dataset.dir==='up'?'jump':b.dataset.dir;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);touch.add(dir)});['pointerup','pointercancel','lostpointercapture'].forEach(type=>b.addEventListener(type,e=>{e.preventDefault();touch.delete(dir)}))});
$('startBtn').addEventListener('click',()=>state==='won'?nextLevel():start());
$('pauseBtn')?.addEventListener('click',togglePause);
$('fullscreenBtn')?.addEventListener('click',toggleFullscreen);
$('debugToggle')?.addEventListener('click',toggleDebug);
document.addEventListener('fullscreenchange',updateFullscreenButton);
$('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫ Sound: On':'♫ Sound: Off';$('soundBtn').setAttribute('aria-pressed',String(soundOn));if(soundOn)beep()});
window.addEventListener('crystaldashdbready',async()=>{try{const s=await window.CrystalDashDB.get('scores','best');if(s&&s.value>best){best=s.value;hud()}}catch{}});
readBest();player={x:28,y:190,w:12,h:20,vx:0,vy:0,face:1,onGround:false,coyote:0,jumpBuffer:0,inv:0};buildWorld();draw(0);frameId=requestAnimationFrame(t=>{last=t;frame(t)});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(frameId);keys.clear();touch.clear()});
})();