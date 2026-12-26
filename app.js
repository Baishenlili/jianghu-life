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
const extras = [
  ['playbook', '江湖道'],
  ['life', '入世'],
];
const actions = chapters.map((c) => c[0]);
const ordered = [
  ...leads.map((c) => byId(c[0])),
  ...roster.filter((p) => !leads.some((c) => c[0] === p.id)),
];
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
nav.innerHTML = chapters.filter(c=>!["home","years","clans"].includes(c[0]))
  .concat([extras[0]])
  .map((c) => button(c[0], '<span>' + c[1] + '</span>'))
  .join('');
// 九卷 · 题签与主画联动
const tgChapters=chapters.concat(extras);
const tgViews=[
 ['peak','风雪起处，群侠入画。','开卷','从卷首开始'],
 ['capital','汴河上第一盏灯亮起时，渡口还等着一班船。','缘起','江湖与身世'],
 ['palm','把书翻到那一天，看看谁会从渡口走来。','往事','三百三十年'],
 ['river','沿江上溯，去城楼、渡口和山门之间寻路。','行旅','六境十九域'],
 ['p0639','一张面孔，一种命数。寻一位故人，读一段来路。','相逢','二百五十人'],
 ['wudang','从山门向里走，听各派说起自家的规矩。','师门','门派与势力'],
 ['vault','剑上有旧痕，书中有批注。每一件都有来处。','珍藏','六阁三百件'],
 ['dugu','一招如何破，一息如何运。走过十三关，才知习武难。','武道','招式与修行'],
 ['traveler','写下姓名、师承和所求，选一处山河落脚。','名帖','自创或扮演']
];
const tgMenu=$('#chapters');
tgMenu.innerHTML='<section class="tgPan" aria-hidden="true"></section><div class="tgMenu"><div class="tgMenuHeading"><img alt="江湖一生" src="'+pic('title')+'"><i></i><span>分卷目录</span></div><div class="tgShelves">'+tgChapters.map(([cmd,title],i)=>button(cmd,`<small>0${i+1}</small><b>${title}</b><em>${tgViews[i][3]}</em>${svg('arrow')}`)).join('')+'</div><div class="quickrow">'+button('lookup',svg('search')+'搜索')+button('protect','防剧透 · 开','coverSwitch')+button('guests','特殊嘉宾')+button('soundtrack',svg('audio')+'原声')+'</div></div>';
const tgLinks=[...tgMenu.querySelectorAll('.tgShelves button')];let tgActive=-1,tgRequest=0;
function tgSpread(i){
 if(i<0||i===tgActive)return;
 tgActive=i;let request=++tgRequest;
 const [image,sub,seal]=tgViews[i], pan=tgMenu.querySelector('.tgPan');
 tgLinks.forEach((a,j)=>a.classList.toggle('tgActive',i===j));
 let sheet=document.createElement('div');sheet.className='tgLeaf';sheet.innerHTML=`<img src="${pic(image)}" alt=""><div><small><i>${seal}</i> 江湖一生　／　${'壹贰叁肆伍陆柒捌玖'[i]}</small><h2>${tgChapters[i][1]}</h2><p>${sub}</p></div>`;
 const reveal=()=>{if(request!==tgRequest)return;let old=pan.lastElementChild;pan.append(sheet);if(old){if(reduce.matches)old.remove();else setTimeout(()=>old.remove(),620)}};
 if(!pan.children.length)reveal();else sheet.firstChild.decode().catch(()=>{}).then(reveal);
}
tgLinks.forEach((el,i)=>{el.onpointerenter=e=>{if(e.pointerType==='mouse')tgSpread(i)};el.onfocus=()=>tgSpread(i);
 el.onkeydown=e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?tgLinks.length-1:(i+(e.key==='ArrowDown'?1:-1)+tgLinks.length)%tgLinks.length;tgLinks[n].focus()}}});


