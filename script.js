/* =========================================================
   KAISER BIRTHDAY SITE - script.js
   ========================================================= */

'use strict';

// ===== AUDIO ENGINE =====
const AC = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration, vol=0.3, fadeOut=true) {
  try {
    const osc = AC.createOscillator();
    const gain = AC.createGain();
    const dist = AC.createWaveShaper();
    dist.curve = makeDistCurve(20);
    osc.connect(dist); dist.connect(gain); gain.connect(AC.destination);
    osc.type = type; osc.frequency.setValueAtTime(freq, AC.currentTime);
    gain.gain.setValueAtTime(vol, AC.currentTime);
    if (fadeOut) gain.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + duration);
    osc.start(); osc.stop(AC.currentTime + duration);
  } catch(e) {}
}
function makeDistCurve(amount) {
  const n = 256, curve = new Float32Array(n);
  for (let i=0; i<n; i++) {
    const x = (i*2/n)-1;
    curve[i] = (Math.PI+amount)*x/(Math.PI+amount*Math.abs(x));
  }
  return curve;
}
function playHover() { playTone(800,'sine',0.05,0.05,true); }
function playClick() {
  playTone(300,'sawtooth',0.1,0.15,true);
  setTimeout(()=>playTone(600,'sine',0.08,0.1,true),50);
}
function playJump() {
  const osc=AC.createOscillator(),g=AC.createGain();
  osc.connect(g); g.connect(AC.destination);
  osc.type='square';
  osc.frequency.setValueAtTime(200,AC.currentTime);
  osc.frequency.exponentialRampToValueAtTime(600,AC.currentTime+0.15);
  g.gain.setValueAtTime(0.2,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+0.2);
  osc.start(); osc.stop(AC.currentTime+0.2);
}
function playTrick() {
  [200,400,600,800].forEach((f,i)=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.connect(g); g.connect(AC.destination);
    o.type='square'; o.frequency.value=f;
    g.gain.setValueAtTime(0.15,AC.currentTime+i*0.05);
    g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+i*0.05+0.1);
    o.start(AC.currentTime+i*0.05);
    o.stop(AC.currentTime+i*0.05+0.1);
  });
}
function playCrash() {
  const buf=AC.createBuffer(1,AC.sampleRate*0.3,AC.sampleRate);
  const data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*Math.exp(-i/5000);
  const src=AC.createBufferSource(),g=AC.createGain();
  src.buffer=buf; g.gain.value=0.5;
  src.connect(g); g.connect(AC.destination);
  src.start();
}
function playSuccess() {
  [523,659,784,1047].forEach((f,i)=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.connect(g); g.connect(AC.destination);
    o.type='sine'; o.frequency.value=f;
    const t=AC.currentTime+i*0.12;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(0.3,t+0.05);
    g.gain.exponentialRampToValueAtTime(0.001,t+0.25);
    o.start(t); o.stop(t+0.25);
  });
}
function playScream() {
  // Synthesized horror scream
  const dur=1.5;
  for(let layer=0;layer<4;layer++){
    const osc=AC.createOscillator();
    const g=AC.createGain();
    const dist=AC.createWaveShaper();
    dist.curve=makeDistCurve(400);
    osc.connect(dist); dist.connect(g); g.connect(AC.destination);
    const freq=200+layer*80+Math.random()*100;
    osc.type=['sawtooth','square','sawtooth','triangle'][layer];
    osc.frequency.setValueAtTime(freq,AC.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq*0.5,AC.currentTime+dur);
    osc.frequency.setValueAtTime(freq*2,AC.currentTime+0.05);
    g.gain.setValueAtTime(0,AC.currentTime);
    g.gain.linearRampToValueAtTime(0.4,AC.currentTime+0.02);
    g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+dur);
    osc.start(); osc.stop(AC.currentTime+dur);
  }
  // White noise burst
  const buf=AC.createBuffer(1,AC.sampleRate*0.3,AC.sampleRate);
  const d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  const src=AC.createBufferSource(),ng=AC.createGain();
  src.buffer=buf; ng.gain.value=0.6;
  src.connect(ng); ng.connect(AC.destination);
  src.start();
}
function playCrowdCheer() {
  for(let i=0;i<8;i++){
    const f=800+Math.random()*400;
    const buf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
    const d=buf.getChannelData(0);
    for(let j=0;j<d.length;j++) d[j]=(Math.random()*2-1)*Math.exp(-j/(AC.sampleRate*0.5))*0.5;
    const src=AC.createBufferSource();
    const g=AC.createGain();
    const bpf=AC.createBiquadFilter();
    bpf.type='bandpass'; bpf.frequency.value=f; bpf.Q.value=5;
    src.buffer=buf;
    src.connect(bpf); bpf.connect(g); g.connect(AC.destination);
    const delay=Math.random()*0.5;
    g.gain.setValueAtTime(0,AC.currentTime+delay);
    g.gain.linearRampToValueAtTime(0.3,AC.currentTime+delay+0.1);
    g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+delay+2);
    src.start(AC.currentTime+delay);
  }
}
function playAmbient() {
  try {
    const buf=AC.createBuffer(2,AC.sampleRate*4,AC.sampleRate);
    for(let c=0;c<2;c++){
      const d=buf.getChannelData(c);
      for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*0.02;
    }
    const src=AC.createBufferSource();
    src.buffer=buf; src.loop=true;
    const g=AC.createGain(); g.gain.value=0.15;
    const bpf=AC.createBiquadFilter();
    bpf.type='lowpass'; bpf.frequency.value=200;
    src.connect(bpf); bpf.connect(g); g.connect(AC.destination);
    src.start();
  } catch(e){}
}
function playDoorSlam() {
  const buf=AC.createBuffer(1,AC.sampleRate*0.4,AC.sampleRate);
  const d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(AC.sampleRate*0.05));
  const src=AC.createBufferSource(),g=AC.createGain();
  src.buffer=buf; g.gain.value=0.8;
  src.connect(g); g.connect(AC.destination);
  src.start();
}
function playAchievement() {
  [784,1047,1319].forEach((f,i)=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.connect(g); g.connect(AC.destination);
    o.type='sine'; o.frequency.value=f;
    const t=AC.currentTime+i*0.1;
    g.gain.setValueAtTime(0.3,t);
    g.gain.exponentialRampToValueAtTime(0.001,t+0.3);
    o.start(t); o.stop(t+0.3);
  });
}

// ===== UTILITIES =====
function rand(min,max){ return Math.random()*(max-min)+min; }
function lerp(a,b,t){ return a+(b-a)*t; }
function clamp(v,mn,mx){ return Math.max(mn,Math.min(mx,v)); }

// ===== CUSTOM CURSOR =====
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mx=0, my=0, cx=0, cy=0;
document.addEventListener('mousemove',e=>{
  mx=e.clientX; my=e.clientY;
  cursor.style.left=mx+'px';
  cursor.style.top=my+'px';
});
(function animCursor(){
  cx=lerp(cx,mx,0.15); cy=lerp(cy,my,0.15);
  cursorRing.style.left=cx+'px';
  cursorRing.style.top=cy+'px';
  requestAnimationFrame(animCursor);
})();
document.querySelectorAll('button,a,.hub-card,.mgame-card,.hc-bmx,.hc-fnaf,.hc-games,.hc-final,#vhs-tape').forEach(el=>{
  el.addEventListener('mouseenter',()=>{ document.body.classList.add('hovering'); playHover(); });
  el.addEventListener('mouseleave',()=>document.body.classList.remove('hovering'));
});
document.addEventListener('click',()=>playClick());

// ===== SCREEN SHAKE =====
function shakeScreen(intensity=1, dur=400) {
  const el = document.getElementById('app');
  el.classList.remove('shaking');
  void el.offsetWidth;
  el.style.animation = `camera-shake ${dur}ms ease`;
  setTimeout(()=>el.style.animation='',dur);
}

// ===== ACHIEVEMENTS =====
const ACHIEVEMENTS = [
  { id:'started', icon:'🚀', name:'Первый шаг', desc:'Нажал кнопку начала' },
  { id:'bmx_played', icon:'🚴', name:'BMX Гонщик', desc:'Сыграл в BMX Runner' },
  { id:'bmx_score_500', icon:'🏅', name:'500 очков!', desc:'Набрал 500 в BMX' },
  { id:'fnaf_opened', icon:'📷', name:'Ночной охранник', desc:'Открыл камеры' },
  { id:'fnaf_door', icon:'🚪', name:'Закрытые двери', desc:'Закрыл дверь' },
  { id:'stars_played', icon:'⭐', name:'Звёздный охотник', desc:'Поймал звёзды' },
  { id:'memory_win', icon:'🧠', name:'Стальная память', desc:'Прошёл Memory' },
  { id:'scared', icon:'😱', name:'АААААА!!!', desc:'Тебя напугали' },
  { id:'final_seen', icon:'👑', name:'Легенда', desc:'Достиг финала' },
  { id:'easter_egg', icon:'🥚', name:'Пасхалкер', desc:'Нашёл секрет' },
];
const unlockedAchs = new Set();

