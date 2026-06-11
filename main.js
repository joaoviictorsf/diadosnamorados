/* ═══════════════════════════════════════════════
   Duda & João Victor — Retrospectiva Dia dos Namorados
   main.js
═══════════════════════════════════════════════ */

/* ═══════════════════════════════
   AUDIO PLAYER
═══════════════════════════════ */
const audio       = document.getElementById('bg-audio');
const playBtn     = document.getElementById('play-btn');
const waveAnim    = document.getElementById('wave-anim');
const progressFill = document.getElementById('progress-fill');
const progressBar  = document.getElementById('progress-bar');
const timeCur     = document.getElementById('time-cur');
const timeTot     = document.getElementById('time-tot');

let playing = false, simTime = 0, simDur = 222, simInterval = null;

function fmt(s) {
  const m = Math.floor(s / 60), sc = Math.floor(s % 60);
  return `${m}:${sc.toString().padStart(2, '0')}`;
}

function setPlayState(s) {
  playing = s;
  playBtn.textContent = s ? '⏸' : '▶';
  playBtn.setAttribute('aria-label', s ? 'Pause' : 'Play');
  waveAnim.classList.toggle('paused', !s);
}

function updateProgress(cur, dur) {
  const pct = dur ? (cur / dur) * 100 : 0;
  progressFill.style.width = pct + '%';
  progressBar.setAttribute('aria-valuenow', Math.round(pct));
  timeCur.textContent = fmt(cur);
  timeTot.textContent = fmt(dur || simDur);
}

audio.addEventListener('loadedmetadata', () => { timeTot.textContent = fmt(audio.duration); });
audio.addEventListener('timeupdate', () => { updateProgress(audio.currentTime, audio.duration); });

function startSim() {
  stopSim();
  simInterval = setInterval(() => {
    simTime = (simTime + 1) % simDur;
    updateProgress(simTime, simDur);
  }, 1000);
}
function stopSim() { clearInterval(simInterval); }

playBtn.addEventListener('click', () => {
  const hasFile = audio.querySelectorAll('source').length > 0 || audio.src;
  if (hasFile) {
    playing ? audio.pause() : audio.play().catch(() => startSim());
  } else {
    playing ? stopSim() : startSim();
  }
  setPlayState(!playing);
});

progressBar.addEventListener('click', (e) => {
  const r = progressBar.getBoundingClientRect();
  const pct = (e.clientX - r.left) / r.width;
  if (audio.duration) audio.currentTime = pct * audio.duration;
  else simTime = Math.floor(pct * simDur);
});

// Autoplay on first interaction
window.addEventListener('click', function tryPlay() {
  if (!playing) {
    const hasFile = audio.querySelectorAll('source').length > 0 || audio.src;
    if (hasFile) {
      audio.play().then(() => setPlayState(true)).catch(() => { startSim(); setPlayState(true); });
    } else {
      startSim(); setPlayState(true);
    }
  }
  window.removeEventListener('click', tryPlay);
}, { once: true });



function loadAiPhoto(input) {
  if (!input.files[0]) return;
  const url = URL.createObjectURL(input.files[0]);
  const img = document.getElementById('ai-img');
  img.src = url;
  img.style.display = 'block';
  document.getElementById('ai-icon').style.display = 'none';
  document.getElementById('ai-hint').style.display = 'none';
}

function loadProfilePhoto(who, input) {
  if (!input.files[0]) return;
  const url = URL.createObjectURL(input.files[0]);
  if (who === 'duda') {
    const prev = document.getElementById('duda-preview');
    prev.src = url;
    prev.style.display = 'block';
    document.getElementById('duda-icon').style.display = 'none';
    const svgImg = document.getElementById('svg-duda-img');
    svgImg.setAttribute('href', url);
    document.getElementById('svg-duda-placeholder').style.display = 'none';
  } else {
    const prev = document.getElementById('jv-preview');
    prev.src = url;
    prev.style.display = 'block';
    document.getElementById('jv-icon').style.display = 'none';
    const svgImg = document.getElementById('svg-jv-img');
    svgImg.setAttribute('href', url);
    document.getElementById('svg-jv-placeholder').style.display = 'none';
  }
}



