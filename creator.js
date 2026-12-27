(() => {
  'use strict';
  const book = document.createElement('dialog');
  book.id = 'lifeBook';
  book.setAttribute('aria-label', '入世 · 江湖名帖');
  const sheet = document.createElement('dialog');
  sheet.id = 'lifeSheet';
  sheet.setAttribute('aria-labelledby', 'lifeSheetTitle');
  for (const el of [book, sheet]) {
    el.className = 'life';
    el.onkeydown = (e) => e.stopPropagation();
    el.onclick = click;
    el.oninput = input;
    document.body.append(el);
  }
  const fieldGroups = {
    名籍与师承: [
      '姓名',
      '性别',
      '实岁',
      '生辰',
      '本名与曾用名',
      '字号与化名',
      '绰号',
      '籍贯',
      '出生地',
      '住所',
      '当前地点',
      '收信方式',
      '身份与职业',
      '所属势力',
      '师承',
      '支脉与师承来源',
      '辈分与职司',
      '上级与实权',
    ],
    形貌与性情: [
      '貌龄',
      '身高与身姿',
      '面容与气质',
      '发式与衣着',
      '特征与佩饰',
      '声音与习惯',
      '性格',
      '真实性情',
      '善恶与处世',
      '喜恶',
      '原则与底线',
      '牵挂与承诺',
      '隐秘',
    ],
    来路与所求: [
      '家世与出身',
      '成长与经历',
      '旧事与恩怨',
      '课业与师评',
      '隐藏身份与知情者',
      '期限与阻碍',
      '江湖名声',
      '本领与短板',
      '初入江湖所求',
      '穿越身份',
      '原著记忆',
    ],
    身心与武道: [
      '境界',
      '根骨',
      '悟性',
      '膂力',
      '身法',
      '内息',
      '定力',
      '主修心法',
      '已成重数',
      '外功与熟练度',
      '技艺与轻功',
      '气血',
      '内力',
      '体力',
      '伤病与体况',
      '寿元',
    ],
    行装与财货: [
      '头面',
      '里衣',
      '外衫',
      '披挂',
      '腰间',
      '手腕',
      '足下',
      '佩饰',
      '随手',
      '背负',
      '银两与贯文',
      '丹药',
      '秘籍',
      '行囊与产业',
      '备用与寄存',
      '兵器与宝物',
    ],
    人间羁绊: [
      '与我的关系',
      '是否同行',
      '彼此称呼',
      '相识与往来',
      '上次相见',
      '当前所在',
      '我对其感情',
      '情感',
      '亲近',
      '信任',
      '顾忌',
      '敬重',
      '利害',
      '恩怨',
      '承诺',
      '共同秘密',
      '分寸与依据',
    ],
  };
  const groups = Object.keys(fieldGroups);
  const attrs = fieldGroups[groups[3]].slice(1, 7);
  const fields = Object.values(fieldGroups).flat();
  const long = new Set([
    '面容与气质',
    '成长与经历',
    '性格',
    '家世与出身',
    '初入江湖所求',
    '旧事与恩怨',
    '相识与往来',
    '外功与熟练度',
    '行囊与产业',
    '原著记忆',
    '分寸与依据',
  ]);
  const tabs = ['名籍', '形貌', '身世', '武道', '行囊', '羁绊', '开局', '天命'];
  const cheatCatalog = Array.isArray(window.LIFE_CHEATS) ? window.LIFE_CHEATS : [];
  const cheatLimit = 3;
  const blankCheat = () => ({ name: '', description: '' });
  const hasCheatText = (item) => Boolean(item?.name?.trim() || item?.description?.trim());
  const ranks = ['未修', ...window.LEVELS.map((item) => item[0])];
  const names = [
    '江知远',
    '白清商',
    '荆照雪',
    '沈听澜',
    '温辞',
    '柳疏桐',
    '方云起',
    '闻人照',
    '徐明川',
    '秦怀安',
    '叶停舟',
    '阮青萝',
    '程微雨',
    '凌霜',
    '贺长风',
    '陆回舟',
  ];
  const choices = {
    姓名: names,
    性别: ['男', '女'],
    实岁: ['18', '19', '21', '23', '26', '29', '34', '38'],
    身份与职业: ['行脚郎中', '江湖游侠', '镖师', '酒肆掌柜', '抄书人', '琴师', '摆渡人', '铸剑师'],
    籍贯: ['襄阳', '汴京', '洛阳', '大理', '苏州', '杭州', '泉州', '成都'],
    身高与身姿: ['身形清瘦，步履轻盈', '肩背挺拔，站如青松', '身量修长，常负手而行', '身形矫健，行路极轻'],
    面容与气质: [
      '眉如远山，面带倦色，一双眼却极亮。',
      '眉眼温润，笑起来眼角有浅浅的细纹。',
      '眉骨清俊，左眉尾藏着一道旧伤。',
      '肤色微褐，常眯起眼看人，神色从容。',
    ],
    发式与衣着: ['青布束发，素衣窄袖', '长发垂肩，披浅灰斗篷', '乌木簪挽发，白衣青履'],
    性格: [
      '豁达重义，见不得旁人受委屈。',
      '少言谨慎，对承诺看得极重。',
      '心思活络，碰上难事偏爱追根问底。',
      '待人热络，遇大事却有几分迟疑。',
    ],
    喜恶: ['好听说书，厌恶欺瞒', '喜雨夜煮茶，怕嘈杂', '喜纵马远游，厌繁文缛节'],
    家世与出身: [
      '生在渡口，父母以撑船为生。',
      '自幼随商队南来北往。',
      '长在山村药铺，替祖父背过多年药篓。',
      '幼时寄居舅父家中，常在镖局演武场旁看拳。',
    ],
    成长与经历: [
      '曾在大雪里救下一个陌生人，只得一枚铜钱作谢礼。',
      '半年前应故人邀约出门，一路辗转至今。',
      '少时走遍了故乡的驿道，头一回独自出远门。',
    ],
    初入江湖所求: [
      '赴一场旧约，查明故人音信。',
      '踏遍名山，寻一位肯授艺的师父。',
      '找回家中失落的一卷手札。',
      '结识几位知己，一同走遍天下。',
    ],
    银两与贯文: ['三贯', '五两', '十二两', '八百文'],
    随手: ['旧铁剑', '竹杖', '折扇', '短刀', '空手'],
    与我的关系: [
      '故交',
      '兄妹',
      '雇主',
      '单相思',
      '宿敌',
      '随从',
      '同乡',
      '结义',
      '师徒',
      '亲人',
      '同门',
      '旧敌',
      '知己',
      '青梅竹马',
      '恩人',
      '同僚',
      '对手',
      '恋人',
      '夫妻',
    ],
    是否同行: ['是', '否', '待相遇'],
    情感: ['敬慕', '知己之情', '暗自倾心', '心存芥蒂', '感恩', '尚无交情'],
    穿越身份: ['无', '异世来客'],
    原著记忆: ['无', '只知片段', '记得原著'],
  };
  const stageChoices = ['事件开始前', '事件发生时', '事件结束后'];
  const relation = groups[5];
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const button = (op, label, style = '', attr = '') =>
    `<button type="button" class="${style}" data-life="${esc(op)}" ${attr}>${label}</button>`;
  const find = (sel) => book.querySelector(sel);
  const guests=[
{id:'nian',name:'光年',book:'特殊嘉宾',trait:'外冷内热，先看货，再问人。',alias:['阿年','光家小东家'],place:'汴京州桥东 · 光记商会',hook:'中秋来信',opening:'郑掌柜来信。耶律家被加派贡货，耶律崇病重，阿雪又遇逼婚。保宋会正在查光记北货单。是否去燕京、如何动用商路均由光年决定。',data:{姓名:'光年',性别:'男',生辰:'江湖历92年8月15日',字号与化名:'阿年、光家小东家',籍贯:'汴京',身份与职业:'光记商会少东家，经营香药妆粉与丝绸',所属势力:'光记商会',师承:'周慎言、铁成',面容与气质:'天生白发红瞳，冷白清俊，畏强光。',性格:'外冷内热，讲诚信，重人情。',家世与出身:'父光远，母沈青黛。与燕京耶律雪青梅竹马，靠商队递信。',境界:'筋骨初定',根骨:'11',悟性:'13',膂力:'10',身法:'10',内息:'10',定力:'12',主修心法:'疏雨诀',已成重数:'2',外功与熟练度:'抱灯架入门、走埠步入门',行囊与产业:'青黛妆粉匣、帷帽或青纱'}},
{id:'xue',name:'耶律雪',book:'特殊嘉宾',trait:'明艳爽利，能调妆，也能独掌商队账。',alias:['阿雪','苏雪'],place:'燕京南街 · 耶律家铺子',hook:'妆粉匣里的路单',opening:'父亲病重，官府加派贡货，权贵想借婚事吞并商路。你已拆分账目，给阿年写下“今年雪早，别来”，匣底藏有路单和保人姓名。守铺、迁居与婚事由耶律雪自己决定。',data:{姓名:'耶律雪',性别:'女',生辰:'江湖历92年2月12日',字号与化名:'阿雪、苏雪',籍贯:'燕京',身份与职业:'商家独女、妆师，管妆货和商队账',所属势力:'耶律家',师承:'沈青黛（妆艺）',面容与气质:'乌发明眸，左眼尾小痣，素银簪。',性格:'热络有主见，护短念旧，善于周旋。',家世与出身:'父耶律崇，母苏氏早亡。与光年在汴京一同长大，后回燕京经营铺子。',境界:'未修',根骨:'11',悟性:'13',膂力:'10',身法:'12',内息:'10',定力:'14',主修心法:'无',外功与熟练度:'走埠步入门',技艺与轻功:'调妆、辨香、看账、骑乘、女真话',行囊与产业:'妆箱、账册、商牌、短刀和母亲的素银簪'}}];
const guest=id=>guests.find(x=>x.id===id), starts=guests.map(g=>({id:'G-'+g.id,title:g.hook,safe:g.hook,volume:'特殊嘉宾',page:g.name,pages:'中秋',book:g.book,chapter:g.hook,safeChapter:g.hook,year:110,date:'江湖历110年8月15日 中秋',place:g.place,safePlace:g.place,people:[g.id],opening:g.opening}));
const timeline=()=>[...starts,...JH.events];
const characterList=()=>options.guests?guests:options.query?.trim()?[...guests,...window.ROSTER]:window.ROSTER;
const playerImage=(p,tiny)=>'player7/'+(p.data.性别?.includes('女')?'female':'male')+(tiny?'-face':'')+'.webp';
function refreshPortrait(){const p=active();for(const el of book.querySelectorAll('.lf-portrait img,.lf-painting>img,.lf-seal img')){const actor=el.closest('.lf-seal')?draft.player:p;const url=portrait(actor,!!el.closest('.lf-seal'));if(el.getAttribute('src')!==url)el.src=url;}}

const currentEvent = () => timeline().find((x) => x.id === draft.event);
  const person = (id) => guest(id)||window.ROSTER.find((p) => p.id === id);
  const eventTitle = (e) => (JH.safe ? e.safe : e.title);
  const blank = () => ({ id: '', data: {}, locks: [],  change: false });
  const fresh = () => ({
    player: blank(),
    companions: [],
    links: [],
    stage: stageChoices[0],
    event: '',
    custom: '',
    opening: '',
    key: '',
    cheats: { preset: [], custom: Array.from({ length: cheatLimit }, blankCheat) },
  });
  let draft = fresh(),
    editing = -1,
    tab = 0,
    started = false,
    pickMode = '',
    options = {},
    previousCustom = '',
    cheatView = { query: '', category: '', source: 'all' },
    timer;
  const active = () => (editing < 0 ? draft.player : draft.companions[editing]);
  const participants = () => [draft.player, ...draft.companions];
  const displayName = (p) => p.data.姓名 || person(p.id)?.name || (p === draft.player ? '无名客' : '新相识');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cheatById = (id) => cheatCatalog.find((item) => item.id === id);
  const chosenCheats = () => draft.cheats.preset.map(cheatById).filter(Boolean);
  const customCheatCapacity = () => Math.max(0, cheatLimit - draft.cheats.preset.length);
  const activeCustomCheats = () =>
    draft.cheats.custom.slice(0, customCheatCapacity()).filter(hasCheatText);
  const portrait = (p, tiny = false) => (guest(p.id)?'guest/'+p.id+'.webp':p.id ? photo(p.id, tiny) : playerImage(p,tiny));
  function toast(message) {
    const tip = (sheet.open ? sheet : book).querySelector('.lf-toast');
    if (!tip) return;
    clearTimeout(timer);
    tip.innerText = message;
    tip.hidden = false;
    timer = setTimeout(() => (tip.hidden = true), 3400);
  }
  function valuesFor(k) {
    if (['籍贯', '住所', '出生地', '当前地点', '当前所在'].includes(k))
      return [...new Set([...(choices[k] || []), ...(JH.places || [])])];
    if (k === '所属势力') return JH.clans || [];
    return [...(choices[k] || []), ...choiceShelf(k)];
  }
  function official(id) {if(guest(id))return {...blank(),id,data:{...guest(id).data}};
    const info = JH.profiles[id] || {},
      hero = person(id);
    const data = {
      姓名: hero.name,
      性别: info.sex || '',
      生辰: info.born || '',
      籍贯: hero.origin || '',
      性格: hero.trait || '',
    };

    return { ...blank(), id, data };
  }
  function ageAt(p, e) {
    if (!e || !p.data.生辰) return '';
    const b = p.data.生辰
      .replace(/\s/g, '')
      .replace('前', '-')
      .match(/(-?\d+)年(?:(\d+)月(\d+)日)?/);
    const d = e.date.match(/(\d+)年(\d+)月(\d+)日/);
    if (!b || !d) return '';
    return String(
      Number(d[1]) -
        Number(b[1]) -
        (Number(d[2]) * 32 + Number(d[3]) < Number(b[2]) * 32 + Number(b[3]) ? 1 : 0),
    );
  }

  function referenceDate(id) {
    const found = JH.profiles[id]?.bio?.match(/江湖历(\d+)年(\d+)月(\d+)日实岁/);
    return found ? Number(found[1]) * 10000 + Number(found[2]) * 100 + Number(found[3]) : 0;
  }
  function eventDate(e) {
    const found = e.date.match(/(\d+)年(\d+)月(\d+)日/);
    return found ? Number(found[1]) * 10000 + Number(found[2]) * 100 + Number(found[3]) : e.year * 10000;
  }
  function initialEvent(id) {if(guest(id))return starts.find(e=>e.people.includes(id));
    const hero = person(id),
      ref = referenceDate(id);
    const sequence = JH.events.filter((e) => e.people.includes(id));
    return (
      sequence.find((e) => eventDate(e) >= ref && e.book === hero.book) ||
      sequence.find((e) => eventDate(e) >= ref) ||
      sequence[0] ||
      JH.events.find((e) => e.book === hero.book && eventDate(e) >= ref) ||
      JH.events[0]
    );
  }
  function stageReference(p, e) {if(guest(p.id))return '依特殊嘉宾设定，按开局年月确定经历和所知。';
    if (!p.id || !e) return '';
    const info = JH.profiles[p.id],
      ref = referenceDate(p.id);
    const earlier = JH.events.filter((x) => x.people.includes(p.id) && x.id < e.id).slice(-2);
    const parts = [];
    if (ref && ref <= eventDate(e)) {
      const skill = info.kungfu?.match(/主修([^。，；]+)/)?.[1] || info.kungfu?.match(/(无内功|未修)/)?.[1];
      const role = info.bio.split(/日实岁\d+。/)[1]?.split(/[。，、]/)[0];
      const record = [];
      if (
        role &&
        role.length < 20 &&
        !/亡|逝|故|死|杀|暗|真|后|改|秘|藏|父|母|原为|实为|本名|隐|遗孤|孤儿/.test(role)
      )
        record.push(role);
      if (info.school && (!JH.safe || role?.includes(info.school))) record.push(`师门线索 · ${info.school}`);
      if (skill && skill.length < 32 && !/秘密|后得|曾|若|失传/.test(skill)) record.push(skill);
      if (record.length)
        parts.push(
          `${Math.floor(ref / 10000)} 年${ref < eventDate(e) ? '旧录' : '记录'}　${record.join('，')}`,
        );
    }
    if (earlier.length) parts.push(`此前节点　${earlier.map((x) => x.id + ' ' + eventTitle(x)).join('、')}`);
    if (!e.people.includes(p.id)) parts.push('此节点未列其人，请按所设来路衔接。');
    return parts.join('\n');
  }
  function rankHint(k) {
    const p = active();
    if (!p.data[k]) return '';
    const entry = ['weapon', 'treasure', 'arts']
      .flatMap((type) => JH.martial?.[type] || [])
      .find((x) => x.name === p.data[k]);
    return entry ? `《${entry.book}》 · ${entry.kind} · ${entry.grade}　${entry.hook}` : '';
  }
  function choiceShelf(k) {
    if (['随手', '背负'].includes(k)) return JH.weapon || [];
    if (['兵器与宝物', '佩饰', '里衣', '外衫', '手腕'].includes(k)) return JH.treasure || [];
    if (['主修心法', '外功与熟练度', '秘籍'].includes(k))
      return (JH.martial?.arts || []).filter((x) => k !== '主修心法' || x.kind === '心法').map((x) => x.name);
    return [];
  }
  function creationText() {
    const e = currentEvent();
    const chosen = chosenCheats(), customs = activeCustomCheats();
    const customNames = ['壹', '贰', '叁'];
    const lines = ['【江湖一生 · 入世名帖】', '', '◆ 开局定位'];
    if (e)
      lines.push(
        `${e.volume}　${e.page}（${e.pages}）`,
        `${e.id}　${eventTitle(e)}`,
        `章节　${JH.safe ? e.safeChapter || e.book : e.chapter}`,
        `时间　${e.date}`,
        `地点　${JH.safe?e.safePlace:e.place}`,
        `切入　${draft.stage}`,
      );
    if(e?.opening)lines.push(e.opening);if(!draft.player.id)lines.push('自创玩家立绘标识　'+((draft.player.data.性别?.includes('女')?'女':'男'))+'（只用于我的名帖和我言）');if (draft.opening) lines.push(`入场情形　${draft.opening}`);
    participants().forEach((p, index) => {
      const name = person(p.id)?.name;
      lines.push('', index === 0 ? '◆ 玩家人物' : `◆ NPC ${index}　${displayName(p)}`);
      if (guest(p.id)) {lines.push((index?'特殊嘉宾':'由我扮演')+'　'+name+'（特殊嘉宾）　'+(p.change?'自定人生':'沿用设定'));const age=ageAt(p,e);if(!p.data.实岁&&age!==''&&+age>=0)lines.push('开局实岁　'+age+' 岁')}else if (name) {
        lines.push(
          `${index ? '原著人物' : '由我扮演'}　${name}（NPC-${p.id}）　${p.change ? '自定人生' : '遵循原著'}`,
        );
        const age = ageAt(p, e);
        if (!p.data.实岁 && age !== '' && Number(age) >= 0) lines.push(`开局实岁　${age} 岁`);
        const atStage = stageReference(p, e);
        if (atStage) lines.push(atStage);
        lines.push(
          `依此时已发生的经历确定身份、师承、武学与所知。${p.change ? '我改写的经历和关系以本帖为准。' : ''}`,
        );
      } else lines.push(index ? '原创人物' : '我扮演原创人物');
      for (const group of groups) {
        if (!index && group === relation) continue;
        const items = fieldGroups[group]
          .filter((k) => p.data[k]?.trim())
          .map((k) => `${k === '情感' ? '对我的情感' : k}　${p.data[k].trim()}`);
        if (items.length) lines.push(`〔${group}〕`, ...items);
      }
    });
    if (chosen.length || customs.length) {
      lines.push('', '◆ 金手指 · 天命三席', `装配　${chosen.length} 项预设 · ${customs.length} 项自订 / 共 ${chosen.length + customs.length} 项`);
      chosen.forEach((item) => lines.push(`〔${item.source} · ${item.category}〕${item.id}【${item.name}】`, `机制　${item.description}`));
      draft.cheats.custom
        .slice(0, customCheatCapacity())
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => hasCheatText(item))
        .forEach(({ item, index }) => lines.push(`〔自订 · 第${customNames[index]}席〕${item.name || '无名金手指'}`, `机制　${item.description || '由玩家在开局时补充。'}`));
      lines.push('世界裁定　金手指是原世界普通法则的最高优先级唯一例外；具体触发、效果与边界，以上列所选机制的完整设定为准。');
    }
    if (draft.links.length)
      lines.push(
        '',
        '◆ 同行人物之间',
        ...draft.links.map(
          (x) => `${displayName(draft.companions[x.a])} → ${displayName(draft.companions[x.b])}　${x.text}`,
        ),
      );
    lines.push('', '请从上述节点开场，未填部分依开局推演。');
    if (draft.player.id)
      lines.push(`我接管${person(draft.player.id).name}本人的言行与决定，世界中仅有此一人。`);
    lines.push('由我决定我的行动。请按当时已知的事实扮演其他人。');
    return lines.join('\n');
  }
  function invalidate() {
    if (draft.custom) {
      previousCustom = draft.custom;
      draft.custom = '';
    }
  }
  function eventLabel(e) {
    return e ? `${esc(e.page)}　${esc(e.id)}　${esc(eventTitle(e))}` : '选择开局节点';
  }
  function preview() {
    return `<div class="lf-preview"><div class="lf-seal"><img src="${portrait(draft.player, true)}" alt=""><div><small>江湖名帖</small><h3 id="lf-name">${esc(displayName(draft.player))}</h3></div>${button('closePreview', '返回修改', 'lf-mobile')}</div>
      ${button('events', eventLabel(currentEvent()), 'lf-event-link')}
      <textarea aria-label="可编辑的名帖正文" id="lf-copy" spellcheck="false">${esc(draft.custom || creationText())}</textarea>
      <div class="lf-manual">${button('resetText', '恢复自动名帖', '', 'hidden')}${button('oldText', '查看上次手稿', '', 'hidden')}</div>
      <div class="lf-actions">${button('save', '保存名帖')}${button('export', '导出')}${button('copy', '复制开局设定', 'lf-red')}</div></div>`;
  }
  function sync() {refreshPortrait();
    const field = find('#lf-copy');
    if (!field) return;
    if (field !== document.activeElement) field.value = draft.custom || creationText();
    find('#lf-name').textContent = displayName(draft.player); if(find('#inkName'))find('#inkName').textContent=displayName(active());
    const summary=find('#tgSummary');if(summary){let actor=active();const a=['出生地','所属势力','主修心法','随手'].filter(k=>actor.data[k]);const cheatCount=chosenCheats().length+activeCustomCheats().length;summary.innerHTML=a.map(k=>button('tab:'+(k==='主修心法'?3:k==='随手'?4:0),k+'　'+esc(actor.data[k]))).join('')+(cheatCount?button('tab:7','天命　已择 '+cheatCount+' 席','is-selected'):'')}
    find('[data-life="resetText"]').hidden = !draft.custom;
    find('[data-life="oldText"]').hidden = !previousCustom;
    const warning = find('#lf-ages');
    if (warning) warning.textContent = nameConflicts() || ageWarning();
  }
  function ageWarning() {
    const e = currentEvent();
    return participants()
      .flatMap((p) => {
        const age = ageAt(p, e);
        if (age === '') return [];
        if (Number(age) < 0 || Number(age) > 120)
          return [`${displayName(p)}与节点相隔较远，请补充跨代来历或另选节点。`];
        if (p.data.实岁 && Number(p.data.实岁) !== Number(age))
          return [`${displayName(p)}按生辰为 ${age} 岁，请核对实岁。`];
        return [];
      })
      .join(' ');
  }

  function stats(p) {
    const k = Math.max(0, ranks.indexOf(p.data.境界)),
      limit = Math.min(20, 14 + k);
    const used = attrs.reduce((sum, key) => sum + (Number(p.data[key]) || 10) - 10, 0);
    return { limit, left: 6 + 2 * k - used };
  }
  function reroll(p, key) {
    if (p.locks.includes(key)) return;
    if (attrs.includes(key)) {
      const { limit, left } = stats(p);
      const cap = Math.max(10, Math.min(limit, (Number(p.data[key]) || 10) + left));
      p.data[key] = String(
        pick(Array.from({ length: cap - 9 }, (_, i) => i + 10).filter((n) => n !== Number(p.data[key]))) || 10,
      );
      return;
    }
    if (key === '实岁' && p.data.生辰 && ageAt(p, currentEvent()) !== '') {
      p.data.实岁 = ageAt(p, currentEvent());
      return;
    }
    const arr = choices[key].filter(
      (x) => x !== p.data[key] && (key !== '姓名' || !participants().some((a) => displayName(a) === x)),
    );
    if (arr.length) p.data[key] = pick(arr);
  }
  function rollAll(p) {
    for (const key of Object.keys(choices)) {
      if (
        fieldGroups[relation].includes(key) ||
        ['穿越身份', '原著记忆'].includes(key) ||
        (p.id && ['姓名', '性别', '实岁', '籍贯'].includes(key))
      )
        continue;
      reroll(p, key);
    }
    if (!p.locks.includes('境界') && !p.data.境界) p.data.境界 = pick(ranks.slice(0, 6));
    const free = attrs.filter((k) => !p.locks.includes(k));
    for (const k of free) p.data[k] = '10';
    while (stats(p).left > 0) {
      const key = pick(free.filter((k) => Number(p.data[k]) < stats(p).limit));
      if (!key) break;
      p.data[key] = String(Number(p.data[key]) + 1);
    }
    if (p.id) p.change = true;
  }
  const lockIcon = (locked) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" height="11" width="14" rx="2"/><path d="M8 10V7a4 4 0 018 0v${locked ? 3 : 0}M12 14v3"/></svg>`;
  const rollIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 0114-3l2 3m0-6v6h-6M20 14a8 8 0 01-14 3l-2-3m0 6v-6h6"/></svg>';
  const TG=window.TianGong;
  const atlasKeys=['出生地','住所','籍贯','当前地点','当前所在'];
  const portals={
    出生地:['map','river'],住所:['map','guo'],籍贯:['map','city'],当前地点:['map','world'],当前所在:['map','world'],所属势力:['clan','wudang'],师承:['man','p0615'],
    主修心法:['yin','absorb'],外功与熟练度:['scroll','dugu'],技艺与轻功:['wing','footwork'],秘籍:['scroll','dugu'],随手:['sword','weapon'],背负:['sword','iron'],兵器与宝物:['jade','wheels'],里衣:['armor','armor'],外衫:['armor','armor'],披挂:['armor','armor'],佩饰:['jade','ring'],行囊与产业:['jade','vault'],手腕:['jade','ring']
  };
  const cap=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const numeric=(p,k)=>cap(Math.round(Number(p.data[k])||10),10,20);
  const hintFor=k=>['姓名','生辰','性别','实岁'].includes(k)?({姓名:'写下姓名',生辰:'江湖历 146 年 10 月 3 日',性别:'选择或填写',实岁:'年岁几何'})[k]:'由江湖推演';
  function control(key){
    const p=active(),v=esc(p.data[key]||(p.id&&key==='实岁'&&Number(ageAt(p,currentEvent()))>=0?ageAt(p,currentEvent()):''));
    const fixed=p.id&&!p.change&&!fieldGroups[relation].includes(key),locked=p.locks.includes(key),stat=attrs.includes(key);
    const id='lf-'+key,label=key==='情感'?'对我的情感':key;
    const route=portals[key]?(atlasKeys.includes(key)?'山河图':key==='所属势力'?'门派录':key==='师承'?'群侠谱':'藏宝阁'):'';
    const canRoll=!!choices[key]||stat;
    const tools=(canRoll||key==='境界')&&!fixed?button('lock:'+key,lockIcon(locked),locked?'lf-locked':'',`aria-label="${locked?'解锁':'锁定'}${label}" title="随机时${locked?'解锁':'锁定'}${label}" aria-pressed="${locked}"`)+(canRoll?button('roll:'+key,rollIcon,'',`aria-label="重抽${label}" title="重抽${label}" ${locked?'disabled':''}`):''):'';
    const attrsFor=`id="${id}" data-field="${key}" autocomplete="off" aria-label="${label}" ${fixed?'disabled':''}`;
    if(stat){
      const n=numeric(p,key),{left,limit}=stats(p),max=Math.min(limit,n+Math.max(0,left));
      return `<div class="tgStat" data-stat="${key}"><div class="tgStatTop"><label for="${id}">${key}</label><span>${tools}</span></div>
      <div class="u018-step" style="--fill:${(n-10)*10}%">
       ${button('less:'+key,TG.icon('minus'),'mi',`aria-label="减少${key}" aria-disabled="${n<=10}" ${fixed?'disabled':''}`)}
       <div class="tgDigits"><input type="text" inputmode="numeric" maxlength="2" role="spinbutton" aria-valuemin="10" aria-valuemax="${max}" aria-valuenow="${n}" ${attrsFor} value="${n}">${TG.wheels(n)}</div>
       ${button('more:'+key,TG.icon('plus'),'pl',`aria-label="增加${key}" aria-disabled="${n>=max}" ${fixed?'disabled':''}`)}
       </div></div>`;
    }
    const hint=fixed?'按开局时点带入':hintFor(key);
    const foot=`<small class="lf-tip">${esc(rankHint(key))}</small>`;
    if(route){
      const [sig,art]=portals[key],img=window.Ink?.thumbnail?.(p.data[key],atlasKeys.includes(key)?'place':key==='所属势力'?'clan':key==='师承'?'who':['主修心法','外功与熟练度','技艺与轻功','秘籍'].includes(key)?'arts':'gear')||pic(art);
      const edit=button('scribe:'+key,TG.icon('pen'),'tgPen',`title="手写${label}" aria-label="手写${label}" aria-expanded="false"`);
      return `<div class="lf-field tgRoute" data-route="${key}"><section class="tgTrip">
       <button type="button" class="tgGate" data-life="browse:${key}" ${fixed?'disabled':''} aria-label="${label} · 前往${route}"><img alt="" src="${img}"><span class="tgMark">${TG.icon(sig)}</span><span class="tgText"><small>${label}</small><b>${v||(fixed?hint:route)}</b></span>${TG.icon('right')}</button>${fixed?'':edit}</section>
       <section class="tgInk" hidden><textarea ${attrsFor} rows="2" placeholder="手写${label}">${v}</textarea>${button('wipe:'+key,'清空')+button('done:'+key,'收笔')}</section>${foot}</div>`;
    }
    const opts=[...new Set(valuesFor(key))],multi=long.has(key),menu=['境界','是否同行','已成重数'].includes(key);
    const list=key==='境界'?ranks:key==='已成重数'?Array.from({length:12},(_,i)=>i+1+'重'):opts;
    const preset=!menu&&opts.length&&!fixed?`<button type="button" class="tgPreset" data-presets="${esc(JSON.stringify(opts))}" aria-label="预选${label}" title="预选${label}">${TG.icon('down')}</button>`:'';
    const type=menu?`<select ${attrsFor}><option value="">${hint}</option>${list.map((x,i)=>`<option value="${esc(x)}" ${v===esc(x)?'selected':''}>${key==='境界'&&i?'第'+i+'关 · ':''}${esc(x)}</option>`).join('')}</select>`:multi?`<textarea class="u025-in" ${attrsFor} rows="2" placeholder="${hint}">${v}</textarea>`:`<input class="u025-in" ${attrsFor} value="${v}" placeholder="${hint}">`;
    const tags=key==='性格'&&!fixed?`<div class="lf-chips">${['重诺','机敏','洒脱','孤傲','温厚','沉默'].map(tag=>button('trait:'+tag,tag)).join('')}</div>`:'';
    return `<div class="lf-field u025-f ${multi?'lf-wide':''} ${preset?'hasPreset':''} ${tools?'hasTools':''}"><section class="u025-box">${type}${preset}<span class="u025-line"><i></i><i></i></span><label class="u025-lab" for="${id}">${label}</label>${tools?'<span class="tgActions">'+tools+'</span>':''}</section>${tags}${foot}</div>`;
  }
  function radar(){
    const p=active(),{left,limit}=stats(p);
    const xy=(a,r)=>[115+Math.sin(a)*r,115-Math.cos(a)*r].map(n=>+n.toFixed(2));
    const xy6=(i,r)=>xy(i*Math.PI/3,r);
    const poly=fn=>attrs.map((k,i)=>xy6(i,fn(k)).join(',')).join(' ');
    const val=k=>(numeric(p,k)-6)*4.8;
    return `<svg viewBox="0 0 230 230" role="img" aria-label="六项禀赋　${attrs.map(k=>k+numeric(p,k)).join('，')}">
     <defs><radialGradient id="tgJade"><stop stop-color="#d7f5d0" stop-opacity=".74"/><stop offset="1" stop-color="#46b6a5" stop-opacity=".51"/></radialGradient></defs>
     <g class="tgOrbit"><circle cx="115" cy="115" r="109"/><circle cx="115" cy="115" r="106" stroke-dasharray="2 5"/>${Array.from({length:72},(_,i)=>`<path transform="rotate(${5*i} 115 115)" d="M115 6v${i%3?3:7}"/>`).join('')}</g>
     <circle cx="115" cy="115" r="73" stroke-dasharray="1 4"/>
     ${[17,34,51,68].map(r=>`<polygon points="${poly(()=>r)}"/>`).join('')}
     ${attrs.map((k,i)=>{let [x,y]=xy6(i,87);return `<path d="M115 115L${xy6(i,68).join(' ')}"/><text x="${x}" y="${y+4}">${k}</text>`}).join('')}
     <polygon class="tgJade" points="${poly(val)}"/>${attrs.map((k,i)=>{let [x,y]=xy6(i,val(k));return `<circle class="tgDot" cx="${x}" cy="${y}" r="2.5"/>`}).join('')}
     </svg>`;
  }
  function statInfo(){const p=active(),{left,limit}=stats(p),bad=left<0||attrs.some(k=>+p.data[k]>limit);return `<span class="${bad?'tgBad':''}">${left<0?'超出':bad?'属性超限，余':'尚余'} <strong>${Math.abs(left)}</strong> 点　·　单项上限 ${limit}</span>`}
  function statsUpdate(){const p=active(),{left,limit}=stats(p);if(!find('#lf-radar'))return;
   for(const el of book.querySelectorAll('.tgStat')){let k=el.dataset.stat,n=numeric(p,k),max=Math.min(limit,n+Math.max(0,left));let t=el.querySelector('input');t.value=n;t.setAttribute('aria-valuenow',n);t.setAttribute('aria-valuemax',max);
    el.querySelector('.mi').setAttribute('aria-disabled',n<=10);el.querySelector('.pl').setAttribute('aria-disabled',n>=max);el.classList.toggle('is-over',n>limit);el.querySelector('.u018-step').style.setProperty('--fill',(n-10)*10+'%');TG.roll(el,n)}
   find('#tgPoints').innerHTML=statInfo();let next=document.createElement('div');next.innerHTML=radar();let svg=find('#lf-radar svg');svg.setAttribute('aria-label',next.firstElementChild.getAttribute('aria-label'));svg.querySelector('.tgJade').setAttribute('points',next.querySelector('.tgJade').getAttribute('points'));svg.querySelectorAll('.tgDot').forEach((dot,i)=>{let d=next.querySelectorAll('.tgDot')[i];for(let a of ['cx','cy'])dot.setAttribute(a,d.getAttribute(a))});
  }
  function setStat(k,n){const p=active();if(p.id&&!p.change)return;let {limit,left}=stats(p),cur=numeric(p,k),max=Math.min(limit,cur+Math.max(0,left));
    if(n===''||n===null)delete p.data[k];else{let q=cap(Math.round(Number(n)||10),10,max);if(q!==Number(n)){let row=find('[data-stat="'+k+'"]');row.classList.remove('is-shake');void row.offsetWidth;row.classList.add('is-shake');toast(n<10?'每项至少 10 点':n>limit?'当前境界上限为 '+limit+' 点':'剩余点数不足');if(q===cur){statsUpdate();return}}p.data[k]=String(q)}
    statsUpdate();invalidate();sync();
  }
  book.addEventListener('focusin',e=>{if(e.target.matches('.tgDigits input'))e.target.select()});
  book.addEventListener('focusout',e=>{let t=e.target;if(t.matches('.tgDigits input')&&t.value!==String(numeric(active(),t.dataset.field)))setStat(t.dataset.field,t.value)});
  book.addEventListener('keydown',e=>{const t=e.target,k=t.closest('.tgStat')?.dataset.stat;if(!k)return;let d=({ArrowUp:1,ArrowRight:1,'+':1,ArrowDown:-1,ArrowLeft:-1,'-':-1})[e.key];if(d){e.preventDefault();setStat(k,numeric(active(),k)+d);if(t.matches('input'))t.select()}else if(t.matches('input')){if(e.key==='Enter')t.blur();if(e.key==='Escape'){e.preventDefault();t.value=numeric(active(),k);t.blur()}}});
  function artLine(title,note=''){return `<div class="tgSubhead">${TG.icon('star')}<b>${title}</b><i></i><small>${note}</small></div>`}
  function martialFields(p,form){let fixed=p.id&&!p.change;
   return `<section class="tgForge"><div class="tgRules">${control('境界')}<div id="tgPoints" aria-live="polite">${statInfo()}</div>${fixed?'':button('release','重置','tgRelease','title="重置未锁定的属性"')}</div>
    <div class="tgTalent"><div id="lf-radar">${radar()}</div><div class="tgSteps">${attrs.map(control).join('')}</div></div></section>
    ${artLine('武学修为','入阁选学')}${form(['主修心法','已成重数','外功与熟练度','技艺与轻功'])}${artLine('周身状态')}${form(['气血','内力','体力','寿元','伤病与体况'])}`;
  }
  function personalFields() {
    const p = active();
    const keys = fieldGroups[groups[tab]];
    const heading = tab === 5 ? '与我的羁绊' : groups[tab];
    const form = (list) => `<div class="lf-fields">${list.map(control).join('')}</div>`;
    const intro =
      tab === 0
        ? `<div class="lf-portrait"><img alt="立绘" src="${portrait(p)}"><div>${p.id ? `<h3>${esc(person(p.id).name)} · ${esc(person(p.id).book)}</h3><p>${esc(person(p.id).trait)}</p>${button('pickAgain', '改选人物')} ${button('related', '相关节点')}` : `<h3>人物立绘</h3><small>随性别切换男女背影。</small>`}</div></div>`
        : '';
    const mode = p.id
      ? `<div class="lf-mode">${button('original', guest(p.id)?'沿用设定':'遵循原著', p.change ? '' : 'is-chosen')}${button('change', '自定人生', p.change ? 'is-chosen' : '')}</div>`
      : '';
    return `${intro}<div class="lf-row"><h3>${heading}</h3>${mode}${tab !== 5 && (!p.id || p.change) ? button('random', rollIcon + '随机生成', 'lf-random') : ''}</div>
    ${p.id && tab === 0 ? `<p class="lf-hint">${esc(stageNote(p))}</p>` : ''}
    ${tab===0?`${form(['姓名','性别','实岁','生辰'])}${artLine('江湖来处')}${form(['出生地','所属势力','师承','身份与职业'])}<details class="lf-more"><summary>字号、籍贯与师门详情</summary>${form(keys.filter(k=>!['姓名','性别','实岁','生辰','出生地','所属势力','师承','身份与职业'].includes(k)))}</details>`:
      tab===3?martialFields(p,form):tab===4?`${form(['随手','背负','秘籍','兵器与宝物'])}${artLine('衣甲佩饰')}${form(keys.slice(0,8))}${artLine('随行财货')}${form(['行囊与产业','银两与贯文','丹药','备用与寄存'])}`:
      tab===1?form(keys.slice(0,6))+artLine('秉性与心愿')+form(keys.slice(6)):tab===2?form(keys.slice(0,5))+artLine('心之所向')+form(keys.slice(5)):form(keys)}
    <div class="lf-tail">${editing >= 0 ? button('finishNpc', '完成羁绊', 'lf-red') : button('tab:' + (tab + 1), '下一步 · ' + tabs[tab + 1], 'lf-red')}</div>`;
  }
  function stageNote(p) {
    const e = currentEvent(),
      age = ageAt(p, e);
    const years = JH.events.filter((x) => x.people.includes(p.id));
    const existing = years.filter((x) => x.year < e.year);
    const hint = years.length ? `所涉故事见 ${years[0].year} 至 ${years[years.length - 1].year} 年。` : '';
    return [
      stageReference(p, e),
      age !== '' && Number(age) >= 0 ? `实岁 ${age}。` : '',
      hint,
      existing.length ? `此前年份可查 ${existing.length} 件往事。` : '',
      '师承、身份与武学依当时经历。',
    ].join('');
  }
  function stagePanel() {
    const e = currentEvent();
    const related = timeline().filter((x) => x.people.includes(draft.player.id));
    const samples = related.filter(
      (x, i) => !i || i === related.length - 1 || i % Math.ceil(related.length / 4) === 0,
    );
    return `<h3>入世之时</h3><div class="lf-episode"><small>${esc(e.volume)} · ${esc(e.page)}（${esc(e.pages)}）　${e.id}</small><h2>${esc(eventTitle(e))}</h2><p>${esc(JH.safe ? e.safeChapter || e.book : e.chapter)}</p><p>${esc(e.date)}　${esc(JH.safe?e.safePlace:e.place)}</p>${button('events', '改选剧情节点', 'lf-red')}</div>
      <div class="lf-chips">${stageChoices.map((s, i) => button('phase:' + i, s, s === draft.stage ? 'is-chosen' : '')).join('')}</div>
      <div class="lf-field u025-f tgOpening"><section class="u025-box"><textarea class="u025-in" id="lf-opening" placeholder="你为何来到此处？" rows="3">${esc(draft.opening)}</textarea><span class="u025-line"><i></i><i></i></span><label class="u025-lab" for="lf-opening">初始处境</label></section></div>
      ${samples.length ? `<h3>此人经历</h3>${samples.map((s) => button('chooseEvent:' + s.id, esc(s.date.split(' ')[0]) + '　' + eventLabel(s), 'lf-episode-link')).join('')}${button('related', '查阅相关节点')}` : ''}
      <div class="lf-tail">${button('tab:7', '下一步 · 天命', 'lf-red')}</div>`;
  }

  function cheatPanel() {
    const chosen = chosenCheats(), capacity = customCheatCapacity();
    const slots = Array.from({ length: cheatLimit }, (_, index) => {
      const item = chosen[index];
      return item
        ? button('cheat:' + item.id, `<i>第${'壹贰叁'[index]}席</i><b>${esc(item.name)}</b><small>${esc(item.id)} · ${esc(item.source)} · 撤下</small>`, 'lf-cheat-slot is-filled', 'aria-label="撤下'+esc(item.name)+'"')
        : `<div class="lf-cheat-slot"><i>第${'壹贰叁'[index]}席</i><b>虚位</b><small>待词库或自订填入</small></div>`;
    }).join('');
    const customFields = Array.from({ length: capacity }, (_, index) => {
      const item = draft.cheats.custom[index] || blankCheat();
      return `<fieldset class="lf-custom-cheat"><legend>自订 · ${'壹贰叁'[index]}</legend><label>名目<input id="lf-cheat-name-${index}" data-cheat-custom data-cheat-index="${index}" data-cheat-key="name" value="${esc(item.name)}" placeholder="为此项本事定名"></label><label>设定与机制<textarea id="lf-cheat-body-${index}" data-cheat-custom data-cheat-index="${index}" data-cheat-key="description" rows="3" placeholder="写清触发条件、具体效果、次数与限制。">${esc(item.description)}</textarea></label></fieldset>`;
    }).join('');
    const dormant = draft.cheats.custom.slice(capacity).filter(hasCheatText).length;
    const categories = [...new Set(cheatCatalog.map((item) => item.category))];
    return `<section class="lf-cheat-panel">
      <div class="lf-cheat-head"><div><small>创角附录 · 3 席定命</small><h3>金手指 · 天命三席</h3><p>凡携金手指入世者，原世界“无主角光环、无巧遇、破关不设保底”的普通人铁律将被覆写；其跨维法则、修炼倍率、免丹机制与交锋特权作为最高优先级唯一例外生效。</p></div><div class="lf-cheat-progress" aria-live="polite"><b>${chosen.length + activeCustomCheats().length}</b><small>／ ${cheatLimit} 席已定</small></div></div>
      <div class="lf-cheat-slots" aria-label="已选金手指">${slots}</div>
      <details class="lf-cheat-rules"><summary>装配规则与世界裁定</summary><ol><li><b>总席恒定</b>：每位玩家开局最多持有三项金手指，总配额恒为三。</li><li><b>预设与自订互斥</b>：若选入 n 项预设，剩余可生效的自订上限为 3 − n 项；选满三项预设后，自订席位全部封存。</li><li><b>法则优先级</b>：所选金手指是普通世界铁律的最高优先级唯一例外；跨维法则、修炼倍率、免丹机制与交锋特权均依原文生效。</li></ol></details>
      <section class="lf-cheat-custom"><div class="lf-cheat-custom-head"><div><h4>自订金手指</h4><small>当前预设 ${chosen.length} 项，可生效自订 ${capacity} 项。${dormant ? `另有 ${dormant} 项旧稿因配额变化暂存，撤下预设后恢复。` : ''}</small></div></div>${capacity ? `<div class="lf-custom-cheats">${customFields}</div>` : '<p class="lf-cheat-empty">三席已满，预设词库已锁住全部自订席位。</p>'}</section>
      <div class="lf-cheat-browser">
        <div class="lf-cheat-tools"><label class="lf-cheat-search"><span>寻一式</span><input id="lf-cheat-query" type="search" value="${esc(cheatView.query)}" placeholder="搜名目、编号、效果或出处" aria-label="搜索金手指"></label><label><span>按体系</span><select id="lf-cheat-category" aria-label="按体系筛选"><option value="">十五体系 · 全观</option>${categories.map((category) => `<option value="${esc(category)}" ${category === cheatView.category ? 'selected' : ''}>${esc(category)}</option>`).join('')}</select></label></div>
        <div class="lf-cheat-source" role="group" aria-label="按词库筛选">${button('cheatSource:all','全部 176',cheatView.source==='all'?'is-chosen':'')}${button('cheatSource:原创','原创 68',cheatView.source==='原创'?'is-chosen':'')}${button('cheatSource:同人','同人 108',cheatView.source==='同人'?'is-chosen':'')}<span id="lf-cheat-count"></span></div>
        <div id="lf-cheat-results" class="lf-cheat-results"></div>
      </div>
      <div class="lf-tail">${button('preview', '预览名帖', 'lf-red')}</div>
    </section>`;
  }
  function cheatResults() {
    const query = cheatView.query.trim().toLowerCase();
    return cheatCatalog.filter((item) =>
      (cheatView.source === 'all' || item.source === cheatView.source) &&
      (!cheatView.category || item.category === cheatView.category) &&
      (!query || [item.id, item.name, item.description, item.category, item.source].join(' ').toLowerCase().includes(query))
    );
  }
  function cheatCards() {
    const selected = new Set(draft.cheats.preset), items = cheatResults();
    return items.length ? items.map((item) => {
      const on = selected.has(item.id), remaining = cheatLimit - selected.size;
      return button('cheat:' + item.id, `<span><i>${esc(item.id)}</i><small>${esc(item.source)} · ${esc(item.category)}</small></span><b>${esc(item.name)}</b><p><em>设定机制</em>${esc(item.description)}</p><strong>${on ? '已入三席 · 再按撤下' : remaining > 0 ? `选入天命 · 尚余 ${remaining} 席` : '三席已满 · 需先撤下一项'}</strong>`, 'lf-cheat-card' + (on ? ' is-chosen' : ''), `aria-pressed="${on}"`);
    }).join('') : '<div class="lf-cheat-none"><img src="art/bird.webp" alt=""><p>词库中暂未寻到这一式。换个名目或体系试试。</p></div>';
  }
  function refreshCheatBrowser(keepFocus = false) {
    const results = find('#lf-cheat-results'), count = find('#lf-cheat-count');
    if (!results || !count) return;
    const items = cheatResults();
    results.innerHTML = cheatCards();
    count.textContent = `${items.length} / ${cheatCatalog.length} 式`;
    book.querySelectorAll('[data-life^="cheatSource:"]').forEach((el) => {
      el.classList.toggle('is-chosen', el.dataset.life === 'cheatSource:' + cheatView.source);
    });
    if (keepFocus) find('#lf-cheat-query')?.focus({ preventScroll: true });
  }

  function network() {
    const all = participants(),
      n = all.length - 1;
    const width = n > 8 ? 800 : 470;
    const radius = n > 8 ? 270 : 143;
    const pos = all.map((p, i) => ({
      x: width / 2 + (i ? Math.sin((2 * Math.PI * (i - 1)) / n) * radius : 0),
      y: width / 2 + (i ? -Math.cos((2 * Math.PI * (i - 1)) / n) * radius : 0),
    }));
    const line = (i, j) => `<line x1="${pos[i].x}" y1="${pos[i].y}" x2="${pos[j].x}" y2="${pos[j].y}"/>`;
    return `<div class="lf-row"><h3>人间羁绊</h3>${button('npc', '自创 NPC')}${button('pickNPC', '原著 NPC')}</div>
      ${
        n
          ? `<div id="lf-map"><div id="lf-chart" style="width:${width}px;height:${width}px"><svg viewBox="0 0 ${width} ${width}">${draft.companions.map((p, i) => line(0, i + 1)).join('')}<g>${draft.links.map((l) => line(l.a + 1, l.b + 1)).join('')}</g></svg>${all.map((p, i) => button(i ? 'editNpc:' + (i - 1) : 'tab:0', `<img src="${portrait(p, true)}" alt=""><b>${esc(displayName(p))}</b><small>${esc(p.data.与我的关系 || (!i ? '我' : ''))}</small>`, 'lf-node', `style="left:${pos[i].x}px;top:${pos[i].y}px"`)).join('')}</div><div class="lf-zoom">${button('zoomOut', '−', '', 'aria-label="缩小"')}${button('center', '居中')}${button('zoomIn', '＋', '', 'aria-label="放大"')}</div></div>
      ${draft.companions.map((p, i) => `<div class="lf-row">${button('editNpc:' + i, esc(displayName(p)) + '　' + esc(p.data.与我的关系 || '填写关系'))}${button('deleteNpc:' + i, '移除')}</div>`).join('')}
      ${draft.links.map((l, i) => `<div class="lf-row"><small>${esc(displayName(all[l.a + 1]))} → ${esc(displayName(all[l.b + 1]))}　${esc(l.text)}</small>${button('delLink:' + i, '解开')}</div>`).join('')}${n >= 2 ? button('addLink', '连结两位 NPC', 'lf-red') : ''}`
          : '<div class="lf-alone"><img src="art/bird.webp" alt=""><p>谁与你并肩走这一程？</p></div>'
      }
      <div class="lf-tail">${button('tab:6', '下一步 · 开局', 'lf-red')}</div>`;
  }
  let mapState;
  function placeMap() {
    const target = find('#lf-map'),
      chart = find('#lf-chart');
    if (!chart) return;
    const state = (mapState = {
      zoom: Math.min(1, target.clientWidth / chart.offsetWidth, target.clientHeight / chart.offsetHeight),
      x: 0,
      y: 0,
    });
    state.apply = () =>
      (chart.style.transform = `translate(-50%,-50%) translate(${state.x}px,${state.y}px) scale(${state.zoom})`);
    state.apply();
    target.onpointerdown = (e) => {
      if (e.target.closest('button')) return;
      target.setPointerCapture(e.pointerId);
      const dx = state.x - e.clientX,
        dy = state.y - e.clientY;
      target.onpointermove = (move) => {
        if (target.hasPointerCapture(move.pointerId)) {
          state.x = dx + move.clientX;
          state.y = dy + move.clientY;
          state.apply();
        }
      };
    };
    target.onwheel = (e) => {
      e.preventDefault();
      zoom(e.deltaY < 0 ? 0.1 : -0.1);
    };
  }
  function zoom(by) {
    mapState.zoom = Math.max(0.25, Math.min(2.6, mapState.zoom + by));
    mapState.apply();
  }
  function render(keepScroll = false) {
    book.classList.toggle('tgStay',keepScroll);
    const expanded=keepScroll&&find('.lf-more')?.open;
    const y = keepScroll ? find('.lf-body')?.scrollTop || 0 : 0;
    const top = `<div class="lf-top">${button('back', started ? (editing >= 0 ? '‹　羁绊' : '‹　选角') : '‹　返回江湖')}<div>${editing < 0 ? '入世' : `人物 · ${esc(displayName(active()))}`}</div>${button('archive', '我的角色')}${button('close', '×', 'lf-close', 'aria-label="关闭入世"')}</div>`;
    let content;
    if (!started) {
      content = `<div class="lf-landing"><div class="lf-welcome"><img src="art/bird.webp" alt=""><h2>以何身份入江湖？</h2>${draft.event ? button('events', eventLabel(currentEvent()), 'lf-event-link') : ''}
        <div class="lf-doors">${button('create', '<img class="lf-door-art" alt="" draggable="false" src="'+pic('traveler')+'"><b>自创人物</b><small>从你的名字写起</small>')}${button('pickPlayer', '<img class="lf-door-art" alt="" draggable="false" src="'+photo('0728')+'"><b>扮演群侠</b><small>接过一段熟悉的人生</small>')}${button('addCompanion','<img class="lf-door-art" alt="" draggable="false" src="'+photo('0615')+'"><b>创建同伴</b><small>相识、同行，或为敌手</small>')}</div>
        ${button('pickGuest','特殊嘉宾　·　光年与耶律雪','pickGuests')}${draft.player.id || draft.key || draft.companions.length || draft.cheats.preset.length || draft.cheats.custom.some(hasCheatText) || Object.keys(draft.player.data).length ? button('resume', '续写 · ' + esc(displayName(draft.player)), 'lf-red') : ''}
        <div class="lf-cheat-entry">${button('cheatLobby','<i>捌</i><span><b>天命金手指</b><small>三席定命 · 68 原创 + 108 同人</small></span>','')}</div></div></div>`;
    } else {
      const visible = editing < 0 ? tabs : tabs.slice(0, 6);
      const actor=active(),art=['traveler','plum','river','dugu','weapon','guo','city','city'][tab], image=portrait(actor);
      const verse=['落笔成名','眉间风雪','故园千里','剑心初照','仗剑远游','故人相逢','风起此间','三席定命'][tab];
      const quick=['出生地','所属势力','主修心法','随手'].filter(k=>actor.data[k]);
      content = `<div class="lf-layout" data-stage="${tab}"><div class="lf-painting"><span class="tgVerse"><i>${'壹贰叁肆伍陆柒捌'[tab]}</i>${verse}</span><img src="${image}" class="${'provided'}" alt="人物绘卷"><div><small>${guest(actor.id)?'特殊嘉宾':actor.id?'原著群侠':editing>=0?'江湖相识':'自创侠客'}　／　${currentEvent()?.id||''}</small><h2 id="inkName">${esc(displayName(actor))}</h2><section id="tgSummary">${quick.map(k=>button('tab:'+ (k==='主修心法'?3:k==='随手'?4:0),k+'　'+esc(actor.data[k]))).join('')}</section></div></div><div class="lf-editor">
        <div class="lf-tabs">${visible.map((label, i) => button('tab:' + i, '<small>0'+(i+1)+'</small>'+label, tab === i ? 'is-chosen' : '',tab===i?'aria-current="step"':'')).join('')}</div>
        <div class="lf-body">${tab === 7 ? cheatPanel() : tab === 6 ? stagePanel() : tab === 5 && editing < 0 ? network() : personalFields()}</div>
        <div class="lf-bottom"><small id="lf-ages" role="status"></small>${editing >= 0 ? button('finishNpc', '返回羁绊') : button('events', esc(currentEvent()?.id), 'lf-mobile')}${button('preview', '预览名帖', 'lf-mobile lf-red')}</div></div>${preview()}</div>`;
    }
    book.innerHTML = top + content + '<div role="status" hidden class="lf-toast"></div>';
    book.classList.toggle('lf-start', !started);
    book.classList.remove('lf-expanded');
    if (started) {
      if(expanded&&find('.lf-more'))find('.lf-more').open=true;
      find('.lf-body').scrollTop = y;
      placeMap();
      sync();
      if (tab === 7) refreshCheatBrowser();
    }
  }
  function popup(title, body, style = '') {
    sheet.className = 'life ' + style;
    sheet.innerHTML = `<div class="lf-top"><h3 id="lifeSheetTitle">${esc(title)}</h3>${button('cancel', '×', 'lf-close', 'aria-label="关闭"')}</div>${body}<div class="lf-toast" hidden role="status"></div>`;
    if (!sheet.open) sheet.showModal();
  }
  const one = (sel) => sheet.querySelector(sel);
  function uniqueSelect(label, id, arr, value = '') {
    return `<select id="${id}" aria-label="${label}"><option value="">${label}</option>${[...new Set(arr.filter(Boolean))].map((v) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
  }
  let yearsByPerson;
  function choose(mode, filter = '', special=false) {
    pickMode = mode;
    const events = mode === 'event';
    const data = events ? timeline() : special?guests:window.ROSTER;
    if (!yearsByPerson) {
      yearsByPerson = new Map();
      for (const e of timeline())
        for (const id of e.people) {
          if (!yearsByPerson.has(id)) yearsByPerson.set(id, new Set());
          yearsByPerson.get(id).add(e.volume);
        }
    }
    options = { guests:special, query: '', book: '', volume: '', group: '', prefix: filter };
    popup(
      events ? '选择开局节点' : mode === 'npc' ? '结识群侠' : '扮演群侠',
      `<div class="lf-filters">
      <input id="lf-query" type="search" placeholder="${events ? '事件号、卷页、人物、年月或地点' : '姓名、原著或门派'}" aria-label="搜索">
      ${uniqueSelect(
        '全部原著',
        'lf-book',
        data.map((x) => x.book),
      )}
      ${uniqueSelect(
        '全部时代',
        'lf-volume',
        timeline().map((x) => x.volume),
      )}
      ${
        events
          ? uniqueSelect(
              '全部卷页',
              'lf-group',
              timeline().map((x) => x.page),
            )
          : uniqueSelect(
              '全部门派',
              'lf-group',
              data.map((x) => JH.profiles[x.id]?.school),
            )
      }
      ${filter ? button('resetRelated', `仅看${esc(person(filter).name)} ×`) : ''}</div>
      <div class="pickBar">${events?'':button('normalCast','原著群侠',special?'':'is-chosen')+button('specialCast','特殊嘉宾',special?'is-chosen':'')}<div class="lf-count"></div></div><div class="lf-results"></div>`,
      'lf-full',
    );
    filterChoices();
    if (innerWidth > 850) one('#lf-query').focus();
  }
  function filterChoices() {
    const events = pickMode === 'event';
    const data = events ? timeline() : characterList();
    const all = data.filter((x) => {
      if (options.book && options.book !== x.book) return false;
      if (
        options.volume &&
        (events ? x.volume !== options.volume : !yearsByPerson.get(x.id)?.has(options.volume))
      )
        return false;
      if (options.group && options.group !== (events ? x.page : JH.profiles[x.id]?.school)) return false;
      if (options.prefix && !x.people.includes(options.prefix)) return false;
      const names = events
        ? [
            eventTitle(x),
            x.date,
            x.page,
            x.volume,
            JH.safe?x.safePlace:x.place,
            JH.safe ? x.safeChapter : x.chapter,
            ...x.people.map((id) => person(id)?.name),
          ]
        : [x.name,...(x.alias||[]), JH.profiles[x.id]?.school];
      return [x.id, x.book, ...names].join(' ').toLowerCase().includes(options.query.trim().toLowerCase());
    });
    one('.lf-count').textContent = `${all.length} / ${data.length}`;
    const panel = one('.lf-results');
    panel.scrollTop = 0;
    panel.classList.toggle('lf-gallery', !events);
    panel.innerHTML = all.length ? '' : '<p>暂无匹配，试试别的关键词。</p>';
    let cursor = 0;
    const append = () => {
      const batch = all.slice(cursor, cursor + 72);
      cursor += batch.length;
      panel.insertAdjacentHTML(
        'beforeend',
        batch
          .map((x) => {
            if (events)
              return button(
                'chooseEvent:' + x.id,
                `<small>${esc(x.page)}　${x.id}</small><b>${esc(eventTitle(x))}</b><small>${esc(x.date)}　${esc(JH.safe?x.safePlace:x.place)}</small>`,
                'lf-result',
              );
            const used = participants().some(
              (p, i) =>
                p.id === x.id && !(pickMode === 'replace' && i === editing + 1) && pickMode !== 'player',
            );
            return button(
              'hero:' + x.id,
              `<img alt="" src="${portrait(x,true)}" loading="lazy"><b>${esc(x.name)}</b><small>${used ? '已在名帖' : esc(x.book)}</small>`,
              'lf-thumb',
              used ? 'disabled' : '',
            );
          })
          .join(''),
      );
    };
    append();
    panel.onscroll = () => {
      if (cursor < all.length && panel.scrollTop + panel.clientHeight + 400 >= panel.scrollHeight) append();
    };
  }

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  function selectFile(accept, handler) {
    fileInput.value = '';
    fileInput.accept = accept;
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      if (!file) return;
      try {
        await handler(file);
      } catch (err) {
        toast(err.message || '文件读取失败，请重试');
      }
    };
    fileInput.click();
  }
  function validate(raw) {
    const fail = () => {
      throw Error('名帖格式不完整或人物冲突，当前内容已保留。');
    };
    if (raw?.format !== '江湖一生·名帖1' || !raw.draft) fail();
    const data = raw.draft;
    const ids = new Set();
    const word = (v) => (typeof v === 'string' ? v : fail());
    function readPerson(item) {
      const obj = blank();
      if (item.id) {
        if (!person(item.id) || ids.has(item.id)) fail();
        ids.add(item.id);
        obj.id = item.id;
      }
      obj.change = item.change === true;
      obj.locks = fields.filter((key) => item.locks?.includes(key));
      for (const k of fields) if (item.data[k]) obj.data[k] = word(item.data[k]);
      return obj;
    }
    if (!timeline().some((e) => e.id === data.event) || !stageChoices.includes(data.stage)) fail();
    const result = {
      ...fresh(),
      event: data.event,
      stage: data.stage,
      player: readPerson(data.player),
      companions: data.companions.map(readPerson),
      opening: word(data.opening),
    };
    const rawCheats = data.cheats || {};
    const rawPreset = rawCheats.preset == null ? [] : rawCheats.preset;
    const rawCustom = rawCheats.custom == null ? [] : rawCheats.custom;
    if (!Array.isArray(rawPreset) || !Array.isArray(rawCustom)) fail();
    result.cheats.preset = [...new Set(rawPreset.map((id) => word(id)))].filter((id) => cheatById(id)).slice(0, cheatLimit);
    result.cheats.custom = Array.from({ length: cheatLimit }, (_, index) => {
      if (!rawCustom[index]) return blankCheat();
      const item = rawCustom[index];
      if (typeof item !== 'object' || Array.isArray(item)) fail();
      return { name: item.name == null ? '' : word(item.name), description: item.description == null ? '' : word(item.description) };
    });
    if (!JH.safe || raw.safe === true) result.custom = word(data.custom || '');
    for (const l of data.links) {
      if (![l.a, l.b].every((i) => Number.isInteger(i) && result.companions[i]) || l.a === l.b) fail();
      result.links.push({ a: l.a, b: l.b, text: word(l.text) });
    }
    return result;
  }
  const serialize = () => ({ format: '江湖一生·名帖1', safe: Boolean(JH.safe), draft, modified: Date.now() });
  const archives = 'jh.life.cards.1';
  async function archiveStore(mode, key, payload) {
    // IndexedDB preserves images separately from the limited synchronous storage budget.
    if (!window.indexedDB) throw Error();
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(archives, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('cards');
      request.onsuccess = () => resolve(request.result);
      request.onerror = request.onblocked = () => reject(Error());
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('cards', mode === 'list' ? 'readonly' : 'readwrite');
        const store = tx.objectStore('cards');
        const req =
          mode === 'list' ? store.getAll() : mode === 'save' ? store.put(payload, key) : store.delete(key);
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = tx.onerror = () => reject(Error());
      });
    } finally {
      db.close();
    }
  }
  function fileExport() {
    const blob = new Blob([JSON.stringify(serialize())], { type: 'application/json' });
    const a = document.createElement('a');
    a.download = `江湖名帖-${displayName(draft.player)}-${draft.event}.json`;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function save(asCopy) {
    const key = !asCopy && draft.key ? draft.key : `card-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const payload = serialize(),
      record = draft;
    payload.draft = { ...record, key };
    try {
      await archiveStore('save', key, payload);
      record.key = key;
      toast('已保存到「我的角色」');
    } catch {
      toast('本地存储不可用或空间不足，请导出名帖备份。');
    }
  }
  function ask(title, msg, onConfirm) {
    popup(
      title,
      `<div class="lf-confirm"><p>${esc(msg)}</p><div>${button('cancel', '取消')}${button('yes', '确定', 'lf-red')}</div></div>`,
    );
    one('[data-life=yes]').onclick = () => {
      sheet.close();
      onConfirm();
    };
  }
  function resumeRecord(record, local) {
    const loaded = validate(record);
    if (local) loaded.key = record.draft.key;
    replacePrompt(() => {
      draft = loaded;
      previousCustom = '';
      editing = -1;
      tab = 0;
      started = true;
      render();
      if (record.draft.custom && !loaded.custom) toast('已按防剧透模式重新生成正文。');
    });
  }
  let library = [];
  async function archive() {
    popup(
      '我的角色',
      `<div class="lf-row">${button('import', '导入名帖', 'lf-red')}${started ? button('saveCopy', '另存一份') : ''}</div><div class="lf-library">正在查阅…</div>`,
    );
    const list = one('.lf-library');
    try {
      library = (await archiveStore('list')).sort((a, b) => b.modified - a.modified);
      list.innerHTML = library.length
        ? library
            .map(
              (x, i) =>
                `<div class="lf-row">${button('load:' + i, `<img alt="" src="${esc(portrait(x.draft.player, true))}"><div><b>${esc(displayName(x.draft.player))}</b><small>${esc(x.draft.event)} · ${new Date(x.modified).toLocaleString('zh-CN')}</small></div>`)}${button('delete:' + i, '删除')}</div>`,
            )
            .join('')
        : '<p>还没有保存的名帖。</p>';
    } catch {
      list.textContent = '当前浏览器限制本地存储，可用导入和导出保留名帖。';
    }
  }
  function replacePrompt(fn) {
    if (draft.player.id || Object.keys(draft.player.data).length || draft.companions.length || draft.custom || draft.cheats.preset.length || draft.cheats.custom.some(hasCheatText))
      ask('更换人物', '当前名帖将被替换。尚未保存的修改会丢失，是否继续？', fn);
    else {
      sheet.close();
      fn();
    }
  }
  async function copyText() {
    const field = find('#lf-copy');
    try {
      await navigator.clipboard.writeText(field.value);
      toast('开局设定已复制');
    } catch {
      book.classList.add('lf-expanded');
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      try {
        if (document.execCommand('copy')) {
          toast('开局设定已复制');
          return;
        }
      } catch {}
      toast('已选中名帖，请长按复制或按 Ctrl+C。');
    }
  }

  function addLink() {
    const list = draft.companions
      .map((p, i) => `<option value="${i}">${esc(displayName(p))}</option>`)
      .join('');
    popup(
      '人物之间',
      `<div class="lf-confirm"><select id="lf-a" aria-label="起点人物">${list}</select> → <select id="lf-b" aria-label="终点人物">${list}</select><textarea rows="3" aria-label="两人关系" placeholder="两人如何相识，有何牵连？"></textarea>${button('link', '结缘', 'lf-red')}</div>`,
    );
    one('#lf-b').selectedIndex = 1;
    one('[data-life=link]').onclick = () => {
      const a = Number(one('#lf-a').value),
        b = Number(one('#lf-b').value),
        text = one('textarea').value.trim();
      if (a === b || !text) return toast('请选择两位不同的人，并写明关系。');
      draft.links = draft.links.filter((l) => l.a !== a || l.b !== b);
      draft.links.push({ a, b, text });
      sheet.close();
      invalidate();
      render(true);
    };
  }
  function removeNpc(i) {
    draft.companions.splice(i, 1);
    draft.links = draft.links
      .filter((l) => l.a !== i && l.b !== i)
      .map((l) => ({ ...l, a: l.a > i ? l.a - 1 : l.a, b: l.b > i ? l.b - 1 : l.b }));
    invalidate();
    render();
  }
  function chooseHero(id) {
    const p = official(id);
    if (pickMode === 'player') return begin(p, guest(id)||draft.event?.startsWith('G-')?'':draft.event);
    if (pickMode === 'npc') {
      draft.companions.push(p);
      editing = draft.companions.length - 1;
      tab = 5;
    } else {
      if (editing === -1){draft.player=p;if(guest(id)||draft.event?.startsWith('G-'))draft.event=initialEvent(id).id;}
      else {
        for (const k of fieldGroups[relation]) if (active().data[k]) p.data[k] = active().data[k];
        draft.companions[editing] = p;
      }
    }
    sheet.close();
    invalidate();
    render();
  }
  function begin(p, event) {
    replacePrompt(() => {
      draft = fresh();
      draft.player = p;
      draft.event = event || (p.id ? initialEvent(p.id) : JH.events[0]).id;
      previousCustom = '';
      started = true;
      tab = 0;
      editing = -1;
      render();
    });
  }
  function nameConflicts() {
    const found = new Map();
    for (const p of participants()) {
      const aliases = guest(p.id)?.alias || (p.id ? JH.profiles[p.id]?.alias || [] : []);
      for (const n of [
        p.data.姓名,
        person(p.id)?.name,
        ...aliases,
        ...['本名与曾用名', '字号与化名', '绰号'].flatMap((k) => (p.data[k] || '').split(/[、，,\s/]/)),
      ]) {
        if (!n) continue;
        const key = n.trim();
        if (!key || ['无', '未定', '不详', '由江湖推演'].includes(key)) continue;
        if (found.has(key) && found.get(key) !== p) return '两位人物的姓名或别名重叠，请核对是否为同一人。';
        found.set(key, p);
      }
    }
    return '';
  }
  function input(e) {
    const t = e.target;
    if (t.id === 'lf-cheat-query' || t.id === 'lf-cheat-category') {
      if (t.id === 'lf-cheat-query') cheatView.query = t.value;
      else cheatView.category = t.value;
      refreshCheatBrowser(t.id === 'lf-cheat-query');
      return;
    }
    if (t.matches('[data-cheat-custom]')) {
      const index = Number(t.dataset.cheatIndex), key = t.dataset.cheatKey;
      if (draft.cheats.custom[index] && ['name', 'description'].includes(key)) {
        draft.cheats.custom[index][key] = t.value;
        invalidate();
        const progress = find('.lf-cheat-progress b');
        if (progress) progress.textContent = String(chosenCheats().length + activeCustomCheats().length);
        sync();
      }
      return;
    }
    if (t.closest('.lf-filters')) {
      options[t.id.slice(3)] = t.value;
      filterChoices();
      return;
    }
    if (t.id === 'lf-copy') {
      draft.custom = t.value;
      sync();
      return;
    }
    if (t.id === 'lf-opening') {
      draft.opening = t.value;
      invalidate();
      sync();
      return;
    }
    const k = t.dataset.field;
    if (!k) return;
    if(attrs.includes(k)){t.value=t.value.replace(/[^0-9]/g,'').slice(0,2);return}
    active().data[k] = t.value;
    if(portals[k]){let b=t.closest('.tgRoute').querySelector('.tgText b');b.textContent=t.value||'前往选择'}
    t.closest('.lf-field').querySelector('.lf-tip').textContent = rankHint(k);
    if (tab===3&&k==='境界') statsUpdate();
    invalidate();
    sync();
  }
  function click(e) {
    const item = e.target.closest('[data-life]');
    if (!item) return;
    const [op, val] = item.dataset.life.split(':'),
      n = Number(val),
      p = active();
    if(op==='browse')return Ink.pick(val);
    if(op==='more'||op==='less')return setStat(val,numeric(p,val)+(op==='more'?1:-1));
    if(op==='release'){
      for(let k of attrs)if(!p.locks.includes(k))delete p.data[k];
      statsUpdate();invalidate();sync();return;
    }
    if(['scribe','wipe','done'].includes(op)){
      const route=item.closest('.tgRoute'),box=route.querySelector('.tgInk'),pen=route.querySelector('.tgPen'),field=box.querySelector('textarea');
      if(op==='wipe'){field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();return}
      if(op==='done'||!box.hidden){render(true);find('[data-life="scribe:'+val+'"]').focus({preventScroll:true});return}
      box.hidden=false;pen.setAttribute('aria-expanded','true');field.focus();return;
    }
    if(op==='addCompanion'){started=true;draft.event ||= JH.events[0].id;tab=5;render();return;}
    if(op==='cheatLobby'){started=true;editing=-1;draft.event ||= JH.events[0].id;tab=7;render();return;}
    if(op==='cheatSource'){cheatView.source=val;refreshCheatBrowser();return;}
    if(op==='cheat'){
      const index=draft.cheats.preset.indexOf(val);
      if(index>=0)draft.cheats.preset.splice(index,1);
      else if(draft.cheats.preset.length>=cheatLimit)return toast('天命三席已满，请先撤下一项。');
      else if(!cheatById(val))return;
      else draft.cheats.preset.push(val);
      invalidate();render(true);return;
    }
    if (op === 'cancel') return sheet.close();
    if (op === 'close') return book.close();
    if (op === 'back') {
      if (!started) return book.close();
      if (editing >= 0) {
        editing = -1;
        tab = 5;
      } else started = false;
      return render();
    }
    if (op === 'create'&&!draft.player.id&&!draft.player.data.姓名&&Object.keys(draft.player.data).length){started=true;return render()}
    if (op === 'create') return begin(blank(), draft.event?.startsWith('G-')?'':draft.event);
    if (op === 'resume') {
      started = true;
      return render();
    }
    if (op === 'events') return choose('event');
    if (op === 'related') return choose('event', p.id);
    if (op === 'resetRelated') return choose('event');
    if(op==='normalCast'||op==='specialCast')return choose(pickMode,'',op==='specialCast');if(op==='pickGuest')return choose('player','',true);if (op === 'pickPlayer') return choose('player');
    if (op === 'pickAgain') return choose('replace');
    if (op === 'pickNPC') return choose('npc');
    if (op === 'hero') return chooseHero(val);
    if (op === 'chooseEvent') {
      sheet.close();
      draft.event = val;
      invalidate();
      return render();
    }
    if (op === 'tab') {
      tab = n;
      sfx('flip');
      return render();
    }
    if (op === 'archive') return archive();
    if (op === 'save') return save(false);
    if (op === 'saveCopy') {
      sheet.close();
      return save(true);
    }
    if (op === 'load') {
      try {
        resumeRecord(library[n], true);
      } catch {
        toast('档案内容无法读取，当前名帖已保留。');
      }
      return;
    }
    if (op === 'delete')
      return ask('删除名帖', `删除本地名帖「${displayName(library[n].draft.player)}」？`, async () => {
        try {
          await archiveStore('delete', library[n].draft.key);
          await archive();
        } catch {
          toast('无法删除名帖');
        }
      });
    if (op === 'export') return fileExport();
    if (op === 'import')
      return selectFile('.json,application/json', async (file) => {
        try {
          resumeRecord(JSON.parse((await file.text()).replace(/^\uFEFF/, '')), false);
        } catch {
          throw Error('文件不完整或格式不符，原名帖已保留。');
        }
      });
    if (op === 'preview') {
      const tip=find('.lf-toast');if(tip)tip.hidden=true;
      book.classList.add('lf-expanded');
      if (innerWidth > 800 && innerHeight > 480) find('#lf-copy').focus({ preventScroll: true });
      return;
    }
    if (op === 'closePreview') return book.classList.remove('lf-expanded');
    if (op === 'copy') {
      const warning = nameConflicts() || ageWarning();
      if (warning) return ask('核对名帖', warning + ' 若是有意安排，仍可继续复制。', copyText);
      return copyText();
    }
    if (op === 'resetText') {
      find('#lf-copy').blur();
      invalidate();
      sync();
      return;
    }
    if (op === 'oldText')
      return popup(
        '上次手稿',
        `<textarea aria-label="上次手稿" rows="15" readonly>${esc(previousCustom)}</textarea>`,
      );
    if (op === 'zoomOut') return zoom(-0.15);
    if (op === 'zoomIn') return zoom(0.15);
    if (op === 'center') return placeMap();
    if (op === 'addLink') return addLink();
    if (op === 'editNpc') {
      if (item.classList.contains('lf-node') && innerWidth <= 800) {
        const npc = draft.companions[n];
        const details = fieldGroups[relation]
          .filter((k) => npc.data[k])
          .map((k) => '<p><b>' + esc(k) + '</b>　' + esc(npc.data[k]) + '</p>')
          .join('');
        popup(
          '人间羁绊',
          '<section class="lf-bond"><img src="' +
            portrait(npc, true) +
            '" alt=""><h3>' +
            esc(displayName(npc)) +
            '</h3>' +
            (details || '<p>你们是怎样相识的？</p>') +
            button('editNpc:' + n, '编辑羁绊', 'lf-red') +
            '</section>',
          'lf-bond-sheet',
        );
        return;
      }
      if (sheet.open) sheet.close();
      editing = n;
      tab = 5;
      return render();
    }
    if (op === 'deleteNpc')
      return ask('移除人物', `将${displayName(draft.companions[n])}及其关系移出名帖？`, () => removeNpc(n));
    if (op === 'finishNpc') {
      editing = -1;
      tab = 5;
      return render();
    }
    if (op === 'npc') {
      draft.companions.push(blank());
      editing = draft.companions.length - 1;
      tab = 0;
      invalidate();
      return render();
    }
    if (op === 'lock') {
      if (p.locks.includes(val)) p.locks = p.locks.filter((k) => k !== val);
      else p.locks.push(val);
      return render(true);
    }
    if (op === 'original' && p.change)
      return ask('恢复角色设定', '恢复此人的身份、性格与经历，保留你填写的羁绊？', () => {
        const defaults = official(p.id);
        for (const k of fieldGroups[relation]) if (p.data[k]) defaults.data[k] = p.data[k];
        Object.assign(p, defaults);
        invalidate();
        render(true);
      });
    if (op === 'change') p.change = true;
    else if (op === 'phase') draft.stage = stageChoices[n];
    else if (op === 'delLink') draft.links.splice(n, 1);
    else if (op === 'random') rollAll(p);
    else if (op === 'roll') reroll(p, val);
    else if (op === 'trait') p.data.性格 = [p.data.性格, val].filter(Boolean).join('、');
    else return;
    invalidate();
    render(true);
  }
  window.inkRead=k=>(book.open&&started?active():draft.player).data[k];
  window.inkWrite=(k,value)=>{
    const actor=book.open&&started?active():draft.player;
    const multiple=['秘籍','外功与熟练度','技艺与轻功','初入江湖所求','行囊与产业','兵器与宝物'].includes(k);
    if(actor.id&&!actor.change&&!confirm('写入此项会将该人物切换为自定人生，是否继续？'))return;
    if(!multiple&&actor.data[k]&&actor.data[k]!==value&&!confirm('将'+k+'从「'+actor.data[k]+'」改为「'+value+'」？'))return;
    if(actor.id)actor.change=true;
    actor.data[k]=multiple?[...new Set([...(actor.data[k]||'').split('、').filter(Boolean),value])].join('、'):value;
    draft.event ||= JH.events[0].id;invalidate();
    if(book.open){render(true);toast('已写入'+k+' · '+value)}else{
      const msg=document.createElement('button');document.querySelector('.iToast')?.remove();msg.className='iToast';msg.textContent='已写入名帖　·　'+value+'　 查看 ›';msg.onclick=()=>{msg.remove();enterLife();find('[data-life="resume"]')?.click()};
      document.body.append(msg);setTimeout(()=>msg.remove(),3600);
    }
  };
  let lastSafe;
  window.enterLife = ({ person: id, event } = {}) => {
    if (!book.open) book.showModal();
    if (lastSafe === false && JH.safe) {
      draft.custom = '';
      previousCustom = '';
    }
    lastSafe = JH.safe;
    sfx('flip');
    if (id && person(id)) {
      render();
      begin(official(id), event);
      return;
    }
    if (event && JH.events.some((e) => e.id === event)) {
      draft.event = event;
      invalidate();
    }
    editing = -1;
    started = false;
    tab = 0;
    render();
  };
})();
