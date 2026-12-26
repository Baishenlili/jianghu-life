'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  main = $('main'),
  root = $('#experience'),
  paint = $('#paint'),
  music = $('#music'),
  reduce = matchMedia('(prefers-reduced-motion:reduce)');
const pic = (name) => 'art/' + name + '.webp',
  photo = (id, small = false) => 'portraits/' + (small ? 's' : '') + id + '.webp';
const svg = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>',
  button = (action, label, cls = '', alt = '') =>
    '<button class="' +
    cls +
    '" data-go="' +
    action +
    '" ' +
    (alt ? 'aria-label="' + alt + '" title="' + alt + '"' : '') +
    '>' +
    label +
    '</button>';
const two = (i) => String(i).padStart(2, '0'),
  qimg = new Map();
function preload(src) {
  if (!qimg.has(src)) {
    const o = new Image();
    o.onerror = () => { if (!window.jhRetry?.(o)) qimg.delete(src) };
    o.src = src;
    qimg.set(src, o);
    window.jhWatch?.(o);
  }
  return qimg.get(src);
}
function readyImage(src){
 const image=preload(src);
 if(image.complete && image.naturalWidth)return Promise.resolve(image);
 return new Promise((resolve,reject)=>{
   function done(){cleanup();resolve(image)}
   function cleanup(){image.removeEventListener('load',done);image.removeEventListener('error',fail);clearTimeout(timer)}
   function fail(){if(!image.complete)return;cleanup();reject(Error('图片未载入'))}
   const timer=setTimeout(()=>{cleanup();reject(Error('图片超时'))},22000);
   image.addEventListener('load',done);image.addEventListener('error',fail);
 });
}
const paintingRequests = new WeakMap();
function setArtwork(el,src,property='background-image'){
 const ticket={};paintingRequests.set(el,ticket);
 const set=u=>el.style.setProperty(property,'url("'+u+'")');
 if(!window.jhRetry){set(src);return}
 set(src);
 readyImage(src).then(img=>{if(paintingRequests.get(el)===ticket&&img.naturalWidth)set(img.src)}).catch(()=>{});
}
let volume = 0.6,
  explicitMute = false,
  snd = new Set();
music.volume = volume * 0.76;
function audioUI() {
  let off = music.paused;
  $('#listen').setAttribute('aria-pressed', String(!off));
  $('#listen').title = $('#listen').ariaLabel = off ? '开启声音' : '静音';
  $('#reelAudio').textContent = explicitMute ? '静音' : '有声';
}
function play() {
  if (!explicitMute) music.play().catch(audioUI);
}
window.toggleAudio = function () {
  explicitMute = !music.paused;
  if (!explicitMute) {
    if (!volume) {
      volume = 0.6;
      $('#vol').value = 60;
      music.volume = 0.456;
    }
    play();
  } else {
    music.pause();
    snd.forEach((a) => a.pause());
    snd.clear();
  }
};
music.onplay = music.onpause = audioUI;
// Some small HTTP preview servers serve MP3 without byte ranges.
async function enableSeek() {
  if (
    !/^https?:/.test(music.src) ||
    !music.duration ||
    (music.seekable.length && music.seekable.end(0) > 0)
  )
    return;
  try {
    const url = music.src,
      r = await fetch(url);
    if (!r.ok) return;
    const blob = await r.blob();
    if (!blob.size || url !== music.src) return;
    const resume = !music.paused,
      pos = music.currentTime;
    music.src = URL.createObjectURL(blob);
    music.currentTime = pos;
    if (resume) play();
  } catch {}
}
if (music.readyState >= 3) enableSeek();
else music.addEventListener('canplay', enableSeek, { once: true });
audioUI();
$('#vol').oninput = (e) => {
  volume = e.target.value / 100;
  music.volume = volume * 0.76;
};
function sfx(k) {
  if (music.paused) return;
  let o = new Audio('sound/' + k + '.mp3');
  o.volume = volume * ({ jade: 0.43, swoop: 0.7, sword: 0.58, flip: 0.64 }[k] || 0.5);
  snd.add(o);
  o.onended = o.onerror = () => snd.delete(o);
  o.play().catch(o.onerror);
}
let land = '',
  wind = 'red',
  beat = 0,
  drawKey = '';