function unlockAch(id) {
  if (unlockedAchs.has(id)) return;
  unlockedAchs.add(id);
  const ach = ACHIEVEMENTS.find(a=>a.id===id);
  if (!ach) return;
  playAchievement();
  const popup = document.getElementById('achievement');
  document.getElementById('ach-icon').textContent = ach.icon;
  document.getElementById('ach-name').textContent = ach.name;
  popup.classList.add('show');
  setTimeout(()=>popup.classList.remove('show'), 3500);
  renderAchievements();
}
function renderAchievements() {
  const grid = document.getElementById('ach-grid');
  if (!grid) return;
  grid.innerHTML = '';
  ACHIEVEMENTS.forEach(a=>{
    const div = document.createElement('div');
    div.className = 'ach-badge' + (unlockedAchs.has(a.id) ? ' unlocked' : '');
    div.innerHTML = `<span class="ach-badge-icon">${a.icon}</span>${a.name}`;
    div.title = a.desc;
    grid.appendChild(div);
  });
}

// ===== SECTION NAVIGATION =====
const sections = document.querySelectorAll('#app section');
let currentSection = 'hero';

function goTo(id, doTransition=true) {
  if (doTransition) {
    const cover = document.createElement('div');
    cover.style.cssText = 'position:fixed;inset:0;background:#000;z-index:9990;opacity:0;transition:opacity 0.3s;pointer-events:none;';
    document.body.appendChild(cover);
    requestAnimationFrame(()=>{
      cover.style.opacity='1';
      setTimeout(()=>{
        sections.forEach(s=>s.classList.add('hidden'));
        const target = document.getElementById(id);
        if(target) target.classList.remove('hidden');
        currentSection = id;
        window.scrollTo(0,0);
        onSectionEnter(id);
        requestAnimationFrame(()=>{
          cover.style.opacity='0';
          setTimeout(()=>cover.remove(),400);
        });
      },300);
    });
  } else {
    sections.forEach(s=>s.classList.add('hidden'));
    const target = document.getElementById(id);
    if(target) target.classList.remove('hidden');
    currentSection = id;
    onSectionEnter(id);
  }
}
function onSectionEnter(id) {
  if(id==='hub') { renderAchievements(); startHubParticles(); }
  if(id==='bmx') { /* already inited */ }
  if(id==='fnaf') { startFNAF(); unlockAch('fnaf_opened'); }
  if(id==='games') { /* ready */ }
  if(id==='final') { startFinal(); unlockAch('final_seen'); }
}

// Back buttons
document.querySelectorAll('.back-btn').forEach(btn=>{
  btn.addEventListener('click',()=>goTo(btn.dataset.go));
});
// Hub cards
document.querySelectorAll('.hub-card').forEach(card=>{
  card.addEventListener('click',()=>goTo(card.dataset.go));
});

// ===== LOADING SCREEN =====
(function initLoading() {
  const canvas = document.getElementById('load-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({length:80},()=>({
    x:rand(0,canvas.width), y:rand(0,canvas.height),
    vx:rand(-0.5,0.5), vy:rand(-1,-0.2),
    size:rand(1,3), alpha:rand(0.3,1),
    color:['#00f5ff','#bf00ff','#ff0040','#00ff88'][Math.floor(rand(0,4))]
  }));

  const msgs = [
    'ЗАГРУЗКА СИСТЕМЫ...','ИНИЦИАЛИЗАЦИЯ ИИ...','КАЛИБРОВКА КАМЕР...',
    'АКТИВАЦИЯ BMX МОДА...','ЗАГРУЗКА ХОРРОР ФАЙЛОВ...','ПОДКЛЮЧЕНИЕ К СЕРВЕРУ...',
    'ПОЗДРАВЛЕНИЕ ГОТОВО!'
  ];
  let msgIdx=0;
  const loadText = document.getElementById('load-text');
  const msgInterval = setInterval(()=>{
    msgIdx = (msgIdx+1)%msgs.length;
    loadText.textContent = msgs[msgIdx];
  }, 420);

  const bar = document.getElementById('load-bar');
  let progress=0;
  const barInterval = setInterval(()=>{
    progress = Math.min(100, progress + rand(1,4));
    bar.style.width = progress+'%';
    if(progress>=100){
      clearInterval(barInterval);
      clearInterval(msgInterval);
      loadText.textContent = 'ГОТОВО! 🎉';
    }
  },50);

  let frame;
  function animLoad(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.y<-10) { p.y=canvas.height+10; p.x=rand(0,canvas.width); }
      if(p.x<0||p.x>canvas.width) p.vx*=-1;
      ctx.globalAlpha=p.alpha*0.7;
      ctx.fillStyle=p.color;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha=1;
    frame=requestAnimationFrame(animLoad);
  }
  animLoad();

  setTimeout(()=>{
    cancelAnimationFrame(frame);
    const ls=document.getElementById('loading-screen');
    ls.style.opacity='0';
    ls.style.transition='opacity 0.8s';
    setTimeout(()=>{ ls.style.display='none'; initHero(); },800);
  },3000);
})();

