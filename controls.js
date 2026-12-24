/*! <!-- Lucian UX/UI Prompt #031 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#031 --> */
/*! <!-- Lucian UX/UI Prompt #025 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#025 --> */
/*! <!-- Lucian UX/UI Prompt #018 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#018 --> */
// 天工典藏 · 题签、浮层与滚轮。原生 select 仅用来储存选项，并接入各卷既有的事件。
window.TianGong=(()=>{
 'use strict';
 const glyph={
  down:'M4 8l8 7 8-7M8 6l4 3 4-3',right:'M3 12h17m-6-6 6 6-6 6',pen:'M3 21l1.8-6.5L17 2.5q1.3-1 3.5 1t1 3.5L9 19zM5 14l4 5M15 5l4 4M3 21h10',
  map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15M16 6v15',clan:'M2 8Q8 8 12 3q4 5 10 5l-3 2H5zM5 11v7m4-7v7m6-7v7m4-7v7M3 18h18m-20 3h22',man:'M8 7a4 4 0 108 0 4 4 0 10-8 0M3 20q0-8 9-8t9 8M7 13l7 8m3-8-5 5',
  scroll:'M6 5h13v14H6M3 4a1.5 1.5 0 013 0v16a1.5 1.5 0 01-3 0zM19 4a1.5 1.5 0 013 0v16a1.5 1.5 0 01-3 0zM10 9h5m-5 3h3m-3 3h4',
  sword:'M8 13L18 3l4-1-1 4-10 10M5 10l9 9M9.5 14.5L3 21m-1-3 4 4',yin:'M2 12a10 10 0 1020 0 10 10 0 10-20 0M12 2a5 5 0 010 10 5 5 0 000 10M12 6v2m0 8v2',
  wing:'M3 22L20 4M5 19Q2 6 22 2q-2 18-17 17zM10 14h6M9 14V9',jade:'M12 3l8 9-8 9-8-9zM12 8l4 4-4 4-4-4zM2 9v6m20-6v6',armor:'M8 3L2 6l3 6 2-2v11h10V10l2 2 3-6-6-3-4 6zM7 16h10m-8 0 7-13',
  star:'M12 1q1 10 11 11-10 1-11 11Q11 13 1 12 11 11 12 1Z',check:'M3 12l6 6L21 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16'
 };
 const icon=k=>`<svg viewBox="0 0 24 24" class="tgIcon" aria-hidden="true"><path d="${glyph[k]||glyph.star}"/></svg>`;
 const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const make=(tag,cl)=>{let el=document.createElement(tag);el.className=cl;return el};
 let current,uid=0;
 const pairs=new WeakMap();
 function refresh(s){const btn=pairs.get(s);if(!btn)return;const txt=s.options[s.selectedIndex]?.text||'请选择';if(btn.firstChild.textContent!==txt)btn.firstChild.textContent=txt;
  btn.disabled=s.disabled;btn.setAttribute('aria-label',(s.getAttribute('aria-label')||s.dataset.field||'选择')+'　'+txt);btn.classList.toggle('dim',!s.value);}
 function open(btn,field,values){
  if(current){let same=current.btn===btn;current.close(false);if(same)return;}
  if(field.disabled)return;
  const select=field.tagName==='SELECT',opts=select?Array.from(field.options,o=>({text:o.text,value:o.value,disabled:o.disabled})):values.map(text=>({text,value:text}));
  if(!opts.length)return;
  let act=Math.max(0,select?field.selectedIndex:values.indexOf(field.value)),typed='',tt;
  const list=make('div','u031-list'),hl=make('i','u031-hl'),parent=btn.closest('dialog[open]')||document.body;
  list.tabIndex=-1;list.id='tgList'+(++uid);list.setAttribute('role','listbox');list.setAttribute('aria-label',field.dataset.field||field.getAttribute('aria-label')||'选择');
  list.append(hl);const items=opts.map((o,i)=>{let li=make('div','u031-o');li.id=list.id+'-'+i;li.setAttribute('role','option');li.setAttribute('aria-selected',String(select?field.selectedIndex===i:o.value===field.value));li.setAttribute('aria-disabled',String(!!o.disabled));li.innerHTML=icon('star')+'<span></span>'+icon('check');li.children[1].textContent=o.text;li.onpointermove=e=>{if(e.pointerType==='mouse'&&i!==act){act=i;mark(false)}};li.onclick=e=>{e.stopPropagation();choose(i)};list.append(li);return li});
  function mark(scroll){let e=items[act];hl.style.transform='translateY('+e.offsetTop+'px)';hl.style.height=e.offsetHeight+'px';list.setAttribute('aria-activedescendant',e.id);
    if(scroll){let y=e.offsetTop;if(y<list.scrollTop+5)list.scrollTop=y-5;else if(y+e.offsetHeight+5>list.scrollTop+list.clientHeight)list.scrollTop=y+e.offsetHeight+5-list.clientHeight}}
  function position(){if(!btn.isConnected||!btn.getClientRects().length)return close(false);
   let anchor=select?btn:field,r=anchor.getBoundingClientRect(),v=visualViewport,W=v?.width||innerWidth,H=v?.height||innerHeight,top=v?.offsetTop||0,left=v?.offsetLeft||0;
   const down=H+top-r.bottom-16,up=r.top-top-16,above=down<Math.min(260,opts.length*46+16)&&up>down,w=Math.min(W-20,Math.max(r.width,opts.some(o=>o.text.length>8)?322:202));
   Object.assign(list.style,{width:w+'px',left:Math.max(left+10,Math.min(r.left,left+W-w-10))+'px',maxHeight:Math.max(72,Math.min(328,above?up:down))+'px',top:(above?Math.max(top+6,r.top-list.offsetHeight-6):r.bottom+6)+'px',transformOrigin:above?'bottom':'top'});mark(true);
  }
  function close(focus){if(current?.list!==list)return;current=null;clearTimeout(tt);list.remove();btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-controls');if(focus)btn.focus({preventScroll:true});}
  function choose(i){if(opts[i].disabled)return;close(true);if(select){field.selectedIndex=i;refresh(field)}else field.value=opts[i].value;
    for(const key of ['input','change'])field.dispatchEvent(new Event(key,{bubbles:true}));
    if(!quiet())(select?btn.firstChild:field).animate?.([{transform:'translateY(8px)',opacity:.45},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.34,1.45,.64,1)'});
  }
  list.onkeydown=e=>{e.stopPropagation();if(e.key==='Tab'){close(true);return}e.preventDefault();switch(e.key){case 'ArrowDown':act=Math.min(items.length-1,act+1);break;case 'ArrowUp':act=Math.max(0,act-1);break;case 'Home':act=0;break;case 'End':act=items.length-1;break;case 'Enter':case ' ':return choose(act);case 'Escape':return close(true);default:if(e.key.length===1){typed+=e.key.toLowerCase();clearTimeout(tt);tt=setTimeout(()=>typed='',600);let hit=opts.findIndex(o=>o.text.toLowerCase().startsWith(typed));if(hit>=0)act=hit}}
   mark(true)};
  btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-controls',list.id);current={btn,list,position,close};if(list.showPopover)list.setAttribute('popover','manual');parent.append(list);if(list.showPopover)list.showPopover();position();list.focus({preventScroll:true});
  if(!quiet()){list.animate([{transform:'translateY(-6px) scaleY(.92)'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.34,1.45,.64,1)'});list.animate([{opacity:0},{opacity:1}],{duration:200})}
 }
 function wire(btn,s,values){btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-haspopup','listbox');btn.onclick=e=>{e.preventDefault();e.stopPropagation();open(btn,s,values)};btn.onkeydown=e=>{e.stopPropagation();if(/^Arrow(Down|Up)$/.test(e.key)){e.preventDefault();open(btn,s,values)}}}
 function enhance(s){if(!s.isConnected)return;if(!pairs.has(s)){
   for(const prop of ['value','selectedIndex']){let desc=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,prop);if(desc?.set)Object.defineProperty(s,prop,{configurable:true,get:desc.get,set(v){desc.set.call(this,v);refresh(this)}})}
   const btn=make('button','u031-btn');btn.type='button';btn.innerHTML='<span></span>'+icon('down');btn.dataset.for=s.id||'';pairs.set(s,btn);wire(btn,s);s.classList.add('tgSource');s.after(btn);s.closest('.u025-box')?.querySelector('label')?.addEventListener('click',ev=>{ev.preventDefault();btn.click()});s.addEventListener('change',()=>refresh(s));}
  refresh(s)}
 function scan(node){if(node.nodeType!==1)return;if(node.matches('select'))enhance(node);node.querySelectorAll('select').forEach(enhance);
   for(let btn of node.querySelectorAll('[data-presets]'))if(!btn.onclick)wire(btn,btn.parentNode.querySelector('input,textarea'),JSON.parse(btn.dataset.presets));}
 new MutationObserver(ms=>{for(const m of ms){if(m.target.matches('select'))enhance(m.target);if(m.attributeName==='open'&&m.target.open)m.target.querySelectorAll('select').forEach(enhance);m.addedNodes.forEach(scan)}if(current&&(!current.btn.isConnected||!current.btn.getClientRects().length))current.close(false)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','disabled','selected']});scan(document.body);
 document.addEventListener('pointerdown',e=>{if(current&&!current.list.contains(e.target)&&!current.btn.contains(e.target))current.close(false)},true);
 document.addEventListener('scroll',e=>{if(current&&current.list!==e.target&&!current.list.contains(e.target)){
    let r=current.btn.getBoundingClientRect();let port=current.btn.closest('.lf-body,.jPaper,.lib')?.getBoundingClientRect();
    if(r.bottom<(port?.top||0)||r.top>(port?.bottom||innerHeight))current.close(false);else current.position();}},true);
 window.addEventListener('resize',()=>current?.position());window.visualViewport?.addEventListener('resize',()=>current?.position());
 function wheels(n){return `<span class="u018-num" aria-hidden="true">${[Math.floor(n/10),n%10].map(d=>`<span class="u018-col" style="transform:translateY(${-d*34}px)">${Array.from('0123456789',s=>'<span>'+s+'</span>').join('')}</span>`).join('')}</span>`}
 function roll(root,n){root.querySelectorAll('.u018-col').forEach((c,i)=>c.style.transform='translateY('+(-34*(i?n%10:Math.floor(n/10)))+'px)')}
 return {icon,wheels,roll,refresh};
})();
