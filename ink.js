'use strict';
window.Ink=(()=>{
 const J=window.JH,A=J.atlas,M=J.martial;
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const b=(key,label,c='')=>`<button type="button" class="${c}" data-ink="${esc(key)}">${label}</button>`;
 const gold=(t)=>`<div class="iGold">${esc(t)}</div>`;
 const books=['武经楼','心法阁','凌虚阁','神兵堂','甲藏室','奇珍阁'];
 const writing=['招式','内功','轻功','兵器','防具','异宝'];
 const art={独孤九剑:'dugu',吸星大法:'absorb',凌波微步:'footwork',逍遥派七宝指环:'ring',倚天剑:'weapon',玄铁重剑:'iron',打狗棒:'jade',金轮法王五轮:'wheels',软猬甲:'armor'};
 const T=J.terrain;
 const artOf=r=>pic(art[r.name]||r.type[0]+r.id);
 const subjects=['arts','weapon','treasure'].flatMap(type=>M[type].map((x,i)=>({...x,type,id:i,key:type+':'+i,room:type==='arts'?x.kind==='心法'?1:x.kind==='轻功身法'?2:0:type==='weapon'?3:x.kind==='防具'?4:5})));
 const items=books.map((_,n)=>subjects.filter(x=>x.room===n).sort((a,b)=>Number(!!art[b.name])-Number(!!art[a.name])));
 const places=A.locations.map((x,i)=>({...x,type:'place',key:'place:'+i,id:i,name:J.places[i]}));
 const clans=A.groups.map((x,i)=>({...x,type:'clan',key:'clan:'+i,id:i,name:J.clans[i]}));
 const all=[...subjects,...places,...clans];
 const get=k=>all.find(v=>v.key===k);
 const realms=[['中原腹地',[0,64,53,141,79],56,43,'atlas'],['江南水乡',[97,86,166,186],70,64,'valley'],['西域关山',[229,222],22,32,'border'],['塞北燕云',[254,31,261],68,23,'winter'],['西南诸境',[180,199,218,192],36,70,'peak'],['江海诸岛',[271],87,72,'island']];
 const townArt={142:'city',150:'wudang',272:'peachmap',2:'bian',144:'guo'};
 const town={
  2:[['汴京禁中',50,24,3],['御街',48,47],['汴京清真寺',77,39,4],['汴河',29,70],['汴京宋记米行',67,66,6]],
  150:[['紫霄宫',51,24],['宫前山坪',54,43],['山门',28,55],['山麓竹棚',17,73],['埠头',76,74]],
  272:[['积翠亭',72,27],['桃花阵',48,45],['海湾',25,66],['礁岸',68,73]],
  142:[['北门粮巷',50,31],['襄阳郭宅',68,54,144],['西大校场',25,50],['安抚使署',44,63],['北门吊桥',65,20]]};
 
 const silk=['<path d="M6 17h35v28H6a5 5 0 1 1 5-5V11a5 5 0 1 0-5 5M19 25h15m-15 6h10m-10 6h14"/>','<circle cx="24" cy="24" r="18"/><path d="M24 6a9 9 0 1 1 0 18 9 9 0 1 0 0 18M24 14v3m0 14v3"/>','<path d="M4 37Q12 16 44 6Q37 32 12 36M4 43L35 15M18 31L19 24M26 24L33 23M19 38Q36 37 41 29"/>','<path d="M8 41l10-10m-3-3 19-19 9-4-4 9-19 19M10 24l14 14M6 39l4 4M18 31L40 8"/>','<path d="M5 17l6-9 7-2q6 12 12 0l7 2 6 9-8 3v20l-11 4-11-4V20zM13 20L24 27 35 20M24 27v16M13 29l11 5 11-5"/>','<circle cx="24" cy="25" r="16"/><circle cx="24" cy="25" r="5"/><path d="M24 2v18m0 10v16M8 25h11m10 0h11M13 14l5 5m12 12 5 5m-22 0 5-5m12-12 5-5"/>'];
 let stored=[];try{stored=JSON.parse(localStorage.getItem('jh-ink-books')||'[]')}catch{}
 const saved=new Set(stored.filter(get));
 const modal=(cls,title)=>{const d=document.createElement('dialog');d.className='inkPopup '+cls;d.ariaLabel=title;document.body.append(d);d.onclose=()=>d.remove();d.onkeydown=e=>e.stopPropagation();d.showModal();return d};
 function picture(r){if(!r)return pic('vault');if(r.key?.startsWith('who:'))return photo(r.key.slice(4));if(['arts','weapon','treasure'].includes(r.type))return artOf(r);
  if(r.detailArt)return pic(r.detailArt);
  if(r.type==='clan')return Number.isInteger(r.art)?J.art('clan',r.art):pic('vg'+r.id);
  const region=A.regions.indexOf(r.id);
  if(region!==-1)return J.art('region',region);
  return Number.isInteger(r.art)?J.art('landmark',r.art):pic('vp'+r.id)}
 const boardFor=id=>pic((T.points[id]?'c':'vm')+id);
 function catalogue(list,select,title='藏品目录'){
  const d=modal('inkIndex tgLibrary',title);
  const groups=Array.from(new Set(list.map(x=>x.room).filter(Number.isInteger)));
  const showTabs=groups.length>1||list.some(x=>x.type==='place'||x.type==='clan')&&list.length>50;
  let category=-1,shown=-1,items=[];
  d.innerHTML=`<section><header class="tgShelfTitle"><h2>${esc(title)}</h2><output></output>${b('exit','关闭　×')}</header>
   <div class="tgBrowsing"><aside class="tgSpecimen" aria-hidden="true"></aside><div class="tgStock"><label>${svg('search')}<input type="search" aria-label="搜索${esc(title)}" placeholder="输入名称、类别或作品"></label>
    ${showTabs?`<nav class="tgCats"><button class="on" data-cat="-1">全部</button>${(groups.length?books:realms.map(a=>a[0])).map((v,i)=>!groups.length||groups.includes(i)?`<button data-cat="${i}">${v}</button>`:'').join('')}</nav>`:''}
    <article></article></div></div></section>`;
  const input=d.querySelector('input'),result=d.querySelector('article'),specimen=d.querySelector('aside');
  function show(i){if(i===shown)return;shown=i;let x=items[i];result.querySelector('.tgActive')?.classList.remove('tgActive');result.children[i]?.classList.add('tgActive');if(!x||innerWidth<=750){specimen.replaceChildren();return}
   specimen.innerHTML=`<img alt="" src="${picture(x)}"><section><small>${esc([x.book&&x.book!==x.kind?'《'+x.book+'》':'',x.kind,x.grade].filter(Boolean).join('　·　'))}</small><h3>${esc(x.name)}</h3><p>${esc(x.hook||x.intro||'')}</p></section>`}
  function draw(){shown=-1;const needle=input.value.trim().toLowerCase();items=list.filter(x=>(category===-1||(groups.length?x.room===category:realms[category][1].includes(x.region)))&&[x.name,x.kind,x.book,x.family,...(x.books||[]),J.places[x.anchor],...(x.aliases||[])].join(' ').toLowerCase().includes(needle));
    d.querySelector('output').textContent=items.length+'　/　'+list.length;
    result.innerHTML=items.map(x=>b(x.key,`${innerWidth<=750?'<img loading="lazy" alt="" src="'+(x.key.startsWith('who:')?photo(x.key.slice(4),true):picture(x))+'">':''}<span>${esc(x.name)}</span><small>${esc(x.kind||'')}</small>${TianGong.icon('right')}`)).join('')||'<p>'+(list.length?'未找到相符的条目':'尚未收藏。翻阅画卷时，轻点书签即可收藏。')+'</p>';
    result.scrollTop=0;Array.from(result.children).forEach((el,i)=>{el.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};el.onfocus=()=>show(i)});show(0)
  }
  input.oninput=draw;draw();if(innerWidth>760)input.focus();
  d.onclick=e=>{let tab=e.target.closest('[data-cat]');if(tab){category=Number(tab.dataset.cat);d.querySelectorAll('[data-cat]').forEach(el=>el.classList.toggle('on',el===tab));draw();return}
   const el=e.target.closest('[data-ink]');if(el||e.target===d){d.close();const choice=el&&list.find(x=>x.key===el.dataset.ink);if(choice)select(choice)}};
  d.addEventListener('keydown',e=>{if(!items.length)return;if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();let n=e.target===input?0:Math.max(0,Math.min(items.length-1,shown+(e.key==='ArrowDown'?1:-1)));result.children[n].focus()}else if(e.key==='Enter'&&e.target===input&&!e.isComposing)result.children[0].click()});
 }

 function zoom(src,name){
  const d=modal('inkZoom hjZoom',name);d.innerHTML=`<div><img draggable="false" alt="${esc(name)}" src="${src}"></div><footer>${b('out','−')+b('reset','全幅')+b('in','＋')+b('exit','返回　×')}</footer>`;
  const el=d.querySelector('img'),pt=new Map();let x=0,y=0,k=1,moved=false,dist=0;
  function render(){let a=Math.max(0,(el.offsetWidth*k-innerWidth)/2),b=Math.max(0,(el.offsetHeight*k-innerHeight)/2);x=Math.max(-a,Math.min(a,x));y=Math.max(-b,Math.min(b,y));el.style.transform=`translate(${x}px,${y}px) scale(${k})`;d.querySelector('[data-ink=reset]').textContent=k===1?'全幅':Math.round(k*100)+'%'}
  function scale(n,u=innerWidth/2,v=innerHeight/2){let old=k;k=Math.max(1,Math.min(6,n));x+=(u-innerWidth/2-x)*(1-k/old);y+=(v-innerHeight/2-y)*(1-k/old);render()}
  const gap=()=>{const [a,b]=pt.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pt.set(e.pointerId,e);moved=pt.size>1;if(moved)dist=gap()};
  el.onpointermove=e=>{if(!pt.has(e.pointerId))return;let prev=pt.get(e.pointerId),dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;pt.set(e.pointerId,e);if(pt.size===1){x+=dx;y+=dy;render()}else{let now=gap();scale(k*now/Math.max(1,dist));dist=now}};
  el.onpointerup=e=>{if(!moved)scale(k===1?2.6:1,e.clientX,e.clientY);pt.delete(e.pointerId)};el.onpointercancel=e=>pt.delete(e.pointerId);
  d.onwheel=e=>{e.preventDefault();scale(k*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)};
  d.onclick=e=>{const v=e.target.closest('[data-ink]')?.dataset.ink;if(v==='exit')d.close();else if(v)scale(v==='reset'?1:k*(v==='out'?.7:1.45))};
  const ro=new ResizeObserver(render);ro.observe(el);d.addEventListener('close',()=>ro.disconnect());
 }

 const picks=r=>r.type==='place'?[['出生地','定为出生地'],['籍贯','定为籍贯'],['住所','定为居所'],['当前地点','从此处开局']]:r.type==='clan'?[['所属势力','加入此门']]:r.type==='arts'?[[['外功与熟练度','主修心法','技艺与轻功'][r.room],'已掌握'],['初入江湖所求','希望修习'],['秘籍','持有秘籍']]:[[r.room===3?'随手':r.room===4?'里衣':'行囊与产业',r.room===5?'收入行囊':'随身装备'],['兵器与宝物','已持有'],['初入江湖所求','希望获得']];
 function assign(r,field,close){
  const options=field?[[field,'确认为'+field]]:picks(r);
  const d=modal('inkChoose','写入名帖');
  d.innerHTML=`<section>${gold('入世　／　写入名帖')}<h2>${esc(r.name)}</h2>${options.map(([k,t],i)=>b('pick:'+i,t+(window.inkRead(k)?'<small>原有 · '+esc(window.inkRead(k))+'</small>':''))).join('')}${b('exit','返回')}</section>`;
  d.onclick=e=>{let v=e.target.closest('[data-ink]')?.dataset.ink;if(!v)return;d.close();if(v==='exit')return;let k=options[+v.split(':')[1]][0];const value=(k==='初入江湖所求'?(r.type==='arts'?'修习':'寻得'):'')+r.name;window.inkWrite(k,value);close?.()};
 }
 let current;
 function mount(host,mode,opts={}){
  const portal=host.tagName==='DIALOG';
  let state={view:mode},stack=[];let lastArt='';
  const root=document.createElement('div');root.className='ink';host.replaceChildren(root);
  const close=()=>{if(portal)host.close();else act('home')};
  const enter=(s)=>{const p=stack.at(-1);if(p&&p.view===s.view&&((s.view==='sect'&&p.id===s.id)||(s.view==='record'&&p.r.key===s.r.key)))state=stack.pop();else{stack.push(state);state=s}paint()};
  const back=()=>{if(stack.length){state=stack.pop();paint();return true} if(portal){close();return true}return false};
  const visit=r=>r.type==='clan'?sect(r.id):open(r);const open=r=>{if(!r)return;enter({view:'record',r,leaf:0})};
  const navi=(step)=>{const {r,view}=state;if(view==='record'){const list=r.type==='clan'?clans:r.type==='place'?places.filter(x=>x.region===r.region):items[r.room];state={view:'record',r:list[(list.findIndex(x=>r.key===x.key)+step+list.length)%list.length],leaf:0};paint()}
    else if(view==='vault'){open(items[step>0?0:5][0])}else if(view==='region'&&state.pages>1){state.p=(state.p+step+state.pages)%state.pages;paint()}};
  const ctl={back,turn:navi,paint:()=>{for(const s of [...stack,state])s.reveal=false;paint()}};if(!portal){current?.release?.();ctl.release=()=>cleanup?.();current=ctl;}
  function frame(body,cls='',bg='vault'){
   cleanup?.();cleanup=null;const old=root.querySelector('.iScene');const last=old&&getComputedStyle(old).backgroundImage;document.querySelector('.iToast')?.remove();root.className='ink '+cls;setArtwork(root,bg.includes('/')||bg.startsWith('blob:')?bg:pic(bg),'--view');
   root.innerHTML=`<div class="iScene"></div><div class="iBody">${body}</div>${portal?b('exit',(opts.field?'返回创角':'返回上页')+'　×','iClose'):''}`;
   if(last&&lastArt!==bg&&!reduce.matches){
     const fade=document.createElement('div');fade.className='iDeparture';fade.style.backgroundImage=last;root.prepend(fade);
     fade.animate([{opacity:.84,transform:'scale(1)'},{opacity:0,transform:cls.startsWith('iMap')?'scale(1.24)':'scale(1.035)'}],{duration:610,easing:'cubic-bezier(.22,.74,.28,1)',fill:'forwards'}).onfinish=()=>fade.remove();
   }lastArt=bg;
  }
  function vault(){frame(`<section class="iTitle">${gold('江湖一生　／　百家珍藏')}<h2>藏宝阁</h2><p>一剑，一卷，一段故人旧事。</p><div>${b('catalog',svg('list')+'全部藏品　300')}${b('mine','收藏册　'+saved.size)}</div></section><div class="iRooms" aria-label="六阁">${books.map((name,i)=>b('room:'+i,`<svg viewBox="0 0 48 48">${silk[i]}</svg><span>${name}<small>${writing[i]}　${items[i].length}</small></span>`)).join('')}</div>`,'iVault');
    const bg=root.querySelector('.iScene'),rooms=root.querySelector('.iRooms');
    const images=['a21','a1','footwork','w1','armor','ring'];
    const captions=['剑有来路，掌有去处。','一息入丹田，百脉自通。','踏水无痕，回首月明。','利刃有主，重剑无锋。','金缕藏锋，一衣护身。','方寸信物，千里故人。'];
    const hover=document.createElement('div');hover.className='iStudy';bg.after(hover);
    let delayed;
    function focus(i){clearTimeout(delayed);delayed=setTimeout(()=>{
      if(!hover.isConnected)return;if(i>=0)setArtwork(hover,pic(images[i]));
      hover.classList.toggle('open',i>=0);
      root.querySelector('.iTitle p').textContent=captions[i]||'一剑，一卷，一段故人旧事。';
    },130)}
    Array.from(rooms.children).forEach((el,i)=>{el.onpointerenter=e=>{if(e.pointerType==='mouse')focus(i)};el.onfocus=()=>focus(i);el.onblur=()=>focus(-1)});
    rooms.onpointerleave=()=>focus(-1);
   }
  function record(){const {r,leaf}=state,isPlace=r.type==='place',isSite=isPlace||r.type==='clan',list=isSite?(isPlace?places.filter(x=>x.region===r.region):clans):items[r.room];
   const src=picture(r);
   const family=stack.at(-1)?.view==='sect'?'门派地图':stack.length?(stack.at(-1).r?.name||({vault:'藏宝阁',region:J.places[r.region],town:J.places[stack.at(-1).id],map:'天下舆图'}[stack.at(-1).view]||'上页')):'返回';
   const meta=isSite?r.kind:[r.kind,r.grade].filter(Boolean).join('　·　');
   const parts=isSite?['风貌','纪事','人物']:['鉴赏','源流','关联'];
   const related=(r.people||[]).map(id=>ROSTER.find(x=>x.id===id)).filter(Boolean);
   const near=isPlace?clans.filter(x=>x.anchor===r.id):[];
   const linked=r.type==='clan'?subjects.filter(x=>r.arts?.includes(x.name)):[];
   const note=r.book?`<div class="iNote"><span>出典</span>《${esc(r.book)}》</div>`:'';
   const paragraph=!leaf?'<p>'+esc(r.hook||r.intro)+'</p>'+note:J.safe&&!state.reveal?`<p>下页涉及人物经历与剧情。</p>${b('unveil','单独揭晓本篇　›','iUnderline')}`:leaf===1?(isSite?r.more.map(([t,p])=>`<h3>${esc(t)}</h3><p>${esc(p)}</p>`).join(''):`<p>${esc(r.about)}</p><p>${esc(r.extra)}</p>`):`<div class="iChips">${related.map(x=>b('hero:'+x.id,x.name)).join('')}${[...near,...linked].map(x=>b(x.key,esc(x.name))).join('')}${r.book?b('story','《'+esc(r.book)+'》'):b('details','地方志与沿革')}</div>`;
   const tabs=parts.map((l,i)=>b('leaf:'+i,l,i===leaf?'on':'')).join('');
   frame(`<div class="iTrail">${portal&&!stack.length?'':b('back',svg('prev')+(family.length>5?'上一级':family))}${b('catalog',svg('list')+'目录')}${b('mine','收藏册')}</div><div class="iSpread"><section><div class="iDesc">${gold(isSite?meta:books[r.room]+'　／　'+meta)}<h2 class="${r.name.length>=6?'long':''}">${esc(r.name)}</h2><div class="iTabs">${tabs}</div><article>${paragraph}</article></div><div class="iTools">${b('assign',opts.field?(valid(opts.field,r)?'选为'+opts.field:'筛选可用条目'):'写入名帖','iSeal')}${isSite?(isPlace?(nearby(r.id)||b('district:'+r.region,'所在地域','iUnderline')):b('sect:'+r.id,'门派地图','hjAccent'))+b('details',isPlace?'道路':'渊源','iUnderline'):''}<div class="iRibbon"></div></div></section><button class="iPicture" data-ink="zoom"><img src="${src}" alt="${esc(r.name)}"><span>${svg('enlarge')} ${isSite?'赏全图':'原画'}</span></button></div><div class="iPages">${b('prev',svg('prev')+'上一页')}<span>${String(list.findIndex(x=>x.key===r.key)+1).padStart(2,'0')}　/　${list.length}</span>${b('next','下一页'+svg('next'))}</div>`,'iRecord',src);
   if(r.point){const target=root.querySelector('.iPicture img');target.style.transformOrigin=r.point.map(x=>x+'%').join(' ');target.style.transform='scale(1.65)';target.closest('button').querySelector('span').textContent='看全图　↗'}
   drawRibbon(root.querySelector('.iRibbon'),saved.size,saved.has(r.key),on=>{if(on)saved.add(r.key);else saved.delete(r.key);try{localStorage.setItem('jh-ink-books',JSON.stringify([...saved]))}catch{}return saved.size});
  }

  function sect(id){enter({view:'sect',id})}
  function region(id){enter({view:'region',id,realm:realms.findIndex(a=>a[1].includes(id)),p:0})}
  const label=s=>s.r?.name||({map:'天下',realm:realms[s.realm]?.[0],sect:clans[s.id]?.name,vault:'藏宝阁'})[s.view]||places[s.id]?.name;
  function siteCard(n){
    const g=clans[state.id],a=places[g.anchor],v=T.points[g.id][n];
    const d=modal('hjDetail',v[0]);
    d.innerHTML=`<section><figure><img src="${boardFor(g.id)}" alt="${g.name}" style="transform-origin:${v[1]}% ${v[2]}%"></figure><div>${gold(a.name+'　/　'+g.name)}<h2>${v[0]}</h2><p>${v[3]}</p><footer>${b('back','返回舆图')+b('full','看全图　↗')+b('next','下一处　›')}</footer></div></section>`;
    d.onclick=e=>{let k=e.target.closest('[data-ink]')?.dataset.ink;if(!k&&e.target!==d)return;d.close();if(k==='next')siteCard((n+1)%T.points[g.id].length);if(k==='full')zoom(boardFor(g.id),g.name)}
  }
  function map(){
   let {view,realm,id}=state,title='天下舆图',hint='天下六境　·　山河十九域',bg='world',pins=[],more='',note='';
   const zone=places[id],isSect=view==='sect',g=isSect?clans[id]:null;
   const arrow=(step)=>b(step,svg(step),'hjTurn').replace('<button','<button aria-label="'+(step==='prev'?'上一页':'下一页')+'"');
   const coords=[[[55,45],[26,50],[41,26],[49,72],[76,41]],[[54,51],[63,25],[24,52],[70,78]],[[32,49],[74,40]],[[33,28],[48,66],[76,32]],[[31,31],[25,67],[53,54],[75,74]],[[53,49]]];
   if(view==='map')pins=realms.map(([t,ids,x,y],i)=>[t,x,y,'realm:'+i]);
   if(view==='realm'){
    const area=realms[realm];title=area[0];bg='f'+realm;
    pins=area[1].map((k,i)=>[J.places[k],...coords[realm][i],'region:'+k]);note='所辖地域　'+pins.length;
   }
   if(view==='region'){
    title=zone.name;bg='r'+id;
    const sequence=[142,150,145,149,151,148];
    let entries=places.filter(x=>x.region===id&&x.id!==id);
    if(id===141)entries.sort((a,b)=>(sequence.includes(a.id)?sequence.indexOf(a.id):99)-(sequence.includes(b.id)?sequence.indexOf(b.id):99));
    if(state.clans)entries=clans.filter(x=>x.region===id);
    const bunch=[];
    for(const x of entries){let k=x.anchor??x.id;let group=bunch.find(z=>z.k===k);if(!group)bunch.push(group={k,rows:[]});group.rows.push(x)}
    if(id!==141&&!state.clans&&bunch.length>6){
     // Distribute neighbouring labels across pages, beginning with major sites.
     const left=bunch.splice(0).sort((a,b)=>Number(!!town[b.k])-Number(!!town[a.k])||Number(Number.isInteger(places[b.k].art))-Number(Number.isInteger(places[a.k].art)));
     while(left.length){let group=bunch.slice(bunch.length-bunch.length%6);let best=0,max=-1;
      if(group.length)left.forEach(({k},i)=>{let [x,y]=T.xy[k],score=Math.min(...group.map(o=>Math.hypot(x-T.xy[o.k][0],y-T.xy[o.k][1])));if(score>max){max=score;best=i}});bunch.push(left.splice(best,1)[0])}
    }
    state.pages=Math.max(1,Math.ceil(bunch.length/6));state.bunch=bunch;
    pins=bunch.slice(state.p*6,state.p*6+6).map(({k,rows})=>{let x=rows[0],many=rows.length>1;return [many?places[k].name+' · '+rows.length:x.name,...T.xy[k],many?'cluster:'+k:state.clans?'sect:'+x.id:town[k]?'town:'+k:x.key]});
    note=(state.clans?'门派势力':'山河地名')+'　'+entries.length;
    more=b('place:'+id,'地域志')+b('layer',state.clans?'看地点':'看门派','hjAccent')+(state.pages>1?'<span class="hjTurner">'+arrow('prev')+'<small>'+(state.p+1)+' / '+state.pages+'</small>'+arrow('next')+'</span>':'');
   }
   if(view==='town'){
    title=zone.name;bg=townArt[id];note='城山细览　'+town[id].length;
    pins=town[id].map(([t,x,y,k],i)=>[t,x,y,k?'place:'+k:'site:'+i]);more=b('place:'+id,'地方志')+nearby(id)+b('settle',opts.field==='所属势力'?'选择门派':'选定此地','hjAccent');
   }
   if(isSect){
    const place=places[g.anchor],detail=T.points[id];title=g.name;hint=places[g.region].name+'　／　'+(detail?'门庭图':'行迹图');bg=detail?'c'+id:'vm'+id;
    const tag=g.id===4?'暂驻':g.primary&&place.id!==g.region?'驻地':place.id===g.region?'所在地域':'活动地';
    note=tag+'　'+place.name;
    if(detail)pins=detail.map(([t,x,y],i)=>[t,x,y,'inspect:'+i]);
    else {
     const ids=J.safe?[g.anchor]:T.links[id].slice(),types=new Map(ids.map(k=>[k,k===g.anchor?tag:'相关']));
     for(const r of A.roads){if(r[0]!==g.anchor&&r[1]!==g.anchor)continue;const k=r[0]===g.anchor?r[1]:r[0];if(!ids.includes(k)&&places[k]?.region===g.region&&ids.length<5){ids.push(k);types.set(k,'沿途')}}
     const near=places.filter(a=>a.region===g.region&&a.id!==g.region&&!ids.includes(a.id));
     const dist=a=>{let [x,y]=T.xy[a.id];return Math.hypot(x-T.xy[g.anchor][0],y-T.xy[g.anchor][1])};
     near.sort((a,b)=>dist(a)-dist(b));
     for(const p of near){if(ids.length>=4)break;const [x,y]=T.xy[p.id];if(ids.some(k=>Math.hypot(x-T.xy[k][0],y-T.xy[k][1])<16))continue;ids.push(p.id);types.set(p.id,'同域')}
     pins=ids.map((k,i)=>[places[k].name,...T.xy[k],'place:'+k,types.get(k)]);
     if(pins.length===1)note+='　·　'+g.kind;
    }
    more=b('clan:'+id,'门派志')+b('place:'+g.anchor,'地方志')+b('district:'+g.region,'所在地域')+b('takeClan',opts.field&&opts.field!=='所属势力'?'选择此地':'加入此门','hjAccent');
   }
   const path=stack.map((s,i)=>[s,i]).slice(-3).map(([s,i])=>b('up:'+i,esc(label(s)))).join('<i>›</i>');
   const nodes=pins.map(([t,x,y,key,tag],i)=>`<button class="hjPin" data-ink="${key}" style="--n:${i}"><i>${i+1}</i><span>${tag?'<small>'+tag+'</small>':''}${esc(t)}</span></button>`).join('');
   const wind='<div class="tgWind" aria-hidden="true"><span>北</span><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="39" stroke-dasharray="1 4.1"/><path d="M50 6L57 44 89 50 57 56 50 94 43 56 11 50 43 44Z"/><path d="M50 6V50L57 44Z M50 50V94L43 56Z M50 50H89L57 56Z M50 50H11L43 44Z" fill="currentColor"/></svg></div>';
   const plate=pins.map(([t,x,y,key],i)=>b(key,`<i>${i+1}</i>${esc(t)}`).replace('data-ink','data-jump')).join('');
   frame(`<div class="hjBoard"><img src="${pic(bg)}" alt="${esc(title)}舆图"><svg class="hjLines" aria-hidden="true"></svg>${nodes}</div>${wind}<div class="iMapHead">${path?'<div class="tgPath">'+path+'</div>':gold(hint)}<h2>${esc(title)}</h2><p class="tgScale">${esc(note||'地点 283　·　门派 203')}</p></div><div class="hjKey">${plate}</div><div class="iMapBar">${stack.length?b('back',svg('prev')+'上一级'):''}${more}${b('viewArt','全图 ↗')}${!isSect?b('catalog',svg('list')+'地名录'):''}${b('factions','门派录')}${!opts.field&&!isSect?b('atlas','道路与行迹'):''}</div>`,'iMap '+view+' zone'+(id??realm??''),bg);
   state.bg=bg;
   const board=root.querySelector('.hjBoard'),lines=board.querySelector('svg'),small=root.querySelector('.hjKey');small.onclick=e=>{const k=e.target.closest('[data-jump]')?.dataset.jump;if(k)board.querySelector('[data-ink="'+k+'"]')?.click()};
   function layout(){
    const w=board.clientWidth,h=board.clientHeight;if(!w||!h)return;
    const bounds=board.getBoundingClientRect(),mobile=small.clientWidth>0,rects=[];
    for(const part of root.querySelectorAll('.iMapHead,.iMapBar,.tgWind,.iClose')){const a=part.getBoundingClientRect();if(a.width)rects.push([a.left-bounds.left-9,a.top-bounds.top-9,a.right-bounds.left+9,a.bottom-bounds.top+9])}
    let paths='';
    board.querySelectorAll('.hjPin').forEach((el,i)=>{
     const [,u,v]=pins[i],x=u*w/100,y=v*h/100,dx=el.offsetWidth/2,dy=el.offsetHeight/2;
     let X=x,Y=y,min=Infinity;
     const tryAt=(a,b)=>{a=Math.max(dx+3,Math.min(w-dx-3,a));b=Math.max(dy+3,Math.min(h-dy-3,b));let score=(a-x)**2+(b-y)**2;
      if(score>=min)return;
      for(const [l,t,r,d] of rects){const dw=Math.min(a+dx,r)-Math.max(a-dx,l),dh=Math.min(b+dy,d)-Math.max(b-dy,t);if(dw>0&&dh>0)score+=1e7+dw*dh*100}
      if(score<min){min=score;X=a;Y=b}};
     tryAt(x,y);if(min>0)for(let a=dx+4;a<=w-dx;a+=8)for(let b=dy+4;b<=h-dy;b+=7)tryAt(a,b);
     el.style.left=X+'px';el.style.top=Y+'px';rects.push([X-dx-3,Y-dy-4,X+dx+3,Y+dy+4]);
     const moved=Math.hypot(x-X,y-Y)>6;
     if(moved)paths+=`<path d="M${x} ${y}L${X} ${Y}"/><circle cx="${x}" cy="${y}" r="3"/>`;
    });lines.innerHTML=paths;
   }
   layout();const watch=new ResizeObserver(layout);watch.observe(board);watch.observe(root.querySelector('.iMapBar'));cleanup=()=>watch.disconnect();document.fonts.ready.then(()=>{if(board.isConnected)layout()});
  }
  function nearby(id){const list=clans.filter(g=>g.anchor===id);return list.length?b('near:'+id,list.length>1?'此地门派':'门派地图','hjAccent'):''}
  function around(id){const list=clans.filter(g=>g.anchor===id);if(list.length===1)return sect(list[0].id);catalogue(list,x=>sect(x.id),places[id].name+' · 门派')}
  let cleanup;
  host.addEventListener('close',()=>cleanup?.(),{once:true});

  function paint(){if(state.view==='vault')vault();else if(state.view==='record')record();else map()}
  root.onclick=e=>{
   const el=e.target.closest('[data-ink]');if(!el)return;
   const key=el.dataset.ink,[action,v]=key.split(':'),n=Number(v),r=state.r;
   if(['room','realm','sect','district','town','region','prev','next','back','leaf'].includes(action))sfx(action==='room'&&n===3?'sword':action==='region'||action==='town'?'swoop':'flip');
   if(get(key))return open(get(key));
   switch(action){
    case 'sect':return sect(n);
    case 'inspect':return siteCard(n);
    case 'cluster':return catalogue(state.bunch.find(a=>a.k===n).rows,visit,places[n].name+' · 门派');
    case 'near':return around(n);
    case 'viewArt':return zoom(pic(state.bg),label(state));
    case 'district':return region(n);
    case 'takeClan':{const g=clans[state.id],k=opts.field;return assign(k&&k!=='所属势力'?places[g.anchor]:g,k||'所属势力',portal?close:null)}
    case 'room':return open(items[n][0]);
    case 'exit':return close();
    case 'up':if(stack[n]){state=stack[n];stack.length=n;sfx('swoop');paint()}return;
    case 'back':return back()||close();
    case 'prev':case 'next':return navi(action==='prev'?-1:1);
    case 'catalog':return r?.type==='clan'?catalogue(clans,visit,'门派录'):r?.type==='place'?catalogue(places,open,'地名录'):opts.field?catalogue(all.filter(x=>valid(opts.field,x)),visit,opts.field+' · 可选条目'):mode==='map'?catalogue(places,open,'天下地名录'):mode==='vault'&&r?.type==='clan'?catalogue(clans,visit,'门派录'):mode==='clan'?catalogue(clans,visit,'门派录'):catalogue(subjects,open);
    case 'factions':return catalogue(clans,visit,'门派录');
    case 'mine':return catalogue([...saved].map(get),open,'收藏册');
    case 'zoom':return zoom(root.querySelector('.iPicture img').src,r.name);
    case 'unveil':state.reveal=true;return paint();
    case 'leaf':state.leaf=n;return paint();
    case 'realm':return enter({view:'realm',realm:n});
    case 'region':return enter({view:'region',id:n,realm:state.realm,p:0});
    case 'layer':state.clans=!state.clans;state.p=0;return paint();
    case 'town':return enter({view:'town',id:n});
    case 'site':{const x=places[state.id],name=town[state.id][n][0];return open({...x,name:x.name+'·'+name,intro:x.intro,detailArt:townArt[x.id],point:town[x.id][n].slice(1,3)})}
    case 'hero':return showPerson(v);
    case 'story':return showStories({book:r.book});
    case 'details':return openAtlas({[r.type]:r.id});
    case 'atlas':return openAtlas({roadsOnly:true});
    case 'settle':case 'assign':{
     const entry=r||places[state.id];const k=opts.field&&valid(opts.field,entry)?opts.field:null;
     if(opts.field&&!k){return catalogue(all.filter(x=>valid(opts.field,x)),visit,opts.field+' · 可选条目')}
     return assign(entry,k,portal?close:null);
    }
   }
  };
  if(portal){host.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowRight'||e.key==='ArrowLeft')navi(e.key==='ArrowLeft'?-1:1);if(e.key==='Escape'&&stack.length){e.preventDefault();back()}}}
  let point;root.ontouchstart=e=>{point=e.touches.length===1?e.touches[0]:null};root.ontouchend=e=>{if(!point)return;let dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.7)navi(dx<0?1:-1);point=null};
  if(opts.entry?.type==='clan'&&!opts.record){state={view:'sect',id:opts.entry.id}}else if(opts.entry){state={view:'record',r:opts.entry,leaf:0}}
  paint();
 }
 const valid=(field,r)=>{if(['出生地','住所','籍贯','当前地点','当前所在'].includes(field))return r.type==='place';if(field==='所属势力')return r.type==='clan';if(field==='秘籍')return r.type==='arts';if(field==='兵器与宝物'||field==='行囊与产业')return ['weapon','treasure'].includes(r.type);return r.room===rooms[field]};
 const rooms={主修心法:1,外功与熟练度:0,技艺与轻功:2,秘籍:0,随手:3,背负:3,兵器与宝物:3,里衣:4,外衫:4,披挂:4,手腕:5,佩饰:5,行囊与产业:5};
 const popup=(mode,entry,field)=>mount(modal('inkPortal',field||entry?.name||'鉴赏'),mode,{entry,field});
 const record=(type,name)=>{const r=all.find(x=>x.type===type&&x.name===name)||all.find(x=>x.type===type&&(x.aliases?.includes(name)||x.name.startsWith(name||'_')));if(r)popup(type==='clan'?'clan':type==='place'?'map':'vault',r);else if(M[type])popup('vault',subjects.find(x=>x.type===type));else index(type)};
 function index(type,field){catalogue(type==='clan'?clans:places,x=>popup(type==='clan'?'clan':'map',x,field),type==='clan'?'门派录':'地名录')}
 function pick(k){if(k==='所属势力')return index('clan',k);if(k==='师承')return catalogue(ROSTER.map(x=>({name:x.name,kind:x.book,key:'who:'+x.id})),x=>window.inkWrite(k,x.name),'选择师父');if(k in rooms)return popup('vault',items[rooms[k]][0],k);return popup('map',null,k)}
 window.addEventListener('jh:safety',()=>{if(current&&document.querySelector('main .ink'))current.paint()});
 function ranks(n=0){
  const d=modal('scrollRoom rankRoom','武道十三关'),info=M.labs.cultivation,images=['a133','a23','a1','a127','a55','a99','a53','a56','a98','a52','a101','a96','a125'];let leaf=0;
  const opts=['内息','外功','轻功','声望','用丹'];
  function tab(){const x=J.practice[n],med=x.med;
   d.querySelector('.rankDetail').innerHTML=leaf===4?`<p>${esc(med.功效)}${esc(med.所限)}</p><details><summary>辨丹与来路　＋</summary><p>${esc(med.形貌)}${esc(med.来路)}</p></details>`:`<p>${esc(x.paths[leaf])}</p>`;
   d.querySelectorAll('.rankTabs button').forEach((v,i)=>v.ariaCurrent=String(i===leaf))}
  function paint(){const [name,desc]=LEVELS[n],x=J.practice[n],num=String(n+1).padStart(2,0);
   d.innerHTML=`<div class="roomTop">${b('exit','‹　返回江湖道')}<strong>武道十三关</strong>${b('view','赏全图')}</div><div class="rankMain"><div class="rankArt"><img src="${pic(images[n])}" alt=""><div class="rankDial">${window.jhWheel(13,n+1)}<span>第${['一','二','三','四','五','六','七','八','九','十','十一','十二','十三'][n]}关</span></div></div><article><div class="rankHeading"><small>武 道　／　${num}　·　十三关</small><h2>${name}</h2><p>${esc(desc)}</p></div><div class="rankMed"><div><small>${x.grade}</small><strong>${info[n][1]}</strong></div><div><small>标准寿限</small><strong>${info[n][2]} 岁</strong></div></div><div class="rankTabs">${opts.map((t,i)=>b('study:'+i,t)).join('')}</div><div class="rankDetail"></div><div class="rankTurn">${b('prev','‹　上一关')}${b('next','下一关　›')}</div></article></div><div class="rankPath">${info.map(([t],i)=>b('gate:'+i,`<small>${String(i+1).padStart(2,0)}</small>${t}`,i===n?'chosen':'')).join('')}</div>`;tab()}
  const turn=dir=>{n=(n+dir+13)%13;sfx('flip');paint()};
  d.onclick=e=>{const cmd=e.target.closest('[data-ink]')?.dataset.ink;if(!cmd)return;let [k,i]=cmd.split(':');if(k==='exit')return d.close();if(k==='view')return viewSheet(pic(images[n]),LEVELS[n][0]);if(k==='study'){leaf=+i;tab();return}turn(k==='gate'?+i-n:k==='next'?1:-1)};
  d.onkeydown=e=>{e.stopPropagation();if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}};
  let start;d.ontouchstart=e=>start=e.touches[0];d.ontouchend=e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.7)turn(dx<0?1:-1);start=null};paint()
 }

 return {boardFor,findFolio:cb=>catalogue(clans,x=>cb(x.id),'查找门派挂轴'),geo:(type,i)=>picture(type==='clan'?clans[i]:places[i]),thumbnail:(name,type)=>{const val=String(name||'').split('、').at(-1).trim();const r=val&&all.find(s=>s.name===val&&(!type||(type==='gear'?['weapon','treasure'].includes(s.type):s.type===type)));if(r)return picture(r);const actor=val&&ROSTER.find(p=>p.name===val);return actor?photo(actor.id):null},ranks,mount,turn:dir=>current?.turn(dir),back:()=>current?.back(),record,index,pick,item:record};
})();