// ===== HERO PARTICLES =====
function initHero(){
  const canvas=document.getElementById('hero-canvas');
  const ctx=canvas.getContext('2d');
  function resize(){ canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
  resize(); window.addEventListener('resize',resize);

  const sparks=Array.from({length:120},()=>createSpark());
  function createSpark(){
    return {
      x:rand(0,canvas.width), y:rand(0,canvas.height),
      vx:rand(-0.8,0.8), vy:rand(-1.5,0.5),
      size:rand(0.5,2.5), alpha:rand(0.2,0.9),
      life:rand(0.005,0.015),
      color:['#00f5ff','#bf00ff','#ff0040','#ff6600','#00ff88','#ffee00'][Math.floor(rand(0,6))]
    };
  }
  function animHero(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    sparks.forEach((p,i)=>{
      p.x+=p.vx; p.y+=p.vy; p.alpha-=p.life;
      if(p.alpha<=0||p.y<-10){
        sparks[i]=createSpark();
        sparks[i].y=canvas.height+5;
        return;
      }
      ctx.globalAlpha=p.alpha;
      ctx.fillStyle=p.color;
      ctx.shadowColor=p.color;
      ctx.shadowBlur=6;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha=1; ctx.shadowBlur=0;
    requestAnimationFrame(animHero);
  }
  animHero();

  // Parallax
  const layers=[
    {el:document.getElementById('para-stars'),speed:0.05},
    {el:document.getElementById('para-city-far'),speed:0.12},
    {el:document.getElementById('para-city-near'),speed:0.25},
    {el:document.getElementById('para-park'),speed:0.4},
    {el:document.getElementById('para-fog'),speed:0.6},
  ];
  document.addEventListener('mousemove',e=>{
    const cx=window.innerWidth/2, cy=window.innerHeight/2;
    const dx=e.clientX-cx, dy=e.clientY-cy;
    layers.forEach(l=>{
      if(l.el) l.el.style.transform=`translate(${dx*l.speed}px,${dy*l.speed*0.5}px)`;
    });
  });

  // Start button
  const startBtn=document.getElementById('start-btn');
  startBtn.addEventListener('click',()=>{
    AC.resume();
    playCrowdCheer();
    shakeScreen(1,600);

    // Confetti burst
    spawnConfetti();

    // Flash
    const flash=document.createElement('div');
    flash.style.cssText='position:fixed;inset:0;background:#fff;z-index:9000;pointer-events:none;animation:none;';
    document.body.appendChild(flash);
    flash.style.opacity='1';
    flash.style.transition='opacity 0.4s';
    setTimeout(()=>{ flash.style.opacity='0'; setTimeout(()=>flash.remove(),400); },100);

    // Neon wave
    [0,150,300].forEach(delay=>{
      setTimeout(()=>{
        const wave=document.createElement('div');
        wave.style.cssText=`position:fixed;inset:0;border:3px solid var(--nb);z-index:8999;pointer-events:none;border-radius:50%;animation:none;transform:scale(0);transition:transform 0.8s ease,opacity 0.8s ease;opacity:1;`;
        document.body.appendChild(wave);
        requestAnimationFrame(()=>{
          wave.style.transform='scale(3)';
          wave.style.opacity='0';
          setTimeout(()=>wave.remove(),900);
        });
      },delay);
    });

    unlockAch('started');
    setTimeout(()=>goTo('hub'),700);
  });
}

// ===== CONFETTI =====
function spawnConfetti() {
  const colors=['#00f5ff','#bf00ff','#ff0040','#ff6600','#00ff88','#ffee00','#fff'];
  for(let i=0;i<80;i++){
    const div=document.createElement('div');
    const size=rand(6,14);
    div.style.cssText=`
      position:fixed;
      left:${rand(20,80)}vw;
      top:-20px;
      width:${size}px;height:${size}px;
      background:${colors[Math.floor(rand(0,colors.length))]};
      z-index:9800;
      pointer-events:none;
      border-radius:${Math.random()>0.5?'50%':'2px'};
      opacity:1;
    `;
    document.body.appendChild(div);
    const dx=rand(-3,3);
    let y=-20,vy=rand(3,8),ay=0.15;
    const tick=()=>{
      y+=vy; vy+=ay; div.style.top=y+'px';
      div.style.left=`calc(${div.style.left} + ${dx*0.5}px)`;
      div.style.transform=`rotate(${y*3}deg)`;
      if(y<window.innerHeight+50) requestAnimationFrame(tick);
      else div.remove();
    };
    setTimeout(()=>requestAnimationFrame(tick), rand(0,400));
  }
}

// ===== HUB PARTICLES =====
let hubParticlesRunning=false;
function startHubParticles(){
  if(hubParticlesRunning) return;
  hubParticlesRunning=true;
  const canvas=document.getElementById('hub-canvas');
  const ctx=canvas.getContext('2d');
  function resize(){ canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
  resize(); window.addEventListener('resize',resize);
  const pts=Array.from({length:60},()=>({
    x:rand(0,canvas.width),y:rand(0,canvas.height),
    vx:rand(-0.3,0.3),vy:rand(-0.3,0.3),
    size:rand(1,3),color:['#00f5ff44','#bf00ff44','#ff004444'][Math.floor(rand(0,3))]
  }));
  function anim(){
    if(currentSection!=='hub'){ hubParticlesRunning=false; return; }
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pts.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.x<0||p.x>canvas.width) p.vx*=-1;
      if(p.y<0||p.y>canvas.height) p.vy*=-1;
      ctx.fillStyle=p.color;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
    });
    requestAnimationFrame(anim);
  }
  anim();
}

// ===== BMX GAME =====
(function initBMX(){
  const canvas=document.getElementById('bmx-canvas');
  const ctx=canvas.getContext('2d');
  const W=800,H=300;
  const GROUND=230;

  let running=false,gameOver=false;
  let score=0,combo=1,frame=0,speed=4,rafId;

  const player={x:100,y:GROUND,vy:0,jumping:false,dj:false,trick:false,trickTimer:0,rotation:0};
  let obstacles=[],sparks=[];

  function reset(){
    player.y=GROUND; player.vy=0; player.jumping=false; player.dj=false;
    player.trick=false; player.trickTimer=0; player.rotation=0;
    obstacles=[]; sparks=[]; score=0; combo=1; frame=0; speed=4; gameOver=false;
    document.getElementById('bmx-score').textContent='0';
    document.getElementById('bmx-combo').textContent='x1';
    document.getElementById('bmx-gameover').classList.remove('show');
  }

  function jump(){
    if(gameOver) return;
    if(!player.jumping){
      player.vy=-13; player.jumping=true; playJump();
    } else if(!player.dj){
      player.vy=-11; player.dj=true;
      player.trick=true; player.trickTimer=30;
      score+=50; combo=Math.min(combo+1,8);
      document.getElementById('bmx-combo').textContent='x'+combo;
      playTrick();
      for(let i=0;i<10;i++){
        sparks.push({x:player.x+20,y:player.y,vx:rand(-3,3),vy:rand(-3,-0.5),life:20,color:['#ff6600','#ffee00','#ff0040'][Math.floor(rand(0,3))]});
      }
    }
  }

  function startGame(){
    reset(); running=true;
    document.getElementById('bmx-play-btn').style.display='none';
    unlockAch('bmx_played');
    loop();
  }

  document.getElementById('bmx-play-btn').addEventListener('click',startGame);
  document.getElementById('bmx-restart').addEventListener('click',startGame);
  document.addEventListener('keydown',e=>{
    if(e.code==='Space'&&currentSection==='bmx'){ e.preventDefault(); jump(); }
  });
  canvas.addEventListener('touchstart',e=>{ e.preventDefault(); jump(); });
  canvas.addEventListener('click',jump);

  function spawnObstacle(){
    const type=Math.random();
    if(type<0.5){
      obstacles.push({x:W,y:GROUND-30,w:18,h:30,type:'barrier'});
    } else if(type<0.8){
      obstacles.push({x:W,y:GROUND-28,w:22,h:28,type:'cone'});
    } else {
      // Double obstacle
      obstacles.push({x:W,y:GROUND-30,w:16,h:30,type:'barrier'});
      obstacles.push({x:W+60,y:GROUND-28,w:18,h:28,type:'cone'});
    }
  }

  function checkCollision(){
    for(const obs of obstacles){
      if(player.x+28>obs.x && player.x+4<obs.x+obs.w && player.y>obs.y && player.y-50<obs.y+obs.h){
        return true;
      }
    }
    return false;
  }

  function loop(){
    rafId=requestAnimationFrame(loop);
    frame++;
    if(!running||gameOver){ draw(); return; }

    // Physics
    player.vy+=0.55; player.y+=player.vy;
    if(player.y>=GROUND){ player.y=GROUND; player.vy=0; player.jumping=false; player.dj=false; if(player.trick){player.trick=false;player.rotation=0;} }
    if(player.trick){ player.trickTimer--; player.rotation+=12; if(player.trickTimer<=0){player.trick=false;} }

    // Obstacles
    const interval=Math.max(50,110-Math.floor(score/200));
    if(frame%interval===0) spawnObstacle();
    obstacles.forEach(o=>o.x-=speed);
    obstacles=obstacles.filter(o=>o.x>-60);

    // Passed obstacle bonus
    obstacles.forEach(o=>{ if(!o.passed&&o.x+o.w<player.x){ o.passed=true; score+=10; } });

    // Sparks update
    sparks.forEach(s=>{ s.x+=s.vx; s.y+=s.vy; s.vy+=0.2; s.life--; });
    sparks=sparks.filter(s=>s.life>0);

    // Score
    score++;
    speed=4+Math.floor(score/400)*0.5;
    document.getElementById('bmx-score').textContent=score;
    if(score===500) unlockAch('bmx_score_500');

    // Collision
    if(checkCollision()){
      gameOver=true; running=false;
      playCrash(); shakeScreen(0.8,300);
      document.getElementById('bmx-final-score').textContent=score;
      document.getElementById('bmx-gameover').classList.add('show');
    }

    draw();
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    // Sky
    const sky=ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#04000d');
    sky.addColorStop(0.7,'#0a0018');
    sky.addColorStop(1,'#0d0020');
    ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);

    // Stars
    ctx.fillStyle='rgba(255,255,255,0.6)';
    for(let i=0;i<30;i++){
      const sx=(i*73%W);
      const sy=(i*47%80);
      ctx.fillRect(sx,sy,1,1);
    }

    // City silhouette
    ctx.fillStyle='#120022';
    for(let i=0;i<18;i++){
      const bx=i*48, bh=25+((i*37)%40);
      ctx.fillRect(bx,H-50-bh,38,bh);
      // Windows
      ctx.fillStyle='rgba(0,245,255,0.15)';
      for(let wy=0;wy<bh-10;wy+=8){
        for(let wx=0;wx<38-6;wx+=8){
          if(Math.random()>0.5||frame) ctx.fillRect(bx+wx+3,H-50-bh+wy+3,4,4);
        }
      }
      ctx.fillStyle='#120022';
    }

    // Ground
    const grd=ctx.createLinearGradient(0,GROUND,0,H);
    grd.addColorStop(0,'#1a0030'); grd.addColorStop(1,'#0a0018');
    ctx.fillStyle=grd; ctx.fillRect(0,GROUND,W,H-GROUND);

    // Ground line glow
    ctx.strokeStyle='#bf00ff'; ctx.lineWidth=2;
    ctx.shadowColor='#bf00ff'; ctx.shadowBlur=8;
    ctx.beginPath(); ctx.moveTo(0,GROUND); ctx.lineTo(W,GROUND); ctx.stroke();
    ctx.shadowBlur=0;

    // Ground dashes
    ctx.strokeStyle='rgba(0,245,255,0.4)'; ctx.lineWidth=1.5;
    const dashOff=-(frame*speed)%80;
    for(let i=dashOff;i<W;i+=80){
      ctx.beginPath(); ctx.moveTo(i,GROUND+20); ctx.lineTo(i+50,GROUND+20); ctx.stroke();
    }

    // Ramps (decorative)
    ctx.fillStyle='#2a0045';
    ctx.beginPath(); ctx.moveTo(W*0.65,GROUND); ctx.lineTo(W*0.65+80,GROUND); ctx.lineTo(W*0.65+80,GROUND-40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(191,0,255,0.4)'; ctx.lineWidth=1; ctx.stroke();

    // Obstacles
    obstacles.forEach(obs=>{
      if(obs.type==='barrier'){
        const g=ctx.createLinearGradient(obs.x,obs.y,obs.x,obs.y+obs.h);
        g.addColorStop(0,'#ff4060'); g.addColorStop(1,'#cc0030');
        ctx.fillStyle=g; ctx.fillRect(obs.x,obs.y,obs.w,obs.h);
        ctx.strokeStyle='#ff0040'; ctx.lineWidth=1; ctx.strokeRect(obs.x,obs.y,obs.w,obs.h);
        // X mark
        ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.moveTo(obs.x+3,obs.y+3); ctx.lineTo(obs.x+obs.w-3,obs.y+obs.h-3);
        ctx.moveTo(obs.x+obs.w-3,obs.y+3); ctx.lineTo(obs.x+3,obs.y+obs.h-3);
        ctx.stroke();
      } else {
        ctx.fillStyle='#ff6600';
        ctx.beginPath();
        ctx.moveTo(obs.x+obs.w/2,obs.y);
        ctx.lineTo(obs.x+obs.w,obs.y+obs.h);
        ctx.lineTo(obs.x,obs.y+obs.h);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1; ctx.stroke();
      }
      // Warning sparks near player
      if(Math.abs(player.x-obs.x)<80&&running){
        ctx.fillStyle='rgba(255,100,0,0.6)';
        for(let s=0;s<2;s++){
          ctx.fillRect(obs.x+rand(0,obs.w),obs.y+rand(0,obs.h),2,2);
        }
      }
    });

    // Sparks
    sparks.forEach(s=>{
      ctx.globalAlpha=s.life/20;
      ctx.fillStyle=s.color;
      ctx.shadowColor=s.color; ctx.shadowBlur=4;
      ctx.fillRect(s.x,s.y,3,3);
    });
    ctx.globalAlpha=1; ctx.shadowBlur=0;

    // Player (BMX)
    ctx.save();
    ctx.translate(player.x+20,player.y-10);
    if(player.trick) ctx.rotate(player.rotation*Math.PI/180);

    // Glow
    ctx.shadowColor='#00f5ff'; ctx.shadowBlur=15;

    // Wheels
    ctx.strokeStyle='#00f5ff'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(-18,12,14,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(18,12,14,0,Math.PI*2); ctx.stroke();
    // Spokes
    [[0,14],[-14,0],[0,-14],[14,0]].forEach(([sx,sy])=>{
      ctx.beginPath(); ctx.moveTo(-18+sx,12+sy); ctx.moveTo(-18,12); ctx.lineTo(-18+sx*0.7,12+sy*0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18,12); ctx.lineTo(18+sx*0.7,12+sy*0.7); ctx.stroke();
    });
    // Frame
    ctx.strokeStyle='#bf00ff'; ctx.lineWidth=2.5;
    ctx.beginPath();
    ctx.moveTo(-18,12); ctx.lineTo(2,-10); ctx.lineTo(18,12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2,-10); ctx.lineTo(-5,-28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5,-28); ctx.lineTo(-18,12); ctx.stroke();
    // Handlebar
    ctx.strokeStyle='#00f5ff'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(-5,-28); ctx.lineTo(6,-26); ctx.moveTo(-5,-28); ctx.lineTo(-16,-26); ctx.stroke();
    // Seat
    ctx.beginPath(); ctx.moveTo(-5,-28); ctx.lineTo(5,-28); ctx.stroke();
    // Rider head
    ctx.fillStyle='#00f5ff';
    ctx.shadowColor='#00f5ff'; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.arc(-5,-38,8,0,Math.PI*2); ctx.fill();
    // Body
    ctx.fillStyle='#bf00ff';
    ctx.fillRect(-9,-32,10,14);
    // Arm
    ctx.strokeStyle='#00f5ff'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(-4,-30); ctx.lineTo(-16,-26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4,-30); ctx.lineTo(5,-26); ctx.stroke();
    // Leg
    ctx.beginPath(); ctx.moveTo(-4,-20); ctx.lineTo(-10,-10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4,-20); ctx.lineTo(2,-10); ctx.stroke();

    ctx.shadowBlur=0;
    ctx.restore();

    // Score display on canvas
    ctx.fillStyle='rgba(0,245,255,0.8)';
    ctx.font='bold 16px monospace';
    ctx.textAlign='left';
    ctx.fillText(`SCORE: ${score}`,10,24);
    if(combo>1){
      ctx.fillStyle='rgba(255,238,0,0.9)';
      ctx.font='bold 14px monospace';
      ctx.fillText(`COMBO x${combo}!`,10,44);
    }

    if(gameOver){
      ctx.fillStyle='rgba(0,0,0,0.75)';
      ctx.fillRect(0,0,W,H);
    }
  }
})();

// ===== FNAF SECTION =====
const camScenes = {
  '1A': { name:'ВХОД', desc:'Всё тихо у главного входа...', color:'#0a0008' },
  '2B': { name:'КОРИДОР', desc:'Длинный коридор. Темно.', color:'#080005' },
  '3C': { name:'КУХНЯ', desc:'Слышен какой-то звук...', color:'#040008' },
  '4D': { name:'СЦЕНА', desc:'Сцена пуста... или нет?', color:'#050005' },
  '5E': { name:'СКЛАД', desc:'Что-то двигается на складе.', color:'#060003' },
  '6F': { name:'ОФИС', desc:'ЭТО ТВОЙ ОФИС!', color:'#020005' },
};

let fnafRunning=false, fnafInterval=null, fnafTimer=null;
let power=100, nightHour=0, nightMin=0;
let animPos='4D'; // animatronic location
let leftDoorClosed=false, rightDoorClosed=false;
let fnafScared=false;

function startFNAF(){
  if(fnafRunning) return;
  fnafRunning=true;
  power=100; nightHour=0; nightMin=0;
  animPos='4D'; leftDoorClosed=false; rightDoorClosed=false; fnafScared=false;

  renderCam('1A');

  // Night timer
  fnafTimer=setInterval(()=>{
    nightMin+=10;
    if(nightMin>=60){ nightMin=0; nightHour++; }
    const h=nightHour===0?12:(nightHour>12?nightHour-12:nightHour);
    const ampm=nightHour<12?'AM':'PM';
    document.getElementById('night-clock').textContent=`${h}:${nightMin.toString().padStart(2,'0')} ${ampm}`;
    if(nightHour>=6){
      clearInterval(fnafTimer);
      clearInterval(fnafInterval);
      setFNAFMsg('🌅 Ты пережил ночь! Рассвет!');
      playSuccess();
    }
  }, 1500);

  // Power drain
  fnafInterval=setInterval(()=>{
    let drain=0.5;
    if(leftDoorClosed) drain+=0.3;
    if(rightDoorClosed) drain+=0.3;
    power=Math.max(0,power-drain);
    document.getElementById('power-bar').style.width=power+'%';
    document.getElementById('power-pct').textContent=Math.floor(power)+'%';
    if(power<30) document.getElementById('power-pct').style.color='var(--nr)';
    if(power<15) document.getElementById('power-pct').style.color='var(--nr)';
    if(power<=0){
      clearInterval(fnafInterval); clearInterval(fnafTimer);
      setFNAFMsg('⚠️ Питание закончилось...');
      setTimeout(()=>triggerFNAFJumpscare(), 2000);
    }
    // Animatronic moves
    if(Math.random()<0.04) moveAnimatronic();
  }, 800);
}

function moveAnimatronic(){
  const path=['4D','5E','2B','1A','OFFICE'];
  const idx=path.indexOf(animPos);
  if(idx<path.length-1){
    animPos=path[idx+1];
    showStaticGlitch();
    if(animPos==='OFFICE'){
      const side=Math.random()>0.5?'left':'right';
      setFNAFMsg(`⚠️ ОН У ДВЕРИ! ЗАКРОЙ ${side==='left'?'ЛЕВУЮ':'ПРАВУЮ'} ДВЕРЬ!`);
      document.getElementById('red-alert').classList.remove('hidden');
      // Check if door is closed
      setTimeout(()=>{
        const closed=side==='left'?leftDoorClosed:rightDoorClosed;
        if(!closed){ triggerFNAFJumpscare(); }
        else {
          animPos='4D';
          document.getElementById('red-alert').classList.add('hidden');
          setFNAFMsg('Дверь закрыта! Ты в безопасности... пока.');
        }
      },3000);
    } else {
      setFNAFMsg(`👁 Движение на CAM ${animPos}...`);
    }
  }
}

function triggerFNAFJumpscare(){
  if(fnafScared) return;
  fnafScared=true;
  triggerJumpscare();
}

function renderCam(camId){
  const scene=document.getElementById('cam-scene');
  const data=camScenes[camId]||camScenes['1A'];
  document.getElementById('cam-label').textContent=`CAM ${camId} — ${data.name}`;

  const hasAnim=animPos===camId;
  scene.innerHTML=`
    <div class="corridor-scene" style="background:${data.color}">
      <div class="corridor-wall"></div>
      <div class="corridor-persp"></div>
      <div class="corridor-light" style="animation-duration:${rand(2,5)}s"></div>
      <div class="red-lamp"></div>
      <div class="corridor-floor"></div>
      ${hasAnim?`
        <div class="animatronic-silhouette" style="left:${rand(30,60)}%">
          <div class="anim-head">
            <div class="anim-eyes">
              <div class="anim-eye"></div>
              <div class="anim-eye"></div>
            </div>
          </div>
          <div class="anim-body"></div>
        </div>
      `:''}
    </div>
  `;
}

function showStaticGlitch(){
  const st=document.getElementById('cam-static');
  st.style.opacity='0.4';
  st.style.background='rgba(255,255,255,0.05)';
  setTimeout(()=>{ st.style.opacity='0'; },200+Math.random()*300);
}

function setFNAFMsg(msg){
  const el=document.getElementById('fnaf-msg');
  if(el) el.textContent=msg;
}

// Camera buttons
document.querySelectorAll('.cam-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.cam-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const cam=btn.dataset.cam;
    renderCam(cam);
    showStaticGlitch();
    setFNAFMsg(camScenes[cam]?.desc||'...');
  });
});

