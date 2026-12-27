(() => {
  const canvas = document.getElementById('game');
  // Render at a deliberately low resolution, then scale up for crisp 16-bit-style pixels.
  canvas.width = 450;
  canvas.height = 280;
  const ctx = canvas.getContext('2d');
  ctx.scale(0.5, 0.5);
  const $ = id => document.getElementById(id);
  const W = 900, H = 560;
  const overlay = $('overlay');
  const keys = new Set();
  let state = 'menu', score = 0, collected = 0, lives = 3, level = 1, best = Number(localStorage.getItem('crystalDashBest') || 0);
  let player, crystals = [], slimes = [], particles = [], last = 0, invulnerable = 0, soundOn = true, audio;
  $('best').textContent = best;
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  function beep(freq=520,duration=.07,type='sine') {
    if (!soundOn) return;
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); const o=audio.createOscillator(), g=audio.createGain(); o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration); } catch {}
  }
  function updateHud(){ $('score').innerHTML = collected + ' <i>/ ' + (10 + (level-1)*2) + '</i>'; $('level').textContent = String(level).padStart(2,'0'); $('lives').textContent = '♥ '.repeat(lives).trim() || '—'; $('best').textContent = best; }
  function spawnCrystal(){ let p; do {p={x:rand(45,W-45),y:rand(45,H-45),r:10,phase:rand(0,6.28)};} while(player && Math.hypot(p.x-player.x,p.y-player.y)<100); crystals.push(p); }
  function start(){ score=0;collected=0;lives=3;level=1;invulnerable=0;player={x:W/2,y:H/2,r:15,speed:245,face:0};crystals=[];slimes=[];particles=[];for(let i=0;i<10;i++)spawnCrystal();for(let i=0;i<2;i++)spawnSlime();updateHud();state='playing';overlay.classList.add('hidden');last=performance.now();beep(660,.12); }
  function spawnSlime(){let s={x:rand(35,W-35),y:rand(35,H-35),r:17,speed:rand(65,85)+level*9,phase:rand(0,6)};if(Math.hypot(s.x-player.x,s.y-player.y)<150)s.x=35;slimes.push(s);}
  function burst(x,y,color,n=12){for(let i=0;i<n;i++){let a=rand(0,Math.PI*2),v=rand(35,160);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.3,.7),max:.7,color});}}
  function finish(win){state=win?'won':'over';if(score>best){best=score;localStorage.setItem('crystalDashBest',best);window.CrystalDashDB?.put('scores',{id:'best',value:best,updatedAt:Date.now()}).catch(()=>{});}updateHud();$('overlayTitle').textContent=win?'Level cleared!':'Game over';$('overlayText').textContent=win?'Amazing run! The next arena is waiting.':'The slimes got you this time. Give it another dash!';$('startBtn').textContent=win?'NEXT LEVEL →':'TRY AGAIN →';$('overlay').classList.remove('hidden');beep(win?880:170,.2,win?'sine':'triangle');}
  function nextLevel(){level++;collected=0;lives=Math.min(3,lives+1);player.x=W/2;player.y=H/2;crystals=[];slimes=[];for(let i=0;i<10+(level-1)*2;i++)spawnCrystal();for(let i=0;i<Math.min(7,1+level);i++)spawnSlime();updateHud();state='playing';overlay.classList.add('hidden');beep(760,.14);}
  function drawBackground(t){ctx.fillStyle='#0d1830';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(111,145,190,.09)';ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}ctx.strokeStyle='rgba(98,226,220,.12)';ctx.lineWidth=2;ctx.strokeRect(16,16,W-32,H-32);for(let i=0;i<24;i++){let x=(i*137)%W,y=(i*83)%H;ctx.fillStyle='rgba(173,198,255,.25)';ctx.fillRect(x,y,2,2);} }
  function drawCrystal(c,t){let bob=Math.sin(t*.003+c.phase)*3;ctx.save();ctx.translate(c.x,c.y+bob);ctx.rotate(Math.PI/4);ctx.shadowBlur=22;ctx.shadowColor='#62eee8';ctx.fillStyle='#8cfff5';ctx.fillRect(-7,-7,14,14);ctx.shadowBlur=0;ctx.fillStyle='#d9fffc';ctx.fillRect(-3,-7,4,7);ctx.restore();}
  function drawPlayer(t){ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.face);if(invulnerable>0 && Math.floor(t/90)%2===0)ctx.globalAlpha=.35;ctx.shadowBlur=22;ctx.shadowColor='#72a9ff';ctx.fillStyle='#7eb8ff';ctx.beginPath();ctx.arc(0,0,player.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#dcecff';ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#23385e';ctx.beginPath();ctx.arc(3,-3,2,0,Math.PI*2);ctx.arc(3,3,2,0,Math.PI*2);ctx.fill();ctx.restore();}
  function drawSlime(s,t){ctx.save();ctx.translate(s.x,s.y+Math.sin(t*.006+s.phase)*2);ctx.shadowBlur=18;ctx.shadowColor='#a78bfa';ctx.fillStyle='#9d83e9';ctx.beginPath();ctx.ellipse(0,0,s.r,s.r*.78,0,Math.PI,Math.PI*2);ctx.quadraticCurveTo(s.r, s.r,0,s.r*.72);ctx.quadraticCurveTo(-s.r,s.r,-s.r,0);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#211d43';ctx.beginPath();ctx.arc(-5,-1,2.3,0,Math.PI*2);ctx.arc(5,-1,2.3,0,Math.PI*2);ctx.fill();ctx.restore();}
  function frame(t){let dt=Math.min((t-last)/1000,.035)||0;last=t;if(state==='playing')update(dt);draw(t);requestAnimationFrame(frame);}
  function update(dt){let dx=0,dy=0;if(keys.has('ArrowLeft')||keys.has('a'))dx--;if(keys.has('ArrowRight')||keys.has('d'))dx++;if(keys.has('ArrowUp')||keys.has('w'))dy--;if(keys.has('ArrowDown')||keys.has('s'))dy++;if(dx||dy){let len=Math.hypot(dx,dy);dx/=len;dy/=len;player.x=clamp(player.x+dx*player.speed*dt,32,W-32);player.y=clamp(player.y+dy*player.speed*dt,32,H-32);player.face=Math.atan2(dy,dx);}invulnerable=Math.max(0,invulnerable-dt);
    for(let i=crystals.length-1;i>=0;i--){let c=crystals[i];if(Math.hypot(c.x-player.x,c.y-player.y)<player.r+c.r+2){crystals.splice(i,1);collected++;score=window.CrystalDashWasm?.award?.(score,100) ?? (score+100);burst(c.x,c.y,'#6cf0e8',13);beep(660+Math.min(score,1000),.07);updateHud();if(crystals.length===0){finish(true);return;} }}
    for(let s of slimes){let dx=player.x-s.x,dy=player.y-s.y,d=Math.hypot(dx,dy)||1;s.x+=dx/d*s.speed*dt;s.y+=dy/d*s.speed*dt;if(d<player.r+s.r && invulnerable<=0){lives--;invulnerable=1.25;burst(player.x,player.y,'#ff829b',15);beep(140,.16,'sawtooth');updateHud();if(lives<=0){finish(false);return;}}}
    for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
  }
  function draw(t){drawBackground(t);for(let c of crystals)drawCrystal(c,t);for(let s of slimes)drawSlime(s,t);if(player)drawPlayer(t);for(let p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,3,3);}ctx.globalAlpha=1;if(state==='paused'){ctx.fillStyle='#081020aa';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='800 36px Manrope, sans-serif';ctx.fillText('PAUSED',W/2,H/2);}}
  function pause(){if(state==='playing'){state='paused';}else if(state==='paused'){state='playing';last=performance.now();}}
  window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k===' '){pause();return;}keys.add(k);});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
  document.querySelectorAll('[data-dir]').forEach(btn=>{const dir=btn.dataset.dir;const map={up:'arrowup',down:'arrowdown',left:'arrowleft',right:'arrowright'};const down=e=>{e.preventDefault();keys.add(map[dir]);};const up=e=>{e.preventDefault();keys.delete(map[dir]);};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);});
  $('startBtn').addEventListener('click',()=>state==='won'?nextLevel():start());
  $('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫ Sound: On':'♫ Sound: Off';});
  window.addEventListener('crystaldashdbready',async()=>{try{const saved=await window.CrystalDashDB.get('scores','best');if(saved&&saved.value>best){best=saved.value;updateHud();}}catch{}});
  updateHud();drawBackground(0);requestAnimationFrame(frame);
})();