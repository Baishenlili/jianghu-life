'use strict';
const roster = window.ROSTER,
  byId = (id) => roster.find((p) => p.id === id),
  nav = $('#nav'),
  collection = $('#collection'),
  directory = $('#directory'),
  viewer = $('#viewer');
let clan = 0;
let page = 'home',
  lead = 0,
  topic = 0,
  year = 0,
  place = -1,
  castId = '1057',
  school = 0,
  entry = 0,
  returnTo = null,
  filtered = roster,
  drag = null,
  resetTimer;
const actions = chapters.map((c) => c[0]);
const ordered = [...leads.map((c) => byId(c[0])), ...roster.filter((p) => !leads.some((c) => c[0] === p.id))];
const medallion = (id, action = 'person', on = false) =>
  button(
    action + ':' + id,
    '<img draggable="false" src="' +
      (leads.some((a) => a[0] === id) ? pic('t' + id) : photo(id, true)) +
      '" alt="">',
    'medal ' + (on ? 'on' : ''),
    byId(id).name,
  );
const link = (cmd, label) => button(cmd, label + svg('arrow'), 'link');
const round = (name, cmd = name) => button(cmd, svg(name), 'round', name === 'prev' ? '上一项' : '下一项');
const tabs = (a, n, cmd, cls = '') =>
  '<div class="switch ' +
  cls +
  '">' +
  a.map((v, i) => button(cmd + ':' + i, v, n === i ? 'on' : '')).join('') +
  '</div>';
const eyebrow = (s) => '<div class="brow">' + s + '</div>',
  trim = '<img class="trim" src="art/line.webp" alt="">';