// Door buttons
document.getElementById('left-door').addEventListener('click',()=>{
  leftDoorClosed=!leftDoorClosed;
  const btn=document.getElementById('left-door');
  btn.classList.toggle('closed',leftDoorClosed);
  btn.querySelector('.door-status').textContent=leftDoorClosed?'ЗАКРЫТА':'ОТКРЫТА';
  playDoorSlam();
  unlockAch('fnaf_door');
});
document.getElementById('right-door').addEventListener('click',()=>{
  rightDoorClosed=!rightDoorClosed;
  const btn=document.getElementById('right-door');
  btn.classList.toggle('closed',rightDoorClosed);
  btn.querySelector('.door-status').textContent=rightDoorClosed?'ЗАКРЫТА':'ОТКРЫТА';
  playDoorSlam();
  unlockAch('fnaf_door');
});
document.getElementById('flash-btn').addEventListener('click',()=>{
  const feed=document.getElementById('cam-feed');
  feed.style.filter='brightness(3)';
  playTone(1000,'sine',0.1,0.1);
  setTimeout(()=>feed.style.filter='',150);
});

// ===== JUMPSCARE SYSTEM =====
function triggerJumpscare(){
  const js=document.getElementById('jumpscare');
  js.classList.add('active');
  AC.resume();
  playScream();
  shakeScreen(2, 800);
  unlockAch('scared');
  // Red flash
  for(let i=0;i<5;i++){
    setTimeout(()=>{
      document.body.style.background=i%2===0?'#300':'';
    },i*80);
  }
  setTimeout(()=>{
    js.classList.remove('active');
    document.body.style.background='';
  },1800);
}

