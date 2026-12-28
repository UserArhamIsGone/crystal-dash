(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
const $=id=>document.getElementById(id);
const VW=450,VH=280,WORLD=2700,TILE=16,GRAVITY=900;
canvas.width=VW;canvas.height=VH;ctx.imageSmoothingEnabled=false;
const keys=new Set(),touch=new Set();
let state='menu',level=1,score=0,lives=5,best=0,last=0,frameId=0,camera=0,shake=0,soundOn=true,audio=null;
let fps=0,fpsFrames=0,fpsElapsed=0,debugVisible=false;
let player,platforms=[],gems=[],enemies=[],particles=[],goal=null,checkpoint=0,levelGems=0,jumpWasDown=false;
let chests=[],lavaPits=[],lavaDamageTimer=0,inventory={sword:false,speed:0,chicken:0,bread:0},speedTimer=0,swordUntil=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function beep(f=500,d=.07,type='square'){if(!soundOn)return;try{audio||=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.025,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
function readBest(){try{best=Number(localStorage.getItem('crystalDashBest'))||0}catch{best=0}$('best').textContent=best}
function hud(){$('score').innerHTML=score+' <i>PTS</i>';$('level').textContent=String(level).padStart(2,'0');$('lives').innerHTML=Array.from({length:10},(_,i)=>'<img src="assets/heart-'+(i<lives?'full':'empty')+'.svg?v=7" alt="">').join('');$('lives').setAttribute('aria-label',lives+' of 10 hearts');$('best').textContent=best}
function overlay(title,msg,button){$('overlayTitle').textContent=title;$('overlayText').textContent=msg;$('startBtn').textContent=button;$('overlay').classList.remove('hidden')}
function saveBest(){try{localStorage.setItem('crystalDashBest',String(best))}catch{}window.CrystalDashDB?.put('scores',{id:'best',value:best,updatedAt:Date.now()}).catch(()=>{})}
function rect(x,y,w,h,type){platforms.push({x,y,w,h,type})}
function gem(x,y){gems.push({x,y,got:false,phase:rand(0,6)})}
function enemy(x,y,min,max){enemies.push({x,y,w:14,h:13,vx:rand(24,42)*(Math.random()<.5?-1:1),turnTimer:rand(.5,2.2),alive:true,phase:rand(0,6)})}
function buildWorld(){
 platforms=[];gems=[];enemies=[];particles=[];lavaDamageTimer=0;
 lavaPits=[{x:260,w:42},{x:650,w:44},{x:1010,w:44},{x:1480,w:46},{x:1900,w:44}];
 // Keep the ground continuous; lava pools sit visibly on top of the grassy surface.
 rect(0,248,WORLD,32,'ground');
 [[72,204,72],[190,166,64],[300,205,70],[480,202,76],[590,158,68],[700,194,58],
 [850,204,70],[965,164,70],[1080,204,70],[1240,198,70],[1350,150,70],[1470,190,76],
 [1690,202,70],[1800,158,68],[1915,196,66],[2090,200,72],[2210,154,70],[2340,190,74],[2490,158,90]]
 .forEach(([x,y,w])=>rect(x,y,w,10,'ledge'));
 for(let x=46;x<2650;x+=rand(94,130)){const y=rand(116,190);gem(x,y)}
 // Spawn mobs on safe ground rather than directly inside lava pools.
 [[150,235,105,235],[565,235,545,635],[900,235,875,995],
  [1370,235,1335,1465],[1780,235,1750,1885],[2250,235,2200,2390]]
 .forEach(([x,y,min,max])=>enemy(x,y,min,max));
 goal={x:2620,y:178,w:22,h:70};
 checkpoint=0;levelGems=0;chests=[{x:1232,y:230,opened:false},{x:2588,y:230,opened:false}];inventory={sword:false,speed:0,chicken:0,bread:0};speedTimer=0;
}
function start(){score=0;lives=10;level=1;camera=0;jumpWasDown=false;player={x:28,y:190,w:12,h:20,vx:0,vy:0,face:1,onGround:false,coyote:0,jumpBuffer:0,inv:0};buildWorld();state='playing';$('overlay').classList.add('hidden');keys.clear();touch.clear();last=performance.now();hud();beep(660,.12)}
function respawn(){lives--;if(lives<=0){finish(false);return}player.x=checkpoint||28;player.y=180;player.vx=0;player.vy=0;player.inv=1.5;camera=clamp(player.x-100,0,WORLD-VW);hud();beep(150,.16,'sawtooth')}
function finish(win){state=win?'won':'over';if(score>best){best=score;saveBest()}hud();overlay(win?'STAGE CLEAR!':'GAME OVER',win?'You reached the crystal gate! Ready for the next stage?':'You ran out of energy. Try the jumps again! ',win?'NEXT STAGE →':'RETRY →');beep(win?880:130,.2)}
function nextLevel(){level++;lives=Math.min(10,lives+1);player.x=28;player.y=190;player.vx=0;player.vy=0;player.inv=1;buildWorld();state='playing';$('overlay').classList.add('hidden');hud();last=performance.now()}
function solidAt(x,y,w,h){return platforms.some(p=>x<p.x+p.w&&x+w>p.x&&y<p.y+p.h&&y+h>p.y)}
function onPlatform(){return platforms.some(p=>player.x+player.w>p.x&&player.x<p.x+p.w&&Math.abs(player.y+player.h-p.y)<2)}
function spawnBurst(x,y,color,n=9){for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(20,90),life=rand(.2,.5);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,max:life,color})}}
function activePad(){return navigator.getGamepads?.().find(p=>p&&p.connected)||null}
function inputAxis(){let x=0;if(keys.has('arrowleft')||keys.has('a')||touch.has('left'))x--;if(keys.has('arrowright')||keys.has('d')||touch.has('right'))x++;const pad=activePad();if(pad){const stick=pad.axes?.[0]||0;const dpad=(pad.buttons?.[15]?.pressed?1:0)-(pad.buttons?.[14]?.pressed?1:0);if(Math.abs(stick)>.2)x=stick;else if(dpad)x=dpad}return clamp(x,-1,1)}
function jumpPressed(){const pad=activePad();return keys.has(' ')||keys.has('arrowup')||keys.has('w')||keys.has('z')||touch.has('jump')||!!(pad&&(pad.buttons?.[0]?.pressed||pad.buttons?.[12]?.pressed))}
function update(dt){
 const axis=inputAxis(),p=player;
 p.vx=axis*(speedTimer>0?150:104);if(axis)p.face=Math.sign(axis);
 if(p.onGround)p.coyote=.105;else p.coyote=Math.max(0,p.coyote-dt);
 const held=jumpPressed();
 // Buffer only the initial press: holding jump must not auto-bounce on landing.
 if(held&&!jumpWasDown)p.jumpBuffer=.12;else p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
 jumpWasDown=held;
 if(p.jumpBuffer>0&&p.coyote>0){p.vy=-350;p.onGround=false;p.coyote=0;p.jumpBuffer=0;beep(300,.045)}
 // Variable jump height: releasing jump cuts upward velocity.
 if(!held&&p.vy< -110)p.vy*=.78;
 p.vy=Math.min(390,p.vy+GRAVITY*dt);speedTimer=Math.max(0,speedTimer-dt);
 let nx=p.x+p.vx*dt;
 if(!solidAt(nx,p.y,p.w,p.h))p.x=nx;else p.vx=0;
 let ny=p.y+p.vy*dt;p.onGround=false;
 if(!solidAt(p.x,ny,p.w,p.h)){
   p.y=ny;
   if(p.vy>=0&&onPlatform()){const plat=platforms.filter(q=>p.x+p.w>q.x&&p.x<q.x+q.w&&Math.abs(p.y+p.h-q.y)<2).sort((a,b)=>a.y-b.y)[0];if(plat){p.y=plat.y-p.h;p.vy=0;p.onGround=true;}}
 }else if(p.vy>0){const hit=platforms.filter(q=>p.x+p.w>q.x&&p.x<q.x+q.w&&p.y+p.h<=q.y+8&&p.y+p.h+p.vy*dt>=q.y).sort((a,b)=>a.y-b.y)[0];if(hit){p.y=hit.y-p.h;p.vy=0;p.onGround=true}}else{p.vy=0}
 const lava=lavaPits.find(h=>p.x+p.w>h.x&&p.x<h.x+h.w&&p.y+p.h>=240&&p.y<252);
 if(lava){if(p.y+p.h>248){p.y=248-p.h;p.vy=0;p.onGround=true}lavaDamageTimer+=dt;if(lavaDamageTimer>=.5){const damage=Math.floor(lavaDamageTimer/.5);lavaDamageTimer-=damage*.5;lives=Math.max(0,lives-damage);hud();beep(115,.07,'sawtooth');if(lives<=0){finish(false);return}}}else lavaDamageTimer=0;
 if(p.y>VH+100){respawn();return}
 p.x=clamp(p.x,0,WORLD-p.w);p.inv=Math.max(0,p.inv-dt);
 // A permanent midpoint checkpoint makes the long stage fairer on later attempts.
 if(checkpoint===0&&p.x>=1180){checkpoint=1220;spawnBurst(checkpoint,226,'#8fffc1',14);beep(760,.12)}
 for(const g of gems){if(!g.got&&p.x<g.x+8&&p.x+p.w>g.x-4&&p.y<g.y+8&&p.y+p.h>g.y-4){g.got=true;score+=100;levelGems++;spawnBurst(g.x,g.y,'#68fff0');beep(650+levelGems*12,.05);hud()}}
 for(const e of enemies){if(!e.alive)continue;e.turnTimer-=dt;if(e.turnTimer<=0){if(Math.random()<.72)e.vx*=-1;e.vx=Math.sign(e.vx||1)*rand(22,48);e.turnTimer=rand(.7,2.8)}e.x+=e.vx*dt*(1+Math.min(level-1,5)*.12);if(e.x<0||e.x+e.w>WORLD){e.vx*=-1;e.x=clamp(e.x,0,WORLD-e.w)}
 // Enemies that reach a lava pool are defeated immediately and cannot hurt the player.
 const inLava=lavaPits.some(h=>e.x+e.w>h.x&&e.x<h.x+h.w&&e.y+e.h>240&&e.y<252);
 if(inLava){e.alive=false;spawnBurst(e.x+e.w/2,e.y+e.h/2,'#ff7435',10);beep(105,.06,'sawtooth');continue}
 const overlap=p.x<e.x+e.w&&p.x+p.w>e.x&&p.y<e.y+e.h&&p.y+p.h>e.y;
 if(overlap&&p.vy>35&&p.y+p.h-e.y<9){e.alive=false;p.vy=-205;score+=200;spawnBurst(e.x+7,e.y,'#c28aff',12);beep(190,.08);hud()}
 else if(overlap&&p.inv<=0){p.inv=1.35;respawn();return}}
 if(p.x>goal.x-10&&p.x<goal.x+goal.w&&p.y+p.h>goal.y){finish(true);return}
 for(let i=particles.length-1;i>=0;i--){const q=particles[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=100*dt;q.life-=dt;if(q.life<=0)particles.splice(i,1)}
 const target=clamp(p.x-120,0,WORLD-VW);camera+=(target-camera)*Math.min(1,dt*6);shake=Math.max(0,shake-dt*20);
}
function tile(x,y,w,h,top='#63bd74',side='#34734f'){
 // Layered 16-bit terrain with repeatable 8px grass and stone texture.
 ctx.fillStyle='#1d3b42';ctx.fillRect(x,y+Math.max(0,h-3),w,3);
 ctx.fillStyle=side;ctx.fillRect(x,y,w,h);ctx.fillStyle=top;ctx.fillRect(x,y,w,4);
 ctx.fillStyle='#a5ef91';ctx.fillRect(x,y,w,1);
 for(let i=3;i<w;i+=8){const n=(Math.floor(x/8)+Math.floor(i/8))%3;ctx.fillStyle=n===0?'#8bda83':n===1?'#4c9c67':'#6fc77a';ctx.fillRect(x+i,y+5,3,2);if(h>12){ctx.fillStyle='#285b4e';ctx.fillRect(x+i+2,y+9+(n%2)*3,2,2)}}
 ctx.fillStyle='#d0f58f';for(let i=6;i<w;i+=24)ctx.fillRect(x+i,y+1,2,1);
 ctx.fillStyle='#234d48';for(let i=11;i<w;i+=32)ctx.fillRect(x+i,y+h-7,4,2);
}
function drawWorld(t){
 ctx.fillStyle='#283f78';ctx.fillRect(0,0,VW,VH);
 // layered parallax mountains and clouds
 for(let layer=0;layer<3;layer++){const off=(camera*(.12+layer*.1))%180;ctx.fillStyle=['#405a91','#354c7d','#293d69'][layer];for(let x=-180-off;x<VW+180;x+=180){ctx.beginPath();ctx.moveTo(x,248);ctx.lineTo(x+90,layer===0?95:layer===1?130:160);ctx.lineTo(x+180,248);ctx.fill()}}
 for(let i=0;i<7;i++){const x=((i*93-camera*.22)%(VW+90)+VW+90)%(VW+90)-30,y=34+(i%3)*25;ctx.fillStyle='#d4e9e8';ctx.fillRect(x,y,28,7);ctx.fillRect(x+6,y-5,14,6)}
 ctx.save();ctx.translate(-Math.floor(camera),0);
 // background scenery
 for(let x=20;x<WORLD;x+=230){ctx.fillStyle='#243c63';ctx.fillRect(x,210,9,38);ctx.fillStyle='#386b62';ctx.fillRect(x-9,194,27,18);ctx.fillStyle='#57906d';ctx.fillRect(x-4,185,17,12)}
 for(const p of platforms)tile(p.x,p.y,p.w,p.h);
 // Animated lava pools are embedded in the grass surface, not placed in ground gaps.
 for(const h of lavaPits){const x=h.x;ctx.fillStyle='#541b24';ctx.fillRect(x,244,h.w,4);ctx.fillStyle='#e33c20';ctx.fillRect(x,240,h.w,5);ctx.fillStyle='#ff9b28';for(let q=0;q<h.w;q+=12){const wave=Math.round(Math.sin(t*.008+q*.3)*2);ctx.fillRect(x+q,241+wave,7,2);ctx.fillStyle='#ffe06a';ctx.fillRect(x+q+2,240+wave,3,1);ctx.fillStyle='#ff9b28'}ctx.fillStyle='#a92a20';ctx.fillRect(x,247,h.w,1)}
 // gems
 for(const g of gems)if(!g.got){
  const bob=reduced.matches?0:Math.round(Math.sin(t*.005+g.phase)*2),x=Math.round(g.x),y=Math.round(g.y+bob);
  // Faceted cyan crystal with a dark outline and individual pixel highlights.
  ctx.fillStyle='#164f83';ctx.fillRect(x-1,y-6,10,2);ctx.fillRect(x-3,y-4,14,7);ctx.fillRect(x-1,y+3,10,4);ctx.fillRect(x+1,y+7,6,2);
  ctx.fillStyle='#2b9fc0';ctx.fillRect(x,y-5,8,2);ctx.fillRect(x-2,y-3,12,5);ctx.fillRect(x,y+2,8,4);ctx.fillRect(x+2,y+6,4,2);
  ctx.fillStyle='#76fff0';ctx.fillRect(x+1,y-4,4,7);ctx.fillRect(x,y+3,3,2);
  ctx.fillStyle='#eaffff';ctx.fillRect(x+1,y-4,2,3);ctx.fillRect(x-1,y-2,1,2);
  ctx.fillStyle='#3dd6e0';ctx.fillRect(x+5,y-2,2,5);ctx.fillRect(x+3,y+4,3,2);
  if(!reduced.matches&&Math.floor(t/180+g.phase)%4===0){ctx.fillStyle='#fff';ctx.fillRect(x+10,y-7,2,2);ctx.fillRect(x-5,y+4,2,2)}
 }
 // enemy slimes with simple pixel shading
 for(const e of enemies)if(e.alive){
  const ex=Math.round(e.x),ey=Math.round(e.y);
  // Layered slime sprite with outline, feet, highlights and a readable face.
  ctx.fillStyle='#30204f';ctx.fillRect(ex+2,ey+5,10,8);ctx.fillRect(ex+4,ey+2,7,11);
  ctx.fillStyle='#513b86';ctx.fillRect(ex+1,ey+5,12,7);ctx.fillRect(ex+3,ey+2,9,10);
  ctx.fillStyle='#b18af0';ctx.fillRect(ex+4,ey+2,7,7);ctx.fillRect(ex+2,ey+6,10,5);
  ctx.fillStyle='#d9b8ff';ctx.fillRect(ex+5,ey+2,4,2);ctx.fillRect(ex+3,ey+5,2,2);
  ctx.fillStyle='#f3e9ff';ctx.fillRect(ex+3,ey+6,3,3);ctx.fillRect(ex+9,ey+6,3,3);
  ctx.fillStyle='#29214b';ctx.fillRect(ex+4,ey+7,2,2);ctx.fillRect(ex+10,ey+7,2,2);
  ctx.fillStyle='#6b4a9d';ctx.fillRect(ex+5,ey+11,5,1);
 }
  // Midpoint checkpoint flag changes color after activation.
 ctx.fillStyle=checkpoint?'#8fffc1':'#e5d8a3';ctx.fillRect(1210,207,3,41);ctx.fillStyle=checkpoint?'#8fffc1':'#8a9aaf';ctx.fillRect(1213,207,15,10);
 // goal flag
 ctx.fillStyle='#e5d8a3';ctx.fillRect(goal.x,goal.y,3,70);ctx.fillStyle='#ffcf66';ctx.fillRect(goal.x+3,goal.y,24,15);ctx.fillStyle='#fff1b3';ctx.fillRect(goal.x+3,goal.y,9,5);
 // Draw chests in front of flag poles so they remain visible.
 for(const c of chests)drawChest(c);
 drawPlayer(t);
 ctx.restore();
 // Keep the canvas HUD out of the normal layout; the page header already shows health.
 // In fullscreen, use three separate rows so inventory text never overlaps the ten hearts.
 if(document.fullscreenElement){
 ctx.fillStyle='#111a3de8';ctx.fillRect(7,7,252,62);
 ctx.fillStyle='#fff4d6';ctx.font='8px monospace';
 ctx.fillText('GEMS '+levelGems+'   '+(gems.length-levelGems)+' LEFT',12,18);
 for(let i=0;i<10;i++)drawHeart(12+i*17,25,i<lives);
 ctx.fillStyle='#c8d8ee';ctx.font='6px monospace';
 ctx.fillText('SWORD '+(inventory.sword?'X':'-')+'   SPEED '+inventory.speed+'   FOOD '+(inventory.chicken+inventory.bread),12,58);
 }
}
function drawHeart(x,y,full){
 const c=full?'#ed1c24':'#45445e',dark=full?'#760b16':'#15172c',light=full?'#ff5260':'#77738d';
 ctx.fillStyle=dark;ctx.fillRect(x+1,y+1,5,2);ctx.fillRect(x+10,y+1,5,2);ctx.fillRect(x,y+3,16,6);ctx.fillRect(x+2,y+9,12,2);ctx.fillRect(x+4,y+11,8,2);ctx.fillRect(x+6,y+13,4,2);
 ctx.fillStyle=c;ctx.fillRect(x+2,y+2,5,5);ctx.fillRect(x+9,y+2,5,5);ctx.fillRect(x+1,y+4,14,5);ctx.fillRect(x+3,y+9,10,2);ctx.fillRect(x+5,y+11,6,2);ctx.fillStyle=light;ctx.fillRect(x+3,y+3,3,2);ctx.fillRect(x+10,y+3,2,2);if(full){ctx.fillStyle='#fff';ctx.fillRect(x+3,y+3,2,2)}
}
function drawChest(c){const x=Math.round(c.x),y=Math.round(c.y);ctx.fillStyle='#3b2117';ctx.fillRect(x,y+4,22,12);ctx.fillStyle=c.opened?'#70411e':'#a85d24';ctx.fillRect(x+1,y+5,20,9);ctx.fillStyle='#e3a34b';ctx.fillRect(x+2,y+5,18,3);ctx.fillStyle='#6a351b';ctx.fillRect(x+1,y+9,20,2);ctx.fillStyle='#f2c45e';ctx.fillRect(x+9,y+8,4,4);ctx.fillStyle='#3b2117';ctx.fillRect(x+10,y+9,2,2);if(c.opened){ctx.fillStyle='#211326';ctx.fillRect(x+2,y+2,18,4);ctx.fillStyle='#d18b3e';ctx.fillRect(x+3,y+1,16,2)}}
function drawPlayer(t){
 const p=player;if(!p)return;ctx.save();
 // Detailed 16x24 hero sprite; original 12x20 physics hitbox is unchanged.
 ctx.translate(Math.round(p.x)-2,Math.round(p.y)-2);
 if(p.inv>0&&Math.floor(t/80)%2===0)ctx.globalAlpha=.4;
 const facing=p.face>0;
 ctx.fillStyle='#17294f';ctx.fillRect(2,22,14,2);
 ctx.fillStyle='#392b3d';ctx.fillRect(3,19,5,4);ctx.fillRect(10,19,5,4);
 ctx.fillStyle='#8b5142';ctx.fillRect(4,19,3,2);ctx.fillRect(11,19,3,2);
 ctx.fillStyle='#d6a45e';ctx.fillRect(3,22,5,1);ctx.fillRect(10,22,5,1);
 ctx.fillStyle='#203c72';ctx.fillRect(2,9,13,11);
 ctx.fillStyle='#315b9c';ctx.fillRect(3,9,11,9);
 ctx.fillStyle='#4d8bd0';ctx.fillRect(4,10,7,6);ctx.fillRect(3,16,2,2);
 ctx.fillStyle='#24477f';ctx.fillRect(12,11,2,7);
 ctx.fillStyle='#f1c86e';ctx.fillRect(5,17,7,2);ctx.fillRect(8,17,2,2);
 ctx.fillStyle='#70452f';ctx.fillRect(3,1,11,9);ctx.fillRect(2,3,2,5);
 ctx.fillStyle='#e8b58c';ctx.fillRect(4,4,9,6);ctx.fillRect(facing?12:3,6,2,2);
 ctx.fillStyle='#f4c9a0';ctx.fillRect(5,5,5,3);
 ctx.fillStyle='#4b3029';ctx.fillRect(3,1,11,3);ctx.fillRect(facing?11:3,3,3,2);
 ctx.fillStyle='#2b263e';ctx.fillRect(facing?10:5,6,2,2);
 ctx.fillStyle='#fff0c9';ctx.fillRect(facing?10:5,6,1,1);
 ctx.fillStyle='#a82f58';ctx.fillRect(facing?1:12,10,4,3);
 ctx.fillStyle='#e04e68';ctx.fillRect(facing?3:10,10,5,3);
 ctx.fillStyle='#ff8290';ctx.fillRect(facing?4:10,10,3,1);
 ctx.fillStyle='#8f294f';ctx.fillRect(facing?0:14,12,3,4);
 ctx.fillStyle='#e8b58c';ctx.fillRect(facing?13:1,14,2,3);
 if(inventory.sword&&performance.now()<swordUntil){ctx.fillStyle='#aeb9c8';ctx.fillRect(facing?14:-8,11,12,3);ctx.fillStyle='#e7edf4';ctx.fillRect(facing?20:-8,9,4,3);ctx.fillStyle='#805b3a';ctx.fillRect(facing?13:-3,10,3,5)}
 ctx.restore();
}
function draw(t){
 ctx.setTransform(1,0,0,1,0,0);
 if(player)drawWorld(t);
 else{ctx.fillStyle='#283f78';ctx.fillRect(0,0,VW,VH)}
 if(state==='paused'){
  ctx.fillStyle='#111a3dcc';ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='#fff4d6';ctx.textAlign='center';ctx.font='16px monospace';ctx.fillText('PAUSED',VW/2,VH/2);
  ctx.textAlign='start';
 }
}
function frame(t){
 const dt=Math.min(Math.max((t-last)/1000,0),.033);
 last=t;
 if(state==='playing')update(dt);
 draw(t);
 fpsFrames++;
 fpsElapsed+=dt;
 if(fpsElapsed>=.5){
  fps=Math.round(fpsFrames/fpsElapsed);
  fpsFrames=0;fpsElapsed=0;
  $('fpsCounter').textContent=fps+' FPS';
  $('debugFps').textContent=String(fps);
 }
 frameId=requestAnimationFrame(frame);
}
function closeChestNotice(){const note=$('chestNotice');if(note&&!note.classList.contains('hidden')){note.classList.add('hidden');note.textContent='';return true}return false}
function openChest(chest){if(!chest)return false;const note=$('chestNotice');if(chest.opened){note.innerHTML='<b>CHEST ALREADY LOOTED</b><br>The supplies have already been collected.<br><small>Press ENTER to close</small>';}else{chest.opened=true;inventory.sword=true;inventory.speed+=2;inventory.chicken+=2;inventory.bread+=3;note.innerHTML='<b>CHEST OPENED!</b><br>Collected: 2 speed potions, stone sword, 2 chicken and 3 bread.<br><small>Press ENTER to close · E near a chest to collect · X: sword · Q: food</small>';beep(520,.12)}note.classList.remove('hidden');return true}
function nearbyChest(){if(!player)return null;return chests.find(c=>Math.abs((player.x+player.w/2)-(c.x+11))<38&&Math.abs((player.y+player.h/2)-(c.y+9))<48)||null}
function togglePause(){if(state==='playing'){state='paused';keys.clear()}else if(state==='paused'){state='playing';last=performance.now()} }
function toggleDebug(){debugVisible=!debugVisible;$('debugPanel').classList.toggle('hidden',!debugVisible);$('debugToggle').setAttribute('aria-pressed',String(debugVisible));}
async function toggleFullscreen(){try{if(!document.fullscreenElement){await $('stageWrap').requestFullscreen();}else{await document.exitFullscreen();}}catch(error){console.warn('Fullscreen request was not available:',error)} }
function updateFullscreenButton(){const active=!!document.fullscreenElement;$('fullscreenBtn').textContent=active?'EXIT FULLSCREEN':'FULL SCREEN';$('fullscreenBtn').setAttribute('aria-pressed',String(active));}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='f3'){e.preventDefault();if(!e.repeat)toggleDebug();return}if(['arrowleft','arrowright','arrowup',' ','z'].includes(k))e.preventDefault();if((k==='escape'||k==='p')&&!e.repeat){if(k==='escape'&&closeChestNotice())return;if(document.fullscreenElement&&k==='escape')return;togglePause();return}if(k==='enter'&&!e.repeat){if(closeChestNotice()){e.preventDefault();return}}if(!e.repeat&&k==='x'&&inventory.sword&&player){swordUntil=performance.now()+220;const target=enemies.find(m=>m.alive&&Math.abs((m.x+7)-(player.x+player.w/2))<27&&Math.abs(m.y-player.y)<22&&(player.face>0?m.x>=player.x:m.x<=player.x));if(target){target.alive=false;score+=200;spawnBurst(target.x+7,target.y,'#c28aff',12);hud();beep(240,.08)}}if(!e.repeat&&k==='e'){const chest=nearbyChest();if(chest){openChest(chest);e.preventDefault();return}if($('chestNotice').classList.contains('hidden')&&inventory.speed>0){inventory.speed--;speedTimer=8;beep(780,.12)}}if(!e.repeat&&k==='q'){if(inventory.chicken>0&&lives<10){inventory.chicken--;lives=Math.min(10,lives+2);hud()}else if(inventory.bread>0&&lives<10){inventory.bread--;lives=Math.min(10,lives+1);hud()}}keys.add(k)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
canvas.addEventListener('contextmenu',e=>{e.preventDefault();if(!player||state!=='playing')return;const r=canvas.getBoundingClientRect(),wx=(e.clientX-r.left)*VW/r.width+camera,wy=(e.clientY-r.top)*VH/r.height;const chest=chests.find(c=>Math.abs(wx-(c.x+11))<28&&Math.abs(wy-(c.y+9))<27);if(chest)openChest(chest)});window.addEventListener('blur',()=>{keys.clear();touch.clear()});
document.querySelectorAll('[data-dir]').forEach(b=>{const dir=b.dataset.dir==='up'?'jump':b.dataset.dir;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);touch.add(dir)});['pointerup','pointercancel','lostpointercapture'].forEach(type=>b.addEventListener(type,e=>{e.preventDefault();touch.delete(dir)}))});
$('startBtn').addEventListener('click',()=>state==='won'?nextLevel():start());
$('pauseBtn')?.addEventListener('click',togglePause);
$('fullscreenBtn')?.addEventListener('click',toggleFullscreen);
$('debugToggle')?.addEventListener('click',toggleDebug);
document.addEventListener('fullscreenchange',updateFullscreenButton);
$('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫ Sound: On':'♫ Sound: Off';$('soundBtn').setAttribute('aria-pressed',String(soundOn));if(soundOn)beep()});
window.addEventListener('crystaldashdbready',async()=>{try{const s=await window.CrystalDashDB.get('scores','best');if(s&&s.value>best){best=s.value;hud()}}catch{}});
readBest();hud();player={x:28,y:190,w:12,h:20,vx:0,vy:0,face:1,onGround:false,coyote:0,jumpBuffer:0,inv:0};buildWorld();draw(0);frameId=requestAnimationFrame(t=>{last=t;frame(t)});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(frameId);keys.clear();touch.clear()});
})();