const revealEls = document.querySelectorAll('.reveal');
const revObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
revealEls.forEach(el => revObserver.observe(el));



const slides    = document.querySelectorAll('.slide');
const navDotsEl = document.getElementById('nav-dots');

slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', 'Ir para seção ' + (i + 1));
  dot.addEventListener('click', () => slides[i].scrollIntoView({ behavior: 'smooth' }));
  navDotsEl.appendChild(dot);
});

const dotObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const i = parseInt(e.target.dataset.section);
      document.querySelectorAll('.dot').forEach((d, j) => d.classList.toggle('active', j === i));
    }
  });
}, { threshold: 0.45 });
slides.forEach(s => dotObserver.observe(s));



const heartsContainer = document.getElementById('hearts-container');
const hEmojis = ['❤️', '💕', '💖', '💗', '💓', '✨', '🌹'];

function spawnHeart() {
  const el = document.createElement('div');
  el.className = 'heart-float';
  el.textContent = hEmojis[Math.floor(Math.random() * hEmojis.length)];
  el.style.left = (3 + Math.random() * 94) + 'vw';
  el.style.bottom = '-50px';
  el.style.animationDuration = (9 + Math.random() * 10) + 's';
  el.style.fontSize = (.7 + Math.random() * 1) + 'rem';
  heartsContainer.appendChild(el);
  setTimeout(() => el.remove(), 20000);
}
setInterval(spawnHeart, 3800);
spawnHeart();



const overlay   = document.getElementById('video-overlay');
const canvas    = document.getElementById('vo-canvas');
const ctx       = canvas.getContext('2d');
const voHeartsEl = document.getElementById('vo-hearts');
let voAF = null, voRunning = false;

// Scenes definition
const scenes = [
  { text: 'Você chegou sem avisar...',      sub: '',                              dur: 3200, g: ['#1a0010', '#0a0020'] },
  { text: 'E mudou tudo.',                  sub: '',                              dur: 2800, g: ['#200520', '#0d0b14'] },
  { text: 'Cada mensagem sua',              sub: 'era o melhor momento do meu dia.', dur: 3400, g: ['#1f0015', '#100020'] },
    { text: 'Cada jogo que jogamos juntos...',              sub: 'era o melhor momento do meu dia.', dur: 3400, g: ['#1f0015', '#100020'] },
  { text: 'A distância?',                   sub: 'Nunca sentiu tão pequena.',     dur: 3200, g: ['#150020', '#0d0014'] },
  { text: 'Porque você estava',             sub: 'sempre aqui.',                  dur: 3000, g: ['#2a0010', '#0d0b14'] },
  { text: '❤️',                             sub: '',                              dur: 2400, g: ['#1a0010', '#0d0b14'] },
  { text: 'Não sei se soa muito emocionado,',        sub: 'mas...',           dur: 4200, g: ['#200520', '#0a0a20'] },
  { text: 'Estou torcendo pra você',        sub: 'vir me ver <3',           dur: 4200, g: ['#200520', '#0a0a20'] },
  { text: 'Duda,',                          sub: 'você faz meus dias melhores.',  dur: 3400, g: ['#2d0015', '#0d0b14'] },
  { text: 'Te amo ❤️',                      sub: '',                              dur: 4000, g: ['#200010', '#0d0b14'] },
];

let sceneIdx = 0, sceneStart = 0, totalDur = 0;
scenes.forEach(s => totalDur += s.dur);

// Canvas hearts array
let cHearts = [];
setInterval(() => { if (voRunning) spawnCanvasHeart(); }, 600);

function spawnCanvasHeart() {
  cHearts.push({
    x:    Math.random() * canvas.width,
    y:    canvas.height + 30,
    size: 10 + Math.random() * 22,
    vx:   (Math.random() - .5) * .8,
    vy:   -(1.2 + Math.random() * 1.8),
    alpha: 1,
    char: [ '💕', '✨', '🌹'][Math.floor(Math.random() * 4)]
  });
}

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