const layer = (src, c) => '<img alt="" draggable="false" class="' + c + '" src="' + src + '">';
function composition(bg, id, kind = '') {
  return (
    '<div class="scene ' +
    kind +
    ' bg-' +
    bg +
    '">' +
    layer(pic(bg), 'earth') +
    (id ? layer(pic('p' + id), 'lead id' + id) : '') +
    '</div>'
  );
}
function scene(bg, id, kind = '', type = 'veil') {
  land = bg;
  const key = bg + id + kind;
  wind =
    id === '1057'
      ? 'red'
      : bg === 'winter'
        ? 'snow'
        : bg === 'island' || bg === 'cliff'
          ? 'pink'
          : bg === 'border'
            ? 'fire'
            : bg === 'capital'
              ? 'light'
              : 'sun';
  if (key === drawKey) return;
  drawKey = key;
  let last = paint.lastElementChild;
  paint.insertAdjacentHTML('beforeend', composition(bg, id, kind));
  let now = paint.lastElementChild;
  if (last) {
    let anim =
      type === 'slit'
        ? [
            { clipPath: 'polygon(110% 0,110% 0,100% 100%,100% 100%)' },
            { clipPath: 'polygon(0 0,110% 0,100% 100%,-12% 100%)' },
          ]
        : [
            { opacity: 0, scale: 1.065 },
            { opacity: 1, scale: 1 },
          ];
    const t = reduce.matches ? 0 : type === 'cut' ? 0 : 780;
    now.animate(anim, { duration: t, easing: 'cubic-bezier(.16,.73,.17,1)' });
    setTimeout(() => last.remove(), t + 20);
  }
}
function sweep(k) {
  if (reduce.matches) return;
  const z = $('#curtain');
  z.className = '';
  void z.offsetWidth;
  z.className = k;
  beat = performance.now();
}
// A gust lifts the nearest petals. Three depth bands use different drag rates.
const air = $('#air'),
  ctx = air.getContext('2d'),
  rand = Math.random,
  tau = Math.PI * 2;
let W,
  H,
  xp = 0,
  yp = 0,
  px = 0,
  py = 0,
  then = 0;