// ===== MINI-GAMES =====
let currentGame=null, mgRafId=null;

document.querySelectorAll('.mgc-play').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const card=btn.closest('.mgame-card');
    const gameId=card.dataset.game;
    openMiniGame(gameId);
  });
});

document.getElementById('close-game').addEventListener('click',()=>{
  stopMiniGame();
});

function openMiniGame(id){
  document.getElementById('games-list').classList.add('hidden');
  const area=document.getElementById('play-area');
  area.classList.remove('hidden');
  currentGame=id;
  const titles={stars:'ПОЙМАЙ ЗВЁЗДЫ',memory:'ПАМЯТЬ ХОРРОРА',reflex:'РЕФЛЕКС',findiff:'НАЙДИ АНИМАТРОНИКА',maze:'ГЛИТЧ-ЛАБИРИНТ'};
  document.getElementById('play-title').textContent=titles[id]||id.toUpperCase();
  document.getElementById('play-score').textContent='';
  document.getElementById('mgame-ui').innerHTML='';

  const canvas=document.getElementById('mgame-canvas');
  canvas.width=640; canvas.height=420;

  if(id==='stars') startStarsGame(canvas);
  else if(id==='memory') startMemoryGame(canvas);
  else if(id==='reflex') startReflexGame(canvas);
  else if(id==='findiff') startFindDiffGame(canvas);
  else if(id==='maze') startMazeGame(canvas);
}

function stopMiniGame(){
  if(mgRafId){ cancelAnimationFrame(mgRafId); mgRafId=null; }
  currentGame=null;
  document.getElementById('play-area').classList.add('hidden');
  document.getElementById('games-list').classList.remove('hidden');
  document.getElementById('mgame-ui').innerHTML='';
  // Remove listeners etc.
  const canvas=document.getElementById('mgame-canvas');
  const fresh=canvas.cloneNode(true);
  canvas.parentNode.replaceChild(fresh,canvas);
  fresh.id='mgame-canvas';
}