const head = (label, title, body) => eyebrow(label) + '<h2>' + title + '</h2><p>' + body + '</p>';
const swap = (id, s) => {
  let elm = $(id);
  elm.innerHTML = s;
  if (!reduce.matches)
    elm.animate(
      [
        { opacity: 0.15, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' },
    );
};
nav.innerHTML = chapters.map((c) => button(c[0], '<span>' + c[1] + '</span>')).join('');
$('#chapters').innerHTML =
  '<img src="art/title.webp" class="mark" alt="江湖一生">' +
  chapters.map((c, i) => button(c[0], '<small>0' + (i + 1) + '</small>' + c[1] + svg('arrow'))).join('') +
  button('soundtrack', svg('audio') + '听原声', 'under');
function render(s) {
  main.innerHTML = s;
  main.focus({ preventScroll: true });
}
function openChapter(k, custom = false) {
  const changed = page !== k;
  page = k;
  root.dataset.page = k;
  if (changed) {
    sfx(k === 'martial' ? 'sword' : 'swoop');
    sweep(k === 'cast' ? 'shutter' : k === 'lands' ? 'wash' : 'cut');
  }
  nav.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('active', b.dataset.go === k);
    if (b.dataset.go === k) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  if (!custom) {
    returnTo = null;
    if (k === 'lands') place = -1;
  }
  if (location.hash !== '#' + k)
    try {
      history.replaceState(null, '', '#' + k);
    } catch {}
  main.ariaLabel = chapters.find((c) => c[0] === k)[1];
  if (k === 'home') home();
  if (k === 'intro') intro();
  if (k === 'years') clockPage();
  if (k === 'lands') mapPage();
  if (k === 'cast') people();
  if (k === 'martial') martial();
  if (k === 'clans') factions();
}
function home() {
  render(
    '<section class="front"><h1><img src="art/title.webp" alt="江湖一生"><span>山水<br>无框</span></h1><div class="subtitle">十五部群侠故事 <i></i> 三百三十年大宋江湖</div>' +
      trim +
      '<div class="frontActions">' +
      button('intro', '纵览江湖', 'scarlet') +
      button('film', '<i>' + svg('play') + '</i>观看短片', 'watch') +
      '</div></section><footer class="homeFoot"><div class="favorites">' +
      round('prev') +
      leads.map(([id], i) => medallion(id, 'feature', i === lead)).join('') +
      round('next') +
      '</div>' +
      button('intro', svg('down'), 'down', '下一卷') +
      '<div id="nameplate"></div></footer>',
  );
  feature(lead, true);
}
function feature(i, init = false) {
  lead = i;
  const [id, bg] = leads[i],
    p = byId(id);
  scene(bg, id, 'reveal', init ? 'veil' : 'slit');
  if (!init) {
    sfx('flip');
    beat = performance.now();
  }
  $$('.favorites .medal').forEach((b, j) => {
    b.classList.toggle('on', j === lead);
    b.ariaPressed = String(lead === j);
  });
  swap(
    '#nameplate',
    button(
      'person:' + id,
      '<span>' + p.role + '</span><i></i><strong>' + p.name + '</strong>' + svg('arrow'),
      'signature',
      '查看' + p.name + '的人物立绘',
    ),
  );
}
function intro() {
  const [bg, title, quote, body, next, action] = intros[topic];
  scene(bg, null, '', 'veil');
  render(
    '<section class="content intro">' +
      eyebrow('江湖一生　／　大宋群侠版') +
      '<h2>' +
      title +
      '</h2><h3>' +
      quote +
      '</h3><p>' +
      body +
      '</p>' +
      link(action, next) +
      '</section><div class="journey">' +
      intros
        .map((a, i) =>
          button('topic:' + i, '<small>' + two(i + 1) + '</small>' + a[1], i === topic ? 'on' : ''),
        )
        .join('') +
      '</div>' +
      button('film', '<i>' + svg('play') + '</i>观看短片', 'watch introPlay'),
  );
}
function clockPage() {
  const [yr, title, where, text, bg, id] = eras[year];
  scene(bg, id, 'dates', 'slit');
  render(
    '<section class="content era">' +
      eyebrow('大宋江湖历　／　' + where) +
      '<h2>' +
      title +
      '</h2><p>' +
      text +
      '</p>' +
      (id ? link('person:' + id, '人物　' + byId(id).name) : link('place:5', '山河　辽东雪岭')) +
      '</section><div class="yearNum"><strong>' +
      yr +
      '</strong> 年</div><div class="timeline"><div class="scale">' +
      eras
        .map(([y, t], i) =>
          button(
            'year:' + i,
            '<span>' + y + ' 年</span><i></i><small>' + t + '</small>',
            i === year ? 'on' : '',
          ),
        )
        .join('') +
      '</div><input type="range" value="' +
      year +
      '" min="0" max="7" aria-label="拖动浏览江湖历" aria-valuetext="大宋江湖历' +
      yr +
      '年"><small class="caption">序章与四代群侠　·　共 1,754 则故事</small></div>',
  );
  const scrub = $('.timeline input');
  scrub.oninput = () => {
    let v = +scrub.value;
    if (v === year) return;
    year = v;
    const [yr, t, w, d, b, id] = eras[v];
    scene(b, id, 'dates', 'veil');
    sfx('jade');
    swap(
      '.era',
      head('大宋江湖历　／　' + w, t, d) +
        (id ? link('person:' + id, '人物　' + byId(id).name) : link('place:5', '山河　辽东雪岭')),
    );
    $('.yearNum strong').textContent = yr;
    $$('.scale button').forEach((b, i) => b.classList.toggle('on', v === i));
    scrub.setAttribute('aria-valuetext', '大宋江湖历' + yr + '年');
  };
}
function mapPage() {
  root.classList.toggle('detail', place >= 0);
  if (place < 0) {
    scene('atlas', null, 'atlas', 'veil');
    render(
      '<div class="atlasTitle">' +
        eyebrow('山河舆图　／　六地选览') +
        '<h2>大宋山河</h2></div><div class="pins">' +
        places
          .map(
            ([name, , bg, x, y], i) =>
              '<button data-go="place:' +
              i +
              '" style="--x:' +
              x +
              '%;--y:' +
              y +
              '%;--i:' +
              i +
              '"><i></i><strong>' +
              name +
              '</strong><span class="postcard"><img alt="" src="' +
              pic(bg) +
              '"><small>' +
              places[i][1] +
              '</small></span></button>',
          )
          .join('') +
        '</div><div class="mapHint">' +
        svg('pin') +
        '点选地名，赏一方山水</div>',
    );
    return;
  }
  const [name, zone, bg, , , desc, l, cmd] = places[place];
  scene(bg, null, '', 'slit');
  render(
    '<section class="content region">' +
      head('山河图　／　' + zone, name, desc) +
      link(cmd, l) +
      '</section><footer class="foot">' +
      button('lands', svg('prev') + '返回舆图', 'under') +
      '<div>' +
      round('prev') +
      '<span>' +
      two(place + 1) +
      ' / 06</span>' +
      round('next') +
      '</div></footer>',
  );
}
function people() {
  const p = byId(castId),
    i = ordered.indexOf(p),
    strip = Array.from({ length: 7 }, (_, j) => ordered[(i - 3 + j + ordered.length) % ordered.length]);
  scene('peak', null, 'washed');
  render(
    '<div class="castBg" style="background-image:url(' +
      photo(p.id) +
      ')"></div><div class="portraitFrame">' +
      button(
        'fullArt',
        '<img alt="' +
          p.name +
          '立绘" draggable="false" src="' +
          photo(p.id) +
          '"><i>' +
          svg('enlarge') +
          '</i>',
        'portrait',
        '查看完整立绘',
      ) +
      '</div><section class="content bio">' +
      eyebrow('群侠谱　／　' + p.book) +
      '<h2>' +
      p.name +
      '</h2><h3>' +
      p.role +
      '</h3><div class="facts">' +
      [
        ['故里', p.origin],
        ['随身', p.item],
        ['性情', p.trait],
      ]
        .map((pair) => '<p><b>' + pair[0] + '</b><span>' + pair[1] + '</span></p>')
        .join('') +
      '</div>' +
      button('gallery', svg('grid') + '全部立绘 <small>250</small>', 'catalog') +
      '</section><footer class="castFoot">' +
      (returnTo
        ? button('resume', svg('prev') + '返回' + chapters.find((c) => c[0] === returnTo)[1], 'under')
        : '<small>群侠图录　·　' + String(i + 1).padStart(3, '0') + ' / 250</small>') +
      '<div class="caststrip">' +
      round('prev') +
      strip.map((o) => medallion(o.id, 'select', o === p)).join('') +
      round('next') +
      '</div></footer>',
  );
  preload(photo(strip[2].id));
  preload(photo(strip[4].id));
}
const artLists = [LEVELS, teachings, relics];
function martial() {
  const items = artLists[school],
    curr = items[entry];
  scene(
    school === 0 ? 'peak' : (school === 1 ? ['scroll', 'palm', 'steps'] : ['weapon', 'iron', 'jade'])[entry],
    null,
    '',
    'slit',
  );
  const wheel =
    '<div class="wheel"><div class="plate"></div><div class="spokes">' +
    LEVELS.map(([n], i) => {
      let angle = (i * Math.PI * 2) / 13;
      return (
        '<button style="left:' +
        (50 + 46 * Math.sin(angle)) +
        '%;top:' +
        (50 - 46 * Math.cos(angle)) +
        '%" data-go="entry:' +
        i +
        '" class="' +
        (i === entry ? 'on' : '') +
        '" aria-label="第' +
        (i + 1) +
        '境 ' +
        n +
        '">' +
        (i + 1) +
        '</button>'
      );
    }).join('') +
    '</div><div class="core"><img src="art/bird.webp" alt=""><strong>' +
    curr[0] +
    '</strong><small>第 ' +
    two(entry + 1) +
    ' 境</small></div></div>';
  const desc = school === 0 ? curr[1] : curr[2],
    brow =
      school === 0
        ? '内家功候　／　十三境'
        : school === 1
          ? '天阶外功　／　' + curr[1]
          : '神兵宝物　／　' + curr[1];
  render(
    tabs(['武道十三境', '武学秘籍', '神兵宝物'], school, 'school', 'categories') +
      '<section class="content tactics">' +
      head(brow, curr[0], desc) +
      (school === 1 ? link('person:' + curr[3], '人物　' + byId(curr[3]).name) : '') +
      '<div class="numbered">' +
      round('prev') +
      '<span>' +
      two(entry + 1) +
      '　/　' +
      two(items.length) +
      '</span>' +
      round('next') +
      '</div></section>' +
      (school === 0
        ? wheel
        : tabs(
            items.map((a) => a[0]),
            entry,
            'entry',
            'teachings',
          )),
  );
}
$('#book').innerHTML = ['全部作品', ...new Set(roster.map((p) => p.book))]
  .map((n) => '<option>' + n + '</option>')
  .join('');
function findPeople() {
  let query = $('#query').value.trim(),
    book = $('#book');
  filtered = roster.filter(
    (p) =>
      (book.selectedIndex === 0 || p.book === book.value) &&
      [p.name, p.origin, p.role, p.book].some((v) => v.includes(query)),
  );
  $('#total').textContent = filtered.length + ' / 250';
  $('#results').innerHTML = filtered.length
    ? filtered
        .map((p) =>
          button(
            'select:' + p.id,
            '<img loading="lazy" draggable="false" src="' +
              photo(p.id, true) +
              '" alt=""><span>' +
              p.name +
              '</span>',
            'mini',
          ),
        )
        .join('')
    : '<div class="none">未寻得此人' + button('reset', '清除筛选', 'under') + '</div>';
  $('#results').scrollTop = 0;
}
$('#query').oninput = $('#book').onchange = findPeople;
function displayArt(dir = 0) {
  if (dir) shiftCast(dir);
  const p = byId(castId);
  $('#print').src = photo(p.id);
  $('#print').alt = p.name;
  $('figcaption').textContent = p.name + '　·　' + p.book;
  $('.original').classList.remove('zoom');
  if (!viewer.open) viewer.showModal();
}
function shiftCast(dir) {
  castId = ordered[(ordered.findIndex((p) => p.id === castId) + dir + ordered.length) % ordered.length].id;
  people();
}
function shift(dir) {
  let cycle = (n, l) => (n + l + dir) % l;
  sfx('jade');
  if (page === 'home') feature(cycle(lead, leads.length));
  if (page === 'intro') {
    topic = cycle(topic, 3);
    intro();
  }
  if (page === 'years') {
    year = cycle(year, eras.length);
    clockPage();
  }
  if (page === 'lands') {
    place = place < 0 ? (dir > 0 ? 0 : 5) : cycle(place, places.length);
    mapPage();
  }
  if (page === 'cast') shiftCast(dir);
  if (page === 'clans') {
    pickClan(cycle(clan, clans.length));
    $('.banner')[clan].focus({ preventScroll: true });
  }
  if (page === 'martial') {
    entry = cycle(entry, artLists[school].length);
    martial();
  }
}
function act(cmd) {
  const [k, v] = cmd.split(':'),
    n = Number(v);
  if (k === 'close') {
    const modal = $('dialog[open]');
    if (modal) modal.close();
    return;
  }
  if (k === 'audio') {
    if (film.open && !rolling) {
      explicitMute = !explicitMute;
      $('#reelAudio').innerHTML = explicitMute ? '静音' : '有声';
      return;
    }
    return toggleAudio();
  }
  if (k === 'film') return project();
  if (k === 'pause') return rolling ? stopReel() : roll();
  if (k === 'full') {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => {});
    return;
  }
  if (k === 'directory' || k === 'soundtrack') {
    $('#chapters').hidden = k !== 'directory';
    $('#soundtrack').hidden = k === 'directory';
    if (!directory.open) directory.showModal();
    return;
  }
  if (k === 'vprev' || k === 'vnext') return displayArt(k === 'vprev' ? -1 : 1);
  if (k === 'reset') {
    $('#query').value = '';
    $('#book').selectedIndex = 0;
    findPeople();
    return;
  }
  if (k === 'gallery') {
    if (!$('#results').children.length) findPeople();
    collection.showModal();
    if (innerWidth > 900) $('#query').focus();
    return;
  }
  if (k === 'fullArt') return displayArt();
  if (collection.open) collection.close();
  if (directory.open) directory.close();
  play();
  if (actions.includes(k)) return openChapter(k);
  if (k === 'next' || k === 'prev') return shift(k === 'next' ? 1 : -1);
  if (k === 'feature') return feature(leads.findIndex((a) => a[0] === v));
  if (k === 'person') {
    returnTo = page;
    castId = v;
    return openChapter('cast', true);
  }
  if (k === 'resume') {
    let back = returnTo;
    returnTo = null;
    return openChapter(back, true);
  }
  sfx(k === 'place' ? 'swoop' : k === 'select' ? 'flip' : 'jade');
  if (k === 'select') {
    castId = v;
    people();
  }
  if (k === 'place') {
    place = n;
    openChapter('lands', true);
  }
  if (k === 'year') {
    year = n;
    openChapter('years', true);
  }
  if (k === 'topic') {
    topic = n;
    intro();
  }
  if (k === 'clan') return pickClan(n);
  if (k === 'school') {
    school = n;
    entry = 0;
    if (school === 2) sfx('sword');
    martial();
  }
  if (k === 'entry') {
    entry = n;
    martial();
  }
}
if (!document.fullscreenEnabled) $('#expand').hidden = true;
document.addEventListener(
  'fullscreenchange',
  () => ($('#expand').ariaLabel = $('#expand').title = document.fullscreenElement ? '退出全屏' : '全屏'),
);
film.addEventListener('close', filmOff);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) {
    e.preventDefault();
    act(b.dataset.go);
    return;
  }
  if (e.target === directory) directory.close();
  if (e.target === $('#print')) {
    const f = $('.original'),
      a = e.offsetX / e.target.clientWidth,
      b = e.offsetY / e.target.clientHeight;
    f.classList.toggle('zoom');
    f.scrollTo(a * e.target.clientWidth - f.clientWidth / 2, b * e.target.clientHeight - f.clientHeight / 2);
  }
  if (e.target === cinema || e.target.closest('#cinema')) act('pause');
});
function pageStep(dir) {
  let target = actions[actions.indexOf(page) + dir];
  if (target) openChapter(target);
}
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('input,select,[role=slider]')) return;
  let dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (film.open) {
    if (e.key === ' ') {
      e.preventDefault();
      act('pause');
    }
    if (dir) {
      seek.value = reelTime + dir * 4;
      seek.oninput();
    }
    return;
  }
  if (viewer.open && dir) return displayArt(dir);
  if ($('dialog[open]')) return;
  if (e.key === 'Escape') {
    if (page === 'home') act('directory');
    else if (page === 'cast' && returnTo) act('resume');
    else if (page === 'lands' && place >= 0) act('lands');
    else act('home');
    return;
  }
  if (dir) {
    e.preventDefault();
    shift(dir);
  }
  if (['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    pageStep(e.key.endsWith('Down') ? 1 : -1);
  }
  if (e.key === 'Enter' && e.target === main) main.querySelector('button')?.click();
});
let lastWheel = 0,
  amount = 0;
