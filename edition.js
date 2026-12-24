'use strict';
(() => {
  const J = window.JH,
    all = J.events,
    unique = (a) => Array.from(new Set(a)),
    map = new Map(all.map((e) => [e.id, e])),
    safeMode = () => (J.safe ? '防剧透 · 开' : '完整剧情'),
    hero = (id) => ROSTER.find((p) => p.id === id),
    name = (id) => hero(id)?.name || '',
    title = (e) => (J.safe ? e.safe : e.title),
    parts = unique(all.map((e) => e.volume)),
    pages = unique(all.map((e) => e.page));
  J.byHero = Object.fromEntries(ROSTER.map((p) => [p.id, all.filter((e) => e.people.includes(p.id))]));
  J.art = (g, i) => g==='relic'?Ink.thumbnail((i<70?J.martial.weapon[i]:J.martial.treasure[i-70])?.name,'gear'):g==='art'?Ink.thumbnail(J.martial.arts[i]?.name,'arts'):g==='region'?pic('r'+J.atlas.regions[i]):g==='landmark'?Ink.geo('place',J.atlas.locations.findIndex(x=>x.art===i)):g==='clan'?Ink.geo('clan',J.atlas.groups.findIndex(x=>x.art===i)): (window.jhMedia?.gallery?.[0] || '') + 'gallery/' + g + '-' + i + '.webp';
  J.storyPages = {};
  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const match = (s, q) =>
    q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((v) => s.toLowerCase().includes(v));
  J.matchHero = (p, q) =>
    match(
      [p.name, p.origin, J.role(p), p.book, J.profiles[p.id].school, ...J.profiles[p.id].alias].join(' '),
      q,
    );
  J.personEra = (id) => {
    let yr = parseInt(J.profiles[id].born);
    return (
      J.byHero[id][0]?.volume ||
      (!Number.isFinite(yr) ? '' : parts[yr < 1 ? 0 : yr < 50 ? 1 : yr < 130 ? 2 : yr < 220 ? 3 : 4])
    );
  };
  J.role = (p) => (J.safe ? alternateRoles[p.id] || p.role : p.role);
  const escEvent = (e) =>
    [
      e.id,
      e.page,
      e.volume,
      e.date,
      J.safe ? e.safePlace : e.place,
      title(e),
      e.book,
      J.safe ? e.safeChapter : e.chapter,
      ...(J.eventPlaces[e.id] || []),
      ...e.people.map(name),
    ].join(' ');
  const small = (action, text, cls = '') =>
    `<button class="${cls}" data-leaf="${esc(action)}">${text}</button>`;
  const section = (t, h) => (h ? `<section><h3>${t}</h3>${h}</section>` : '');
  const chips = (a, k) => a.map((n) => small(k + ':' + n, esc(n))).join('');
  const faces = (ids) =>
    `<div class="jFaces">${ids
      .filter(hero)
      .map((id) => small('hero:' + id, `<img alt="" loading="lazy" src="${photo(id, true)}">${name(id)}`))
      .join('')}</div>`;
  const artOf = (e) => {
    if (e.frame >= 0) return J.art('story', e.frame);
    let pl = (J.eventPlaces[e.id] || []).map((n) => J.places.indexOf(n)).find((i) => i >= 0),
      loc = J.atlas.locations[pl];
    if (!loc) return pic('valley');
    if (Number.isInteger(loc.art)) return J.art('landmark', loc.art);
    let num = J.atlas.locations
      .filter((v, i) => v.region === i)
      .findIndex((v) => v === J.atlas.locations[loc.region]);
    return num < 0 ? pic('valley') : J.art('region', num);
  };
  const row = (e) =>
    small(
      'story:' + e.id,
      `<span><b>${esc(title(e))}</b><small>${e.id}　${e.page} · ${esc(e.book)}　${esc(e.date.split(' ')[0])}</small></span>${svg('next')}`,
      'jRow',
    );
  const route = {
    hero: (id) => showPerson(id),
    story: (id) => showEvent(id),
    place: (n) => Ink.record('place',n),
    clan: (n) => Ink.record('clan',n),
    arts: (n) => openMartial('arts', n),
    weapon: (n) => openMartial('weapon', n),
    treasure: (n) => openMartial('treasure', n),
    play: (n) => openMartial('play', n),
    book: (n) => showStories({ book: n }),
    face: (id) => {
      viewer.dataset.person = id;
      displayArt();
    },
  };
  function sheet(label, cls, back = J.art('landmark', 13)) {
    const d = document.createElement('dialog');
    d.className = 'all folio ' + cls;
    d.setAttribute('aria-label', label);
    d.innerHTML = `<img class="jScape" alt="" src="${back}"><div class="jTop">${small('back', svg('prev') + '返回')}<span>江湖一生　/　${label}</span>${small('shield', safeMode(), 'jToggle')}</div><div class="jPaper"></div>`;
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.isComposing && e.target.matches('input[type=search]')) {
        e.preventDefault();
        e.stopPropagation();
        d.close();
      }
    });
    d.onclick = (e) => {
      const b = e.target.closest('[data-leaf]');
      if (!b || !d.contains(b)) return;
      const [k, ...rest] = b.dataset.leaf.split(':'),
        v = rest.join(':');
      if (k === 'back') return d.close();
      if (k === 'shield') return J.toggle();
      sfx(k === 'birth' ? 'sword' : 'jade');
      (route[k] || d.action)?.(v, k, b);
    };
    d.onclose = () => d.remove();
    d.paper = d.querySelector('.jPaper');
    document.body.append(d);
    d.showModal();
    return d;
  }
  window.anthology = () => {
    const d = sheet('十五部群侠志', 'shelf');
    d.paper.innerHTML = `<div class="jHeading"><h2>十五部群侠志</h2>${small('world', '天下格局' + svg('next'))}</div><div class="jShelves">${bookList.map(([n, i, s]) => small('book:' + n, `<img loading="lazy" alt="" src="${J.art('landmark', i)}"><span><b>${n}</b>${s}</span>`)).join('')}</div>`;
    d.action = () => {
      const a = sheet('江湖志', 'shelf', J.art('region', 0));
      a.paper.innerHTML = `<div class="jHeading"><h2>天下格局</h2></div><div class="jShelves">${[
        [
          '朝堂与市井',
          '汴京',
          '桥头的仓埠日日装卸粮货。车夫、商贩和来往官差都能捎来消息，却各自只知道一段。',
        ],
        [
          '山门与江湖',
          '少林寺',
          '拜山、习艺、投帖、问路，山门内外各有规矩。门下弟子走到千里之外，旁人仍会先问一声师承。',
        ],
        [
          '边城与关塞',
          '襄阳',
          '汉水之滨，渡船、粮道与城防相互牵动。只要在一座城里多停几年，便会看见同一群人肩上担起不同的事。',
        ],
        [
          '岁月与人心',
          '吴越旧渡',
          '昔日的身法能变成摆渡的本领。有人亲见，有人听说，也有人凭着一支船歌，重新走一遍来时的路。',
        ],
      ]
        .map(([t, n, s], i) =>
          small(
            'place:' + n,
            `<img src="${J.art('landmark', [0, 2, 19, 13][i])}" alt=""><span><b>${t}</b>${s}</span>`,
          ),
        )
        .join('')}</div>`;
    };
  };
  window.lookup = () => {
    const d = sheet('搜寻江湖', 'indexer');
    d.paper.innerHTML = `<label class="jInput">${svg('search')}<input type="search" aria-label="搜寻江湖" placeholder="人物、地名、门派、武学或事件编号"></label><div class="jIndex"></div>`;
    const q = d.querySelector('input'),
      out = d.querySelector('.jIndex');
    let shown = {};
    function draw() {
      const key = q.value.trim().replace(/^(?:evt[- ]?)?(\d{4})$/i, 'EVT-$1');
      if (!key) {
        out.innerHTML =
          section(
            '循迹而行',
            `<div class="jTags">${chips(['襄阳', '丐帮', '打狗棒', '郭靖', 'EVT-1008', '三卷21', '通脉'], 'suggest')}</div>`,
          ) +
          section(
            '江湖卷册',
            `<div class="jTags">${small('shelf', '十五部群侠志') + small('index', '大宋历 · 1,754 则') + small('heroes', '群侠谱 · 250 人') + small('lands', '山河图 · 283 处') + small('groups', '门派录 · 203 家')}</div>`,
          );
        return;
      }
      const groups = [
        [
          '人物',
          'hero',
          ROSTER.filter((p) => J.matchHero(p, key)).map((p) => [p.id, p.name, p.book + '　' + p.trait]),
        ],
        [
          '故事',
          'story',
          all
            .filter((e) => match(escEvent(e), key))
            .map((e) => [e.id, title(e), e.id + '　' + e.page + '　' + e.intro]),
        ],
        ...['place', 'clan'].map((k, i) => [
          i ? '门派与势力' : '山河',
          k,
          (i ? J.clans : J.places).flatMap((n, j) => {
            const o = (i ? J.atlas.groups : J.atlas.locations)[j];
            return match([n, ...o.aliases, J.places[o.region]].join(' '), key) ? [[n, n, o.intro]] : [];
          }),
        ]),
        ...['arts', 'weapon', 'treasure', 'play'].map((k, i) => [
          ['武学', '兵器', '宝物', '玩法'][i],
          k,
          J.martial[k]
            .filter((o) => match([o.name, o.book, o.kind, o.title].join(' '), key))
            .map((o) => [o.name, o.name, o.hook || o.title]),
        ]),
      ];
      out.innerHTML =
        groups
          .map(([label, k, list]) => {
            let limit = shown[k] || 6;
            return list.length
              ? section(
                  label + '　' + list.length,
                  list
                    .slice(0, limit)
                    .map(([id, n, note]) =>
                      small(
                        k + ':' + id,
                        `<span><b>${esc(n)}</b><small>${esc(note)}</small></span>${svg('next')}`,
                        'jRow',
                      ),
                    )
                    .join('') + (list.length > limit ? small('more:' + k, '再看一页　＋', 'jMore') : ''),
                )
              : '';
          })
          .join('') || '<p>卷中未寻得，试试缩短名字或使用四位事件号。</p>';
    }
    q.oninput = () => {
      shown = {};
      draw();
    };
    q.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) out.querySelector('.jRow')?.click();
    };
    d.refresh = draw;
    draw();
    q.focus();
    d.action = (v, k) => {
      if (k === 'suggest') {
        q.value = v;
        q.oninput();
      }
      if (k === 'more') {
        shown[v] = (shown[v] || 6) + 24;
        draw();
      }
      if (k === 'index') showStories();
      if (k === 'shelf') anthology();
      if (k === 'heroes') {
        findPeople();
        collection.showModal();
      }
      if (k === 'groups' || k === 'lands') atlasList(k === 'groups' ? 'clan' : 'place');
    };
  };
  const option = (a, label, v) =>
    `<option value="">${label}</option>` +
    a.map((n) => `<option ${v === n ? 'selected' : ''}>${esc(n)}</option>`).join('');
  window.showStories = ({ year, book = '', person = '', query = '' } = {}) => {
    const d = sheet('大宋江湖历', 'indexer chron'),
      dom = (s) => d.querySelector(s);
    let cursor = 0,
      star = false;
    d.paper.innerHTML = `<div class="jHeading"><h2>大宋江湖历</h2>${small('featured', '名场面 · 44 幅画', 'jStar')}</div><div class="jTools"><label class="jInput">${svg('search')}<input type="search" aria-label="搜索剧情" value="${esc(query)}" placeholder="事件号、地名、人物…"></label><select aria-label="原著" id="jBook">${option(unique(all.map((e) => e.book)), '十五部与外篇', book)}</select><select aria-label="卷别" id="jVol">${option(parts, '历代')}</select><select aria-label="卷页" id="jPage">${option(pages, '全部卷页')}</select><select aria-label="人物" id="jWho">${option(
      ROSTER.map((x) => x.name),
      '群侠',
      name(person),
    )}</select></div><div class="jTime">${small('reset', '重置筛选')}<select class="byYear" aria-label="江湖历年份"><option value="">历代</option>${Array.from({length:331},(_,i)=>`<option value="${i}">${i} 年</option>`).join('')}</select><output></output></div><div class="jStoryRows"></div><div class="jTurn">${small('prev', svg('prev') + '上一页')}<span></span>${small('next', '下一页' + svg('next'))}</div>`;
    const [works, vol, leaf, who] = d.querySelectorAll('select'),
      slider = dom('.byYear'),
      field = dom('[type=search]');
    function draw() {
      let list = all.filter(
        (e) =>
          (!star || e.frame >= 0) &&
          (!works.value || e.book === works.value) &&
          (!vol.value || e.volume === vol.value) &&
          (!leaf.value || e.page === leaf.value) &&
          (!who.value || e.people.some((id) => name(id) === who.value)) &&
          (year == null || e.year === year) &&
          (!field.value || match(escEvent(e), field.value)),
      );
      const per = leaf.value ? 50 : star ? 9 : 24;
      let cnt = Math.max(1, Math.ceil(list.length / per));
      cursor = Math.max(0, Math.min(cursor, cnt - 1));
      slider.value=year??'';dom('output').textContent = year == null ? '0 — 330 年' : year + ' 年';
      dom('.jTurn span').textContent = list.length + ' 则　' + (cursor + 1) + ' / ' + cnt;
      const turnPage = leaf.value && !star && !works.value && !field.value && !who.value && year == null;
      dom('[data-leaf=next]').disabled = turnPage
        ? leaf.selectedIndex === leaf.options.length - 1
        : cursor === cnt - 1;
      dom('[data-leaf=prev]').disabled = turnPage ? leaf.selectedIndex === 1 : !cursor;
      if (turnPage) dom('.jTurn span').textContent = list.length + ' 则　' + leaf.value;
      const el = dom('.jStoryRows');
      el.classList.toggle('highlights', star);
      el.innerHTML =
        list
          .slice(cursor * per, (cursor + 1) * per)
          .map((e) =>
            star
              ? small(
                  'story:' + e.id,
                  `<img loading="lazy" src="${artOf(e)}" alt=""><span>${esc(title(e))}<small>${e.id}　${e.book}</small></span>`,
                )
              : row(e),
          )
          .join('') || '<p>这一年暂未录得相符的故事。' + small('reset', '重看全部年代') + '</p>';
      el.scrollTop = 0;
    }
    d.refresh = draw;
    d.paper.oninput = (e) => {
      cursor = 0;
      if (e.target === vol) {
        leaf.innerHTML = option(
          unique(all.filter((x) => !vol.value || x.volume === vol.value).map((x) => x.page)),
          '全部卷页',
        );
      }
      if (e.target === slider) year = slider.value===''?null:+slider.value;
      if (e.target === field && /^(?:evt[- ]?)?\d{4}$/i.test(field.value.trim())) {
        year = null;
        field.value = field.value.trim().replace(/^(?:evt[- ]?)?(\d{4})$/i, 'EVT-$1');
        star = false;
        dom('.jStar').textContent = '名场面 · 44 幅画';
        for (const t of [works, vol, leaf, who]) t.value = '';
        leaf.innerHTML = option(pages, '全部卷页');
      }
      draw();
    };
    d.action = (v, k) => {
      if (
        (k === 'prev' || k === 'next') &&
        leaf.value &&
        !star &&
        !works.value &&
        !field.value &&
        !who.value &&
        year == null
      ) {
        leaf.selectedIndex += k === 'next' ? 1 : -1;
        cursor = 0;
      } else if (k === 'next' || k === 'prev') cursor += k === 'next' ? 1 : -1;
      else cursor = 0;
      if (k === 'reset') {
        year = null;
        field.value = '';
        for (let s of [works, vol, who]) s.value = '';
        leaf.innerHTML = option(pages, '全部卷页');
        star = false;
      }
      if (k === 'featured') {
        star = !star;
        year = null;
        field.value = '';
        for (let s of [works, vol, who, leaf]) s.value = '';
        leaf.innerHTML = option(pages, '全部卷页');
      }
      dom('.jStar').textContent = star ? '查看全部故事' : '名场面 · 44 幅画';
      draw();
    };
    draw();
  };
  const pending = {};
  async function getPage(e) {
    if (J.storyPages[e.page]) return J.storyPages[e.page];
    if (pending[e.page]) return pending[e.page];
    return (pending[e.page] = (async () => {
      let src = 'stories/' + all.find((x) => x.page === e.page).id.slice(4) + '.js';
      const mirrors=window.jhMedia?.library;
      if(mirrors?.length){
        // 在线按需取页。第一个来源变慢时，分时启用备用镜像，只解析返回的页内数据。
        const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
        try{
          const page=await Promise.any(mirrors.map(async(url,i)=>{
            if(i)await new Promise(ok=>setTimeout(ok,950*i));
            if(ctrl.signal.aborted)throw Error('cancel');
            const r=await fetch(url+src,{signal:ctrl.signal,priority:'high'});if(!r.ok)throw Error(src);
            const data=(await r.text()).trim();const start=data.indexOf('{');
            if(start<0||!data.startsWith('window.JH.storyPages['))throw Error(src);
            const parsed=JSON.parse(data.slice(start).replace(/;$/, ''));
            if(!Array.isArray(parsed[e.id]?.lines))throw Error(e.id);
            return parsed;
          }));
          return J.storyPages[e.page]=page;
        }finally{clearTimeout(timer);ctrl.abort()}
      }
      await new Promise((done)=>{
        const n=document.createElement('script');let timer;
        const finish=()=>{clearTimeout(timer);n.remove();done()};
        n.onload=n.onerror=finish;timer=setTimeout(finish,12000);n.src=src;document.head.append(n);
      });
      if(J.storyPages[e.page])return J.storyPages[e.page];
      throw Error(e.page);
    })().finally(() => delete pending[e.page]));
  }
  window.showEvent = (id) => {
    let e = map.get(id);
    if (!e) return;
    const d = sheet('大宋历 · 故事', 'story', artOf(e));
    let exposed = false;
    const step = (i) => {
      const next = all[all.indexOf(e) + i];
      if (next) {
        e = next;
        exposed = false;
        draw();
        sfx('flip');
      }
    };
    function draw() {
      d.dataset.event = e.id;
      const open = exposed || !J.safe,
        loc = unique(J.eventPlaces[e.id] || []),
        art = d.querySelector('.jScape');
      art.src = artOf(e);
      if (e.frame >= 0 && art.dataset.last !== e.id) ambience(e);
      art.dataset.last = e.id;
      if (!reduce.matches)
        art.animate(
          [
            { opacity: 0.3, scale: 1.065 },
            { opacity: 1, scale: 1 },
          ],
          { duration: 900, easing: 'ease-out' },
        );
      d.paper.innerHTML = `<div class="jPageText"><div class="jKicker">${e.volume}　/　${e.page} （${e.pages}）　·　${e.id}</div><h2>${esc(open ? e.title.replace(/·(前置|转折|结果)现场$/, '') : e.safe)}</h2><h3>${esc(open ? e.chapter.replace('原创｜', '江湖一生 · ') : e.safeChapter)}</h3><p class="jWhere">${e.date}　·　${esc(open ? e.place : e.safePlace)}</p><p class="jIntro">${esc(e.intro)}</p><div class="jTags">${small('birth', '由此入世' + svg('next'), 'jRed')}${!open ? small('unveil', '揭晓后续' + svg('down')) : J.safe ? small('unveil', '收起后续') : ''}</div><div class="jFull"></div>${section('群侠相逢', e.people.length ? faces(e.people) : '')}${section('沿途山河', loc.length ? `<div class="jTags">${chips(loc, 'place')}</div>` : '')}<div class="jTurn">${e !== all[0] ? small('prev', svg('prev') + '前一则') : '<i></i>'}${small('book:' + e.book, '同书寻迹')}${e !== all.at(-1) ? small('next', '后一则' + svg('next')) : '<i></i>'}</div></div>`;
      d.paper.scrollTop = 0;
      if (d.open && !d.contains(document.activeElement) && !document.activeElement.closest('dialog[open]'))
        d.focus({ preventScroll: true });
      if (open) {
        const area = d.querySelector('.jFull'),
          story = e;
        area.textContent = '正在展卷…';
        getPage(story)
          .then((ob) => {
            if (!area.isConnected) return;
            const x = ob[story.id];
            area.innerHTML =
              `<p class="jWhere">${esc(x.span)}<br>${esc(x.cast)}</p>` +
              x.lines
                .map((line, i) => {
                  let t = i === 0 ? '缘起' : i === 2 ? '经过' : i === x.lines.length - 1 ? '余波' : '';
                  return (t ? '<h3>' + t + '</h3>' : '') + '<p>' + esc(line) + '</p>';
                })
                .join('') +
              section(
                '一念之差',
                x.turn
                  ? x.turn
                      .split(/\n\s*\d+[.、]\s*/)
                      .map((v) => '<p>' + esc(v) + '</p>')
                      .join('')
                  : '',
              ) +
              small('birth', '从这里开始', 'jRed');
          })
          .catch(() => (area.innerHTML = small('retry', '本页暂未展开，重新读取')));
      }
    }
    d.action = (v, k) => {
      if (k === 'prev' || k === 'next') return step(k === 'prev' ? -1 : 1);
      if (k === 'birth') return enterLife({ event: e.id });
      if (k === 'unveil') exposed = !exposed;
      draw();
      if (exposed) d.querySelector('.jFull').scrollIntoView({ block: 'nearest' });
    };
    d.onkeydown = (a) => {
      if (a.key === 'ArrowRight' || a.key === 'ArrowLeft') step(a.key === 'ArrowRight' ? 1 : -1);
    };
    d.refresh = () => {
      exposed = false;
      draw();
    };
    draw();
  };
  window.showPerson = (id) => {
    const source = map.get(document.activeElement?.closest('dialog.story')?.dataset.event);
    const p = hero(id),
      z = J.profiles[id];
    if (!p) return;
    const d = sheet('群侠谱 · 人物', 'story person', photo(id));
    let exposed = false;
    function draw() {
      const open = exposed || !J.safe;
      let ev = J.byHero[id],
        groups = J.clans.filter((n, i) => J.atlas.groups[i].people.includes(id)),
        spots = unique([
          ...ev.flatMap((x) => J.eventPlaces[x.id] || []),
          ...J.atlas.locations.flatMap((o, i) => (o.people.includes(id) ? [J.places[i]] : [])),
        ]),
        other = unique(ev.flatMap((x) => x.people))
          .filter((i) => i !== id)
          .slice(0, 16);
      const artLinks = ['arts', 'weapon', 'treasure']
        .map((k) =>
          chips(
            J.martial[k].filter((x) => x.people?.includes(id)).map((x) => x.name),
            k,
          ),
        )
        .join('');
      d.paper.innerHTML = `<div class="jPageText"><div class="jKicker">${p.book}　/　${J.role(p)}</div><h2>${p.name}</h2><h3>${esc(p.trait)}</h3><p class="jWhere">${esc(p.origin)}　·　${esc(p.item)}</p><div class="jTags">${small('birth', (source ? '在本节扮演' : '扮演此人') + svg('next'), 'jRed')}${small('face:' + id, svg('enlarge') + '原画')}</div><p class="jIntro">${esc(
        open
          ? z.nature
          : z.face
              .split('。')[0]
              .replace(/，(?:失明|身残|断臂|后因|后来|身世|重伤|真身).*$/, '')
              .replace(/顶级美貌，?/, '') + '。',
      )}</p>${J.safe ? small('unveil', exposed ? '收起生平' : '揭晓生平与传承' + svg('down'), 'jMore') : ''}${open ? section('生平与师承', '<p>' + esc(z.bio) + '</p><p>' + esc(z.face) + '</p>') + section('习武之路', '<p>' + esc(z.kungfu.replace(/气血上限.+?。/g, '').replace(/根骨\d+.+?。/g, '')) + '</p><div class="jTags">' + artLinks + '</div>') + section('江湖往来', other.length ? faces(other) : '') : ''}${section('相关势力', groups.length ? '<div class="jTags">' + chips(groups, 'clan') + '</div>' : '')}${ev.length ? section('江湖行迹 · ' + ev.length + ' 则', ev.slice(0, 4).map(row).join('') + `<div class="jTags">${small('all', '按年查阅') + small('track', '舆图足迹')}</div>`) : ''}${section('关联地点', spots.length ? '<div class="jTags">' + chips(spots.slice(0, 15), 'place') + '</div>' : '')}</div>`;
    }
    d.action = (v, k) => {
      if (k === 'birth') enterLife({ person: id, event: source?.id });
      if (k === 'unveil') {
        exposed = !exposed;
        draw();
      }
      if (k === 'all') showStories({ person: id });
      if (k === 'track') openAtlas({ person: id });
    };
    d.refresh = () => {
      exposed = false;
      draw();
    };
    draw();
  };
  function safety() {
    const original = eras.map((e) => e[3]),
      oldClans = clans.map((c) => c[3]);
    const shield = () => {
      eras.forEach((e, i) => {
        e[3] = J.safe ? variants[i] : original[i];
      });
      eras[4][1] = J.safe ? '绝谷留字' : '十六年约';
      clans[4][3] = J.safe
        ? '蜀中云雾常年绕山，门中兼收僧俗。师姊带着同门远行，剑还未出鞘，先要懂得照应身边的人。'
        : oldClans[4];
      montage[6][3] = J.safe ? '云深' : '十六年';
      $$('.coverSwitch,.jToggle').forEach((b) => {
        b.setAttribute('aria-pressed', String(J.safe));
        b.title = b.ariaLabel = safeMode();
        if (!b.closest('.tools')) b.textContent = safeMode();
      });
    };
    shield();
    J.toggle = () => {
      if (J.safe) {
        const d = document.createElement('dialog');
        d.className = 'jAsk';
        d.innerHTML =
          '<h3>开启完整剧情？</h3><p>将显示原题、人物身世、故事结局与武学传承。随时可以恢复防剧透。</p><div class="jTags"><button>保留防剧透</button><button class="jRed">开启完整剧情</button></div>';
        document.body.append(d);
        d.showModal();
        d.onclick = (e) => {
          if (!e.target.closest('button')) return;
          d.close();
          if (e.target.closest('.jRed')) change();
        };
        d.onclose = () => d.remove();
      } else change();
    };
    function change() {
      J.safe = !J.safe;
      shield();
      if (page === 'years') clockPage();
      if (page === 'cast') people();
      if (page === 'home') feature(lead, true);
      if (page === 'clans') pickClan(clan);
      $$('.folio[open]').forEach((d) => d.refresh?.());
      for (const t of ['jh:safety', 'jh-spoiler'])
        window.dispatchEvent(new CustomEvent(t, { detail: { safe: J.safe } }));
    }
  }
  let context, wash;
  function ambience(e) {
    if (music.paused || !window.AudioContext || !volume || reduce.matches) return;
    try {
      context ||= new AudioContext();
      const ac = context,
        t = ac.currentTime;
      if (wash) {
        wash.gain.cancelScheduledValues(t);
        wash.gain.setTargetAtTime(0.00001, t, 0.09);
      }
      const source = ac.createBufferSource(),
        filter = ac.createBiquadFilter(),
        wind = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate),
        samples = wind.getChannelData(0);
      for (let n = 0; n < samples.length; n++) samples[n] = Math.random() * 2 - 1;
      source.buffer = wind;
      wash = ac.createGain();
      filter.type = 'bandpass';
      filter.frequency.value = /海|河|江|船|水|岛/.test(e.place) ? 850 : 385;
      filter.frequency.exponentialRampToValueAtTime(filter.frequency.value * 0.46, t + 3.85);
      filter.Q.value = 0.72;
      wash.gain.setValueAtTime(0.00001, t);
      wash.gain.linearRampToValueAtTime(0.082 * volume, t + 0.72);
      wash.gain.exponentialRampToValueAtTime(0.00001, t + 4);
      source.connect(filter).connect(wash).connect(ac.destination);
      source.start();
    } catch {}
  }
  music.addEventListener('pause', () => {
    if (wash) {
      wash.gain.cancelScheduledValues(context.currentTime);
      wash.gain.value = 0;
    }
  });
  function awake() {
    const el = $('#awakening');
    if (!el) return;
    let n = 0;
    const jobs = [
      ...['bird', 'title', 'peak', 'p1057', 'line', ...({ '#martial':['vault','dugu'], '#lands':['world','atlas'], '#life':['traveler','valley'], '#forge':['dugu','absorb','footwork'] }[location.hash]||[]), ...leads.map((x) => 't' + x[0])].map((x) =>
        preload(pic(x)).decode(),
      ),
      ...['Song', 'Brush'].map((x) => document.fonts.load('24px ' + x)),
    ];
    const progress = () => {
      let v = Math.round((++n / jobs.length) * 100);
      el.style.setProperty('--progress', v + '%');
      el.querySelector('[role=status]').textContent =
        (v < 40 ? '云开山色' : v < 80 ? '群侠入画' : '剑映山河') + '　' + v + '%';
    };
    Promise.all(jobs.map((t) => t.then(progress, progress))).then(() => {
      el.classList.add('ready');
      setTimeout(() => el.remove(), reduce.matches ? 0 : 610);
    });
    setTimeout(() => {
      if (el.isConnected && !el.classList.contains('ready'))
        el.querySelector('button').textContent = '先行入卷　›';
    }, 5000);
  }
  function effects() {
    let last = 0;
    function spot(e, click) {
      if (reduce.matches || e.target.closest('input,select,textarea,[contenteditable=true]')) return;
      const parent = e.target.closest('dialog') || document.body,
        x = e.clientX,
        y = e.clientY,
        marker = document.createElement('i');
      marker.className = click ? 'jFlash' : 'jDust';
      marker.style.left = x + 'px';
      marker.style.top = y + 'px';
      parent.append(marker);
      setTimeout(() => marker.remove(), 510);
    }
    document.addEventListener('pointerdown', (e) => spot(e, true), { passive: true });
    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse' && performance.now() - last > 49) {
          last = performance.now();
          spot(e, false);
        }
      },
      { passive: true },
    );
    let wheel = null;
    main.addEventListener('pointerdown', (e) => {
      const disc = e.target.closest('.wheel');
      if (!disc || e.target.closest('button')) return;
      const r = disc.getBoundingClientRect();
      wheel = { x: r.x + r.width / 2, y: r.y + r.height / 2, from: entry };
      wheel.angle =
        Math.hypot(e.clientY - wheel.y, e.clientX - wheel.x) < 12
          ? 0
          : Math.atan2(e.clientY - wheel.y, e.clientX - wheel.x);
      main.classList.add('turning');
      main.setPointerCapture(e.pointerId);
    });
    main.addEventListener('pointermove', (e) => {
      if (!wheel) return;
      let t = Math.atan2(e.clientY - wheel.y, e.clientX - wheel.x);
      let a = (13 + wheel.from + Math.round(((t - wheel.angle) * 13) / (Math.PI * 2))) % 13;
      if (a !== entry) {
        entry = a;
        martial();
        sfx('jade');
      }
    });
    main.addEventListener('lostpointercapture', () => {
      wheel = null;
      main.classList.remove('turning');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !$('dialog[open]') && !e.target.matches('input,textarea')) {
        e.preventDefault();
        lookup();
      }
    });
  }
  J.start = () => {
    awake();
    safety();
    effects();
  };
})();
