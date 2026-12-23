(function createHall(nested) {
  'use strict';
  const data = JH.martial,
    lab = data.labs,
    books = data.play;
  const names = { play: '玩法特色', arts: '武学', weapon: '兵器', treasure: '宝物' };
  const hall = document.createElement('dialog');
  if (!nested) hall.id = 'mHall';
  hall.className = 'martialHall';
  hall.setAttribute('aria-label', '玩法特色与武道阁');
  document.body.append(hall);
  const el = (selector) => hall.querySelector(selector);
  const btn = (key, label, on = false) =>
    '<button type="button" data-m="' +
    key +
    '"' +
    (on ? ' aria-current="true"' : '') +
    '>' +
    label +
    '</button>';
  const num = (n) => String(n + 1).padStart(2, '0');
  const cn = '一二三四五六七八九十';
  let shelf = 'play',
    chapter = 0,
    slide = 0,
    choices = {},
    active = null,
    hits = [],
    reveal = false,
    returnPage = false;
  const frame = () => {
    hall.innerHTML =
      '<div class="mhTop"><b>江湖一生</b>' +
      Object.entries(names)
        .map(([key, v]) => btn('tab:' + key, v, shelf === key))
        .join('') +
      btn('close', '<span aria-label="关闭">×</span>') +
      '</div><div class="mhStage"></div>';
  };
  function scene(key, index) {
    const local = 'gallery/' + key + '-' + index + '.webp';
    const path = JH.art?.(key, index) || local,
      root = el('.mhStage');
    if (root.dataset.path === path) return;
    root.dataset.path = path;
    const image = new Image();
    image.className = 'mhArt';
    image.alt = '';
    image.onload = () => {
      if (root.dataset.path !== path || !root.isConnected) return;
      const old = root.querySelector('.mhArt');
      root.append(image);
      if (old) setTimeout(() => old.remove(), 770);
    };
    image.onerror = () => {
      if (window.jhRetry?.(image)) return;
      image.onerror = null;
      image.src = key === 'play' ? 'art/valley.webp' : 'art/weapon.webp';
    };
    image.src = path;
  }
  function labContent() {
    const a = choices.a || 0,
      b = choices.b || 0;
    const row = (items, heading = '', group = 'a') =>
      '<div class="mhRow">' +
      (heading ? '<small>' + heading + '</small>' : '') +
      items.map((v, i) => btn(group + ':' + i, v, i === (choices[group] || 0))).join('') +
      '</div>';
    const readout = (value) => '<div class="mhRead" aria-live="polite">' + value + '</div>';
    switch (chapter + '-' + slide) {
      case '0-0':
        return row(['汴京市井', '吴越旧渡', '终南山']) + readout(lab.origins[a]);
      case '1-0': {
        const years = lab.years.map((id) => JH.events.find((e) => e.id === id));
        return (
          row(
            years.map((e) => e.year + '年'),
            '吴越旧渡',
          ) + readout(years[a].intro)
        );
      }
      case '1-2':
        return row(['亲历', '听闻', '错过']) + readout(lab.rumors[a]);
      case '2-1':
        return row(['见招', '得谱', '练成', '传授']) + readout(lab.skills[a]);
      case '3-1':
        return (
          row(['黄阶', '玄阶', '地阶', '天阶']) +
          readout(lab.books[a]) +
          '<div class="mhSteps">' +
          Array.from({ length: 12 }, (_, i) => btn('b:' + i, i + 1, i <= b)).join('') +
          '</div>' +
          readout(
            '主修第 ' +
              (b + 1) +
              ' 重　催劲伤敌，心劲另加 <b>' +
              [2, 4, 6, 8][Math.floor((b + 1) / 4)] +
              '</b> 点。以基础内息为例。',
          )
        );
      case '4-0':
        return (
          row(['首关', '中关', '末关'], '十二正经') +
          '<div class="mhSteps">' +
          lab.pulses.map((v, i) => btn('b:' + i, v, i <= b)).join('') +
          '</div>' +
          readout('循经次序　' + lab.pulses[b] + '经 · 已行 <b>' + (12 * a + b + 1) + '</b> / 36 格')
        );
      case '4-1':
        return row(['主书', '正经', '丹田', '验关', '服丹'], '通脉') + readout(lab.gates[a]);
      case '5-2':
        return row(['防身', '擒拿', '追逃', '兵器']) + readout(lab.conflict[a]);
      case '6-2':
        return row(['随身', '寄存', '盘缠', '信物']) + readout(lab.coins[a]);
      case '3-2':
        return (
          row(['黄阶', '玄阶', '地阶', '天阶']) +
          readout(
            ['入门', '小成', '大成', '圆满']
              .map((v, i) => v + ' <b>' + lab.training[a][i] + '</b> 日')
              .join('　'),
          )
        );
      case '4-2':
        return (
          row(lab.cultivation.map((v) => v[0])) +
          readout(
            '第 ' +
              (a + 1) +
              ' 关　' +
              lab.cultivation[a][1] +
              '　标准寿限 <b>' +
              lab.cultivation[a][2] +
              '</b> 岁',
          )
        );
      case '5-0': {
        const rate = 50 + [0, 10, b ? 16 : -4, -10][a] - 10 * b;
        return (
          row(['常攻', '催劲'], '对手', 'b') +
          row(['常攻', '催劲', '留反', '调息'], '我方') +
          readout(
            (a === 3 ? '守住来招' : '本轮胜算') +
              ' <b>' +
              rate +
              '%</b>　' +
              ['耗一体', '耗三内、三体', '耗一体，善制催劲', '回四体，不主动伤敌'][a] +
              '<i style="--rate:' +
              rate +
              '%"></i>',
          )
        );
      }
      case '5-1':
        return row(['阴', '阳', '中正', '兼济', '异种']) + readout(lab.energy[a]);
      case '6-0':
        return row(lab.attire.map((v) => v[0])) + readout(lab.attire[a][1]);
      case '6-1':
        return row(['晓云衣', '沉霞袍']) + readout(lab.armor[a]);
      case '7-1': {
        const t = [0, 1, 2, 12, 36][a];
        return (
          row(['起初', '一时辰', '两时辰', '一日', '三日']) +
          readout(
            '气血 <b>' +
              (100 + 17 * Math.floor(t / 12)) +
              '</b>/170　内力 <b>' +
              Math.min(7, 1 + 3 * t) +
              '</b>/7　体力 <b>' +
              Math.min(10, 2 + t * 5) +
              '</b>/10',
          )
        );
      }
      default:
        return '';
    }
  }
  function readPage() {
    const stage = el('.mhStage'),
      article = books[chapter],
      part = article.slides[slide];
    choices = {};
    if (!el('.mhPage')) stage.innerHTML = '<section class="mhPage"></section><div class="mhFooter"></div>';
    scene('play', part[5] ?? article.art);
    const page = el('.mhPage');
    page.innerHTML =
      '<div class="mhCopy"><div class="mhSeal">第' +
      cn[chapter] +
      '篇　' +
      article.name +
      '</div><h2>' +
      article.title +
      '</h2><div class="mhTags">' +
      article.slides.map((s, i) => btn('slide:' + i, s[0], i === slide)).join('') +
      '</div><p>' +
      part[1] +
      '</p><p>' +
      part[2] +
      '</p><div class="mhLab">' +
      labContent() +
      '</div><div class="mhActions">' +
      btn('jump', part[3] + '　›') +
      btn('prev', '‹　上页') +
      btn('next', slide === article.slides.length - 1 ? '下篇　›' : '下页　›') +
      '</div></div>';
    page.scrollTop = 0;
    el('.mhFooter').innerHTML = books
      .map((c, i) => btn('chapter:' + i, '<small>' + num(i) + '</small>' + c.name, chapter === i))
      .join('');
    const foot = el('.mhFooter'),
      cur = foot.querySelector('[aria-current]');
    foot.scrollLeft = cur.offsetLeft - (foot.clientWidth - cur.offsetWidth) / 2;
  }
  function browse() {
    const corpus = data[shelf];
    const select = (field, word) =>
      '<select aria-label="' +
      word +
      '" class="mh' +
      field +
      '"><option value="">' +
      word +
      '</option>' +
      (field === 'school'
        ? Object.keys(data.schools)
        : [...new Set(corpus.map((t) => t[field]).filter(Boolean))]
      )
        .map((v) => '<option>' + v + '</option>')
        .join('') +
      '</select>';
    el('.mhStage').innerHTML =
      '<section class="mhBrowse"><aside><div class="mhFilter"><input type="search" aria-label="检索名称" placeholder="检索' +
      names[shelf] +
      '…">' +
      select('book', '全部原著') +
      select('kind', '全部类别') +
      (shelf === 'arts' ? select('grade', '全部品阶') + select('school', '全部门派') : '') +
      '</div><div class="mhCount"></div><div class="mhResults"></div></aside><div class="mhDetail"></div></section>';
    filter();
  }
  function filter() {
    const query = el('input').value.trim(),
      book = el('.mhbook').value,
      kind = el('.mhkind').value;
    const grade = el('.mhgrade')?.value,
      school = el('.mhschool')?.value;
    hits = data[shelf].filter(
      (t, i) =>
        (!grade || t.grade === grade) &&
        (!school || data.schools[school].includes(i)) &&
        (!book || t.book === book) &&
        (!kind || t.kind === kind) &&
        t.name.includes(query),
    );
    if (!hits.includes(active)) active = hits[0];
    el('.mhCount').textContent = names[shelf] + '录　' + hits.length + ' / ' + data[shelf].length;
    el('.mhResults').innerHTML = hits
      .map((v, i) =>
        btn(
          'entry:' + i,
          '<small>' + num(i) + '</small><span>' + v.name + '</span><small>' + v.kind + '</small>',
        ),
      )
      .join('');
    detail();
  }
  function detail() {
    const pane = el('.mhDetail');
    if (!active) {
      pane.innerHTML = '<article>此处未收录相关条目。' + btn('clear', '清空筛选') + '</article>';
      return;
    }
    const i = hits.indexOf(active),
      list = el('.mhResults'),
      cursor = list.children[i];
    list.querySelector('[aria-current]')?.removeAttribute('aria-current');
    cursor.setAttribute('aria-current', 'true');
    if (
      cursor.offsetTop < list.scrollTop ||
      cursor.offsetTop + cursor.offsetHeight > list.scrollTop + list.clientHeight
    )
      list.scrollTop = cursor.offsetTop - (list.clientHeight - cursor.offsetHeight) / 2;
    if (
      cursor.offsetLeft < list.scrollLeft ||
      cursor.offsetLeft + cursor.offsetWidth > list.scrollLeft + list.clientWidth
    )
      list.scrollLeft = cursor.offsetLeft - (list.clientWidth - cursor.offsetWidth) / 2;
    scene(shelf === 'arts' ? 'art' : 'relic', active.art);
    const shown = JH.safe === false || reveal;
    const people = shown
      ? active.people
          .map((id) => {
            const p = window.ROSTER.find((v) => v.id === id);
            return p ? btn('person:' + id, '<img alt="" src="' + photo(id, true) + '">' + p.name) : '';
          })
          .join('')
      : '';
    const title = shelf === 'arts' ? '传承' : '掌故';
    const pair =
      active.name === '打狗棒'
        ? btn('paired', '看棒法师承')
        : active.name === '打狗棒法'
          ? btn('paired', '看帮主信物')
          : '';
    const info = shown
      ? '<div class="mhStory"><p>' +
        active.about +
        '</p>' +
        (active.extra ? '<p>' + active.extra + '</p>' : '') +
        '<div class="mhPeople">' +
        people +
        '</div></div>'
      : '';
    pane.innerHTML =
      btn('picture', '赏原画') +
      '<article><div class="mhSeal">' +
      [active.book, active.kind, active.grade].filter(Boolean).join(' · ') +
      '</div><h2 class="' +
      (active.name.length > 7 ? 'mhLong' : '') +
      '">' +
      active.name +
      '</h2><p>' +
      active.hook +
      '</p>' +
      info +
      '<div class="mhActions">' +
      pair +
      (JH.safe !== false ? btn('reveal', reveal ? '合上' + title : '揭晓' + title + ' · 含剧透') : '') +
      (returnPage ? btn('back', '回到玩法') : '') +
      (hits.length > 1 ? btn('prev', '‹　上条') + btn('next', '下条　›') : '') +
      '</div></article>';
    pane.scrollTop = 0;
  }
  function step(n) {
    if (shelf === 'play') {
      slide += n;
      if (slide < 0) {
        chapter = (chapter + books.length - 1) % books.length;
        slide = books[chapter].slides.length - 1;
      } else if (slide >= books[chapter].slides.length) {
        chapter = (chapter + 1) % books.length;
        slide = 0;
      }
      readPage();
    } else if (hits.length) {
      active = hits[(hits.indexOf(active) + n + hits.length) % hits.length];
      reveal = false;
      detail();
    }
  }
  function jump() {
    const action =
      chapter === 1 && slide === 0 ? lab.years[choices.a || 0] : books[chapter].slides[slide][4];
    const [key, term] = action.split('/');
    if (key in names) {
      open(key, term, true);
      return;
    }
    if (action.startsWith('EVT-')) window.showEvent(action);
    else
      window.enterLife(
        action === 'create' ? {} : action === '0505' ? { person: action } : { event: 'EVT-1008' },
      );
  }
  function open(key = 'play', term, fromPage = false) {
    shelf = key;
    returnPage = fromPage;
    reveal = false;
    frame();

    if (!hall.open) hall.showModal();
    if (shelf === 'play') {
      if (!fromPage) {
        chapter = Math.max(
          0,
          books.findIndex((v) => v.name === term || v.title === term),
        );
        slide = 0;
      }
      readPage();
    } else {
      active = data[shelf].find((v) => v.name === term);
      browse();
    }
  }
  hall.addEventListener('input', (event) => {
    if (event.target.matches('input,select')) {
      reveal = false;
      filter();
    }
  });
  hall.addEventListener('click', (event) => {
    const node = event.target.closest('[data-m]');
    if (!node) return;
    const [key, v] = node.dataset.m.split(':');
    sfx(key === 'chapter' ? 'swoop' : key === 'entry' ? 'flip' : 'jade');
    switch (key) {
      case 'tab':
        open(v);
        break;
      case 'close':
        hall.close();
        break;
      case 'chapter':
        chapter = +v;
        slide = 0;
        readPage();
        break;
      case 'slide':
        slide = +v;
        readPage();
        break;
      case 'jump':
        jump();
        break;
      case 'back':
        open('play', null, true);
        break;
      case 'a':
      case 'b':
        choices[key] = +v;
        el('.mhLab').innerHTML = labContent();
        break;
      case 'entry':
        active = hits[+v];
        reveal = false;
        detail();
        break;
      case 'reveal':
        reveal = !reveal;
        detail();
        break;
      case 'clear':
        browse();
        break;
      case 'paired':
        if (active.name === '打狗棒') open('arts', '打狗棒法');
        else open('weapon', '打狗棒');
        break;
      case 'person':
        window.showPerson(v);
        break;
      case 'picture': {
        const full = document.createElement('dialog');
        full.className = 'mhIllustration';
        full.setAttribute('aria-label', active.name + '原画');
        const art = new Image();
        art.alt = active.name;
        art.src = el('.mhStage').dataset.path;
        full.innerHTML = btn('shutPicture', '收起原画　×');
        full.prepend(art);
        hall.append(full);
        full.addEventListener('close', () => full.remove(), { once: true });
        full.addEventListener('click', (e) => {
          e.stopPropagation();
          full.close();
        });
        full.addEventListener('keydown', (e) => e.stopPropagation());
        full.showModal();
        break;
      }
      case 'prev':
        step(-1);
        break;
      case 'next':
        step(1);
        break;
    }
    if (!node.isConnected && hall.open)
      el('[data-m="' + node.dataset.m + '"]')?.focus({ preventScroll: true });
  });
  hall.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (!e.target.matches('input,select') && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
      if (!hall.contains(document.activeElement)) hall.focus();
    }
  });
  let touch = null;
  hall.addEventListener(
    'touchstart',
    (e) => {
      touch =
        !el('.mhIllustration') &&
        e.touches.length === 1 &&
        !e.target.closest('button,select,input,aside,.mhFooter')
          ? e.touches[0]
          : null;
    },
    { passive: true },
  );
  hall.addEventListener(
    'touchend',
    (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
      touch = null;
    },
    { passive: true },
  );
  function safetyChanged() {
    if (!hall.open || shelf === 'play') return;
    reveal = false;
    detail();
  }
  window.addEventListener('jh:safety', safetyChanged);
  if (nested) {
    hall.addEventListener(
      'close',
      () => {
        window.removeEventListener('jh:safety', safetyChanged);
        hall.remove();
      },
      { once: true },
    );
    return open;
  }
  window.openMartial = (...a) => (hall.open ? createHall(true) : open)(...a);
})();