// --- STARS GAME ---
function startStarsGame(canvas){
  const ctx=canvas.getContext('2d');
  const W=640,H=420;
  let score=0,timeLeft=30,stars=[],running=true;

  unlockAch('stars_played');

  function mkStar(){
    return {
      x:rand(30,W-30),y:-20,
      vy:rand(2,5),
      r:rand(15,28),
      color:['#ffee00','#00f5ff','#bf00ff','#ff0040','#00ff88'][Math.floor(rand(0,5))],
      clicked:false, clickAnim:0
    };
  }
  for(let i=0;i<5;i++) stars.push(mkStar());

  const timer=setInterval(()=>{
    timeLeft--;
    document.getElementById('play-score').textContent=`⏱ ${timeLeft}s | ⭐ ${score}`;
    if(timeLeft<=0){ clearInterval(timer); running=false; }
  },1000);

  canvas.addEventListener('click',e=>{
    const r=canvas.getBoundingClientRect();
    const sx=(e.clientX-r.left)*(W/r.width);
    const sy=(e.clientY-r.top)*(H/r.height);
    stars.forEach(s=>{
      if(!s.clicked&&Math.hypot(sx-s.x,sy-s.y)<s.r+5){
        s.clicked=true; s.clickAnim=20; score++;
        playSuccess();
        document.getElementById('play-score').textContent=`⏱ ${timeLeft}s | ⭐ ${score}`;
        for(let i=0;i<8;i++){
          sparksEffect(s.x,s.y,ctx,s.color);
        }
      }
    });
  });

  function loop(){
    ctx.fillStyle='rgba(5,0,15,0.2)';
    ctx.fillRect(0,0,W,H);

    if(running){
      stars.forEach(s=>{
        if(!s.clicked){ s.y+=s.vy; }
        else { s.clickAnim--; }
      });
      stars=stars.filter(s=>(!s.clicked&&s.y<H+30)||(s.clicked&&s.clickAnim>0));
      while(stars.length<6) stars.push(mkStar());
    }

    stars.forEach(s=>{
      ctx.save();
      if(s.clicked){ ctx.globalAlpha=s.clickAnim/20; ctx.scale(1+0.5*(1-s.clickAnim/20),1+0.5*(1-s.clickAnim/20)); }
      drawStar(ctx,s.x,s.y,5,s.r,s.r*0.45,s.color);
      ctx.restore();
    });

    if(!running){
      ctx.fillStyle='rgba(0,0,0,0.7)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ffee00'; ctx.font='bold 40px monospace'; ctx.textAlign='center';
      ctx.fillText('ВРЕМЯ ВЫШЛО!',W/2,H/2-20);
      ctx.fillStyle='#00f5ff'; ctx.font='24px monospace';
      ctx.fillText(`Поймано звёзд: ${score}`,W/2,H/2+30);
      ctx.textAlign='left';
      return;
    }

    // Timer bar
    ctx.fillStyle='rgba(255,238,0,0.2)';
    ctx.fillRect(0,H-8,W,8);
    ctx.fillStyle='#ffee00';
    ctx.fillRect(0,H-8,(timeLeft/30)*W,8);

    mgRafId=requestAnimationFrame(loop);
  }
  mgRafId=requestAnimationFrame(loop);
}
function drawStar(ctx,cx,cy,spikes,ro,ri,color){
  ctx.save();
  ctx.translate(cx,cy);
  ctx.beginPath();
  let rot=(-Math.PI/2),step=Math.PI/spikes;
  ctx.moveTo(0,-ro);
  for(let i=0;i<spikes;i++){
    rot+=step; ctx.lineTo(Math.cos(rot)*ri,Math.sin(rot)*ri);
    rot+=step; ctx.lineTo(Math.cos(rot)*ro,Math.sin(rot)*ro);
  }
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.shadowColor=color; ctx.shadowBlur=15;
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.restore();
}
function sparksEffect(x,y,ctx,color){
  // Just a flash
  ctx.fillStyle=color; ctx.globalAlpha=0.8;
  ctx.beginPath(); ctx.arc(x,y,5,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
}

// --- MEMORY GAME ---
function startMemoryGame(canvas){
  const ctx=canvas.getContext('2d');
  const W=640,H=420;
  const emojis=['👻','💀','🕷️','🔪','👁️','🦇','⚰️','🔮'];
  const cards=[];
  let flipped=[],matched=0,canClick=true,moves=0,won=false;

  const cols=4,rows=4,CW=120,CH=110,padX=(W-cols*CW)/2,padY=(H-rows*CH)/2;
  const pairs=[...emojis,...emojis].sort(()=>Math.random()-0.5);

  for(let i=0;i<16;i++){
    cards.push({
      x:padX+(i%cols)*(CW+8),
      y:padY+Math.floor(i/cols)*(CH+8),
      w:CW,h:CH,
      emoji:pairs[i],
      revealed:false,matched:false,
      flip:0
    });
  }

  canvas.addEventListener('click',e=>{
    if(!canClick||won) return;
    const r=canvas.getBoundingClientRect();
    const sx=(e.clientX-r.left)*(W/r.width);
    const sy=(e.clientY-r.top)*(H/r.height);
    cards.forEach((c,i)=>{
      if(c.matched) return;
      if(sx>=c.x&&sx<=c.x+c.w&&sy>=c.y&&sy<=c.y+c.h&&!c.revealed&&flipped.length<2){
        c.revealed=true; flipped.push(i); moves++;
        playTone(400+i*30,'sine',0.1,0.1);
        if(flipped.length===2){
          canClick=false;
          setTimeout(()=>{
            const [a,b]=flipped;
            if(cards[a].emoji===cards[b].emoji){
              cards[a].matched=cards[b].matched=true;
              matched++;
              playSuccess();
              if(matched===8){ won=true; unlockAch('memory_win'); }
            } else {
              cards[a].revealed=cards[b].revealed=false;
              playTone(150,'sawtooth',0.2,0.15);
            }
            flipped=[]; canClick=true;
          },900);
        }
      }
    });
  });

  function loop(){
    ctx.fillStyle='#050010'; ctx.fillRect(0,0,W,H);
    // Grid bg
    ctx.fillStyle='rgba(191,0,255,0.05)';
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
      const x=padX+i*(CW+8), y=padY+j*(CH+8);
      ctx.strokeStyle='rgba(0,245,255,0.1)';
      ctx.strokeRect(x,y,CW,CH);
    }

    cards.forEach(c=>{
      if(c.matched){
        ctx.fillStyle='rgba(0,255,136,0.15)';
        ctx.fillRect(c.x,c.y,c.w,c.h);
        ctx.strokeStyle='var(--ng)';
        ctx.lineWidth=2; ctx.strokeRect(c.x,c.y,c.w,c.h);
        ctx.font=`${c.w*0.5}px serif`;
        ctx.textAlign='center';
        ctx.fillStyle='rgba(255,255,255,0.6)';
        ctx.fillText(c.emoji,c.x+c.w/2,c.y+c.h/2+c.w*0.17);
      } else if(c.revealed){
        ctx.fillStyle='rgba(0,245,255,0.1)';
        ctx.fillRect(c.x,c.y,c.w,c.h);
        ctx.strokeStyle='#00f5ff'; ctx.lineWidth=2;
        ctx.strokeRect(c.x,c.y,c.w,c.h);
        ctx.font=`${c.w*0.48}px serif`;
        ctx.textAlign='center';
        ctx.fillStyle='#fff';
        ctx.fillText(c.emoji,c.x+c.w/2,c.y+c.h/2+c.w*0.17);
      } else {
        // Back of card
        const g=ctx.createLinearGradient(c.x,c.y,c.x+c.w,c.y+c.h);
        g.addColorStop(0,'#0d0018'); g.addColorStop(1,'#1a0030');
        ctx.fillStyle=g; ctx.fillRect(c.x,c.y,c.w,c.h);
        ctx.strokeStyle='rgba(191,0,255,0.5)'; ctx.lineWidth=1.5;
        ctx.strokeRect(c.x,c.y,c.w,c.h);
        // ? mark
        ctx.font=`bold ${c.w*0.4}px monospace`;
        ctx.fillStyle='rgba(191,0,255,0.6)';
        ctx.textAlign='center';
        ctx.fillText('?',c.x+c.w/2,c.y+c.h/2+c.w*0.13);
      }
    });
    ctx.textAlign='left';

    // HUD
    ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,W,30);
    ctx.fillStyle='#00f5ff'; ctx.font='13px monospace';
    ctx.fillText(`Ходы: ${moves}`,10,20);
    ctx.fillText(`Пары: ${matched}/8`,160,20);

    if(won){
      ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ffee00'; ctx.font='bold 36px monospace'; ctx.textAlign='center';
      ctx.fillText('ПОБЕДА! 🏆',W/2,H/2-20);
      ctx.fillStyle='#00f5ff'; ctx.font='18px monospace';
      ctx.fillText(`За ${moves} ходов!`,W/2,H/2+25);
      ctx.textAlign='left';
    }

    mgRafId=requestAnimationFrame(loop);
  }
  mgRafId=requestAnimationFrame(loop);
}

// --- REFLEX GAME ---
function startReflexGame(canvas){
  const ctx=canvas.getContext('2d');
  const W=640,H=420;
  let pos=0,dir=1,speed=2,score=0,hits=0,misses=0,phase='running',result='';
  let zone={start:0.42,end:0.58};

  document.getElementById('mgame-ui').innerHTML='<div style="text-align:center;margin-top:10px;font-size:13px;color:rgba(255,255,255,0.5)">Нажми ПРОБЕЛ или кликни по экрану в нужный момент!</div>';

  function tryHit(){
    if(phase!=='running') return;
    const pct=pos/W;
    if(pct>=zone.start&&pct<=zone.end){
      score+=100; hits++;
      playSuccess();
      result='✅ ИДЕАЛЬНО!';
      // Make zone smaller
      const zw=zone.end-zone.start;
      zone.start=0.5-zw*0.4; zone.end=0.5+zw*0.4;
      speed+=0.5;
    } else {
      misses++;
      result='❌ ПРОМАХ!';
      playTone(150,'sawtooth',0.2,0.2);
    }
    document.getElementById('play-score').textContent=`Score: ${score} | Hits: ${hits}`;
    if(hits>=10||misses>=3){ phase='done'; }
  }

  canvas.addEventListener('click',tryHit);
  document.addEventListener('keydown',e=>{ if(e.code==='Space'&&currentGame==='reflex'){ e.preventDefault(); tryHit(); }});

  function loop(){
    ctx.fillStyle='#02000a'; ctx.fillRect(0,0,W,H);

    // Zone
    const zx=zone.start*W, zw=(zone.end-zone.start)*W;
    ctx.fillStyle='rgba(0,255,136,0.2)'; ctx.fillRect(zx,H/2-40,zw,80);
    ctx.strokeStyle='#00ff88'; ctx.lineWidth=2; ctx.strokeRect(zx,H/2-40,zw,80);
    ctx.fillStyle='rgba(0,255,136,0.8)'; ctx.font='12px monospace'; ctx.textAlign='center';
    ctx.fillText('ZONE',zx+zw/2,H/2-50);

    // Slider track
    ctx.fillStyle='rgba(255,255,255,0.1)'; ctx.fillRect(0,H/2-5,W,10);

    // Slider
    if(phase==='running'){
      pos+=dir*speed;
      if(pos>=W-10||pos<=10) dir*=-1;
    }
    const pct=pos/W;
    const inZone=pct>=zone.start&&pct<=zone.end;
    ctx.fillStyle=inZone?'#00ff88':'#00f5ff';
    ctx.shadowColor=inZone?'#00ff88':'#00f5ff';
    ctx.shadowBlur=20;
    ctx.fillRect(pos-8,H/2-20,16,40);
    ctx.shadowBlur=0;

    // Result flash
    if(result){
      ctx.fillStyle=result.startsWith('✅')?'#00ff88':'#ff0040';
      ctx.font='bold 28px monospace'; ctx.textAlign='center';
      ctx.globalAlpha=0.8;
      ctx.fillText(result,W/2,H/2-80);
      ctx.globalAlpha=1;
    }

    // HUD
    ctx.fillStyle='#fff'; ctx.font='bold 18px monospace'; ctx.textAlign='center';
    ctx.fillText(`Hits: ${hits}/10 | Misses: ${misses}/3`,W/2,40);

    // Speed indicator
    ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.font='12px monospace';
    ctx.fillText(`Speed: ${speed.toFixed(1)}x`,W/2,60);

    if(phase==='done'){
      ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillRect(0,0,W,H);
      ctx.font='bold 36px monospace'; ctx.textAlign='center';
      if(misses<3){
        ctx.fillStyle='#ffee00';
        ctx.fillText('РЕКОРД! 🏆',W/2,H/2-30);
      } else {
        ctx.fillStyle='#ff0040';
        ctx.fillText('ПРОВАЛ!',W/2,H/2-30);
      }
      ctx.fillStyle='#00f5ff'; ctx.font='20px monospace';
      ctx.fillText(`Итого: ${score} очков`,W/2,H/2+20);
      ctx.textAlign='left';
    } else {
      mgRafId=requestAnimationFrame(loop);
    }
  }
  mgRafId=requestAnimationFrame(loop);
}