const dust = Array.from({ length: 106 }, () => [rand(), rand(), rand(), rand() * tau]);
const leaves = Array.from({ length: 33 }, (_, i) => ({
  x: rand(),
  y: rand(),
  s: i < 4 ? 2 + rand() * 0.7 : 0.17 + rand() ** 2 * 1.1,
  a: rand() * tau,
  h: rand() * tau,
  v: rand() + 0.5,
}));
const petals = {};
for (let [k, d, l] of [
  ['pink', '#be6273', '#fff4dc'],
  ['red', '#78171c', '#ff6347'],
  ['snow', '#cde5f0', '#ffffff'],
  ['sun', '#97451a', '#f7be5d'],
]) {
  const a = (petals[k] = document.createElement('canvas'));
  a.width = 96;
  a.height = 64;
  let c = a.getContext('2d'),
    g = c.createLinearGradient(8, 50, 57, 0);
  g.addColorStop(0, d);
  g.addColorStop(0.6, l);
  g.addColorStop(1, d);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(4, 38);
  c.bezierCurveTo(22, 4, 53, 0, 90, 24);
  c.quadraticCurveTo(65, 26, 53, 49);
  c.quadraticCurveTo(27, 60, 4, 38);
  c.fill();
  c.beginPath();
  c.moveTo(4, 38);
  c.quadraticCurveTo(52, 45, 90, 24);
  c.strokeStyle = l;
  c.stroke();
}
const mist = document.createElement('canvas');
mist.width = 460;
mist.height = 120;
const fog = mist.getContext('2d');
for (let i = 0; i < 160; i++) {
  let x = 50 + rand() * 360,
    y = 36 + rand() * 44,
    r = 10 + rand() * 35,
    g = fog.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(205,219,224,.115)');
  g.addColorStop(1, 'rgba(186,183,218,0)');
  fog.fillStyle = g;
  fog.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function resize() {
  W = air.width = innerWidth;
  H = air.height = innerHeight;
}
resize();
addEventListener('resize', resize);
addEventListener('pointermove', (e) => {
  xp = e.clientX / W - 0.5;
  yp = e.clientY / H - 0.5;
});
function advance(t) {
  requestAnimationFrame(advance);
  if (document.hidden || t - then < 16) return;
  const step = Math.min(0.05, (t - then) / 1000);
  then = t;
  ctx.clearRect(0, 0, W, H);
  if (reduce.matches || document.querySelector('dialog[open]:not(#film)') || (film.open && !rolling)) {
    paint.style.transform = '';
    return;
  }
  const gust = Math.max(0, Math.min(1, (beat + 1450 - t) / 1450)) ** 2;
  px += (xp - px) * 0.05;
  py += (yp - py) * 0.05;
  const time = t / 1000;
  if (!['lands', 'martial'].includes(root.dataset.page))
    paint.style.transform =
      'translate3d(' +
      -px * W * 0.012 +
      'px,' +
      -py * H * 0.013 +
      'px,0) scale(' +
      (1.01 + Math.sin(time * 0.45) * 0.008) +
      ')';
  else paint.style.transform = '';
  if (land === 'atlas' && !film.open) return;
  if (!film.open && root.dataset.page === 'home') {
    const gold = ctx.createRadialGradient(0.9 * W, 0.33 * H, 0, 0.9 * W, 0.33 * H, 0.34 * W);
    gold.addColorStop(0, 'rgba(255,198,145,' + (0.05 + 0.05 * Math.sin(time * 0.65)) + ')');
    gold.addColorStop(1, 'rgba(255,177,119,0)');
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, W, H);
  }
  if (land === 'capital') {
    for (let i = 0; i < 19; i++) {
      const x = (dust[i][3] / tau) * W + 12 * Math.sin(time * 0.49 + i),
        y = H * (0.63 - ((time * 0.013 + dust[i][2]) % 0.67)),
        r = 1.7 + dust[i][2] * 3.3;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.18 * Math.sin(time * 1.55 + i));
      ctx.globalAlpha = Math.min(1, Math.max(0, (y / H) * 8));
      ctx.shadowColor = '#ff771a';
      ctx.shadowBlur = 9;
      ctx.fillStyle = '#e78b4c';
      ctx.fillRect(-r, -r * 1.42, r * 2, r * 2.74);
      ctx.fillStyle = '#ffe8a3';
      ctx.fillRect(-r * 0.65, 0.6 * r, 1.3 * r, 0.6 * r);
      ctx.restore();
    }
  }
  if (['peak', 'winter', 'cliff', 'valley', 'border'].includes(land)) {
    ctx.globalAlpha = 0.24;
    for (let i = 0; i < 3; i++)
      ctx.drawImage(
        mist,
        (((i * 0.65 + time * 0.022) % 1.95) - 0.9) * W,
        H * (0.48 + i * 0.12),
        W * 0.7,
        H * 0.27,
      );
  }
  let snow = wind === 'snow',
    fire = wind === 'fire',
    night = wind === 'light';
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = snow ? '#e6eeff' : fire ? '#ff660f' : '#ffce74';
  for (let d of dust) {
    const z = d[2],
      s = d[3],
      u = time + s;
    d[0] -= (0.006 + z * 0.012 + Math.cos(u) * 0.009 + gust * 0.15) * step;
    d[1] += step * (snow ? 0.05 : -0.032) * (z + 0.3);
    if (d[0] < -0.01) d[0] += 1.02;
    if (d[1] < -0.04) d[1] += 1.08;
    if (d[1] > 1.04) d[1] -= 1.08;
    const x = d[0] * W,
      y = d[1] * H + Math.sin(u * 0.82) * 18,
      r = 0.34 + z * z * (snow ? 1.65 : night ? 2.45 : 1.37);
    ctx.globalAlpha = (0.3 + 0.29 * Math.sin(u * 1.3)) * Math.min(1, 0.2 + d[1] * 1.4);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
    ctx.globalAlpha *= 0.15;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.45, 0, tau);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  if (petals[wind] && !snow) {
    for (let a of leaves) {
      let z = a.s;
      const u = time * a.v + a.h;
      a.x -= (0.018 + 0.035 * z + Math.sin(u) * 0.012 + gust * 0.38) * step;
      a.y += step * (0.021 + 0.04 * z + Math.sin(u * 1.75) * 0.026);
      if (a.y > 1.07 || a.x < -0.05) {
        a.y = rand() * 0.95 - 0.18;
        a.x = a.y < 0 ? rand() : 1.04;
      }
      const x = a.x * W,
        y = a.y * H + Math.cos(u * 1.7) * 15,
        r = (W < 650 ? 8 : 12) * z;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a.a + time * 1.1 + Math.sin(u) * 0.55);
      ctx.scale(1, 0.69 * Math.sin(u * 2.1) + 0.25);
      ctx.globalAlpha =
        (z > 1.7 ? 0.58 : 0.87) * Math.min(1, Math.abs(a.x - 0.76) * 6 + Math.abs(a.y - 0.32) * 2 + 0.05);
      if (z > 1.7) ctx.filter = 'blur(1.7px)';
      ctx.drawImage(petals[wind], -r, -r * 0.65, 2 * r, 1.3 * r);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}
requestAnimationFrame(advance);
// Short film. Each cut uses an independent shot and its own time base.
const film = $('#film'),
  seek = $('#seek'),
  cinema = $('#cinema');
let lastWind = '',
  lastLand = '',
  reelTime = 0,
  reference = 0,
  rolling = false,
  shot = -1,
  frameReq = 0,
  playingBefore = false,
  wasMuted = false;
