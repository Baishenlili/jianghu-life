// Resource resolver for the static edition of 江湖一生.
window.jianghuLoader = async function ({host, status, mirrors, read, data}) {
  const urls = (revision, name) => mirrors.map(base => base + revision + '/' + name);
  if (![data.gallery,data.library].every(id=>/^[0-9a-f]{40}$/.test(id))) throw Error('版本清单不完整');
  const site = name => urls(/^(?:roster|meridian|content|[a-z]+-data)\.js$/.test(name)?data.library:data.website, name);
  const artwork = {};
  for (const [commit, files] of Object.entries(data.artPacks)) {
    if (!/^[0-9a-f]{40}$/.test(commit)) throw Error('画册版本不完整');
    for (const file of files) artwork['art/'+file+'.webp']=commit;
  }
  const assets = name => urls(artwork[name] || data.assets, name);
  async function first(paths, fetcher) {
    for (const url of paths) {
      try { return await fetcher(url); } catch {}
    }
    throw Error('全部线路读取失败 ' + paths[0].split('/').pop());
  }
  let route=mirrors[0];
  const page = await first(site('index.html'), async url => {
    const source = await read(url);
    if (!source.includes('id="experience"')) throw Error('网页内容不完整');
    route=mirrors.find(base=>url.startsWith(base))||route;
    return source;
  });
  const files = [...page.matchAll(/<script src="([\w./-]+\.js)"><\/script>|<link rel="stylesheet" href="([\w./-]+\.css)">/g)];
  let count = 0;
  host.querySelectorAll('.skipIntro').forEach(el=>el.remove());const skip=document.createElement('button');skip.className='skipIntro';skip.textContent='跳过开场';skip.style.margin='1em';status.after(skip);let fast=!!host.dataset.skip;skip.hidden=fast;
  skip.onclick=()=>{fast=true;host.dataset.skip='yes';skip.hidden=true;status.textContent='优先载入卷首…'};
  const parts = await Promise.all(files.map(async ([tag, script, style]) => {
    const body = await first(site(script || style), async url => {
      const text = await read(url, 10500);
      if (!text.trim() || /^\s*</.test(text)) throw Error('文件内容不完整');
      return text;
    });
    status.textContent = '读入卷册　' + ++count + ' / ' + files.length;
    host.style.setProperty('--p',24+Math.round(49*count/files.length)+'%');
    return {tag, body, script};
  }));

  // Check the actual stylesheet resources once, keeping a working CDN per URL.
  const styles = parts.filter(item => !item.script).map(item => item.body).join('\n');
  const paths = new Set([...styles.matchAll(/url\(['"]?((?:fonts|art)\/[\w.-]+)/g)].map(m => m[1]));
  for (const match of page.matchAll(/<link rel="preload" as="image" href="([\w./-]+)"/g)) paths.add(match[1]);
  const resolved = new Map();
  await Promise.all([...paths].map(async path => {
    
    const selected = await first(assets(path), async url => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9500);
      try {
        const file = await fetch(url, {signal: controller.signal});
        if (!file.ok || file.headers.get('content-type')?.includes('text/html')) throw Error();
        const blob=await file.blob();if(!blob.size)throw Error();
        if(path.startsWith('art/') && window.createImageBitmap){const bitmap=await createImageBitmap(blob);bitmap.close()}
        if(path.startsWith('fonts/') && await blob.slice(0,4).text()!=='wOF2')throw Error();
        return url;
      } finally { clearTimeout(timeout); }
    }).catch(()=>assets(path)[0]);
    resolved.set(path, selected);
    host.style.setProperty('--p',73+Math.round(27*resolved.size/paths.size)+'%');status.textContent='调入笔墨　'+resolved.size+' / '+paths.size;
  }));
  const preferredAssets=mirrors.findIndex(h=>route===h);
  const rewrite = text => text.replaceAll('player7/',route+'25d4703c07291ec7fd2078942ec2668c691d9507/').replaceAll('guest/',route+'7cbd8603be2e3ce8f78c7ccfd24744d9dd25dbcf/').replace(/(["'(])((?:fonts|art|sound)\/[\w.-]*)/g,
    (_, prefix, path) => prefix + (resolved.get(path) || assets(path)[preferredAssets]));
  const scriptTag = body => '<script>' + body.replace(/<\/script/gi, '<\\/script') + '</script>';
  let html = rewrite(page);
  for (const {tag, body, script} of parts) {
    const source = rewrite(body.replace("'art/' + name + '.webp'", "window.jhArt(name)")).replace(/'portraits\/'\s*\+\s*\(small \? 's' : ''\)\s*\+\s*id\s*\+\s*'\.webp'/g,
      'window.jhPortrait(id, small)');
    html = html.replace(tag, () => script ? scriptTag(source) : '<style>' + source + '</style>');
  }
  function attach(mirrors, portraits, gallery, library, artwork, baseArt) {
    window.jhArt=name=>{const path='art/'+name+'.webp';return mirrors[0]+(artwork[path]||baseArt)+'/'+path};
    window.jhEditionVersion=7;
    window.jhMedia={gallery:mirrors.map(base=>base+gallery+'/'),library:mirrors.map(base=>base+library+'/')};
    window.jhPortrait = (id, small) => mirrors[0] + portraits[id] + '/portraits/' + (small ? 's' : '') + id + '.webp';
    const timers=new WeakMap(), failed=new Set();
    const clear=el=>{clearTimeout(timers.get(el));timers.delete(el)};
    const watch=window.jhWatch=el=>{
      clear(el);
      if(!(el instanceof HTMLImageElement)||el.complete||el.loading==='lazy'||!mirrors.some(m=>el.src.startsWith(m)))return;
      const url=el.src;
      timers.set(el,setTimeout(()=>{if(!el.complete&&el.src===url&&(el.isConnected||el.onerror)) retry(el)},7900));
    };
    function refresh(){
      for(const el of failed)if(!el.isConnected||el.naturalWidth)failed.delete(el);
      const layer=document.querySelector('dialog[open]:last-of-type')||[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
      let prompt=document.getElementById('jhRecover');
      if(!failed.size){prompt?.remove();return}
      if(!prompt){prompt=document.createElement('button');prompt.id='jhRecover';prompt.type='button';prompt.style.cssText='position:fixed;z-index:2147483646;bottom:max(16px,env(safe-area-inset-bottom));right:14px;font:15px/1.6 serif;padding:9px 18px;border:1px solid #cea168;color:#fae3bb;background:#451b17;cursor:pointer';prompt.onclick=recover}
      const label=failed.size+' 幅图未载入 · 点击重试';if(prompt.textContent!==label)prompt.textContent=label;if(prompt.parentElement!==layer)layer.append(prompt);
    }
    function recover(){
      for(const im of failed){if(!im.isConnected)continue;const base=mirrors.find(m=>im.src.startsWith(m));if(base){im.src=mirrors[0]+im.src.slice(base.length);watch(im)}}failed.clear();refresh()
    }
    window.addEventListener('online',recover);
    window.addEventListener('load',e=>{const im=e.target;if(!(im instanceof HTMLImageElement))return;clear(im);if(failed.delete(im))refresh();
      const section=im.closest('.ink');if(section&&im.matches('.hjBoard>img,.iPicture>img'))section.style.setProperty('--view','url("'+im.src+'")');
    },true);
    const observer=new MutationObserver(changes=>{
      let removed=false;
      for(const item of changes){
        if(item.type==='attributes'){watch(item.target);continue}
        if(item.removedNodes.length)removed=true;
        for(const el of item.addedNodes)if(el.nodeType===1){if(el.tagName==='IMG')watch(el);else el.querySelectorAll('img').forEach(watch)}
      }
      if(removed&&failed.size)refresh();
    });observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
    const retry = window.jhRetry = element => {
      const index = mirrors.findIndex(base => element.src.startsWith(base));
      if(index<0)return false;
      clear(element);
      if(index+1===mirrors.length){if(element instanceof HTMLImageElement&&element.isConnected&&!failed.has(element)){failed.add(element);refresh()}return false}
      
      element.src = mirrors[index + 1] + element.src.slice(mirrors[index].length);
      watch(element);if (element instanceof HTMLAudioElement && element.dataset.playing) element.play().catch(() => {});
      return true;
    };
    window.addEventListener('play', event => { if (event.target instanceof HTMLAudioElement) event.target.dataset.playing = '1'; }, true);
    window.addEventListener('pause', event => { if (event.target instanceof HTMLAudioElement) delete event.target.dataset.playing; }, true);
    window.addEventListener('error', event => {
      const el = event.target;
      if ((el instanceof HTMLImageElement || el instanceof HTMLAudioElement)&&retry(el))event.stopImmediatePropagation();
    }, true);
    window.jhEffect = source => {
      const audio = new Audio(source);
      audio.dataset.playing = '1';
      audio.addEventListener('error', () => retry(audio));
      return audio;
    };
  }
  const preferred=[route,...mirrors.filter(h=>h!==route)];
  const bootstrap = '(' + attach.toString() + ')(' + JSON.stringify(preferred) + ',' + [data.portraits,data.gallery,data.library,artwork,data.assets].map(item=>JSON.stringify(item)).join(',') + ');';
  html = html.replace('new Audio(', 'window.jhEffect(')
    .replace('<body>', () => '<body>' + scriptTag(bootstrap))
    .replace('</body>', () => scriptTag('if (document.querySelector("main").childElementCount) parent.postMessage("jianghu:ready", "*")') + '</body>');
  const frame = document.createElement('iframe');
  frame.title = '江湖一生 · 山河绘卷';
  frame.allow = 'fullscreen; autoplay; clipboard-write';
  frame.style.visibility = 'hidden';
  await new Promise((resolve, reject) => {
    function stop() {
      clearTimeout(timer);
      window.removeEventListener('message', ready);
    }
    function ready(event) {
      if (event.source !== frame.contentWindow || event.data !== 'jianghu:ready') return;
      stop();
      frame.style.visibility = '';
      status.parentElement.hidden = true;
      resolve();
    }
    window.addEventListener('message', ready);
    const timer = setTimeout(() => {
      stop();
      frame.remove();
      reject(Error('浏览器未能启动页面'));
    }, 15000);
    if (fast) html=html.replace('<div id="awakening">','<div id="awakening" hidden style="display:none">');
    skip.remove();frame.srcdoc = html;
    host.append(frame);
  });
};