// --- FIND ANIMATRONIC (JUMPSCARE) ---
function startFindDiffGame(canvas){
  const ctx=canvas.getContext('2d');
  const W=640,H=420;
  let frame=0,triggered=false;
  const scareTime=Math.floor(rand(180,360)); // 3-6 seconds

  function drawRoom(tick){
    ctx.fillStyle='#050005'; ctx.fillRect(0,0,W,H);
    // Left room
    drawCorridor(ctx,0,0,W/2,H,tick,false);
    // Right room
    drawCorridor(ctx,W/2,0,W/2,H,tick,true);
    // Divider
    ctx.strokeStyle='rgba(0,245,255,0.3)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(W/2,0); ctx.lineTo(W/2,H); ctx.stroke();

    // Labels
    ctx.font='12px monospace'; ctx.textAlign='center';
    ctx.fillStyle='rgba(0,245,255,0.6)';
    ctx.fillText('КОМНАТА A',W/4,20);
    ctx.fillText('КОМНАТА B',3*W/4,20);

    // Instruction
    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.font='11px monospace';
    ctx.fillText('Смотри внимательно на камеры...',W/2,H-15);
    ctx.textAlign='left';
  }

  function drawCorridor(ctx,x,y,w,h,tick,hasAnomaly){
    ctx.save();
    ctx.translate(x,y);
    // Wall
    ctx.fillStyle='#080008'; ctx.fillRect(0,0,w,h);
    // Perspective lines
    ctx.strokeStyle='rgba(100,0,100,0.3)'; ctx.lineWidth=1;
    for(let i=0;i<5;i++){
      ctx.beginPath();
      ctx.moveTo(0,i*h/4);
      ctx.lineTo(w/2,h/2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w,i*h/4);
      ctx.lineTo(w/2,h/2);
      ctx.stroke();
    }
    // Flickering light
    const fli=Math.sin(tick*0.08+(hasAnomaly?3:0))>0.7?0.05:0.3;
    ctx.fillStyle=`rgba(200,150,100,${fli})`;
    ctx.beginPath(); ctx.arc(w/2,15,12,0,Math.PI*2); ctx.fill();
    // Shadow cone
    ctx.fillStyle=`rgba(200,100,50,${fli*0.3})`;
    ctx.beginPath(); ctx.moveTo(w/2,15); ctx.lineTo(0,h); ctx.lineTo(w,h); ctx.closePath(); ctx.fill();
    // Red indicator lamp
    const blk=Math.floor(tick/30)%2;
    ctx.fillStyle=`rgba(255,0,0,${blk?0.9:0.1})`;
    ctx.beginPath(); ctx.arc(w-15,15,6,0,Math.PI*2); ctx.fill();
    // Anomaly (subtle, gets worse)
    if(hasAnomaly&&frame>60){
      const prog=Math.min(1,(frame-60)/120);
      // Shadow figure appears gradually
      ctx.fillStyle=`rgba(0,0,0,${prog*0.8})`;
      const sh=prog*0.6;
      ctx.fillRect(w*0.35,h*0.3,w*0.3,h*0.4*sh*2);
      // Eyes
      if(prog>0.5){
        const ep=Math.min(1,(prog-0.5)*2);
        ctx.fillStyle=`rgba(255,0,0,${ep})`;
        ctx.shadowColor='#ff0000'; ctx.shadowBlur=10;
        ctx.beginPath(); ctx.arc(w*0.42,h*0.45,4*ep,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(w*0.58,h*0.45,4*ep,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=0;
      }
    }
    // Glitch lines
    if(Math.random()<0.05){
      ctx.fillStyle='rgba(255,255,255,0.03)';
      ctx.fillRect(0,rand(0,h),w,rand(1,4));
    }
    ctx.restore();
  }

  function loop(){
    if(triggered) return;
    frame++;
    drawRoom(frame);
    // Glitch intensifies near scare
    if(frame>scareTime-60){
      if(Math.random()<0.15){
        ctx.fillStyle=`rgba(255,0,0,${rand(0.02,0.08)})`;
        ctx.fillRect(0,0,W,H);
      }
    }
    if(frame>=scareTime){
      triggered=true;
      triggerJumpscare();
      return;
    }
    mgRafId=requestAnimationFrame(loop);
  }
  mgRafId=requestAnimationFrame(loop);
}

// --- MAZE GAME ---
function startMazeGame(canvas){
  const ctx=canvas.getContext('2d');
  const W=640,H=420;
  const CELL=40;
  const cols=Math.floor((W-40)/CELL), rows=Math.floor((H-40)/CELL);
  const ox=20,oy=20;

  // Generate maze (recursive backtracking)
  const cells=[];
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) cells.push({r,c,walls:[1,1,1,1],visited:false});
  const idx=(r,c)=>r*cols+c;
  const dirs=[[0,-1,0,2],[1,0,1,3],[-1,0,0,2],[0,1,1,3]]; // [dr,dc,wallIdx,oppositeWall]
  // 0=top,1=right,2=bottom,3=left

  function genMaze(r,c){
    cells[idx(r,c)].visited=true;
    const order=[[0,-1,0,2],[0,1,2,0],[1,0,1,3],[-1,0,3,1]].sort(()=>Math.random()-0.5);
    for(const [dr,dc,w,ow] of order){
      const nr=r+dr, nc=c+dc;
      if(nr>=0&&nr<rows&&nc>=0&&nc<cols&&!cells[idx(nr,nc)].visited){
        cells[idx(r,c)].walls[w]=0;
        cells[idx(nr,nc)].walls[ow]=0;
        genMaze(nr,nc);
      }
    }
  }
  genMaze(0,0);

  let player={r:0,c:0};
  const goal={r:rows-1,c:cols-1};
  let won=false,glitchTimer=0,glitchActive=false,glitchLevel=0;

  function canMove(r,c,dir){
    if(r<0||r>=rows||c<0||c>=cols) return false;
    // 0=up,1=right,2=down,3=left
    return cells[idx(r,c)].walls[dir]===0;
  }

  function handleKey(e){
    if(won) return;
    let moved=false;
    if(e.key==='ArrowUp'||e.key==='w'||e.key==='W'){
      if(canMove(player.r,player.c,0)){ player.r--; moved=true; } e.preventDefault();
    } else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){
      if(canMove(player.r,player.c,1)){ player.c++; moved=true; } e.preventDefault();
    } else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S'){
      if(canMove(player.r,player.c,2)){ player.r++; moved=true; } e.preventDefault();
    } else if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){
      if(canMove(player.r,player.c,3)){ player.c--; moved=true; } e.preventDefault();
    }
    if(moved){
      playTone(300+player.r*10+player.c*5,'sine',0.05,0.05);
      if(player.r===goal.r&&player.c===goal.c){ won=true; playSuccess(); }
    }
  }
  document.addEventListener('keydown',handleKey);

  // Touch swipe
  let ts=null;
  canvas.addEventListener('touchstart',e=>{ ts={x:e.touches[0].clientX,y:e.touches[0].clientY}; });
  canvas.addEventListener('touchend',e=>{
    if(!ts) return;
    const dx=e.changedTouches[0].clientX-ts.x;
    const dy=e.changedTouches[0].clientY-ts.y;
    if(Math.abs(dx)>Math.abs(dy)){
      handleKey({key:dx>0?'ArrowRight':'ArrowLeft',preventDefault:()=>{}});
    } else {
      handleKey({key:dy>0?'ArrowDown':'ArrowUp',preventDefault:()=>{}});
    }
    ts=null;
  });

  let frame=0;
  function loop(){
    frame++;
    glitchTimer--;
    if(glitchTimer<=0){
      glitchActive=Math.random()<0.3;
      glitchTimer=Math.floor(rand(10,60));
      if(glitchActive) glitchLevel=rand(0.1,0.4);
    }

    // Background
    ctx.fillStyle='#030008'; ctx.fillRect(0,0,W,H);

    // Glitch effect
    if(glitchActive){
      ctx.fillStyle=`rgba(255,0,64,${glitchLevel*0.1})`;
      ctx.fillRect(0,rand(0,H),W,rand(2,8));
      if(Math.random()<0.3){
        ctx.drawImage(canvas,rand(-10,10),rand(-5,5));
      }
    }

    // Draw maze
    ctx.strokeStyle='rgba(0,245,255,0.7)';
    ctx.lineWidth=2;
    cells.forEach(cell=>{
      const x=ox+cell.c*CELL, y=oy+cell.r*CELL;
      if(cell.walls[0]){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+CELL,y); ctx.stroke(); }
      if(cell.walls[1]){ ctx.beginPath(); ctx.moveTo(x+CELL,y); ctx.lineTo(x+CELL,y+CELL); ctx.stroke(); }
      if(cell.walls[2]){ ctx.beginPath(); ctx.moveTo(x,y+CELL); ctx.lineTo(x+CELL,y+CELL); ctx.stroke(); }
      if(cell.walls[3]){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+CELL); ctx.stroke(); }
    });

    // Goal
    const gx=ox+goal.c*CELL,gy=oy+goal.r*CELL;
    ctx.fillStyle=`rgba(0,255,136,${0.3+Math.sin(frame*0.1)*0.2})`;
    ctx.fillRect(gx+5,gy+5,CELL-10,CELL-10);
    ctx.font='20px serif'; ctx.textAlign='center';
    ctx.fillText('🏁',gx+CELL/2,gy+CELL/2+7);

    // Player
    const px=ox+player.c*CELL, py=oy+player.r*CELL;
    ctx.fillStyle='#00f5ff';
    ctx.shadowColor='#00f5ff'; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.arc(px+CELL/2,py+CELL/2,CELL/2-6,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0;
    ctx.fillStyle='#fff'; ctx.font='16px serif';
    ctx.fillText('🚴',px+CELL/2,py+CELL/2+6);

    ctx.textAlign='left';

    // Instructions
    ctx.fillStyle='rgba(255,255,255,0.3)'; ctx.font='11px monospace';
    ctx.fillText('СТРЕЛКИ / WASD для движения',10,H-8);

    if(won){
      ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ffee00'; ctx.font='bold 36px monospace'; ctx.textAlign='center';
      ctx.fillText('ВЫХОД НАЙДЕН! 🎉',W/2,H/2-20);
      ctx.fillStyle='#00f5ff'; ctx.font='16px monospace';
      ctx.fillText('Ты прошёл глитч-лабиринт!',W/2,H/2+25);
      ctx.textAlign='left';
      document.removeEventListener('keydown',handleKey);
      return;
    }

    mgRafId=requestAnimationFrame(loop);
  }
  mgRafId=requestAnimationFrame(loop);
}

