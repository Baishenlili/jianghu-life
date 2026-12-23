// Resource resolver for the static edition of 江湖一生.
window.jianghuLoader = async function ({host, status, mirrors, read, data}) {
  const urls = (revision, name) => mirrors.map(base => base + revision + '/' + name);
  const site = name => urls(data.website, name);
  const assets = name => urls(data.assets, name);
  async function first(paths, fetcher) {
    for (const url of paths) {
      try { return await fetcher(url); } catch {}
    }
    throw Error('全部线路读取失败 ' + paths[0].split('/').pop());
  }
  const page = await first(site('index.html'), async url => {
    const source = await read(url);
    if (!source.includes('id="experience"')) throw Error('网页内容不完整');
    return source;
  });
  const files = [...page.matchAll(/<script src="([\w./-]+\.js)"><\/script>|<link rel="stylesheet" href="([\w./-]+\.css)">/g)];
  let count = 0;
  const parts = await Promise.all(files.map(async ([tag, script, style]) => {
    const body = await first(site(script || style), async url => {
      const text = await read(url, 18000);
      if (!text.trim() || /^\s*</.test(text)) throw Error('文件内容不完整');
      return text;
    });
    status.textContent = '展开画卷　' + ++count + ' / ' + files.length;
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
      const timeout = setTimeout(() => controller.abort(), 14000);
      try {
        const file = await fetch(url, {signal: controller.signal});
        if (!file.ok || file.headers.get('content-type')?.includes('text/html') || !(await file.blob()).size) throw Error();
        return url;
      } finally { clearTimeout(timeout); }
    });
    resolved.set(path, selected);
  }));
  const rewrite = text => text.replace(/(["'(])((?:fonts|art|sound)\/[\w.-]*)/g,
    (_, prefix, path) => prefix + (resolved.get(path) || assets(path)[0]));
  const scriptTag = body => '<script>' + body.replace(/<\/script/gi, '<\\/script') + '</script>';
  let html = rewrite(page);
  for (const {tag, body, script} of parts) {
    const source = rewrite(body).replace(/'portraits\/'\s*\+\s*\(small \? 's' : ''\)\s*\+\s*id\s*\+\s*'\.webp'/g,
      'window.jhPortrait(id, small)');
    html = html.replace(tag, () => script ? scriptTag(source) : '<style>' + source + '</style>');
  }
  function attach(mirrors, portraits) {
    window.jhPortrait = (id, small) => mirrors[0] + portraits[id] + '/portraits/' + (small ? 's' : '') + id + '.webp';
    const retry = element => {
      const index = mirrors.findIndex(base => element.src.startsWith(base));
      if (index < 0 || index + 1 === mirrors.length) return;
      element.src = mirrors[index + 1] + element.src.slice(mirrors[index].length);
      if (element instanceof HTMLAudioElement && element.dataset.playing) element.play().catch(() => {});
    };
    window.addEventListener('play', event => { if (event.target instanceof HTMLAudioElement) event.target.dataset.playing = '1'; }, true);
    window.addEventListener('pause', event => { if (event.target instanceof HTMLAudioElement) delete event.target.dataset.playing; }, true);
    window.addEventListener('error', event => {
      const el = event.target;
      if (el instanceof HTMLImageElement || el instanceof HTMLAudioElement) retry(el);
    }, true);
    window.jhEffect = source => {
      const audio = new Audio(source);
      audio.dataset.playing = '1';
      audio.addEventListener('error', () => retry(audio));
      return audio;
    };
  }
  const bootstrap = '(' + attach.toString() + ')(' + JSON.stringify(mirrors) + ',' + JSON.stringify(data.portraits) + ');';
  html = html.replace('new Audio(', 'window.jhEffect(')
    .replace('<body>', () => '<body>' + scriptTag(bootstrap))
    .replace('</body>', () => scriptTag('if (document.querySelector("main").childElementCount) parent.postMessage("jianghu:ready", "*")') + '</body>');
  const frame = document.createElement('iframe');
  frame.title = '江湖一生 · 山水无框';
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
    frame.srcdoc = html;
    host.append(frame);
  });
};