function drawScene(scene, progress) {
  // Background gradient
  const grd = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grd.addColorStop(0, scene.g[0]);
  grd.addColorStop(1, scene.g[1]);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vignette
  const vig = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, canvas.width * .1,
    canvas.width / 2, canvas.height / 2, canvas.width * .75
  );
  vig.addColorStop(0, 'transparent');
  vig.addColorStop(1, 'rgba(0,0,0,.6)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fade in / out
  const fadeLen = 0.18;
  let alpha = 1;
  if (progress < fadeLen)       alpha = progress / fadeLen;
  else if (progress > 1 - fadeLen) alpha = (1 - progress) / fadeLen;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Main text
  const isHeart = scene.text === '❤️';
  if (isHeart) {
    ctx.font      = `${Math.min(canvas.width * .22, 120)}px serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FF4B6E';
    ctx.shadowColor = 'rgba(255,75,110,.8)';
    ctx.shadowBlur  = 40;
    ctx.fillText('❤', canvas.width / 2, canvas.height / 2 + 20);
  } else {
    const mainSize = Math.min(canvas.width * .07, 46);
    ctx.font      = `700 ${mainSize}px 'Playfair Display', serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(255,75,110,.6)';
    ctx.shadowBlur  = 20;
    wrapText(ctx, scene.text, canvas.width / 2, canvas.height * .42, canvas.width * .8, mainSize * 1.35);

    if (scene.sub) {
      ctx.shadowBlur = 0;
      ctx.font       = `300 ${Math.min(canvas.width * .04, 22)}px 'Inter', sans-serif`;
      ctx.fillStyle  = 'rgba(240,234,248,.7)';
      ctx.fillText(scene.sub, canvas.width / 2, canvas.height * .42 + mainSize * 2.2);
    }
  }
  ctx.restore();

  // Floating hearts on canvas
  ctx.save();
  cHearts = cHearts.filter(h => h.alpha > 0.02);
  cHearts.forEach(h => {
    h.x += h.vx; h.y += h.vy; h.alpha -= 0.006;
    ctx.globalAlpha = h.alpha;
    ctx.font        = `${h.size}px serif`;
    ctx.textAlign   = 'center';
    ctx.fillText(h.char, h.x, h.y);
  });
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  const lines = [];
  words.forEach(w => {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > maxW && line !== '') {
      lines.push(line.trim());
      line = w + ' ';
    } else { line = test; }
  });
  if (line.trim()) lines.push(line.trim());
  const startY = y - (lines.length - 1) * lineH / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, startY + i * lineH));
}

function voLoop(ts) {
  if (!voRunning) return;
  if (!sceneStart) sceneStart = ts;
  const elapsed = ts - sceneStart;

  let acc = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (elapsed < acc + scenes[i].dur) {
      sceneIdx = i;
      const progress = (elapsed - acc) / scenes[i].dur;
      drawScene(scenes[i], progress);
      break;
    }
    acc += scenes[i].dur;
    if (i === scenes.length - 1) {
      drawScene(scenes[i], 1);
      voRunning = false;
      return;
    }
  }
  voAF = requestAnimationFrame(voLoop);
}

function startVideo() {
  resizeCanvas();
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  voRunning = true; sceneStart = 0; cHearts = [];
  if (voAF) cancelAnimationFrame(voAF);
  voAF = requestAnimationFrame(voLoop);
  spawnVoHearts();
}

function stopVideo() {
  voRunning = false;
  overlay.classList.remove('active');
  document.body.style.overflow = '';
  if (voAF) cancelAnimationFrame(voAF);
  voHeartsEl.innerHTML = '';
}

// DOM floating hearts inside video overlay
function spawnVoHearts() {
  if (!voRunning) return;
  const h = document.createElement('div');
  h.className = 'vo-heart';
  h.textContent = ['❤️', '💕', '💖', '✨', '🌹'][Math.floor(Math.random() * 5)];
  h.style.left            = (Math.random() * 95) + 'vw';
  h.style.bottom          = '-40px';
  h.style.animationDuration = (4 + Math.random() * 6) + 's';
  h.style.animationDelay  = '0s';
  voHeartsEl.appendChild(h);
  setTimeout(() => { h.remove(); if (voRunning) spawnVoHearts(); }, 7000);
}

document.getElementById('open-video-btn').addEventListener('click', startVideo);
document.getElementById('vo-close-btn').addEventListener('click', stopVideo);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && voRunning) stopVideo(); });
window.addEventListener('resize', () => { if (voRunning) resizeCanvas(); });