// ===== FINAL SECTION =====
function startFinal(){
  // Fireworks
  const fwCanvas=document.getElementById('fw-canvas');
  const fwCtx=fwCanvas.getContext('2d');
  fwCanvas.width=window.innerWidth; fwCanvas.height=window.innerHeight;
  window.addEventListener('resize',()=>{ fwCanvas.width=window.innerWidth; fwCanvas.height=window.innerHeight; });

  const fpCanvas=document.getElementById('final-particles');
  const fpCtx=fpCanvas.getContext('2d');
  fpCanvas.width=window.innerWidth; fpCanvas.height=window.innerHeight;

  const fireworks=[], particles=[], floaters=[];
  let frame=0;

  class Firework {
    constructor(){
      this.x=rand(window.innerWidth*0.2,window.innerWidth*0.8);
      this.ty=rand(window.innerHeight*0.1,window.innerHeight*0.4);
      this.y=window.innerHeight;
      this.speed=rand(8,14);
      this.exploded=false;
      this.parts=[];
      this.color=`hsl(${rand(0,360)},100%,60%)`;
    }
    update(){
      if(!this.exploded){
        this.y-=this.speed;
        if(this.y<=this.ty) this.explode();
      } else {
        this.parts.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=0.08; p.life--; p.alpha=p.life/p.maxLife; });
        this.parts=this.parts.filter(p=>p.life>0);
      }
    }
    explode(){
      this.exploded=true;
      const count=rand(60,100);
      for(let i=0;i<count;i++){
        const angle=Math.random()*Math.PI*2;
        const speed=rand(1,8);
        this.parts.push({
          x:this.x,y:this.y,
          vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
          life:rand(40,80),maxLife:80,alpha:1,
          color:this.color,size:rand(1.5,3.5)
        });
      }
      playCrowdCheer();
    }
    draw(ctx){
      if(!this.exploded){
        ctx.fillStyle=this.color;
        ctx.shadowColor=this.color; ctx.shadowBlur=8;
        ctx.beginPath(); ctx.arc(this.x,this.y,3,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=0;
      } else {
        this.parts.forEach(p=>{
          ctx.globalAlpha=p.alpha;
          ctx.fillStyle=p.color;
          ctx.shadowColor=p.color; ctx.shadowBlur=4;
          ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
          ctx.shadowBlur=0;
        });
        ctx.globalAlpha=1;
      }
    }
    done(){ return this.exploded&&this.parts.length===0; }
  }

  // Floating particles
  for(let i=0;i<60;i++){
    floaters.push({
      x:rand(0,fpCanvas.width),y:rand(0,fpCanvas.height),
      vx:rand(-0.5,0.5),vy:rand(-1,-0.3),
      size:rand(1,3),
      color:['#ffee00','#00f5ff','#bf00ff','#ff0040','#00ff88'][Math.floor(rand(0,5))],
      alpha:rand(0.3,0.8)
    });
  }

  function fwLoop(){
    fwCtx.fillStyle='rgba(5,0,8,0.15)';
    fwCtx.fillRect(0,0,fwCanvas.width,fwCanvas.height);

    frame++;
    if(frame%40===0&&fireworks.length<12){
      fireworks.push(new Firework());
    }
    fireworks.forEach(fw=>{ fw.update(); fw.draw(fwCtx); });
    fireworks.splice(0,fireworks.length,...fireworks.filter(fw=>!fw.done()));

    // Floating particles
    fpCtx.clearRect(0,0,fpCanvas.width,fpCanvas.height);
    floaters.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.y<-10) { p.y=fpCanvas.height+10; p.x=rand(0,fpCanvas.width); }
      if(p.x<0||p.x>fpCanvas.width) p.vx*=-1;
      fpCtx.globalAlpha=p.alpha*0.7;
      fpCtx.fillStyle=p.color;
      fpCtx.shadowColor=p.color; fpCtx.shadowBlur=6;
      fpCtx.beginPath(); fpCtx.arc(p.x,p.y,p.size,0,Math.PI*2); fpCtx.fill();
      fpCtx.shadowBlur=0;
    });
    fpCtx.globalAlpha=1;

    if(currentSection==='final') requestAnimationFrame(fwLoop);
  }
  requestAnimationFrame(fwLoop);

  // Animate HB letters
  const letters=document.querySelectorAll('.hb-text span');
  letters.forEach((l,i)=>{
    if(l.classList.contains('sp')) return;
    l.style.animationDelay=`${i*0.08}s`;
  });

  playCrowdCheer();
  setTimeout(playCrowdCheer,1500);
}

// ===== EASTER EGG: VHS TAPE =====
document.getElementById('vhs-tape').addEventListener('click',()=>{
  unlockAch('easter_egg');
  const modal=document.getElementById('secret-modal');
  modal.classList.remove('hidden');
  playSuccess();
  spawnConfetti();
});
document.getElementById('close-secret').addEventListener('click',()=>{
  document.getElementById('secret-modal').classList.add('hidden');
});

// ===== KONAMI CODE EASTER EGG =====
const KONAMI=[38,38,40,40,37,39,37,39,66,65];
let konamiIdx=0;
document.addEventListener('keydown',e=>{
  if(e.keyCode===KONAMI[konamiIdx]){ konamiIdx++; }
  else { konamiIdx=0; }
  if(konamiIdx===KONAMI.length){
    konamiIdx=0;
    spawnConfetti();
    unlockAch('easter_egg');
    playSuccess();
    shakeScreen(1,400);
    const flash=document.createElement('div');
    flash.style.cssText='position:fixed;inset:0;background:linear-gradient(135deg,rgba(0,245,255,0.2),rgba(191,0,255,0.2));z-index:9000;pointer-events:none;animation:none;transition:opacity 1s;';
    document.body.appendChild(flash);
    setTimeout(()=>{ flash.style.opacity='0'; setTimeout(()=>flash.remove(),1000); },500);
  }
});

// ===== RANDOM GLITCH EFFECT =====
setInterval(()=>{
  if(Math.random()<0.15){
    const overlay=document.createElement('div');
    overlay.style.cssText=`
      position:fixed;inset:0;pointer-events:none;z-index:8000;
      background:rgba(0,245,255,0.02);
      clip-path:polygon(0 ${rand(20,80)}%,100% ${rand(20,80)}%,100% ${rand(20,80)}%,0 ${rand(20,80)}%);
    `;
    document.body.appendChild(overlay);
    setTimeout(()=>overlay.remove(),80+Math.random()*150);
  }
},3000);

// Occasional chromatic aberration flash
setInterval(()=>{
  if(Math.random()<0.1&&document.getElementById('hero').style.display!=='none'){
    const app=document.getElementById('app');
    app.style.filter='hue-rotate(5deg)';
    setTimeout(()=>app.style.filter='',80);
  }
},4000);

// ===== RENDER ACHIEVEMENTS =====
renderAchievements();

// ===== INIT LOG =====
console.log('%c🎉 KAISER BIRTHDAY SITE LOADED!', 'color:#00f5ff;font-size:20px;font-weight:bold;text-shadow:0 0 10px #00f5ff;');
console.log('%cHappy Birthday Қайсар! 🚴🔥👑', 'color:#bf00ff;font-size:16px;');
console.log('%cEaster Eggs: Konami Code, VHS Tape...', 'color:#ffee00;font-size:12px;');
