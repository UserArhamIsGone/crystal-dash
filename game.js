(() => {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const $ = id => document.getElementById(id);
  const W = 900, H = 560, TARGET = 60;
  const keys = new Set();
  let state = 'menu', score = 0, collected = 0, lives = 3, level = 1, best = 0;
  let player = null, crystals = [], slimes = [], particles = [];
  let last = 0, invulnerable = 0, soundOn = true, audio = null, frameId = 0;
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const targetCrystals = () => 10 + (level - 1) * 2;

  function readBest() {
    try { best = Math.max(0, Number(localStorage.getItem('crystalDashBest')) || 0); } catch { best = 0; }
    $('best').textContent = best;
  }
  function beep(freq=520,duration=.07,type='sine') {
    if (!soundOn) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const o=audio.createOscillator(), g=audio.createGain();
      o.type=type; o.frequency.value=freq;
      g.gain.setValueAtTime(.035,audio.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
      o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime+duration);
    } catch {}
  }
  function updateHud() {
    $('score').innerHTML = collected + ' <i>/ ' + targetCrystals() + '</i>';
    $('level').textContent = String(level).padStart(2,'0');
    $('lives').textContent = '♥ '.repeat(lives).trim() || '—';
    $('best').textContent = best;
    const pause = $('pauseBtn');
    if (pause) { pause.textContent = state === 'paused' ? 'RESUME' : 'PAUSE'; pause.setAttribute('aria-label', state === 'paused' ? 'Resume game' : 'Pause game'); }
  }
  function safePoint(minDistance=100) {
    let p, tries=0;
    do { p={x:rand(42,W-42),y:rand(42,H-42)}; tries++; }
    while (player && Math.hypot(p.x-player.x,p.y-player.y)<minDistance && tries<80);
    return p;
  }
  function spawnCrystal() {
    const p=safePoint();
    crystals.push({...p,r:10,phase:rand(0,Math.PI*2)});
  }
  function spawnSlime() {
    const p=safePoint(180);
    slimes.push({...p,r:17,speed:rand(62,82)+level*8,phase:rand(0,6),stun:0});
  }
  function burst(x,y,color,n=12) {
    for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(35,155),life=rand(.25,.65);
      particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,max:life,color,size:rand(2,4)});}
  }
  function showOverlay(title,message,button='START GAME →') {
    $('overlayTitle').textContent=title; $('overlayText').textContent=message;
    $('startBtn').textContent=button; $('overlay').classList.remove('hidden');
    $('startBtn').focus({preventScroll:true});
  }
  function saveBest() {
    try { localStorage.setItem('crystalDashBest',String(best)); } catch {}
    window.CrystalDashDB?.put('scores',{id:'best',value:best,updatedAt:Date.now()}).catch(()=>{});
  }
  function start() {
    score=0; collected=0; lives=3; level=1; invulnerable=0;
    player={x:W/2,y:H/2,r:14,speed:245,face:0};
    crystals=[]; slimes=[]; particles=[];
    for(let i=0;i<targetCrystals();i++)spawnCrystal();
    for(let i=0;i<2;i++)spawnSlime();
    keys.clear(); state='playing'; $('overlay').classList.add('hidden');
    last=performance.now(); updateHud(); beep(660,.12);
  }
  function nextLevel() {
    level++; collected=0; lives=Math.min(5,lives+1); invulnerable=1;
    player.x=W/2; player.y=H/2; crystals=[]; slimes=[]; particles=[];
    for(let i=0;i<targetCrystals();i++)spawnCrystal();
    for(let i=0;i<Math.min(9,2+Math.floor(level*1.15));i++)spawnSlime();
    state='playing'; $('overlay').classList.add('hidden'); updateHud(); last=performance.now(); beep(760,.14);
  }
  function finish(won) {
    state=won?'won':'over';
    if(score>best){best=score;saveBest();}
    updateHud();
    showOverlay(won?'ARENA CLEARED!':'GAME OVER',
      won?'Every crystal collected. Your next arena is ready.':'The slimes caught up. Try a different route and dash again.',
      won?'NEXT LEVEL →':'TRY AGAIN →');
    beep(won?880:170,.2,won?'sine':'triangle');
  }
  function togglePause() {
    if(state==='playing'){state='paused';keys.clear();updateHud();}
    else if(state==='paused'){state='playing';last=performance.now();updateHud();}
  }
  function drawBackground(t) {
    ctx.fillStyle='#111a3c';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#19234a';
    for(let y=0;y<H;y+=40)for(let x=0;x<W;x+=40)if(((x/40+y/40)%2)===0)ctx.fillRect(x,y,40,40);
    ctx.strokeStyle='rgba(123,153,220,.18)';ctx.lineWidth=2;
    for(let x=0;x<=W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=0;y<=H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    ctx.strokeStyle='#4c70a8';ctx.lineWidth=5;ctx.strokeRect(12,12,W-24,H-24);
    for(let i=0;i<28;i++){const x=(i*137+Math.floor(t*.008))%W,y=(i*83)%H;ctx.fillStyle='#b9d8ff';ctx.fillRect(x,y,2,2);}
  }
  function drawCrystal(c,t) {
    const bob=reducedMotion.matches?0:Math.sin(t*.003+c.phase)*3;
    ctx.save();ctx.translate(Math.round(c.x),Math.round(c.y+bob));ctx.rotate(Math.PI/4);
    ctx.shadowBlur=18;ctx.shadowColor='#63f5e6';ctx.fillStyle='#63f5e6';ctx.fillRect(-8,-8,16,16);
    ctx.shadowBlur=0;ctx.fillStyle='#e1fffb';ctx.fillRect(-4,-8,5,9);ctx.fillStyle='#319dba';ctx.fillRect(2,1,6,6);ctx.restore();
  }
  function drawPlayer(t) {
    ctx.save();ctx.translate(Math.round(player.x),Math.round(player.y));ctx.rotate(player.face);
    if(invulnerable>0&&Math.floor(t/100)%2===0)ctx.globalAlpha=.35;
    ctx.shadowBlur=18;ctx.shadowColor='#72a9ff';ctx.fillStyle='#609ce8';ctx.fillRect(-13,-13,26,26);
    ctx.shadowBlur=0;ctx.fillStyle='#dcecff';ctx.fillRect(-8,-8,16,16);
    ctx.fillStyle='#23385e';ctx.fillRect(1,-5,4,4);ctx.fillRect(1,3,4,4);
    ctx.fillStyle='#8bc8ff';ctx.fillRect(-12,-12,5,5);ctx.restore();
  }
  function drawSlime(s,t) {
    const squash=reducedMotion.matches?0:Math.sin(t*.006+s.phase)*2;
    ctx.save();ctx.translate(Math.round(s.x),Math.round(s.y+squash));
    ctx.shadowBlur=14;ctx.shadowColor='#a78bfa';ctx.fillStyle='#9d83e9';
    ctx.fillRect(-s.r,-5,s.r*2,s.r);ctx.fillRect(-s.r+4,-11,s.r*2-8,8);
    ctx.shadowBlur=0;ctx.fillStyle='#211d43';ctx.fillRect(-7,-2,4,4);ctx.fillRect(3,-2,4,4);
    ctx.fillStyle='#d9c7ff';ctx.fillRect(-s.r+3,-7,4,3);ctx.restore();
  }
  function draw(t) {
    drawBackground(t);
    for(const c of crystals)drawCrystal(c,t);
    for(const s of slimes)drawSlime(s,t);
    if(player)drawPlayer(t);
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size);}
    ctx.globalAlpha=1;
    if(state==='paused'){ctx.fillStyle='#080d20d9';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff4d6';ctx.textAlign='center';ctx.font='bold 36px monospace';ctx.fillText('PAUSED',W/2,H/2);ctx.font='16px monospace';ctx.fillText('Press SPACE or RESUME to continue',W/2,H/2+34);}
  }
  function pollGamepad() {
    const pad=navigator.getGamepads?.()[0];if(!pad)return {x:0,y:0};
    const x=Math.abs(pad.axes[0]||0)>.18?pad.axes[0]:0,y=Math.abs(pad.axes[1]||0)>.18?pad.axes[1]:0;
    return {x,y};
  }
  function update(dt) {
    let dx=0,dy=0;
    if(keys.has('arrowleft')||keys.has('a'))dx--;
    if(keys.has('arrowright')||keys.has('d'))dx++;
    if(keys.has('arrowup')||keys.has('w'))dy--;
    if(keys.has('arrowdown')||keys.has('s'))dy++;
    const pad=pollGamepad();dx+=pad.x;dy+=pad.y;
    const length=Math.hypot(dx,dy);
    if(length){dx/=Math.max(1,length);dy/=Math.max(1,length);player.x=clamp(player.x+dx*player.speed*dt,30,W-30);player.y=clamp(player.y+dy*player.speed*dt,30,H-30);player.face=Math.atan2(dy,dx);}
    invulnerable=Math.max(0,invulnerable-dt);
    for(let i=crystals.length-1;i>=0;i--){const c=crystals[i];if(Math.hypot(c.x-player.x,c.y-player.y)<player.r+c.r+3){
      crystals.splice(i,1);collected++;score+=100;burst(c.x,c.y,'#63f5e6',12);beep(650+Math.min(score,1000),.06);updateHud();
      if(!crystals.length){finish(true);return;}
    }}
    for(const s of slimes){const vx=player.x-s.x,vy=player.y-s.y,d=Math.hypot(vx,vy)||1;
      s.x=clamp(s.x+vx/d*s.speed*dt,26,W-26);s.y=clamp(s.y+vy/d*s.speed*dt,26,H-26);
      if(d<player.r+s.r&&invulnerable<=0){lives--;invulnerable=1.25;burst(player.x,player.y,'#ff829b',15);beep(140,.16,'sawtooth');updateHud();if(lives<=0){finish(false);return;}}
    }
    for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
  }
  function frame(t) {
    const dt=Math.min(Math.max((t-last)/1000,0),1/TARGET*2);last=t;
    if(state==='playing')update(dt);
    draw(t);frameId=requestAnimationFrame(frame);
  }
  function setTouch(dir,down) {
    const map={up:'arrowup',down:'arrowdown',left:'arrowleft',right:'arrowright'};
    if(down)keys.add(map[dir]);else keys.delete(map[dir]);
  }
  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
    if(k===' '&&!e.repeat){togglePause();return;}
    if(k==='escape'&&!e.repeat){togglePause();return;}
    keys.add(k);
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>keys.clear());
  document.querySelectorAll('[data-dir]').forEach(btn=>{
    const dir=btn.dataset.dir;
    btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);setTouch(dir,true);});
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>btn.addEventListener(type,e=>{e.preventDefault();setTouch(dir,false);}));
  });
  $('startBtn').addEventListener('click',()=>state==='won'?nextLevel():start());
  $('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫ Sound: On':'♫ Sound: Off';$('soundBtn').setAttribute('aria-pressed',String(soundOn));if(soundOn)beep(520,.06);});
  $('pauseBtn')?.addEventListener('click',togglePause);
  window.addEventListener('crystaldashdbready',async()=>{
    try{const saved=await window.CrystalDashDB.get('scores','best');if(saved&&Number(saved.value)>best){best=Number(saved.value);try{localStorage.setItem('crystalDashBest',String(best));}catch{}updateHud();}}catch{}
  });
  readBest();updateHud();draw(0);frameId=requestAnimationFrame(t=>{last=t;frame(t);});
  window.addEventListener('pagehide',()=>{if(frameId)cancelAnimationFrame(frameId);keys.clear();});
})();