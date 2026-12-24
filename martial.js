window.viewSheet=(url,title)=>{
 const d=document.createElement('dialog');d.className='jhPicture';d.ariaLabel=title;d.innerHTML='<img alt=""><button>收起全图　×</button>';d.firstChild.src=url;d.firstChild.alt=title;document.body.append(d);d.onkeydown=e=>e.stopPropagation();d.onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal()
};
window.jhWheel=(steps,count)=>`<svg class="jhWheel" viewBox="-150 -150 300 300" fill="none" stroke="currentColor" aria-hidden="true"><circle r="145" stroke-width=".6"/><circle r="141" stroke-dasharray="1 3"/><circle r="122" stroke-width=".5"/><circle r="91"/><circle r="86" stroke-dasharray="1 4"/>${Array.from({length:steps},(_,i)=>`<g transform="rotate(${360*i/steps})" opacity="${i<count?1:.32}"><path d="M-3 -137V-126 M3 -137V-126"/><path fill="currentColor" d="M0 -140L3 -132L0 -126L-3 -132Z"/></g>`).join('')}<circle r="139" transform="rotate(-90)" pathLength="100" stroke-dasharray="${count/steps*100} 100" stroke-width="2" stroke="#ffdd89"/><g opacity=".55" stroke-width=".65">${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" d="M0 -84Q-64 -25 0 61Q64 -25 0 -84ZM0 -80L0 -63"/>`).join('')}</g></svg>`;


(function createHall(nested) {
  'use strict';
  const data = JH.martial,
    lab = data.labs,
    books = data.play;
  const names = { play: '江湖道', arts: '武学', weapon: '兵器', treasure: '宝物' };
  const hall = document.createElement('dialog');
  if (!nested) hall.id = 'mHall';
  hall.className = 'martialHall';
  hall.setAttribute('aria-label', '江湖道与藏宝阁');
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
  let chapter=0,slide=0,choices={};
  const frame = () => {
    hall.innerHTML =
      '<div class="mhTop"><b>江湖一生</b>' +
      '<span>江湖道</span>'+
      btn('ranks','武道十三关')+btn('view','赏全图')+btn('close', '<span aria-label="关闭">×</span>') +
      '</div><div class="mhStage"></div>';
  };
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
          ) + readout(JH.safe?years[a].safe:years[a].intro)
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
      case '4-0':{
        const progress=12*a+b+1;
        return `<div class="mhPulse"><div class="mhDisk">${jhWheel(36,progress)}<div><strong>${lab.pulses[b]}经</strong><small>${progress} ／ 36 格</small></div>${lab.pulses.map((name,i)=>`<button data-m="b:${i}" style="left:${50+35*Math.sin(i*Math.PI/6)}%;top:${50-35*Math.cos(i*Math.PI/6)}%" aria-current="${i===b}">${name}</button>`).join('')}</div><div><small>十二正经</small>${row(['首轮','次轮','末轮'])}<p>${b===11?(a===2?'三轮已毕，三十六格贯通。':'肝经收束，下一轮自肺经再起。'):'由'+lab.pulses[b]+'经循行至'+lab.pulses[b+1]+'经。'}</p>${btn('ranks:4','查阅通脉关　›')}</div></div>`;
      }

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
          )+btn('ranks:'+a,'细看'+lab.cultivation[a][0]+'　›')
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
  const paintings=[['bian','p0505','t39'],['c0','r31','t49'],['p0087','a35','c4'],['a1','a52','dugu'],['a77','a24','a96','a125'],['a21','a22','a69','footwork'],['w1','armor','ring'],['t37','a144','r97']];
  function readPage(){
   const stage=el('.mhStage'),article=books[chapter],part=article.slides[slide];choices={};
   const url=pic(paintings[chapter][slide]);stage.dataset.path=url;
   stage.innerHTML=`<section class="mhPage"><div class="mhVisual ${paintings[chapter][slide].startsWith('p')?'mhPortrait':''}"><img class="mhArt" src="${url}" alt=""><div class="mhStamp"><span>${part[0]}</span>${btn('picture','赏全图')}</div></div><div class="mhCopy"><div class="mhSeal">第${cn[chapter]}篇　／　${article.name}</div><h2>${article.title}</h2><div class="mhTags">${article.slides.map((s,i)=>btn('slide:'+i,s[0],i===slide)).join('')}</div><p>${part[1]}</p><p>${part[2]}</p><div class="mhLab">${labContent()}</div><div class="mhActions">${btn('jump',part[3]+'　›')}${btn('prev','‹　上页')}${btn('next',slide===article.slides.length-1?'下篇　›':'下页　›')}</div></div></section><div class="mhFooter">${books.map((c,i)=>btn('chapter:'+i,'<small>'+num(i)+'</small>'+c.name,chapter===i)).join('')}</div>`;
  }

  function step(n) {
    slide += n;
      if (slide < 0) {
        chapter = (chapter + books.length - 1) % books.length;
        slide = books[chapter].slides.length - 1;
      } else if (slide >= books[chapter].slides.length) {
        chapter = (chapter + 1) % books.length;
        slide = 0;
      }
      readPage();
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
    if(key!=='play') return Ink.item(key,term);
    frame();
    if(!hall.open)hall.showModal();
    if(!fromPage){chapter=Math.max(0,books.findIndex(v=>v.name===term||v.title===term));slide=0}
    readPage();
  }
  hall.addEventListener('click', (event) => {
    const node = event.target.closest('[data-m]');
    if (!node) return;
    const [key, v] = node.dataset.m.split(':');
    sfx(key === 'chapter' ? 'swoop' : key === 'entry' ? 'flip' : 'jade');
    switch (key) {
      case 'ranks':
          Ink.ranks(v!==undefined?+v:chapter===4?(slide===3?12:slide===2?(choices.a||0):4):0);break;case 'picture':case 'view':return viewSheet(el('.mhStage').dataset.path,books[chapter].title);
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
        if(!chapter&&!slide){const stage=el('.mhStage'),img=el('.mhArt');stage.dataset.path=pic(['bian','c0','c123'][choices.a]);img.src=stage.dataset.path;if(!reduce.matches)img.animate([{opacity:.28,scale:1.04},{opacity:1,scale:1}],{duration:520})}
        break;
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
  function safetyChanged(){if(hall.open)el('.mhLab').innerHTML=labContent()}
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
  window.openMartial = (...a) => (hall.open&&(!a[0]||a[0]==='play') ? createHall(true) : open)(...a);
})();