root.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || $('dialog[open]')) return;
    let now = performance.now();
    if (now - lastWheel < 900) return;
    amount += e.deltaY;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => (amount = 0), 200);
    if (Math.abs(amount) > 56) {
      pageStep(Math.sign(amount));
      amount = 0;
      lastWheel = now;
    }
  },
  { passive: true },
);
for (const target of [main, viewer]) {
  target.addEventListener(
    'touchstart',
    (e) => {
      if (e.target.closest('input,.zoom,.scale,.caststrip,.favorites') || e.touches.length !== 1) {
        drag = null;
        return;
      }
      drag = e.touches[0];
    },
    { passive: true },
  );
  target.addEventListener(
    'touchend',
    (e) => {
      if (!drag) return;
      let dx = e.changedTouches[0].clientX - drag.clientX,
        dy = e.changedTouches[0].clientY - drag.clientY;
      drag = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 55) return;
      if (Math.abs(dx) > Math.abs(dy)) viewer.open ? displayArt(-Math.sign(dx)) : shift(-Math.sign(dx));
      else if (!viewer.open) pageStep(-Math.sign(dy));
    },
    { passive: true },
  );
}
const first = location.hash.slice(1);
openChapter(actions.includes(first) ? first : 'home');
setTimeout(() => {
  for (const bg of [
    'capital',
    'atlas',
    'valley',
    'peak',
    'winter',
    'island',
    'cliff',
    'border',
    'weapon',
    'scroll', 'iron', 'palm', 'steps', 'jade', 'p0505', 'p0771', 'p0026',
  ])
    preload(pic(bg));
  for (let [id] of leads) preload(pic('p' + id));
}, 800);
function factions() {
  scene('scroll', null, '', 'veil');
  render(
    '<section class="content clanCopy"></section><div class="banners">' +
      clans
        .map(
          ([name, region, id], i) =>
            '<button class="banner" data-go="clan:' +
            i +
            '" style="--order:' +
            i +
            '"><img src="' +
            photo(id) +
            '" alt="' +
            byId(id).name +
            '"><i></i><span>' +
            name +
            '</span></button>',
        )
        .join('') +
      '</div><footer class="clanFoot">' +
      link('martial', '研习武学') +
      '</footer>',
  );
  pickClan(clan);
  for (const [i, b] of $$('.banner').entries()) {
    b.onpointerenter = (e) => {
      if (e.pointerType === 'mouse')
        b.wait = setTimeout(() => {
          if (clan !== i) {
            pickClan(i);
            sfx('flip');
          }
        }, 160);
    };
    b.onpointerleave = () => clearTimeout(b.wait);
    b.onfocus = () => pickClan(i);
  }
}
function pickClan(i) {
  clan = i;
  if (page !== 'clans') return;
  const [title, region, id, about, ...others] = clans[i];
  $$('.banner').forEach((b, n) => {
    b.classList.toggle('on', n === i);
    b.ariaPressed = String(n === i);
  });
  swap(
    '.clanCopy',
    head('门派录　／　' + region, title, about) +
      '<div class="associates">' +
      [id, ...others].map((x) => button('person:' + x, byId(x).name)).join('') +
      '</div>',
  );
}
