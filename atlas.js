(() => {
  'use strict';
  const { places, clans, atlas, eventPlaces } = window.JH;
  const { regions, locations, groups, roads } = atlas;
  const names = { place: places, clan: clans };
  const points = { place: locations, clan: groups };
  const byName = new Map(places.map((name, i) => [name, i]));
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
  const scope = (i) => (hubs.has(i) ? [i, ...children[i]] : [i]);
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
  const unique = (items) => [...new Set(items)];
  const state={year:null};let currentEvents;
  locations.forEach((l, i) => {
    if (i !== l.region) children[l.region].push(i);
  });
  groups.forEach((c, i) => district[c.anchor].push(i));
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
const key=(k,t)=>`<button type="button" data-at="${escape(k)}">${t}</button>`;
const section=(title,html)=>html?`<section class="recUnit"><h3>${title}</h3>${html}</section>`:'';
const chips=(ids,type)=>ids.length?`<div class="recLinks">${unique(ids).map(i=>key(type+':'+i,names[type][i]+'　›')).join('')}</div>`:'';
const photos=ids=>`<div class="recCast">${ids.map(id=>key('person:'+id,`<img src="${photo(id)}" alt="" loading="lazy"><span>${crew.get(id).name}</span>`)).join('')}</div>`;
const routes=list=>list.map(([a,b,mode,time,note,cls])=>`<section class="recRoute"><div>${key('place:'+a,places[a])} <i>⟶</i> ${key('place:'+b,places[b])}</div><small>${cls}　/　${mode}　·　${time}</small><p>${note}</p></section>`).join('');
window.atlasList=type=>Ink.index(type==='clan'?'clan':'place');
window.openAtlas=({clan,place,event,roadsOnly,person,tab=0}={})=>{
 indexEvents();const sect=clan!=null,type=sect?'clan':'place',val=clan??place??eventPlaces[event]?.[0];
 let id=typeof val==='number'?val:names[type].indexOf(val);
 if(id<0&&val)id=points[type].findIndex(x=>x.aliases.includes(val));
 if(id<0&&sect&&val)id=clans.findIndex(s=>s.startsWith(val));
 const obj=points[type][id],who=crew.get(person),special=!!(who||roadsOnly);
 if(!obj&&!special)return atlasList(type);
 const seat=sect?obj.anchor:id,zone=obj?.region,title=who?who.name:roadsOnly?'山河驿路':names[type][id];
 const d=document.createElement('dialog');d.className='scrollRoom recRoom';d.ariaLabel=title;document.body.append(d);
 let shown=false,pg=0,filter='',area=-1,year=event?String(weeks.get(event)?.year||''):'',selected=event?2:tab;
 const areaList=regions.map(i=>[i,places[i]]),stories=who?JH.events.filter(e=>e.people?.includes(person)):roadsOnly?JH.events:events(type,id);
 if(event&&weeks.has(event)&&!stories.includes(weeks.get(event)))stories.unshift(weeks.get(event));
 const tracks=who?unique([...stories.flatMap(e=>eventPlaces[e.id]||[]).map(x=>byName.get(x)),...locations.flatMap((l,i)=>l.people.includes(person)||origins.get(person)===places[i]?[i]:[])]).filter(i=>i!=null):[];
 const cast=special?[]:sect?unique([...(id===4?['0087']:[]),...obj.people.filter(x=>crew.has(x))]):witnesses(id);
 const path=special?roads:nearby(seat),near=special?[]:nearby(zone);
 const tabs=roadsOnly?['驿路 · '+roads.length,'各地纪事']:who?['行迹 · '+tracks.length,'相关纪事']:['风物与源流','人物 · '+cast.length,'纪事 · '+stories.length,'往来'];
 const pages=(list,n,fn)=>{let last=Math.max(1,Math.ceil(list.length/n));pg=Math.min(Math.max(pg,0),last-1);return (list.length?fn(list.slice(pg*n,pg*n+n)):'<p class="recEmpty">此处暂无收录。</p>')+(last>1?`<div class="recPages">${key('prev','‹　上页')}<b>${pg+1} ／ ${last}</b>${key('next','下页　›')}</div>`:'')};
 function intro(){
 const linked=sect?groups.flatMap((g,i)=>g.parent===id?[i]:[]):groupsHere(id),arts=sect?obj.arts:[];
 const extra=sect?section('同门与分支',chips([...(obj.parent!=null?[obj.parent]:[]),...linked],'clan'))+section('门中武学与相关招式',!arts.length?'':'<div class="recLinks">'+arts.map(x=>JH.martial.arts.some(a=>a.name===x)?key('art:'+x,x+'　›'):`<span>${x}　</span>`).join('')+'</div>')+(id===4?section('镇帮信物',key('weapon:打狗棒','打狗棒　›')+key('art:打狗棒法','打狗棒法　›')+'<p>持棒可以为信，三十六路棒法却要另拜师父，一招招亲自练过。</p>'):'')+section('书中相逢',obj.books.map(x=>'《'+x+'》').join(' ')):section('境内各处',chips(children[id],'place'))+section('相关门派与势力',chips(linked,'clan'))+section('别称与近处',obj.aliases.filter(x=>!JH.safe||!/[密藏]|旧事/.test(x)).join('、'));
 return `<p class="recIntro">${obj.intro}</p>`+section(sect?(obj.primary?'驻地与地域':'往来地域'):'所属地域',chips(unique([seat,zone]).filter(i=>sect||i!==id),'place'))+extra+`<div class="recReveal">${JH.safe?key('reveal',shown?'收起旧事　−':'展开旧事 · 含剧透　＋'):''}</div>`+(!JH.safe||shown?obj.more.map(([t,v])=>section(t,'<p>'+v+'</p>')).join(''):'');
 }
 const inZone=i=>area===-1||locations[i]?.region===area;
 const where=()=>`<details class="recFilter"><summary>${area===-1?'全部地域':places[area]}　⌄</summary><div>${[[-1,'全部地域'],...areaList].map(([i,t])=>key('zone:'+i,t)).join('')}</div></details>`;
 function content(){
 if(special&&!selected){if(roadsOnly)return where()+`<div class="recMode">${['全部','本地','跨地'].map(x=>key('mode:'+x,(filter||'全部')===x?'◆ '+x:x)).join('')}</div>`+pages(roads.filter(([a,b,,,,k])=>(!filter||filter===k)&&(inZone(a)||inZone(b))),5,routes);
 return where()+pages(tracks.filter(inZone),12,x=>chips(x,'place'))}
 if(!selected)return intro();
 if(!special&&selected===1)return pages(cast,12,photos);
 if(!special&&selected===3)return section('同地势力',chips(groupsHere(seat).filter(x=>!sect||x!==id),'clan'))+section(path.length?'此地驿路':'域内驿路',pages(path.length?path:near,4,routes))+key('roads','查阅全部驿路　›');
 const es=stories.filter(e=>area===-1||(eventPlaces[e.id]||[]).some(n=>inZone(byName.get(n))));
 const years=unique(es.map(e=>String(e.year))).sort((a,b)=>a-b);
 const list=es.filter(e=>!year||String(e.year)===year).sort((a,b)=>Number(b.id===event)-Number(a.id===event));
 return (special?where():'')+`<details class="recFilter"><summary>${year?year+' 年':'全部年份'}　·　${list.length} 则　⌄</summary><div>${key('year:','全部')+years.map(n=>key('year:'+n,n+' 年')).join('')}</div></details>`+pages(list,8,x=>`<div class="recStories">${x.map(e=>listButton('event:'+e.id,eventTitle(e),e.volume+'　·　'+shortDate(e)+'　'+e.id)).join('')}</div>`);
 }
 const bg=who?photo(person):roadsOnly?pic('r'+(area===-1?97:area)):Ink.geo(type,id);
 function paint(){const art=roadsOnly&&area!==-1?pic('r'+area):bg;
 d.innerHTML=`<div class="roomTop">${key('close','‹　返回')}<strong>${sect?'门派志':who?'群侠行迹':roadsOnly?'道路与行迹':'山河志'}</strong>${key('safe',JH.safe?'防剧透 · 开':'防剧透 · 关')}</div><div class="recSheet"><div class="recArt"><img alt="" src="${art}"><div><small>${special?(who?'足迹所至':'十九域　／　水陆行程'):places[zone]+'　／　'+obj.kind}</small><h2>${title}</h2>${!special?key('map',sect?'进入门派地图　›':'查看地方图　›'):''}${key('view','赏全图')}</div></div><div class="recRight"><div class="recTabs">${tabs.map((x,i)=>key('tab:'+i,x)).join('')}</div><article>${content()}</article></div></div>`;d.querySelectorAll('.recTabs button')[selected].ariaCurrent='true'}
 d.onclick=e=>{let cmd=e.target.closest('[data-at]')?.dataset.at;if(!cmd)return;let [k,x]=cmd.split(':'),n=Number(x);sfx('jade');
 switch(k){case 'close':return d.close();case 'view':return viewSheet(d.querySelector('.recArt img').src,title);case 'safe':return JH.toggle();case 'map':return Ink.record(type,title);case 'place':case 'clan':return openAtlas({[k]:n});case 'roads':return openAtlas({roadsOnly:true});case 'person':return showPerson(x);case 'event':return showEvent(x);case 'art':case 'weapon':return Ink.item(k==='art'?'arts':k,x);
 case 'reveal':shown=!shown;break;case 'zone':area=n;year='';break;case 'mode':filter=x==='全部'?'':x;break;case 'year':year=x;break;case 'tab':selected=n;break;case 'next':pg++;break;case 'prev':pg--;break}
 if(!['next','prev'].includes(k))pg=0;paint();if(k==='reveal')d.querySelector('.recReveal').scrollIntoView({block:'start'})};
 d.onkeydown=e=>{e.stopPropagation();if(['ArrowRight','ArrowLeft'].includes(e.key)){selected=(selected+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;pg=0;paint()}};
 const reset=()=>{shown=false;paint()};window.addEventListener('jh:safety',reset);d.onclose=()=>{window.removeEventListener('jh:safety',reset);d.remove()};paint();d.showModal();
};})();
