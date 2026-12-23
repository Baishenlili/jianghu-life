(() => {
  'use strict';
  const { places, clans, atlas, eventPlaces } = window.JH;
  const { regions, locations, groups, roads } = atlas;
  const names = { place: places, clan: clans };
  const points = { place: locations, clan: groups };
  const byName = new Map(places.map((name, i) => [name, i]));
  const layers = ['天下山河', '武林门派', '江湖势力', '江湖往事', '群侠行迹', '交通往来'];
  const icons = ['山', '门', '旗', '卷', '侠', '舟'];
  const weeks = new Map();
  const historyAt = locations.map(() => []);
  const origins = new Map([
    ['1056', '闽地东南'],
    ['1189', '洛阳城'],
    ['1382', '燕子坞'],
  ]);
  const crew = new Map(window.ROSTER.map((p) => [p.id, p]));
  const children = locations.map(() => []);
  const hubs = new Set(regions);
  const assigned = groups.map(() => []);
  const district = locations.map(() => []);
  const mainSeats = new Set(['日月神教', '明教', '长乐帮']);
  const inSect = (item) => ['门派', '支派'].includes(item.kind);
  const scope = (i) => (hubs.has(i) ? [i, ...children[i]] : [i]);
  const anchor = (type, index) => (type === 'clan' ? groups[index].anchor : index);
  const arrow = '›';
  const est = [
    'capital',
    'border',
    'winter',
    'peak',
    'peak',
    'valley',
    'island',
    'border',
    'valley',
    'cliff',
    'island',
    'valley',
    'cliff',
    'peak',
    'border',
    'winter',
    'border',
    'winter',
    'island',
  ];
  const escape = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const shortDate = (e) => e.year + ' 年';
  const eventTitle = (e) => (JH.safe ? e.safe : e.title);
  const listButton = (op, text, info = '') =>
    '<button data-at="' +
    op +
    '"><span>' +
    escape(text) +
    '</span><small>' +
    escape(info) +
    '</small></button>';
  const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const unique = (items) => [...new Set(items)];
  const safeMotion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    layer: 0,
    extra: 0,
    stack: false,
    cx: 0.5,
    cy: 0.5,
    zoom: 1,
    year: null,
    person: '',
    panel: null,
  };
  let board,
    stage,
    aside,
    observer,
    redraw,
    paintKey = '',
    currentEvents;
  let undo = [];
  const gestures = new Map();
  const get = (q) => board.querySelector(q);
  const regionPoints = [
    [0.556, 0.39],
    [0.66, 0.15],
    [0.48, 0.22],
    [0.375, 0.44],
    [0.754, 0.297],
    [0.77, 0.495],
    [0.767, 0.701],
    [0.546, 0.566],
    [0.551, 0.757],
    [0.328, 0.623],
    [0.695, 0.871],
    [0.508, 0.933],
    [0.252, 0.879],
    [0.397, 0.799],
    [0.279, 0.258],
    [0.112, 0.36],
    [0.394, 0.061],
    [0.849, 0.091],
    [0.931, 0.61],
  ];
  // Chart coordinates are schematic. Regional names, source keys and travel times are authoritative.
  const anchors = new Map(regions.map((index, i) => [index, regionPoints[i]]));
  function scatter(indices, center, radiusX, radiusY) {
    indices.forEach((id, i) => {
      const angle = i * 2.3999632 - 0.65;
      const factor = Math.sqrt((i + 1) / indices.length);
      anchors.set(id, [
        center[0] + Math.cos(angle) * radiusX * factor,
        center[1] + Math.sin(angle) * radiusY * factor,
      ]);
    });
  }
  locations.forEach((l, i) => {
    if (i !== l.region) children[l.region].push(i);
  });
  groups.forEach((c, i) => district[c.anchor].push(i));
  regions.forEach((i) => scatter(children[i], anchors.get(i), 0.072, 0.089));
  const spot = new Map();
  district.forEach((ids, id) =>
    ids.forEach((k, j) => {
      const [x, y] = anchors.get(id);
      const theta = j * 2.4;
      const r = 0.009 * Math.sqrt(j);
      spot.set(k, [x + Math.cos(theta) * r, y + Math.sin(theta) * r]);
    }),
  );
  const xy = (type, i) => (type === 'clan' ? spot.get(i) : anchors.get(i));
  function indexEvents() {
    if (currentEvents === JH.events) return;
    currentEvents = JH.events;
    weeks.clear();
    for (const entries of [...historyAt, ...assigned]) entries.length = 0;
    for (const e of currentEvents || []) {
      weeks.set(e.id, e);
      for (const name of eventPlaces[e.id] || []) {
        const id = byName.get(name);
        if (id == null) continue;
        historyAt[id].push(e);
      }
    }
    groups.forEach((c, i) => {
      const seats = scope(c.anchor);
      const traces = new Set(c.people);
      for (const event of currentEvents || []) {
        const direct = event.title.includes(clans[i]) || event.place.includes(clans[i]);
        if (
          direct ||
          (event.people?.some((id) => traces.has(id)) &&
            (eventPlaces[event.id] || []).some((name) => seats.includes(byName.get(name))))
        )
          assigned[i].push(event);
      }
    });
  }
  const matchesYear = (e) => state.year === null || Number(e.year) === state.year;
  const events = (type, i) =>
    type === 'clan'
      ? assigned[i].filter(matchesYear)
      : unique(scope(i).flatMap((j) => historyAt[j]))
          .filter(matchesYear)
          .sort((a, b) => a.id.localeCompare(b.id));
  function witnesses(i) {
    const ids = events('place', i).flatMap((e) => e.people || []);
    if (state.year === null) {
      ids.push(...scope(i).flatMap((j) => locations[j].people));
      for (const [pid, origin] of origins) if (scope(i).includes(byName.get(origin))) ids.push(pid);
    }
    return unique(ids).filter((id) => crew.has(id));
  }
  function groupsHere(i) {
    return scope(i)
      .flatMap((j) => district[j])
      .filter(activeClan);
  }
  function activeClan(i) {
    return state.year === null || groups[i].years.includes(state.year) || assigned[i].some(matchesYear);
  }
  function nearby(i) {
    const ids = scope(i);
    return roads.filter(([u, v]) => ids.includes(u) || ids.includes(v));
  }
  function entryIds(type, layer, area = null) {
    const all = points[type].map((_, i) => i);
    const inRegion = (i) => area === null || points[type][i].region === area;
    if (type === 'clan')
      return all.filter(
        (i) =>
          inRegion(i) &&
          activeClan(i) &&
          (layer === 1 ? inSect(groups[i]) : layer !== 2 || !inSect(groups[i])),
      );
    if (layer === 3) return all.filter((i) => inRegion(i) && historyAt[i].some(matchesYear));
    if (layer === 4)
      return all.filter(
        (i) => inRegion(i) && witnesses(i).some((id) => !state.person || state.person === id),
      );
    if (layer === 5) return all.filter((i) => inRegion(i) && roads.some(([u, v]) => u === i || v === i));
    return all.filter(inRegion);
  }
  const position = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const dx = state.zoom * w,
      dy = state.zoom * h;
    return { w, h, dx, dy, left: w / 2 - state.cx * dx, top: h / 2 - state.cy * dy };
  };
  function project([x, y], v) {
    return [x * v.dx + v.left, y * v.dy + v.top];
  }
  function panBounds() {
    const limit = 0.5 / state.zoom - 0.28;
    state.cx = Math.min(1 - limit, Math.max(limit, state.cx));
    state.cy = Math.min(1 - limit, Math.max(limit, state.cy));
    if (state.zoom === 1) state.cx = state.cy = 0.5;
  }
  function zoomTo(level, x, y) {
    const next = Math.max(1, Math.min(18, level)),
      rect = stage.getBoundingClientRect();
    if (x != null) {
      const factor = 1 / state.zoom - 1 / next;
      state.cx += ((x - rect.left) / rect.width - 0.5) * factor;
      state.cy += ((y - rect.top) / rect.height - 0.5) * factor;
    }
    state.zoom = next;
    refresh();
  }
  function refresh() {
    panBounds();
    cancelAnimationFrame(redraw);
    redraw = requestAnimationFrame(draw);
  }
  const activeLayer = (n) => state.layer === n || Boolean(state.extra & (1 << n));
  const activeLayers = () => [
    state.layer,
    ...layers.map((_, n) => n).filter((n) => n !== state.layer && activeLayer(n)),
  ];
  function drawRoads(v) {
    const canvas = get('.at-routes');
    const scale = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(v.w * scale) || canvas.height !== Math.round(v.h * scale)) {
      canvas.width = Math.round(v.w * scale);
      canvas.height = Math.round(v.h * scale);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, v.w, v.h);
    if (!activeLayer(5)) return;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 3;
    ctx.shadowColor = '#0d1914';
    for (const [a, b, method, , , kind] of roads) {
      if (kind === '本地' && state.zoom < 3) continue;
      const [x, y] = project(anchors.get(a), v),
        [u, t] = project(anchors.get(b), v);
      if (Math.max(x, u) < 0 || Math.min(x, u) > v.w || Math.max(y, t) < 0 || Math.min(y, t) > v.h)
        continue;
      const water = /船|水|舟|海/.test(method);
      ctx.strokeStyle = water ? '#a6f2ff' : '#ffe09e';
      ctx.setLineDash(water ? [4, 5] : []);
      ctx.lineWidth = kind === '本地' ? 1 : 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + u) / 2 + (t - y) * 0.13, (y + t) / 2 + (x - u) * 0.13, u, t);
      ctx.stroke();
    }
  }
  function draw() {
    if (!board?.isConnected) return;
    const v = position();
    if (!v.w || !v.h) return;
    const terrain = get('.at-terrain');
    const zoom = Math.pow(state.zoom, 0.36);
    terrain.style.transform =
      'translate(' +
      (0.5 - state.cx) * (zoom - 1) * 60 +
      '%,' +
      (0.5 - state.cy) * (zoom - 1) * 60 +
      '%) scale(' +
      zoom +
      ')';
    drawRoads(v);
    get('.at-zoom-value').textContent = state.zoom.toFixed(1) + '×';
    const key = [
      state.extra,
      state.layer,
      state.person,
      state.year,
      state.zoom,
      Math.round(v.left),
      Math.round(v.top),
      v.w,
      v.h,
    ].join('/');
    if (key === paintKey) return;
    paintKey = key;
    const overview = state.zoom < 2.7;
    const regionCounts = new Map(),
      seen = new Set(),
      section = [];
    for (const layer of activeLayers()) {
      const type = [1, 2].includes(layer) ? 'clan' : 'place';
      const priority = (i) =>
        points[type][i].art !== undefined
          ? 2
          : (type === 'clan' ? groups[i].primary : historyAt[i].length > 8)
            ? 1
            : 0;
      for (const i of entryIds(type, layer).sort((a, b) => priority(b) - priority(a))) {
        if (seen.has(type + i)) continue;
        if (!overview && type === 'place' && hubs.has(i) && ![3, 4].includes(layer)) continue;
        seen.add(type + i);
        section.push([type, i]);
        const k = points[type][i].region;
        regionCounts.set(k, (regionCounts.get(k) || 0) + 1);
      }
    }
    const listed = overview ? regions.filter((i) => regionCounts.has(i)).map((i) => ['place', i]) : section;
    const pins = get('.at-pins');
    const compact = v.w < 650 || v.h < 390;
    const used = [];
    let labels = '',
      glints = '';
    for (const [drawType, i] of listed) {
      const [x0, y0] = project(xy(drawType, i), v);
      if (x0 < 0 || y0 < 0 || x0 > v.w || y0 > v.h) continue;
      const label = names[drawType][i];
      const width =
          label.length * (compact ? 13 : 16) +
          (compact ? 34 : 54) +
          (overview && (state.layer !== 0 || state.extra) ? 19 : 0),
        height = compact ? 30 : 39;
      const x = Math.max(width / 2 + 1, Math.min(v.w - width / 2 - 1, x0));
      let y = Math.max(height / 2 + 1, Math.min(v.h - height / 2 - 1, y0));
      const dot = '<i class="at-light" style="left:' + x0 + 'px;top:' + y0 + 'px"></i>';
      const overlaps = (ty) =>
        used.some(
          (box) => Math.abs(ty - box.y) < height + 3 && Math.abs(x - box.x) < (box.width + width) / 2 + 4,
        );
      if (overview && overlaps(y)) {
        const offset = [-1, 1, -2, 2]
          .map((n) => y + n * (height + 4))
          .find((t) => t > height / 2 && t < v.h - height / 2 && !overlaps(t));
        if (offset != null) y = offset;
      }
      if (overlaps(y)) {
        glints += dot;
        continue;
      }
      used.push({ x, y, width });
      const mark = overview
        ? 'area'
        : drawType === 'place'
          ? 'town'
          : groups[i].parent !== undefined
            ? 'branch'
            : mainSeats.has(label)
              ? 'hall'
              : 'sect';
      const count = regionCounts.get(i);
      const title = overview ? label + ' · ' + count + ' 项' : label;
      labels +=
        '<button class="at-pin at-' +
        mark +
        '" style="left:' +
        x +
        'px;top:' +
        y +
        'px" data-at="' +
        drawType +
        ':' +
        i +
        '" title="' +
        escape(title) +
        '"><i></i>' +
        escape(label) +
        (overview && (state.layer !== 0 || state.extra) ? '<small>' + count + '</small>' : '') +
        '</button>';
    }
    pins.innerHTML = glints + labels;
    get('.at-empty').hidden = Boolean(labels);
    get('.at-empty').textContent = section.length ? '返回天下全图' : '此年暂无记载 · 查看历代';
  }
  function menu() {
    board.classList.toggle('at-expanded', Boolean(state.panel));
    get('.at-hero strong').textContent = layers[state.layer];
    for (const b of board.querySelectorAll('.at-layer'))
      b.setAttribute('aria-pressed', String(activeLayer(+b.dataset.at.split(':')[1])));
    get('.at-stack').setAttribute('aria-pressed', String(state.stack));
    get('.at-stack').textContent = state.stack ? '退出叠加' : '叠加图层';
    get('.at-name').hidden = !activeLayer(4);
    get('.at-name').value = state.person;
    get('.at-when strong').textContent = state.year === null ? '历代' : state.year + ' 年';
    get('.at-range').value = state.year ?? 0;
    get('.at-range').setAttribute(
      'aria-valuetext',
      state.year === null ? '历代' : '江湖历' + state.year + '年',
    );
    get('.at-when [data-at="all"]').classList.toggle('at-active', state.year === null);
    get('.at-legend').textContent = [
      '山川位置示意',
      '◆ 总坛　◇ 分支',
      '◆ 总舵　◇ 分舵',
      '按相关地域归卷',
      '按事件与地方见闻寻迹',
      '金线陆路　青线水路',
    ][state.layer];
    refresh();
  }
  function remember() {
    if (state.panel) state.panel.scroll = aside.querySelector('.at-list,.at-scroll')?.scrollTop ?? 0;
    undo.push({ ...state, panel: state.panel ? { ...state.panel } : null });
    if (undo.length > 40) undo.shift();
  }
  function back() {
    if (undo.length) Object.assign(state, undo.pop());
    else state.panel = null;
    renderPanel();
  }
  function hide() {
    state.panel = null;
    undo = [];
    renderPanel();
    stage.focus({ preventScroll: true });
  }
  function list(type, layer = -1, region = null) {
    remember();
    state.year = null;
    state.panel = { type, layer, region, list: true, text: '', kind: '', book: '' };
    renderPanel();
    if (innerWidth > 820) get('.at-search')?.focus({ preventScroll: true });
  }
  function select(type, id, focus = true) {
    if (!points[type]?.[id]) return;
    remember();
    state.panel = { type, id };
    if (focus) {
      if (type === 'clan' && !activeLayer(inSect(groups[id]) ? 1 : 2))
        state.layer = inSect(groups[id]) ? 1 : 2;
      if (safeMotion()) {
        get('.at-terrain').animate([{ opacity: 0.48 }, { opacity: 1 }], {
          duration: 520,
          easing: 'ease-out',
        });
        get('.at-pins').animate(
          [
            { transform: 'scale(.92)', opacity: 0.1 },
            { transform: 'scale(1)', opacity: 1 },
          ],
          { duration: 440, easing: 'ease-out' },
        );
      }
      const [x, y] = xy(type, id);
      state.zoom = type === 'place' && hubs.has(id) ? 4.5 : 8;
      state.cx = x + (innerWidth > 820 ? 0.15 : 0) / state.zoom;
      state.cy = y + (innerWidth <= 820 ? 0.18 : 0) / state.zoom;
    }
    renderPanel();
  }
  function imageURL(type, i) {
    const item = points[type][i];
    const region = regions.indexOf(item.region);
    const kind = type === 'clan' ? 'clan' : 'landmark';
    return (
      (item.art != null ? JH.art?.(kind, item.art) : null) ||
      JH.art?.('region', region) ||
      'art/' + est[region] + '.webp'
    );
  }
  function panelHeader(title) {
    return (
      '<div class="at-head"><button data-at="back" aria-label="返回">' +
      icon('prev') +
      '</button><strong>' +
      escape(title) +
      '</strong><button data-at="hide" aria-label="收起详情">' +
      icon('close') +
      '</button></div>'
    );
  }
  function options(parts, current, label) {
    return (
      '<option value="">' +
      label +
      '</option>' +
      parts
        .map(
          ([value, name]) =>
            '<option value="' +
            escape(value) +
            '"' +
            (String(current) === String(value) ? ' selected' : '') +
            '>' +
            escape(name) +
            '</option>',
        )
        .join('')
    );
  }
  function renderList() {
    const { type, text, kind, book, region } = state.panel;
    const items = points[type];
    const filters = unique(items.map((item) => item.kind)).map((n) => [n, n]);
    const books = type === 'clan' ? unique(groups.flatMap((row) => row.books)).map((n) => [n, n]) : [];
    const caption = type === 'clan' ? '门派与势力' : '山河名录';
    aside.innerHTML =
      panelHeader(caption) +
      '<div class="at-searches"><label>' +
      icon('search') +
      '<input type="search" class="at-search" value="' +
      escape(text) +
      '" aria-label="搜寻' +
      caption +
      '" placeholder="' +
      (type === 'clan' ? '门派、分舵或驻地' : '地名、别名或城内要处') +
      '"></label><div><select data-filter="region" aria-label="所属地域">' +
      options(
        regions.map((id) => [id, places[id]]),
        region,
        '全境',
      ) +
      '</select><select data-filter="kind" aria-label="类别">' +
      options(filters, kind, '各类') +
      '</select>' +
      (type === 'clan'
        ? '<select data-filter="book" aria-label="所属原著">' + options(books, book, '原著') + '</select>'
        : '') +
      '</div><div class="at-count"></div></div><div class="at-list"></div>';
    updateList();
  }
  function updateList() {
    const { type, text, kind, book, region, layer } = state.panel;
    const rows = points[type];
    const term = text.trim();
    const ids = entryIds(type, layer, region).filter((id) => {
      const item = rows[id];
      if ((kind && item.kind !== kind) || (book && !item.books.includes(book))) return false;
      if (!term) return true;
      const terms = [names[type][id], places[item.region], ...item.aliases];
      if (type === 'clan') terms.push(places[item.anchor], ...item.books);
      return terms.some((name) => name.includes(term));
    });
    get('.at-count').innerHTML =
      '<span>' +
      ids.length +
      ' / ' +
      rows.length +
      '　' +
      (state.year != null ? state.year + ' 年' : '历代') +
      '</span><button data-at="clear">清除筛选</button>';
    const all = ids
      .map((i) => {
        const row = rows[i];
        const alias = term && row.aliases.find((a) => a.includes(term));
        const note = row.kind + ' · ' + (type === 'clan' ? places[row.anchor] : places[row.region]);
        return listButton(
          type + ':' + i,
          names[type][i] + (alias && !names[type][i].includes(term) ? ' · ' + alias : ''),
          note,
        );
      })
      .join('');
    get('.at-list').innerHTML = all || '<p>此处未找到相符的记载。</p>';
  }
  function section(title, content) {
    return content ? '<div class="at-section"><h4>' + title + '</h4>' + content + '</div>' : '';
  }
  function chips(ids, type) {
    return ids.length
      ? '<div class="at-chips">' +
          ids.map((i) => listButton(type + ':' + i, names[type][i])).join('') +
          '</div>'
      : '';
  }
  function cast(ids) {
    return ids.length
      ? '<div class="at-cast">' +
          ids
            .map(
              (id) =>
                '<button data-at="person:' +
                id +
                '"><img loading="lazy" alt="" src="' +
                photo(id, true) +
                '">' +
                escape(crew.get(id).name) +
                '</button>',
            )
            .join('') +
          '</div>'
      : '';
  }
  function linkEvents(entries, limit = 5) {
    if (!entries.length) return '';
    const line = (e) => listButton('event:' + e.id, eventTitle(e), shortDate(e) + ' · ' + e.id.slice(-4));
    const first = entries.slice(0, limit).map(line).join('');
    return (
      first +
      (entries.length > limit
        ? '<details><summary>其余 ' +
          (entries.length - limit) +
          ' 则</summary>' +
          entries.slice(limit).map(line).join('') +
          '</details>'
        : '')
    );
  }
  function geography(i, opened) {
    const rec = locations[i];

    let html = '';
    const isRegion = hubs.has(i);
    if (isRegion) {
      const terrain = activeLayers().filter((n) => n !== 1 && n !== 2);
      if (terrain.length) {
        const ids = unique(terrain.flatMap((n) => entryIds('place', n, i))).filter((id) => id !== i);
        html += section('境内各处', chips(ids, 'place'));
      }
    } else {
      const local = rec.aliases.filter(
        (name) =>
          !name.includes('密') && !name.includes('藏') && !name.includes('旧事') && name.length <= 10,
      );
      if (i === 142) {
        const spots = [
          [
            '北门粮巷',
            '越过吊桥，粮房与旧仓便在巷中。杜婆子清早架起汤锅，换防的军汉与卸粮的脚夫在这里碰面。',
          ],
          ['西大校场', '城西宽阔，练兵场旁设有武棚。群雄齐集时，便能在这里立台设席。'],
          ['安抚使署', '军中符令从这里发出，连城门几时启闭、夜间哪队人出城也要问过此处。'],
        ];
        html += section(
          '城内外要处',
          spots
            .map(([name, copy]) => '<details><summary>' + name + '</summary><p>' + copy + '</p></details>')
            .join('') + chips([144, 143, 145], 'place'),
        );
      } else if (local.length)
        html += section('别称与近处', '<p>' + escape(unique(local).join('、')) + '</p>');
    }
    const nodes = groupsHere(i).filter(
      (id) =>
        !isRegion ||
        activeLayer(0) ||
        activeLayer(inSect(groups[id]) ? 1 : 2) ||
        (!activeLayer(1) && !activeLayer(2)),
    );
    html += section('相关门派与势力', chips(nodes, 'clan'));
    const path = nearby(i);
    if (path.length) {
      const links = path
        .map(
          ([a, b, mode, time, note]) =>
            '<details><summary>' +
            escape(places[a]) +
            ' → ' +
            escape(places[b]) +
            '</summary><p>' +
            escape(mode + ' · ' + time) +
            '</p><p>' +
            escape(note) +
            '</p>' +
            chips(
              [a, b].filter((id) => id !== i),
              'place',
            ) +
            '</details>',
        )
        .join('');
      html += section('道路与渡口', links);
    }
    const changes = scope(i)
      .flatMap((j) => locations[j].changes)
      .filter(([y]) => state.year == null || y <= state.year)
      .map(([, id]) => weeks.get(id))
      .filter(Boolean);
    if (changes.length) html += section('地方变迁 · 依故事走向而定', linkEvents(changes, 2));
    return html;
  }
  function clanInfo(i, opened) {
    const item = groups[i];
    const label = item.primary ? (mainSeats.has(clans[i]) ? '总坛与驻地' : '相关驻地') : '往来地域 · 示意';
    let html = section(label, chips(unique([item.anchor, item.region]), 'place'));
    const affiliated = groups.map((row, i) => i).filter((k) => groups[k].parent === i);
    if (item.parent != null) html += section('所属与渊源', chips([item.parent], 'clan'));
    html += section('分支与传承', chips(affiliated, 'clan'));
    if (clans[i] === '丐帮')
      html += section(
        '帮中信物与传承',
        '<div class="at-chips">' +
          listButton('weapon:打狗棒', '打狗棒', '历代信物') +
          listButton('art:打狗棒法', '打狗棒法', '棒法师承') +
          '</div><p>持棒可以为信，三十六路棒法却要另拜师父，听过口诀，再一招招亲自练过。</p>',
      );
    if (item.arts.length && opened)
      html += section(
        '门中武学与相关招式',
        '<div class="at-chips">' +
          item.arts
            .map((name) =>
              JH.arts?.includes(name) && window.openMartial
                ? listButton('art:' + name, name)
                : '<span>' + escape(name) + '</span>',
            )
            .join('') +
          '</div>',
      );
    html += section('出自', '<p>' + item.books.map((b) => '《' + b + '》').join(' ') + '</p>');
    return html;
  }
  function renderRecord() {
    const { type, id } = state.panel;
    const item = points[type][id];
    const isClan = type === 'clan';
    const opened = !JH.safe || state.panel.revealed;
    const inTime = events(type, id);
    const ids = isClan
      ? item.people.filter(
          (k) => crew.has(k) && (state.year === null || inTime.some((e) => e.people.includes(k))),
        )
      : witnesses(id);
    const who = activeLayer(4) ? state.person : '';
    if (who && ids.includes(who)) {
      ids.splice(ids.indexOf(who), 1);
      ids.unshift(who);
    }
    const desc = opened
      ? item.more.map(([h, p]) => section(escape(h), '<p>' + escape(p) + '</p>')).join('')
      : '';
    const label =
      (state.year === null ? '历代' : state.year + ' 年') +
      '　·　' +
      (isClan ? item.kind : hubs.has(id) ? '地域总览' : places[item.region]);
    const image = imageURL(type, id);
    const title = names[type][id];
    let body =
      '<div class="at-place-art"><img src="' +
      escape(image) +
      '" alt=""><div><small>' +
      label +
      '</small><h2>' +
      escape(title) +
      '</h2></div></div>';
    body += '<div class="at-text"><p>' + escape(item.intro) + '</p>';
    if (!isClan && who && origins.has(who) && ids.includes(who))
      body += section(
        '人物故里',
        '<p>' + escape(crew.get(who).name + ' · ' + crew.get(who).origin) + '</p>',
      );
    if (!isClan && state.layer === 3 && state.panel.event && weeks.has(state.panel.event))
      body += section('来时节点', linkEvents([weeks.get(state.panel.event)]));
    if (JH.safe)
      body +=
        '<button class="at-unseal" data-at="reveal">' +
        (opened ? '收起旧事' : '展开本条旧事 · 含剧透') +
        '</button>';
    if (opened) body += desc;
    if (isClan) body += clanInfo(id, opened);
    if (id === 142 && !isClan)
      body += section(
        '襄阳纪年',
        '<div class="at-chips">' +
          [179, 194, 210, 228].map((t) => listButton('year:' + t, t + ' 年')).join('') +
          '</div>',
      );
    if (id === 142 && !isClan && state.year != null) {
      const record = {
        179: '汉水两岸传来蒙古军动向。郭靖与黄蓉初到襄阳，得先想法子把边情送进安抚使署。',
        194: '襄阳的渡船运着军粮，北门粮巷忙着收米。阿微从缓渡学起，城外的兵事也越来越近。',
        210: '郭襄将满十六岁，郭宅内外宾客往来。城头军情正急，丐帮也在准备一场大会。',
        228: '入冬后，南门外还有沿江下行的渡船。泊处的人等着城里的消息。',
      }[state.year];
      if (record) body += section('这一年的襄阳', '<p>' + record + '</p>');
    }
    if (!isClan && hubs.has(id)) body += geography(id, opened);
    body += section(isClan ? '相关人物' : '人物足迹', cast(ids.slice(0, opened ? ids.length : 8)));
    const relevant = who ? inTime.filter((e) => e.people.includes(who)) : inTime;
    if (relevant.length)
      body += section(
        (who ? crew.get(who)?.name + '行迹' : '江湖往事') + ' · ' + relevant.length + ' 则',
        linkEvents(relevant),
      );
    else if (state.year !== null)
      body += section('江湖往事', listButton('all', '此年暂无关联 · 查看历代', arrow));
    if (!isClan && !hubs.has(id)) body += geography(id, opened);
    body +=
      '<div class="at-end"><button data-at="focus">定位舆图</button><button data-at="list:' +
      type +
      '">' +
      (isClan ? '全部势力' : '山河名录') +
      '</button></div></div>';
    aside.innerHTML =
      panelHeader(places[item.region] + '　/　' + (isClan ? '门派录' : '山河图')) +
      '<div class="at-scroll">' +
      body +
      '</div>';
    const img = get('.at-place-art img');
    img.addEventListener(
      'error',
      () => {
        img.src = 'art/' + est[regions.indexOf(item.region)] + '.webp';
      },
      { once: true },
    );
  }
  function renderPanel() {
    menu();
    aside.hidden = !state.panel;
    if (!state.panel) {
      aside.replaceChildren();
      return;
    }
    if (state.panel.list) renderList();
    else renderRecord();
    const panel = get('.at-scroll,.at-list');
    panel.scrollTop = state.panel.scroll || 0;
  }

  function setYear(y) {
    state.year = y;
    renderPanel();
  }
  function chooseLayer(n) {
    state.panel = null;
    undo = [];
    if (state.stack) {
      const active = activeLayers();
      if (active.includes(n) && active.length > 1) active.splice(active.indexOf(n), 1);
      else if (!active.includes(n)) active.unshift(n);
      state.layer = active.shift();
      state.extra = active.reduce((bits, i) => bits | (1 << i), 0);
    } else {
      state.layer = n;
      state.zoom = 1;
    }
    renderPanel();
  }
  function command(cmd) {
    const [op, arg] = cmd.split(':');
    switch (op) {
      case 'list':
        list(arg);
        break;
      case 'clan':
      case 'place':
        select(op, +arg);
        break;
      case 'layer':
        chooseLayer(+arg);
        break;
      case 'stack':
        state.stack = !state.stack;
        state.extra = 0;
        renderPanel();
        break;
      case 'back':
        back();
        break;
      case 'hide':
        hide();
        break;
      case 'reveal':
        state.panel.revealed = !state.panel.revealed;
        renderPanel();
        break;
      case 'event':
        window.showEvent?.(arg);
        break;
      case 'person':
        window.showPerson?.(arg);
        break;
      case 'weapon':
        window.openMartial?.('weapon', arg);
        break;
      case 'art':
        window.openMartial?.('arts', arg);
        break;
      case 'focus': {
        const { type, id } = state.panel;
        if (type === 'place') state.layer = 0;
        select(type, id);
        hide();
        break;
      }
      case 'clear':
        state.year = null;
        Object.assign(state.panel, { region: null, kind: '', book: '', text: '', layer: -1, scroll: 0 });
        renderPanel();
        break;
      case 'year':
        setYear(+arg);
        break;
      case 'all':
        setYear(null);
        break;
      case 'in':
        zoomTo(state.zoom * 1.6);
        break;
      case 'out':
        zoomTo(state.zoom / 1.6);
        break;
      case 'empty':
        state.year = null;
        state.person = '';
        menu();
        zoomTo(1);
        break;
      case 'home':
        zoomTo(1);
        break;
    }
  }
  function controls() {
    let dragged = false;
    for (const name of ['wheel', 'touchstart', 'touchend', 'touchmove'])
      board.addEventListener(name, (e) => e.stopPropagation(), { passive: true });
    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoomTo(state.zoom * Math.exp(-Math.sign(e.deltaY) * 0.175), e.clientX, e.clientY);
      },
      { passive: false },
    );
    stage.onpointerdown = (e) => {
      if (e.button !== 0) return;
      if (!gestures.size) dragged = false;
      gestures.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!e.target.closest('button')) stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = (e) => {
      const p = gestures.get(e.pointerId);
      if (!p) return;
      const x = e.clientX,
        y = e.clientY;
      if (!dragged && Math.hypot(x - p.x, y - p.y) < 5) return;
      dragged = true;
      stage.setPointerCapture(e.pointerId);
      const q = [...gestures.values()].find((pt) => pt !== p);
      if (q) {
        const gap = Math.hypot(q.x - p.x, q.y - p.y);
        if (gap > 1) zoomTo((state.zoom * Math.hypot(q.x - x, q.y - y)) / gap, q.x, q.y);
      } else {
        state.cx -= (x - p.x) / state.zoom / stage.clientWidth;
        state.cy -= (y - p.y) / state.zoom / stage.clientHeight;
        refresh();
      }
      p.x = x;
      p.y = y;
    };
    stage.onpointerup =
      stage.onpointercancel =
      stage.onlostpointercapture =
        (e) => gestures.delete(e.pointerId);
    board.onclick = (e) => {
      e.stopPropagation();
      if (dragged && stage.contains(e.target) && e.detail) return;
      const action = e.target.closest('[data-at]');
      if (action) command(action.dataset.at);
    };
    board.oninput = (e) => {
      const el = e.target;
      if (el.matches('.at-search')) {
        state.panel.text = el.value;
        updateList();
        get('.at-list').scrollTop = 0;
      }
      if (el.matches('.at-range')) setYear(+el.value);
    };
    board.onchange = (e) => {
      const el = e.target,
        key = el.dataset.filter;
      if (key) {
        state.panel[key] = key === 'region' ? (el.value === '' ? null : +el.value) : el.value;
        updateList();
        get('.at-list').scrollTop = 0;
      }
      if (el.matches('.at-name')) {
        state.person = el.value;
        state.zoom = 1;
        state.panel = null;
        renderPanel();
      }
    };
    board.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' && state.panel) {
        e.preventDefault();
        back();
        return;
      }
      if (e.target.closest('select,input,aside')) return;
      const op = { '+': 'in', '=': 'in', '-': 'out', Home: 'home' }[e.key];
      if (op) {
        e.preventDefault();
        command(op);
        return;
      }
      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        state.cx += ((Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * 0.1) / state.zoom;
        state.cy += ((Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) * 0.1) / state.zoom;
        refresh();
      }
    };
  }
  window.initAtlas = (root) => {
    observer?.disconnect();
    gestures.clear();
    paintKey = '';
    undo = [];
    indexEvents();
    Object.assign(state, {
      layer: 0,
      extra: 0,
      stack: false,
      cx: 0.5,
      cy: 0.5,
      zoom: 1,
      year: null,
      person: '',
      panel: null,
    });
    root.innerHTML =
      '<div class="at-board"><div class="at-stage" tabindex="0" aria-label="山河图，滚轮或双指缩放，拖动平移"><div class="at-terrain"></div><canvas class="at-routes"></canvas><div class="at-pins"></div><button class="at-empty" data-at="empty" hidden></button></div>' +
      '<div class="at-hero"><strong></strong><small class="at-legend"></small></div><button data-at="stack" class="at-stack"></button>' +
      '<div class="at-layers">' +
      layers
        .map(
          (n, i) =>
            '<button class="at-layer" data-at="layer:' +
            i +
            '"><i>' +
            icons[i] +
            '</i><span>' +
            n +
            '</span></button>',
        )
        .join('') +
      '</div>' +
      '<div class="at-index"><button data-at="list:place">' +
      icon('search') +
      '山河名录</button><button data-at="list:clan">门派势力</button></div>' +
      '<select class="at-name" aria-label="选择群侠">' +
      options(
        ROSTER.map((p) => [p.id, p.name]),
        state.person,
        '众侠行迹',
      ) +
      '</select>' +
      '<div class="at-zoom"><button data-at="in" aria-label="放大">＋</button><button class="at-zoom-value" data-at="home" title="天下全图"></button><button data-at="out" aria-label="缩小">−</button></div>' +
      '<div class="at-when"><strong></strong><input class="at-range" type="range" min="0" max="330" aria-label="江湖历年份"><button data-at="all">历代总览</button></div><aside class="at-panel" hidden></aside></div>';
    board = root.firstElementChild;
    stage = get('.at-stage');
    aside = get('.at-panel');
    controls();
    renderPanel();
    observer = new ResizeObserver(refresh);
    observer.observe(stage);
  };
  function ensureBoard() {
    if (document.querySelector('dialog[open]')) pushMap();
    if (!board?.isConnected) openChapter('lands');
    indexEvents();
    return board?.isConnected;
  }
  function pushMap() {
    const parent = { board, stage, aside, observer, undo, state: { ...state }, safe: JH.safe };
    const modal = document.createElement('dialog');
    modal.className = 'at-modal';
    modal.setAttribute('aria-label', '山河图');
    modal.innerHTML = '<button class="at-exit">‹　返回上页</button><div class="at-modal-main"></div>';
    document.body.append(modal);
    modal.querySelector('.at-exit').onclick = () => modal.close();
    modal.addEventListener(
      'close',
      () => {
        observer?.disconnect();
        gestures.clear();
        paintKey = '';
        modal.remove();
        ({ board, stage, aside, observer, undo } = parent);
        Object.assign(state, parent.state);
        if (board?.isConnected) {
          observer.observe(stage);
          if (parent.safe !== JH.safe) {
            for (const st of [state, ...undo]) if (st.panel) st.panel.revealed = false;
            renderPanel();
          } else refresh();
        }
      },
      { once: true },
    );
    modal.showModal();
    window.initAtlas(modal.lastElementChild);
  }
  window.atlasList = (type) => {
    if (ensureBoard()) command('list:' + (type === 'clan' ? 'clan' : 'place'));
  };
  window.openAtlas = ({ place, clan, event, person } = {}) => {
    if (!ensureBoard()) return;
    state.year = null;
    state.stack = false;
    state.extra = 0;
    if (person) {
      state.person = person;
      chooseLayer(4);
      return;
    }
    if (event) {
      const e = weeks.get(event);
      state.year = e?.year ?? null;
      place = place || eventPlaces[event]?.[0];
      state.layer = 3;
    } else state.layer = 0;
    const type = clan != null ? 'clan' : 'place',
      value = clan ?? place;
    let id = typeof value === 'number' ? value : names[type].indexOf(value);
    if (id < 0) id = points[type].findIndex((row) => row.aliases.includes(value));
    if (id < 0 && type === 'clan' && value) id = clans.findIndex((name) => name.startsWith(value));
    if (points[type][id]) {
      select(type, id);
      if (event) {
        state.panel.event = event;
        renderPanel();
      }
    } else list(type);
  };
  window.addEventListener('jh:safety', () => {
    if (!board?.isConnected) return;
    for (const st of [state, ...undo]) if (st.panel) st.panel.revealed = false;
    renderPanel();
  });
})();