function pose() {
  let t = reelTime,
    n = montage.findLastIndex((f) => f[0] <= t);
  if (n < 0) return;
  const [start, bg, id, title, kicker, style] = montage[n],
    end = montage[n + 1]?.[0] || 42,
    p = (t - start) / (end - start);
  if (n !== shot) {
    shot = n;
    cinema.innerHTML =
      style === 'many'
        ? '<div class="wall">' +
          ['1057', '0615', '0639', '0508', '0087']
            .map((x) => '<i>' + layer(pic('p' + x), '') + '</i>')
            .join('') +
          '</div>'
        : composition(bg, id, style);
    land = bg;
    wind =
      bg === 'winter'
        ? 'snow'
        : bg === 'border'
          ? 'fire'
          : bg === 'island'
            ? 'pink'
            : bg === 'peak'
              ? 'red'
              : 'sun';
    beat = performance.now();
    $('#captions').innerHTML =
      style === 'title'
        ? '<div class="filmSignature"><img src="art/title.webp" alt="江湖一生"><b>金庸群侠传</b></div>'
        : '<span>' + kicker + '</span><strong>' + title + '</strong>';
    film.dataset.shot = style;
    if (!reduce.matches && [7, 8, 11].includes(n))
      cinema.animate([{ filter: 'brightness(1.65)' }, { filter: 'brightness(1)' }], { duration: 400 });
    if (rolling && [5, 7, 8, 9].includes(n)) sfx(n === 7 ? 'sword' : 'swoop');
  }
  let focus = cinema.querySelector('.lead'),
    env = cinema.querySelector('.earth');
  if (!reduce.matches && style === 'many') {
    cinema.querySelectorAll('i').forEach((panel, j) => {
      const r = Math.min(1, Math.max(0, (p - j * 0.046) * 3.2));
      panel.style.translate = '0 ' + (1 - r) ** 3 * (j % 2 ? 105 : -105) + '%';
      panel.style.scale = String(1 + p * 0.046);
    });
  }
  if (!reduce.matches && env) {
    env.style.transform = 'scale(' + (1 + (n % 2 ? p : 1 - p) * 0.14) + ')';
    if (focus) focus.style.transform = 'scale(' + (1 + p * (style === 'near' ? 0.17 : 0.079)) + ')';
  }
  cinema.style.opacity = String(
    style === 'impact'
      ? 0.97
      : [4, 5, 6, 8, 9].includes(n)
        ? 1
        : Math.min(1, (end - t) * 8 + 0.08, (t - start) * 7 + 0.2),
  );
  let cap = $('#captions');
  if (style === 'title') {
    cap.querySelector('b').style.opacity = reduce.matches
      ? '1'
      : String(Math.max(0, Math.min(1, (p - 0.22) * 6)));
  }
  cap.style.opacity = Math.max(0, Math.min(1, (p - 0.07) * 5, (1 - p) * 6));
  cap.style.translate = reduce.matches ? '0' : '0 ' + (1 - p) * 14 + 'px';
  seek.value = t;
  $('#elapsed').textContent = '00:' + two(Math.floor(t));
}
function filmTick(t) {
  if (!rolling) return;
  reelTime = Math.min(42, Math.max(0, (t - reference) / 1000));
  pose();
  if (reelTime >= 42) {
    reelTime = 0;
    stopReel();
    act('close');
    return;
  }
  frameReq = requestAnimationFrame(filmTick);
}
function stopReel() {
  rolling = false;
  cancelAnimationFrame(frameReq);
  $('#pauseBtn').innerHTML = svg('play');
  $('#pauseBtn').ariaLabel = '继续播放';
  music.pause();
}
function roll() {
  rolling = true;
  reference = performance.now() - reelTime * 1000;
  $('#pauseBtn').innerHTML = svg('pause');
  $('#pauseBtn').ariaLabel = '暂停短片';
  play();
  frameReq = requestAnimationFrame(filmTick);
}
let beforeFilmTime=0;function project() {beforeFilmTime=music.currentTime;
  lastWind = wind;
  lastLand = land;
  $('#theatre').insertBefore(air, $('#captions'));
  playingBefore = !music.paused;
  wasMuted = explicitMute;
  reelTime = 0;
  shot = -1;
  music.currentTime = 0;
  film.showModal();
  audioUI();
  roll();
  pose();
}
function filmOff() {music.currentTime=beforeFilmTime;
  land = lastLand;
  wind = lastWind;
  root.insertBefore(air, main);
  cancelAnimationFrame(frameReq);
  rolling = false;
  cinema.innerHTML = '';
  if (explicitMute || (!playingBefore && !wasMuted)) music.pause();
  else play();
}
seek.oninput = () => {
  reelTime = +seek.value;
  reference = performance.now() - reelTime * 1000;
  music.currentTime = reelTime;
  pose();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && rolling) stopReel();
});