function render(s) {
  main.innerHTML = s;
  main.focus({ preventScroll: true });
}
function openChapter(k, custom = false) {
  document.querySelector('.iToast')?.remove();
  const changed = page !== k;
  page = k;
  root.dataset.page = k;
  if (changed) {
    sfx(k === 'martial' ? 'sword' : 'swoop');
    sweep(k === 'cast' ? 'shutter' : k === 'lands' ? 'wash' : 'cut');
  }
  nav.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('active', b.dataset.go === ({years:'intro',clans:'cast'}[k]||k));
    if (b.dataset.go === ({years:'intro',clans:'cast'}[k]||k)) b.setAttribute('aria-current', 'page');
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
  if (k === 'lands') {
    scene('atlas', null, 'atlas', 'veil');
    render('');
    Ink.mount(main,"map");
  }
  if (k === 'cast') people();
  if (k === 'martial') {scene('vault',null,'','veil'); render(''); Ink.mount(main,'vault');}
  if (k === 'clans') factions();
}
function home() {
  render(
    '<section class="front"><h1><img src="art/title.webp" alt="江湖一生"><span>山水<br>无框</span></h1><div class="subtitle">十五部群侠故事 <i></i> 三百三十年大宋江湖</div>' +
      trim +
      '<div class="frontActions">' +
      button('intro', '纵览江湖', 'scarlet') +
      button('film', '<i>' + svg('play') + '</i>观看短片', 'watch') +
      '</div>'+button('guests','特殊嘉宾','guestEntry')+'</section><footer class="homeFoot"><div class="favorites">' +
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
      'profile:' + id,
      '<span>' + JH.role(p) + '</span><i></i><strong>' + p.name + '</strong>' + svg('arrow'),
      'signature',
      '查看' + p.name + '的生平与立绘',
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
      '<div class="duet">' +
      link(action, next) + (action==='years'?'':button('years','大宋历','storyAccess')) +
      button('anthology', '十五部群侠志' + svg('list'), 'link') +
      '</div>' +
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
      (id ? link('person:' + id, '人物　' + byId(id).name) : link('north', '山河　辽东雪岭')) +
      button('stories', svg('list') + '查阅全卷', 'storyAccess') +
      '</section><div class="yearNum"><strong>' +
      yr +
      '</strong> 年</div><div class="inkYears">'+round('prev')+'<span>第 '+two(year+1)+' 章　/　'+two(eras.length)+'</span>'+round('next')+button('intro','回江湖志','storyAccess')+'</div>',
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
      JH.role(p) +
      '</h3><div class="facts">' +
      [
        ['故里', p.origin],
        ['随身', p.item],
        ['性情', p.trait],
      ]
        .map((pair) => '<p><b>' + pair[0] + '</b><span>' + pair[1] + '</span></p>')
        .join('') +
      '</div>' +
      '<div class="duet">' +
      button('clans','门派录','storyAccess') + button('gallery', svg('grid') + '全部立绘 <small>250</small>', 'catalog') +
      button('profile:' + p.id, '生平与扮演' + svg('next'), 'storyAccess') +
      '</div>' +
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
    school === 0
      ? 'peak'
      : (school === 1 ? ['scroll', 'palm', 'steps'] : ['weapon', 'iron', 'jade'])[entry],
    null,
    '',
    'slit',
  );
  const wheel =
    '<div class="wheel" style="--rotation:' +
    (entry * 360) / 13 +
    'deg"><div class="plate"></div><div class="spokes">' +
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
        '关 ' +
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
    ' 关</small></div></div>';
  const desc = school === 0 ? curr[1] : curr[2],
    brow =
      school === 0
        ? '内家功候　／　十三关'
        : school === 1
          ? '天阶外功　／　' + curr[1]
          : '神兵宝物　／　' + curr[1];
  render(
    tabs(['武道十三关', '武学秘籍', '神兵利器', '奇珍异宝'], school, 'school', 'categories') +
      '<section class="content tactics">' +
      head(brow, curr[0], desc) +
      button('playbook', '玩法演示' + svg('next'), 'storyAccess') +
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
      (!$('#castEra').value ||
        JH.byHero[p.id].some((e) => e.volume === $('#castEra').value) ||
        JH.personEra(p.id) === $('#castEra').value) &&
      JH.matchHero(p, query),
  );
  $('#total').textContent = filtered.length + ' / 250';
  $('#results').innerHTML = filtered.length
    ? filtered
        .map((p) =>
          button(
            'profile:' + p.id,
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
$('#castEra').innerHTML += [...new Set(JH.events.map((e) => e.volume))]
  .map((v) => '<option>' + v + '</option>')
  .join('');
$('#query').oninput = $('#book').onchange = $('#castEra').onchange = findPeople;
function displayArt(dir = 0) {
  if (dir && viewer.dataset.person) {
    let i = ordered.findIndex((x) => x.id === viewer.dataset.person);
    viewer.dataset.person = ordered[(i + dir + 250) % 250].id;
  } else if (dir) shiftCast(dir);
  const p = byId(viewer.dataset.person || castId);
  $('#print').src = photo(p.id);
  $('#print').alt = p.name;
  $('#viewer figcaption').textContent = p.name + '　·　' + p.book;
  $('.original').classList.remove('zoom');
  if (!viewer.open) viewer.showModal();
}
function shiftCast(dir) {
  castId = ordered[(ordered.findIndex((p) => p.id === castId) + dir + ordered.length) % ordered.length].id;
  people();
}
function shift(dir) {
  if (page==='martial'||page==='lands') return Ink.turn(dir);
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
  
  if (page === 'cast') shiftCast(dir);
  if (page === 'clans') {
    if(clan+dir<0||clan+dir>=folioIds.length){fold(dir);if(dir<0)pickClan(folioIds.length-1)}else pickClan(clan+dir);
    $$('.banner')[clan].focus({ preventScroll: true });
  }

}
function act(cmd) {
  const [k, v] = cmd.split(':'),
    n = Number(v);
  if(k==='guests')return window.showGuests();if (k === 'protect') return JH.toggle();
  if(k==='fold')return fold(n);if(k==='source')return openAtlas({clan:folioIds[clan],tab:n});if(k==='seat')return Ink.record('clan',JH.clans[folioIds[clan]]);
  if(k==='faceFull'){const pid=folioFace[folioIds[clan]];if(pid)return viewSheet(photo(pid),byId(pid).name)}
  if(k==='allclans') return Ink.findFolio(id=>{const ix=folioOrder.indexOf(id);folio=Math.floor(ix/5);clan=ix%5;factions()});
  if (k === 'profile') return showPerson(v);
  if (
    k === 'lookup' ||
    k === 'stories' ||
    k === 'anthology' ||
    k === 'playbook' ||
    k === 'life' ||
    k === 'north'
  ) {
    if (directory.open) directory.close();
    play();
    sfx('flip');
    return {
      lookup: window.lookup,
      stories: () => window.showStories(),
      anthology: window.anthology,
      playbook: () => openMartial('play'),
      life: () => enterLife(),
      north: () => openAtlas({ place: '辽东雪岭' }),
    }[k]();
  }
  if (k === 'close') {
    const modal = document.activeElement.closest('dialog') || $('dialog[open]');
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
    if(k==='directory')tgSpread(Math.max(0,tgChapters.findIndex(c=>c[0]===page)));
    if (!directory.open) directory.showModal();
    return;
  }
  if (k === 'vprev' || k === 'vnext') return displayArt(k === 'vprev' ? -1 : 1);
  if (k === 'reset') {
    $('#query').value = '';
    $('#book').selectedIndex = $('#castEra').selectedIndex = 0;
    findPeople();
    return;
  }
  if (k === 'gallery') {
    if (!$('#results').children.length) findPeople();
    collection.showModal();
    if (innerWidth > 900) $('#query').focus();
    return;
  }
  if (k === 'fullArt') {
    delete viewer.dataset.person;
    return displayArt();
  }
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
  if (k === 'school' && n > 0) return openMartial(['', 'arts', 'weapon', 'treasure'][n]);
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
    f.scrollTo(
      a * e.target.clientWidth - f.clientWidth / 2,
      b * e.target.clientHeight - f.clientHeight / 2,
    );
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
    if (['martial','lands'].includes(page)&&Ink.back()) return;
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
    if (page==='clans'||['martial','lands'].includes(page) || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || $('dialog[open]'))
      return;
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
      if (
        (['lands','martial'].includes(page) && target === main) ||
        e.target.closest('input,.wheel,.zoom,.scale,.caststrip,.favorites') ||
        e.touches.length !== 1
      ) {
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
viewer.onclose = () => delete viewer.dataset.person;
let folio=0,folioIds=[];
const guilds=JH.atlas.groups,priority=[124,47,126,4,7,3,6,143,53,123];
const folioOrder=[...new Set([...priority,...guilds.flatMap((g,i)=>g.art!=null?[i]:[]),...guilds.map((_,i)=>i)])];
const totalFolios=Math.ceil(folioOrder.length/5),folioFace={"124": "0639", "47": "0105", "126": "0508", "4": "0087", "7": "0728", "3": "0134", "6": "0726", "143": "0721", "53": "0127", "123": "0487", "35": "1382", "20": "0161", "17": "0156", "33": "0157", "130": "0485", "133": "0551", "46": "0147", "50": "0104", "51": "0111", "55": "0861", "56": "0102", "65": "0214", "67": "0151", "89": "0249", "92": "0290", "95": "0328", "16": "0037", "0": "0026", "2": "0017", "1": "0019", "12": "0038", "44": "0044", "14": "1189", "15": "0063", "38": "0054", "74": "0204", "21": "0159", "23": "0066", "41": "0065", "18": "0160", "13": "0051", "42": "0047", "19": "0064", "34": "0088", "136": "0505", "57": "0107", "48": "0122", "58": "0093", "54": "0141", "49": "0120", "59": "0132", "73": "0207", "66": "0220", "77": "0203", "162": "0216", "68": "0219", "43": "0152", "75": "0205", "76": "0146", "80": "0185", "78": "0188", "79": "0190", "81": "0351", "83": "0363", "198": "0383", "84": "0395", "200": "0372", "86": "0366", "120": "0373", "85": "0376", "197": "0253", "90": "0295", "91": "0270", "93": "0303", "101": "0321", "99": "0318", "98": "0405", "97": "0316", "100": "0326", "102": "0262", "104": "0419", "96": "0322", "117": "1026", "103": "0433", "114": "0447", "110": "0439", "105": "0463", "112": "0465", "106": "0466", "107": "0428", "119": "0307", "88": "0374", "121": "0445", "142": "0615", "201": "0680", "128": "0484", "127": "0507", "129": "0493", "132": "0557", "45": "0483", "134": "0498", "131": "0495", "125": "0549", "141": "0624", "138": "0486", "139": "0597", "135": "0676", "137": "0666", "147": "0747", "157": "0717", "149": "0743", "151": "1067", "152": "0732", "159": "0719", "153": "0718", "155": "0488", "156": "0598", "69": "0217", "154": "0766", "158": "0716", "161": "0752", "150": "0751", "165": "0740", "181": "0790", "168": "0771", "175": "0739", "166": "0742", "163": "0774", "173": "0769", "170": "0418", "169": "0805", "176": "0778", "172": "0775", "177": "0787", "171": "0810", "167": "0804", "174": "0777", "178": "0781", "164": "0741", "180": "0786", "94": "0302", "82": "1021", "87": "0375", "140": "0553", "5": "0087", "24": "0066", "25": "0159", "31": "0156", "32": "0161", "36": "0159", "39": "0037", "40": "0066", "60": "0105", "62": "0127", "63": "0107", "64": "0104", "113": "0419", "115": "0419", "118": "0428", "144": "0721", "148": "0721", "160": "0719", "179": "0771", "182": "0787", "183": "0778", "187": "0771", "189": "0790", "191": "0786", "192": "0418", "194": "0087", "195": "0156", "196": "0428", "199": "0439", "202": "0790"},faceAnchor={"0639": 28, "0105": 52, "0508": 36, "0087": 40, "0728": 59, "0134": 49, "0726": 49, "0721": 47, "0127": 57, "0487": 43, "1382": 49, "0161": 54, "0156": 49, "0157": 52, "0485": 40, "0551": 49, "0147": 47, "0104": 47, "0111": 48, "0861": 39, "0102": 50, "0214": 44, "0151": 48, "0249": 49, "0290": 67, "0328": 56, "0037": 49, "0026": 45, "0017": 59, "0019": 54, "0038": 35, "0044": 57, "1189": 36, "0063": 57, "0054": 46, "0204": 49, "0159": 47, "0066": 44, "0065": 51, "0160": 49, "0051": 40, "0047": 39, "0064": 54, "0088": 40, "0505": 46, "0107": 50, "0122": 60, "0093": 55, "0141": 55, "0120": 51, "0132": 43, "0207": 38, "0220": 51, "0203": 58, "0216": 54, "0219": 41, "0152": 43, "0205": 51, "0146": 59, "0185": 63, "0188": 38, "0190": 56, "0351": 37, "0363": 43, "0383": 44, "0395": 51, "0372": 62, "0366": 59, "0373": 40, "0376": 62, "0253": 57, "0295": 39, "0270": 43, "0303": 38, "0321": 38, "0318": 36, "0405": 55, "0316": 57, "0326": 48, "0262": 47, "0419": 64, "0322": 53, "1026": 62, "0433": 50, "0447": 40, "0439": 53, "0463": 67, "0465": 42, "0466": 43, "0428": 43, "0307": 53, "0374": 65, "0445": 51, "0615": 36, "0680": 52, "0484": 72, "0507": 66, "0493": 41, "0557": 56, "0483": 46, "0498": 31, "0495": 47, "0549": 64, "0624": 50, "0486": 49, "0597": 58, "0676": 40, "0666": 47, "0747": 35, "0717": 62, "0743": 35, "1067": 39, "0732": 36, "0719": 49, "0718": 43, "0488": 67, "0598": 51, "0217": 53, "0766": 53, "0716": 57, "0752": 51, "0751": 41, "0740": 50, "0790": 50, "0771": 40, "0739": 54, "0742": 62, "0774": 49, "0769": 32, "0418": 67, "0805": 55, "0778": 36, "0775": 63, "0787": 49, "0810": 36, "0804": 55, "0777": 56, "0781": 47, "0741": 38, "0786": 48, "0302": 49, "1021": 56, "0375": 59, "0553": 41};
// Keep the first portrait, then use a different associated person or the branch landscape.
const shownFaces=new Set(Object.values(folioFace)), usedFaces=new Set();
for(const id of folioOrder){
 const face=folioFace[id];if(!face)continue;
 if(!usedFaces.has(face)){usedFaces.add(face);continue}
 const other=guilds[id].people.find(pid=>!shownFaces.has(pid)&&ROSTER.some(p=>p.id===pid));
 if(other){folioFace[id]=other;shownFaces.add(other);usedFaces.add(other)}else delete folioFace[id];
}
function fold(delta){folio=(folio+delta+totalFolios)%totalFolios;clan=0;factions();sfx('flip')}
function factions(){
 scene('scroll',null,'','veil');folioIds=folioOrder.slice(folio*5,folio*5+5);
 render(`<div class="fBook"><section class="fCopy"></section><div class="banners">${folioIds.map((id,i)=>{
 const face=folioFace[id],name=JH.clans[id];return `<button class="banner" data-go="clan:${i}" data-entry="${id}" style="--order:${i};--len:${name.length};--face:${faceAnchor[face]||50}%" aria-label="${name}"><img draggable="false" src="${face?photo(face):Ink.geo('clan',id)}" alt="${face?byId(face).name:name}"><i></i><span>${name}</span></button>`}).join('')}</div>
 <div class="fRail">${button('allclans',svg('search')+'查阅 · '+folioOrder.length+' 家')}<div>${button('fold:-1','‹　上卷')}<b>${String(folio+1).padStart(2,0)} <small>／ ${totalFolios}</small></b>${button('fold:1','下卷　›')}</div>${button('cast','群侠谱'+svg('arrow'))}</div></div>`);
 pickClan(Math.min(clan,folioIds.length-1));
 for(const [i,b] of $$('.banner').entries()){
  b.onpointerenter=e=>{if(e.pointerType==='mouse')b.wait=setTimeout(()=>{if(b.isConnected&&clan!==i){pickClan(i);sfx('flip')}},220)};
  b.onpointerleave=()=>clearTimeout(b.wait);b.onfocus=()=>pickClan(i);
 }
 const deck=$('.fBook');let finger;deck.ontouchstart=e=>{finger=e.touches[0];e.stopPropagation()};deck.ontouchend=e=>{e.stopPropagation();if(!finger)return;const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.7)fold(dx>0?-1:1);finger=null};
}
function pickClan(i){
 if(page!=='clans'||!$('.fCopy')||!Number.isInteger(i)||folioIds[i]==null)return;
 $('.fCopy').scrollTop=0;clan=i;const id=folioIds[i],g=guilds[id],face=folioFace[id],name=JH.clans[id];
 $$('.banner').forEach((b,n)=>{b.classList.toggle('on',n===i);b.ariaPressed=String(n===i)});
 swap('.fCopy',`<div class="fLabel">门派录　／　${g.kind}　·　${JH.places[g.anchor]}</div><h2 style="--len:${name.length}">${name}</h2><p>${g.intro}</p><div class="fLinks">${face?button('profile:'+face,byId(face).name+'　›'):button('seat','驻地风物　›')}${face?button('faceFull','赏全图'):''}${g.people.length?button('source:1','人物　'+(g.people.length+(id===4&&!g.people.includes('0087')?1:0))):''}</div><div class="fActions">${button('source:0','门派渊源')}${button('seat','门派地图　›')}</div>`);
}

JH.start();
const first = location.hash.slice(1);
openChapter(actions.includes(first) ? first : 'home');
if(first==='life')enterLife();
if(['play','practice','ranks'].includes(first)){openMartial('play',first==='play'?'初入江湖':'修炼破境');if(first==='ranks')Ink.ranks()}
if(first==='forge'){enterLife();document.querySelector('[data-life="create"]')?.click();document.querySelector('.lf-tabs [data-life="tab:3"]')?.click()}
setTimeout(() => {
  if(window.jhMedia?.library?.length)return;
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
    'scroll',
    'iron',
    'palm',
    'steps',
    'jade',
    'p0505',
    'p0771',
    'p0026',
  ])
    preload(pic(bg));
  for (let [id] of leads) preload(pic('p' + id));
}, 4000);
