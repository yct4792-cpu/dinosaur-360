import {Viewer, makeModel} from './viewer.js';
import {human} from './extra.js';
import S from '../data/species.js';
import {GROUPS, DIET, CONT, PERIODS, EVENTS, STORIES, PEOPLE, TREE, VIDEOS, GLOSSARY} from '../data/extra.js';
import {$, $$, esc, store, lang, setLang, T1, NB, P, DESC, num, weight, metres, maTxt, toast, vibrate} from './util.js';
import {popWiki, popMap, popVideo, closePop, popOpen} from './popup.js';
import {roar} from './sound.js';

const BY = Object.fromEntries(S.map(s => [s.id, s]));
const THUMB = window.THUMBS || {};
const view = $('#view');
const name = s => [s.zh, s.en];
const periodOf = s => PERIODS.find(p => s.ma[0] <= p.from && s.ma[0] > p.to) || PERIODS[2];
const isDino = s => s.group !== 'pterosaur' && s.group !== 'marine';
const dinoCount = S.filter(isDino).length;
const gn = g => GROUPS[g].n, gc = g => GROUPS[g].c;
let saved = store.get('saved', []);

/* ---------- one 3D view shared by every page ---------- */
let V = null, noGL = false;
function viewer() {
  if (V || noGL) return V;
  try { V = new Viewer(); } catch (e) { noGL = true; console.warn(e); }
  return V;
}
const cache = new Map();
function model(id, q = 1) {
  const key = id + '@' + q;
  let m = cache.get(key);
  if (m) { cache.delete(key); cache.set(key, m); return m; }
  m = makeModel(BY[id], q); cache.set(key, m);
  for (const [k, old] of cache) {
    if (cache.size <= 9) break;
    if (V && V.models.some(x => x.model === old)) continue;
    old.dispose(); cache.delete(k);
  }
  return m;
}
function fresh(m) { if (V && m.skeletonOn) { const keep = V.models; V.models = [{model: m, sp: m.sp}]; V.setSkeleton(false); V.models = keep; } return m; }
function loadingIn(el) { let d = $('.loading', el); if (!d) { d = document.createElement('p'); d.className = 'loading'; d.style.cssText = 'position:absolute;inset:0;margin:0;z-index:1'; el.appendChild(d); } d.textContent = T1('正在生成 3D 模型…', 'Building the 3D model…'); return d; }
const later = fn => requestAnimationFrame(() => setTimeout(fn, 20));
let stageRun = 0;
const stageClass = s => s.m.plan === 'marine' ? 'water' : s.m.plan === 'ptero' ? 'air' : '';
function noGLBox(el, s) { el.innerHTML += `<img src="${THUMB[s.id] || ''}" alt="" style="width:100%;height:100%;object-fit:contain"><p class="hint" style="opacity:1">${T1('此设备无法显示 3D，仅显示图片。', 'This device cannot show 3D; showing a picture.')}</p>`; }

/* ---------- cards ---------- */
const card = s => `<button type="button" class="card" data-dino="${s.id}">
  <img class="pic" src="${THUMB[s.id] || ''}" alt="" loading="lazy">
  <span class="tx"><b>${NB(name(s))}</b><i>${esc(s.sci)}</i>
  <span class="meta"><span class="dot" style="--c:${gc(s.group)}"></span>${esc(P(periodOf(s).n))} · ${metres(s.wing || s.len)}</span></span></button>`;
const dchip = id => { const s = BY[id]; return s ? `<button type="button" class="chip" data-dino="${id}"><span class="dot" style="--c:${gc(s.group)}"></span>${esc(lang() === 'en' ? s.en : s.zh)}</button>` : ''; };

/* ---------- home ---------- */
function home() {
  const day = Math.floor(Date.now() / 864e5), pool = ['tyrannosaurus', 'triceratops', 'spinosaurus', 'stegosaurus', 'velociraptor', 'brachiosaurus', 'parasaurolophus', 'ankylosaurus', 'yutyrannus', 'mamenchisaurus'];
  const hero = pool[day % pool.length], h = BY[hero];
  view.innerHTML = `<div class="page">
    <div class="herobox"><div class="stage ${stageClass(h)}" id="hStage"><p class="hint">${T1('拖动转一转，点一下看详情', 'Drag to turn it; tap to open')}</p></div>
      <div class="herocap"><div><b>${NB(name(h))}</b><div class="small muted">${T1('今日恐龙', 'Dinosaur of the day')} · ${maTxt(h.ma[0], h.ma[1])}</div></div><button type="button" class="chip act" data-dino="${hero}">${T1('看 3D 详情', 'Open in 3D')}</button></div></div>
    <div class="ribbon">${PERIODS.map(p => `<button type="button" data-go="#/history/periods" style="--c:${p.c};flex:${p.from - p.to}"><b>${esc(P(p.n))}</b><span>${p.from}–${p.to}</span></button>`).join('')}</div>
    <p class="small muted">${T1('单位：百万年前。非鸟恐龙生活在约 2.3 亿到 6600 万年前。', 'In millions of years ago. Non-bird dinosaurs lived from about 230 to 66 million years ago.')}</p>
    <div class="stats">
      <div class="stat"><b>${S.length}</b><span>${T1('个 3D 模型', '3D models')}</span></div>
      <div class="stat"><b>${dinoCount}</b><span>${T1('种恐龙', 'dinosaurs')}</span></div>
      <div class="stat"><b>${S.length - dinoCount}</b><span>${T1('种“邻居”', 'neighbours')}</span></div>
      <div class="stat"><b>${STORIES.length}</b><span>${T1('个故事', 'stories')}</span></div>
    </div>
    <h2 class="sec">${T1('按家族看', 'By family')}</h2>
    <div class="glist">${Object.entries(GROUPS).map(([k, g]) => `<button type="button" class="gcard" style="--c:${g.c}" data-group="${k}"><b>${NB(g.n)} · ${S.filter(s => s.group === k).length}</b><span>${esc(P(g.d))}</span></button>`).join('')}</div>
    <h2 class="sec">${T1('故事', 'Stories')}</h2>
    <div class="chips">${STORIES.map(s => `<button type="button" class="chip" data-story="${s.id}">${esc(P(s.t))}</button>`).join('')}</div>
    <h2 class="sec">${T1('玩一玩', 'Play')}</h2>
    <div class="chips"><button type="button" class="chip" data-go="#/history/quiz">❓ ${T1('认恐龙问答', 'Name-that-dino quiz')}</button><button type="button" class="chip" data-go="#/compare">📏 ${T1('和人比一比', 'Compare with a person')}</button></div>
  </div>`;
  const stage = $('#hStage'), v = viewer();
  if (!v) { noGLBox(stage, h); return; }
  const run = ++stageRun, wait = loadingIn(stage);
  later(() => {
    if (run !== stageRun || !stage.isConnected) return;
    const m = fresh(model(hero));
    v.attach(stage, 'pan-y'); v.homeYaw = .62; v.homePitch = .13; v.show([{sp: h, model: m}]); v.spin = true; wait.remove();
    v.onFrame = null; v.onPick = () => openDino(hero);
    setTimeout(() => { const t = $('.hint', stage); if (t) t.style.opacity = 0; }, 5000);
  });
}

/* ---------- catalogue ---------- */
const F = {q: '', per: '', group: '', diet: '', cont: '', saved: false, sort: 'group'};
function dinos() {
  const chip = (k, val, label, color) => `<button type="button" class="chip ${F[k] === val ? 'on' : ''}" data-f="${k}" data-v="${val}">${color ? `<span class="dot" style="--c:${color}"></span>` : ''}${esc(label)}</button>`;
  view.innerHTML = `<div class="page">
    <div class="tools"><input id="q" type="search" value="${esc(F.q)}" placeholder="${T1('搜索名字，如“暴龙”“raptor”', 'Search, e.g. rex, raptor, 剑龙')}" aria-label="${T1('搜索', 'Search')}">
      <select id="sort" aria-label="${T1('排序', 'Sort')}">${[['group', T1('按家族', 'By family')], ['len', T1('最长在前', 'Longest first')], ['wt', T1('最重在前', 'Heaviest first')], ['old', T1('最早在前', 'Oldest first')], ['name', T1('按名字', 'By name')]].map(o => `<option value="${o[0]}" ${F.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
    <div class="filters">
      <div class="scroller">${PERIODS.map(p => chip('per', p.id, P(p.n), p.c)).join('')}<button type="button" class="chip ${F.saved ? 'on' : ''}" data-f="saved">★ ${T1('收藏', 'Saved')}</button></div>
      <div class="scroller">${Object.entries(GROUPS).map(([k, g]) => chip('group', k, P(g.n), g.c)).join('')}</div>
      <div class="scroller">${Object.entries(DIET).map(([k, d]) => chip('diet', k, P(d))).join('')}${Object.entries(CONT).map(([k, d]) => chip('cont', k, P(d))).join('')}</div>
    </div>
    <p class="small muted" id="count"></p><div class="cards" id="grid"></div></div>`;
  const draw = () => {
    const q = F.q.trim().toLowerCase();
    let list = S.filter(s => (!q || [s.zh, s.en, s.sci, P(gn(s.group)), ...s.mean, s.site[2], s.site[3]].join(' ').toLowerCase().includes(q))
      && (!F.per || periodOf(s).id === F.per) && (!F.group || s.group === F.group) && (!F.diet || s.diet === F.diet) && (!F.cont || s.conts.includes(F.cont)) && (!F.saved || saved.includes(s.id)));
    const order = Object.keys(GROUPS);
    list.sort(F.sort === 'len' ? (a, b) => b.len - a.len : F.sort === 'wt' ? (a, b) => b.wt - a.wt : F.sort === 'old' ? (a, b) => b.ma[0] - a.ma[0] : F.sort === 'name' ? (a, b) => (lang() === 'en' ? a.en.localeCompare(b.en) : a.zh.localeCompare(b.zh, 'zh')) : (a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    $('#count').textContent = T1(`共 ${list.length} 种`, `${list.length} animals`);
    $('#grid').innerHTML = list.map(card).join('') || `<p class="muted">${T1('没有找到。试试清除筛选。', 'Nothing matches. Try clearing a filter.')}</p>`;
  };
  $('#q').oninput = e => { F.q = e.target.value; draw(); };
  $('#sort').onchange = e => { F.sort = e.target.value; draw(); };
  $$('[data-f]', view).forEach(b => b.onclick = () => {
    const k = b.dataset.f;
    if (k === 'saved') F.saved = !F.saved; else F[k] = F[k] === b.dataset.v ? '' : b.dataset.v;
    $$('[data-f]', view).forEach(x => x.classList.toggle('on', x.dataset.f === 'saved' ? F.saved : F[x.dataset.f] === x.dataset.v));
    draw();
  });
  draw();
}

/* ---------- size comparison ---------- */
let picked = store.get('cmp', ['tyrannosaurus', 'triceratops', 'velociraptor']).filter(id => BY[id]);
function compare() {
  view.innerHTML = `<div class="page">
    <h1>${T1('比一比大小', 'How big were they?')}</h1>
    <p class="small muted">${T1('蓝色小人身高 1.7 米。最多选 4 种，可以转动和缩放。', 'The blue person is 1.7 m tall. Pick up to four; drag and pinch to look around.')}</p>
    <div class="tools"><select id="add" aria-label="${T1('添加', 'Add')}" style="flex:1"><option value="">＋ ${T1('添加一种…', 'Add an animal…')}</option>${S.map(s => `<option value="${s.id}">${esc(lang() === 'en' ? s.en : s.zh + ' ' + s.en)}</option>`).join('')}</select></div>
    <div class="chips" style="margin-bottom:8px">${picked.map(id => `<button type="button" class="chip" data-del="${id}">${esc(lang() === 'en' ? BY[id].en : BY[id].zh)} ✕</button>`).join('')}</div>
    <div class="stage" id="cStage"></div>
    <div class="chips" style="margin-top:8px"><button type="button" class="chip" id="cIn">＋ ${T1('放大', 'Zoom in')}</button><button type="button" class="chip" id="cOut">－ ${T1('缩小', 'Zoom out')}</button><button type="button" class="chip" id="cReset">⟲ ${T1('还原', 'Reset')}</button></div>
    ${[['len', T1('体长（米）', 'Length (m)'), s => s.len, 1.7, metres], ['ht', T1('高度（米，臀部或肩部；翼龙为站高）', 'Height (m, at hip or shoulder)'), s => s.ht, 1.7, metres], ['wt', T1('体重（估计）', 'Weight (estimate)'), s => s.wt, .065, weight]].map(([k, title, get, me, f]) => {
      const list = [...S].sort((a, b) => get(b) - get(a)), max = get(list[0]);
      const sel = list.filter(s => picked.includes(s.id)), rest = list.filter(s => !picked.includes(s.id));
      const row = (s) => `<button type="button" class="brow ${picked.includes(s.id) ? 'sel' : ''}" data-dino="${s.id}"><span>${esc(lang() === 'en' ? s.en : s.zh)}</span><span class="tr"><span class="fl" style="width:${get(s) / max * 100}%;--c:${gc(s.group)}"></span></span><span class="v">${f(get(s))}</span></button>`;
      const you = `<div class="brow me"><span>${T1('人', 'Person')}</span><span class="tr"><span class="fl" style="width:${me / max * 100}%"></span></span><span class="v">${f(me)}</span></div>`;
      return `<h2 class="sec">${title}</h2><div class="bars">${sel.map(row).join('')}${you}</div><details><summary class="chip" style="margin-top:8px">${T1('看全部排行', 'See the full ranking')}</summary><div class="bars" style="margin-top:8px">${list.map(row).join('')}</div></details>`;
    }).join('')}
  </div>`;
  $('#add').onchange = e => { const id = e.target.value; if (!id) return; if (!picked.includes(id)) { if (picked.length >= 4) picked.shift(); picked.push(id); store.set('cmp', picked); } rerender(); };
  $$('[data-del]', view).forEach(b => b.onclick = () => { picked = picked.filter(x => x !== b.dataset.del); store.set('cmp', picked); rerender(); });
  $('#cIn').onclick = () => V && V.zoom(.75); $('#cOut').onclick = () => V && V.zoom(1.33); $('#cReset').onclick = () => V && V.reset();
  const stage = $('#cStage'), v = viewer();
  if (!v) { stage.innerHTML = `<p class="loading">${T1('此设备无法显示 3D。', 'This device cannot show 3D.')}</p>`; return; }
  const run = ++stageRun, wait = loadingIn(stage);
  later(() => {
    if (run !== stageRun || !stage.isConnected) return;
    const list = picked.map(id => ({sp: BY[id], model: fresh(model(id, .8))})).sort((a, b) => b.sp.len - a.sp.len);
    let z = 0, front = 0, prev = 0;
    for (const it of list) { const w = it.model.box.max.z - it.model.box.min.z; if (prev) z += prev / 2 + w / 2 + .4; it.z = z; it.x = 0; prev = w; front = (it.model.box.max.x - it.model.box.min.x) / 2; }
    const person = {sp: {len: 1.7, ht: 1.7, wt: .065, m: {plan: 'person'}}, model: {root: human(), bones: {}, home: {}, anim: {legs: [], tail: [], neck: [], arms: [], wings: [], flippers: []}, hots: {}, heads: [], sails: [], hard: []}};
    person.model.skin = person.model.root.children.find(o => o.isSkinnedMesh);
    person.model.box = person.model.skin.geometry.boundingBox || (person.model.skin.geometry.computeBoundingBox(), person.model.skin.geometry.boundingBox);
    person.z = z + prev / 2 + .9; person.x = Math.max(0, front - .3);
    v.attach(stage); v.homeYaw = .2; v.homePitch = .17; v.show([...list, person]); wait.remove(); v.onFrame = null;
    v.onPick = hit => { if (hit && hit.sp.group) openDino(hit.sp.id); };
  });
}

/* ---------- fossil map ---------- */
const EXTRA_SITES = [
  {lat: 3.8, lon: 102.5, n: ['马来西亚彭亨（棘龙类牙齿）', 'Pahang, Malaysia (spinosaurid tooth)'], ids: ['spinosaurus', 'baryonyx'], story: 'pahang', color: '#1f7a54', wiki: 'Pahang', z: 7},
  {lat: 15.8, lon: 102, n: ['泰国猜也蓬（巨龙 Nagatitan）', 'Chaiyaphum, Thailand (giant Nagatitan)'], ids: [], color: '#1f7a54', wiki: 'Nagatitan', z: 8},
  {lat: 29.4, lon: 104.8, n: ['四川自贡恐龙博物馆', 'Zigong Dinosaur Museum, Sichuan'], ids: ['tuojiangosaurus', 'mamenchisaurus'], color: '#1f7a54', wiki: 'Zigong Dinosaur Museum', z: 9},
];
const SITES = [...EXTRA_SITES, ...S.map(s => ({lat: s.site[0], lon: s.site[1], n: [s.site[2], s.site[3]], ids: [s.id], color: gc(s.group), z: 6}))];
let mapCont = '';
let earthImg = null;
function mapPage() {
  view.innerHTML = `<div class="page">
    <h1>${T1('化石在哪里挖到', 'Where the fossils were found')}</h1>
    <p class="small muted">${T1('转动地球，点图钉看是谁。绿色图钉是东南亚与中国的特别地点。地图是今天的样子，恐龙时代大陆位置很不一样。', 'Turn the globe and tap a pin. Green pins mark special places in Asia. This is today’s map; the continents sat very differently then.')}</p>
    <div class="stage space" id="gStage"></div>
    <div class="chips" style="margin:8px 0"><button type="button" class="chip" id="gIn">＋</button><button type="button" class="chip" id="gOut">－</button><button type="button" class="chip" id="gMY">📍 ${T1('马来西亚', 'Malaysia')}</button></div>
    <div id="pinInfo"></div>
    <div class="scroller" style="margin-top:8px">${[['', T1('全部', 'All')], ...Object.entries(CONT).map(([k, v]) => [k, P(v)])].map(([k, l]) => `<button type="button" class="chip ${mapCont === k ? 'on' : ''}" data-cont="${k}">${esc(l)}</button>`).join('')}</div>
    <div id="siteList" style="margin-top:8px"></div></div>`;
  const siteCard = (x, i, on) => `<div class="site ${on ? 'on' : ''}"><h4>${NB(x.n)}</h4><div class="chips">${x.ids.map(dchip).join('')}<button type="button" class="chip" data-pin="${i}">🌍 ${T1('转到这里', 'Show on globe')}</button><button type="button" class="chip" data-omap="${i}">🗺️ ${T1('打开地图', 'Open map')}</button>${x.wiki ? `<button type="button" class="chip" data-wiki="${esc(x.wiki)}">${T1('维基', 'Wikipedia')}</button>` : ''}${x.story ? `<button type="button" class="chip" data-story="${x.story}">📖 ${T1('故事', 'Story')}</button>` : ''}</div></div>`;
  const contOf = x => x.ids.length && BY[x.ids[0]] && x.z === 6 ? BY[x.ids[0]].conts : ['AS'];
  const list = () => { $('#siteList').innerHTML = SITES.map((x, i) => [x, i]).filter(([x]) => !mapCont || contOf(x).includes(mapCont)).map(([x, i]) => siteCard(x, i)).join(''); };
  const choose = (i, scroll) => { $('#pinInfo').innerHTML = siteCard(SITES[i], i, true); if (V && V.globe) { V.lookAtPlace(SITES[i].lat, SITES[i].lon); V.highlight(i); } if (scroll) view.scrollTo({top: 0, behavior: 'smooth'}); };
  list();
  $$('[data-cont]', view).forEach(b => b.onclick = () => { mapCont = b.dataset.cont; $$('[data-cont]', view).forEach(x => x.classList.toggle('on', x === b)); list(); });
  view.firstElementChild.addEventListener('click', e => {
    const p = e.target.closest('[data-pin]'); if (p) return choose(+p.dataset.pin, true);
    const o = e.target.closest('[data-omap]'); if (o) { const x = SITES[+o.dataset.omap]; popMap(x.lat, x.lon, x.z, P(x.n)); }
  });
  $('#gIn').onclick = () => V && V.zoom(.75); $('#gOut').onclick = () => V && V.zoom(1.33); $('#gMY').onclick = () => choose(0);
  const stage = $('#gStage'), v = viewer();
  if (!v) { stage.innerHTML = `<p class="loading">${T1('此设备无法显示 3D，请看下面列表。', 'No 3D on this device; see the list below.')}</p>`; return; }
  const run = ++stageRun;
  const go = () => {
    if (run !== stageRun || !stage.isConnected) return;
    v.attach(stage); v.showGlobe(earthImg, SITES); v.highlight(-1); v.lookAtPlace(22, 103, true); v.onPick = hit => { if (hit && hit.pin >= 0) { choose(hit.pin); vibrate(15); } };
  };
  if (earthImg) later(go); else { const im = new Image(); im.onload = () => { earthImg = im; go(); }; im.src = window.EARTH; }
}

/* ---------- history section ---------- */
const HTABS = [['timeline', ['时间轴', 'Timeline']], ['periods', ['时代', 'Periods']], ['tree', ['演化树', 'Family tree']], ['stories', ['故事', 'Stories']], ['events', ['大事', 'Events']], ['people', ['人物', 'People']], ['videos', ['视频', 'Videos']], ['quiz', ['问答', 'Quiz']], ['words', ['词典', 'Glossary']], ['sources', ['资料', 'Sources']]];
const H = {
  timeline() {
    const pos = ma => (252 - ma) / (252 - 66) * 100;
    return `<p class="small muted">${T1('左边是远古，右边接近现在。色条是这种动物大约生活的时间。可左右滑动，点名字看 3D。', 'Older on the left. Each bar shows roughly when an animal lived. Swipe sideways; tap a name for 3D.')}</p>
    <div class="gwrap"><div class="gantt"><div class="gbands">${PERIODS.map(p => `<span style="left:${pos(p.from)}%;width:${pos(p.to) - pos(p.from)}%;--c:${p.c}">${esc(P(p.n))}</span>`).join('')}</div>
    ${Object.entries(GROUPS).map(([k, g]) => `<div class="ghd"><span class="dot" style="--c:${g.c}"></span>${esc(P(g.n))}</div>${S.filter(s => s.group === k).sort((a, b) => b.ma[0] - a.ma[0]).map(s => `<div class="grow"><button type="button" data-dino="${s.id}">${esc(lang() === 'en' ? s.en : s.zh)}</button><div class="gtrack"><i style="left:${pos(s.ma[0])}%;width:${pos(s.ma[1]) - pos(s.ma[0])}%;--c:${g.c}" title="${esc(maTxt(s.ma[0], s.ma[1]))}"></i></div></div>`).join('')}`).join('')}</div></div>`;
  },
  periods() {
    return PERIODS.map(p => `<div class="period" style="--c:${p.c}"><h2 style="font-size:20px">${NB(p.n)}</h2><div class="small muted">${maTxt(p.from, p.to)}</div>${DESC(p.d)}
      <div class="callout" style="--c:${p.c}"><b>${T1('植物', 'Plants')}</b>${esc(P(p.plants))}</div>
      <div class="chips">${S.filter(s => periodOf(s).id === p.id).map(s => dchip(s.id)).join('')}</div>
      <p style="margin-top:8px"><button type="button" class="chip" data-wiki="${p.n[1]}">${T1('维基百科', 'Wikipedia')}</button></p></div>`).join('');
  },
  tree() {
    const node = id => { const n = TREE.find(x => x[0] === id), kids = TREE.filter(x => x[1] === id), sp = S.filter(s => n[4].includes(s.group));
      return `<li><span class="node">${NB([n[2], n[3]])}</span>${sp.length ? `<div class="chips">${sp.map(s => dchip(s.id)).join('')}</div>` : ''}${id === 'bird' ? `<div class="chips"><button type="button" class="chip" data-story="birds">📖 ${T1('恐龙还活着', 'Dinosaurs are still alive')}</button></div>` : ''}${kids.length ? `<ul>${kids.map(k => node(k[0])).join('')}</ul>` : ''}</li>`; };
    return `<p class="small muted">${T1('简化的亲缘关系：越靠里层，关系越近。鸟类属于兽脚类，所以恐龙并没有全部灭绝。', 'A simplified family tree. Birds sit inside the theropods, so not every dinosaur died out.')}</p><div class="tree"><ul>${TREE.filter(x => !x[1]).map(x => node(x[0])).join('')}</ul></div>`;
  },
  stories() { return STORIES.map(s => `<button type="button" class="vrow" data-story="${s.id}"><i style="background:#8a5a2b">📖</i><span><b>${NB(s.t)}</b><br><span class="small muted">${s.ids.slice(0, 3).map(i => BY[i] && (lang() === 'en' ? BY[i].en : BY[i].zh)).filter(Boolean).join(' · ')}</span></span></button>`).join(''); },
  events() {
    return `<div class="etl">${EVENTS.map(e => `<div class="ev" style="--c:${e[1] === 'earth' ? '#c08a1e' : '#1f7a54'}"><div class="yr">${e[0] < 0 ? T1(`${-e[0] >= 100 ? (-e[0] / 100).toFixed(2).replace(/0$/, '') + ' 亿' : -e[0] * 100 + ' 万'}年前`, `${-e[0]} million years ago`) : T1(e[0] + ' 年', e[0])}</div><b>${NB([e[2], e[3]])}</b>${DESC([e[4], e[5]])}<p><button type="button" class="chip" data-wiki="${esc(e[6])}">${T1('维基百科', 'Wikipedia')}</button></p></div>`).join('')}</div>`;
  },
  people() { return PEOPLE.map(p => `<div class="ev" style="margin-bottom:8px"><b>${NB([p[0], p[1]])}</b> <span class="small muted">${esc(p[2])}</span>${DESC([p[3], p[4]])}<p><button type="button" class="chip" data-wiki="${esc(p[1].replace(/ \(.*\)/, ''))}">${T1('维基百科', 'Wikipedia')}</button></p></div>`).join(''); },
  videos() { return `<p class="small muted">${T1('YouTube 视频在应用内的小窗口播放（安装版或网页版；claude.ai 预览里无法播放）。链接于 2026 年 12 月查找，没有逐个看完。', 'YouTube videos play in a window inside the app (installed or web version; not in the claude.ai preview). Found in December 2026; not all were watched.')}</p>${VIDEOS.map(v => `<button type="button" class="vrow" data-video="${v[0]}"><i>▶</i><span>${NB([v[1], v[2]])}</span></button>`).join('')}`; },
  words() { return `<dl class="gl">${GLOSSARY.map(g => `<dt>${NB([g[0], g[1]])}</dt><dd>${esc(P([g[2], g[3]]))}</dd>`).join('')}</dl>`; },
  sources() {
    return `${DESC(['这个百科的 3D 模型是用程序按照大致比例生成的原创造型，不是科学复原图，细节会和博物馆复原有出入。颜色大多是推测；只有少数（如中华龙鸟、小盗龙、北方盾龙）有化石色素依据。', 'The 3D models are original shapes generated by code to rough proportions. They are not scientific reconstructions and details differ from museum ones. Most colours are guesses; only a few, such as Sinosauropteryx, Microraptor and Borealopelta, have pigment evidence.'])}
    ${DESC(['体长、体重和年代是常见的估计值，不同研究可能相差很多。文字由 AI 撰写，没有逐条核对。吼声是想象出来的。', 'Lengths, weights and dates are common estimates and studies differ. The text is AI-written and was not checked line by line. The calls are imagined.'])}
    ${DESC(['维基百科内容（CC BY-SA）实时载入；地图来自 OpenStreetMap；地球贴图是 three-globe 软件包（MIT）中源自 NASA 的影像；3D 引擎为 three.js（MIT）。', 'Wikipedia text (CC BY-SA) loads live; maps are from OpenStreetMap; the globe picture is NASA-derived imagery from the three-globe package (MIT); the 3D engine is three.js (MIT).'])}`;
  },
};
let quiz = null;
function newQuiz() { const pool = [...S].sort(() => Math.random() - .5); quiz = {i: 0, score: 0, qs: pool.slice(0, 8).map(s => ({s, opts: [s, ...pool.filter(x => x !== s).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5)}))}; }
function quizDraw(box) {
  if (!quiz) newQuiz();
  if (quiz.i >= quiz.qs.length) { box.innerHTML = `<div class="pmsg"><h2>${T1('答对', 'You got')} ${quiz.score} / ${quiz.qs.length}</h2><p><button type="button" class="chip act" id="again">${T1('再玩一次', 'Play again')}</button></p></div>`; $('#again').onclick = () => { newQuiz(); quizDraw(box); }; return; }
  const {s, opts} = quiz.qs[quiz.i];
  box.innerHTML = `<p class="small muted">${T1(`第 ${quiz.i + 1} / ${quiz.qs.length} 题 · 这是谁？`, `Question ${quiz.i + 1} of ${quiz.qs.length}: who is this?`)}</p><img class="qpic" src="${THUMB[s.id] || ''}" alt="">${opts.map(o => `<button type="button" class="opt" data-ans="${o.id}">${NB(name(o))}</button>`).join('')}<div id="after"></div>`;
  $$('[data-ans]', box).forEach(b => b.onclick = () => {
    const ok = b.dataset.ans === s.id; if (ok) quiz.score++; vibrate(ok ? 30 : [30, 60, 30]);
    $$('[data-ans]', box).forEach(x => { x.disabled = true; if (x.dataset.ans === s.id) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
    $('#after').innerHTML = `<div class="callout">${esc(P(s.fact))}</div><div class="pn"><button type="button" data-dino="${s.id}">${T1('看 3D', 'See in 3D')}</button><button type="button" id="next">${T1('下一题', 'Next')} ›</button></div>`;
    $('#next').onclick = () => { quiz.i++; quizDraw(box); };
  });
}
function history_(sub) {
  if (!HTABS.some(t => t[0] === sub)) sub = 'timeline';
  view.innerHTML = `<div class="subnav"><div class="scroller">${HTABS.map(([k, l]) => `<a class="chip ${k === sub ? 'on' : ''}" href="#/history/${k}">${esc(P(l))}</a>`).join('')}</div></div><div class="page" id="hbody"></div>`;
  const on = $('.subnav .on', view); if (on) on.parentElement.scrollLeft = on.offsetLeft - 80;
  if (sub === 'quiz') quizDraw($('#hbody')); else $('#hbody').innerHTML = H[sub]();
}

/* ---------- the dinosaur window ---------- */
const dlg = $('#dino'), dStage = $('#dStage');
let cur = null, tools = {walk: false, skel: false, person: false, spin: false, part: null};
const GENERIC = {
  head: [['脑袋', 'Head'], s => [s.mean[0] + '——学名的意思。', `The name means “${s.mean[1]}”.`]],
  teeth: [['牙和嘴', 'Teeth and mouth'], s => s.diet === 'meat' ? ['尖利、常带锯齿的牙，用来撕肉。', 'Sharp, often serrated teeth for tearing meat.'] : s.diet === 'fish' ? ['适合咬住滑溜猎物的嘴。', 'A mouth made for gripping slippery prey.'] : s.diet === 'plant' ? ['用喙或磨牙对付植物。', 'A beak or grinding teeth for plants.'] : ['不挑食的嘴。', 'A mouth for mixed food.']],
  eye: [['眼睛', 'Eye'], s => ['眼睛的大小和朝向，能帮科学家推测它怎样观察世界。', 'Eye size and direction help scientists work out how it saw.']],
  leg: [['腿', 'Leg'], s => s.m.plan === 'quad' ? ['柱子一样的腿撑起身体。', 'Pillar-like legs held up the body.'] : ['两条后腿承担全部体重。', 'The hind legs carried all its weight.']],
  foot: [['脚', 'Foot'], s => ['脚印化石能告诉我们它怎样走路。', 'Fossil footprints show how animals like this walked.']],
  tail: [['尾巴', 'Tail'], s => ['尾巴帮助保持平衡。', 'The tail helped with balance.']],
  skin: [['皮肤', 'Skin'], s => s.fuzz ? ['身上有丝状或片状羽毛，摸起来大概毛茸茸的。', 'Covered in filaments or feathers; probably soft and fuzzy to touch.'] : s.wet ? ['水里生活，细小光滑的鳞片。', 'Small, smooth scales for life in water.'] : ['放大看是一片片鳞，摸起来可能像鳄鱼或蜥蜴的皮。', 'Zoom in to see scales; it may have felt like crocodile or lizard skin.']],
};
function partsOf(s, m) {
  const list = s.feat.map(f => ({key: f[0], t: [f[1], f[2]], d: [f[3], f[4]]}));
  for (const k of ['head', 'teeth', 'skin', 'eye', 'leg', 'tail', 'foot']) {
    if (list.length >= 6) break;
    if (!list.some(p => p.key === k) && (!m || m.hots[k]) && !(k === 'teeth' && /beak|duck|cerat|stego|anky|ptero/.test(s.m.head || s.m.plan))) list.push({key: k, t: GENERIC[k][0], d: GENERIC[k][1](s)});
  }
  return list;
}
function partCard(p) {
  const el = $('#partCard'); tools.part = p ? p.key : null;
  $$('#hots button').forEach(b => b.classList.toggle('on', b.dataset.part === tools.part));
  if (!p) { el.hidden = true; return; }
  el.innerHTML = `<b>${NB(p.t)}</b>${esc(P(p.d))}<button type="button" aria-label="${T1('关闭', 'Close')}">✕</button>`; el.hidden = false; $('button', el).onclick = () => partCard(null);
}
const moveWord = s => s.m.plan === 'ptero' ? T1('用力飞', 'Fly') : s.m.plan === 'marine' ? T1('游泳', 'Swim') : T1('走路', 'Walk');
function toolbar(s) {
  const b = (k, label, on) => `<button type="button" class="chip ${on ? 'act' : ''}" data-tool="${k}" aria-pressed="${!!on}">${label}</button>`;
  $('#tbar').innerHTML = b('walk', '🚶 ' + moveWord(s), tools.walk) + b('roar', '🔊 ' + T1('吼叫', 'Roar')) + b('skel', '🦴 ' + T1('骨架', 'Skeleton'), tools.skel) + b('person', '🧍 ' + T1('比人大小', 'Vs person'), tools.person) + b('spin', '🔄 ' + T1('自动转', 'Spin'), tools.spin) + (dlg.classList.contains('full') ? '' : b('full', (dlg.classList.contains('full') ? '🗗 ' + T1('退出全屏', 'Exit full') : '⛶ ' + T1('全屏', 'Full screen'))));
  if (dlg.classList.contains('full')) $('#tbar').insertAdjacentHTML('afterbegin', b('full', (dlg.classList.contains('full') ? '🗗 ' + T1('退出全屏', 'Exit full') : '⛶ ' + T1('全屏', 'Full screen'))));
  $('#tbar').scrollLeft = 0;
}
$('#tbar').addEventListener('click', e => {
  const b = e.target.closest('[data-tool]'); if (!b || !cur) return;
  const k = b.dataset.tool;
  if (k === 'full') { dlg.classList.toggle('full'); toolbar(cur); if (V) { V.resize(); V.reset(true); } return; }
  if (!V || !V.models.length) return;
  if (k === 'roar') { roar(cur); V.roar(); vibrate([60, 40, 160, 30, 220]); return; }
  tools[k] = !tools[k];
  if (k === 'walk') V.setWalk(tools.walk);
  if (k === 'skel') { V.setSkeleton(tools.skel); if (tools.skel) toast(T1('示意骨架，不是化石复原图', 'A simplified skeleton, not a fossil reconstruction')); }
  if (k === 'person') V.setHuman(tools.person);
  if (k === 'spin') V.spin = tools.spin;
  toolbar(cur);
});
$$('.zoom button').forEach(b => b.onclick = () => { if (!V) return; const k = b.dataset.z; if (k === 'reset') V.reset(); else V.zoom(k === 'in' ? .72 : 1.38); });

function sizeBox(s) {
  const long = s.wing || s.len, k = Math.max(1, Math.round(long / 1.7));
  const personW = Math.min(100, 1.7 / long * 100);
  return `<div class="callout"><b>${T1('有多大', 'How big')}</b>${long >= 2.5 ? T1(`${s.wing ? '翼展' : '身长'}约等于 ${k} 个大人头尾相接。`, `${s.wing ? 'Wingspan' : 'Length'} about ${k} adults lying head to toe.`) : T1(`${s.wing ? '翼展' : '身长'}大约是大人身高的 ${Math.round(long / 1.7 * 100)}%。`, `About ${Math.round(long / 1.7 * 100)}% of an adult’s height.`)}
    <div class="bars" style="margin-top:6px"><div class="brow sel"><span>${esc(lang() === 'en' ? s.en : s.zh)}</span><span class="tr"><span class="fl" style="width:${long >= 1.7 ? 100 : long / 1.7 * 100}%;--c:${gc(s.group)}"></span></span><span class="v">${metres(long)}</span></div>
    <div class="brow me"><span>${T1('人', 'Person')}</span><span class="tr"><span class="fl" style="width:${long >= 1.7 ? personW : 100}%"></span></span><span class="v">${metres(1.7)}</span></div></div></div>`;
}
function info(s, m) {
  const per = periodOf(s), same = S.filter(x => x.group === s.group), i = S.indexOf(s), prev = S[(i + S.length - 1) % S.length], next = S[(i + 1) % S.length];
  const fact = (label, val, wide) => `<div class="${wide ? 'w' : ''}"><span>${label}</span>${val}</div>`;
  const stories = STORIES.filter(x => x.ids.includes(s.id)), vids = VIDEOS.filter(v => v[4].includes(s.id));
  $('#dInfo').innerHTML = `
    <h1>${NB(name(s))}</h1><div class="sci">${esc(s.sci)}</div>
    <div class="chips" style="margin-top:6px"><span class="chip"><span class="dot" style="--c:${gc(s.group)}"></span>${esc(P(gn(s.group)))}</span><span class="chip"><span class="dot" style="--c:${per.c}"></span>${esc(P(per.n))}</span><span class="chip">${esc(P(DIET[s.diet]))}</span></div>
    <div class="facts">
      ${fact(T1('生存年代', 'Lived'), maTxt(s.ma[0], s.ma[1]), true)}
      ${fact(T1('体长', 'Length'), metres(s.len))}
      ${fact(s.wing ? T1('翼展', 'Wingspan') : T1('臀部/肩部高度', 'Hip / shoulder height'), metres(s.wing || s.ht))}
      ${fact(T1('体重（估计）', 'Weight (estimate)'), weight(s.wt))}
      ${fact(T1('命名', 'Named'), `${s.year} · ${esc(s.by)}`)}
      ${fact(T1('发现地', 'Found in'), esc(P([s.site[2], s.site[3]])), true)}
      ${fact(T1('名字的意思', 'Name means'), esc(P(s.mean)), true)}
    </div>
    ${DESC(s.desc)}
    <div class="callout" style="--c:var(--accent2)"><b>${T1('趣闻', 'Did you know')}</b>${esc(P(s.fact))}</div>
    ${s.note ? `<div class="callout" style="--c:#8a8f98"><b>${T1('科学上还不确定', 'Still uncertain')}</b>${esc(P(s.note))}</div>` : ''}
    <h2 class="sec">${T1('身体部位（点一下，镜头飞过去）', 'Body parts (tap to fly there)')}</h2>
    ${partsOf(s, m).filter(p => !m || m.hots[p.key]).map(p => `<button type="button" class="part" data-focus="${p.key}"><b>${NB(p.t)}</b><span>${esc(P(p.d))}</span></button>`).join('')}
    <h2 class="sec">${T1('和人比', 'Next to a person')}</h2>${sizeBox(s)}
    <h2 class="sec">${T1('更多', 'More')}</h2>
    <div class="chips"><button type="button" class="chip act" data-wiki="${esc(s.en === 'Tyrannosaurus rex' ? 'Tyrannosaurus' : s.en)}">📚 ${T1('维基百科', 'Wikipedia')}</button><button type="button" class="chip" data-site="${s.id}">🗺️ ${T1('发现地地图', 'Map of the find')}</button></div>
    ${stories.length ? `<h2 class="sec">${T1('相关故事', 'Stories')}</h2><div class="chips">${stories.map(x => `<button type="button" class="chip" data-story="${x.id}">📖 ${esc(P(x.t))}</button>`).join('')}</div>` : ''}
    ${vids.length ? `<h2 class="sec">${T1('视频', 'Videos')}</h2>${vids.map(v => `<button type="button" class="vrow" data-video="${v[0]}"><i>▶</i><span>${NB([v[1], v[2]])}</span></button>`).join('')}` : ''}
    ${same.length > 1 ? `<h2 class="sec">${T1('同一家族', 'Same family')}</h2><div class="chips">${same.filter(x => x !== s).map(x => dchip(x.id)).join('')}</div>` : ''}
    <div class="pn"><button type="button" data-dino="${prev.id}">‹ ${esc(lang() === 'en' ? prev.en : prev.zh)}</button><button type="button" data-dino="${next.id}">${esc(lang() === 'en' ? next.en : next.zh)} ›</button></div>`;
}
function drawDino(id) {
  const s = BY[id]; if (!s) return;
  cur = s; tools = {walk: false, skel: false, person: false, spin: false, part: null};
  dlg.hidden = false; dlg.classList.remove('full');
  $('#dName').innerHTML = NB(name(s));
  const star = () => { $('#dSave').textContent = saved.includes(id) ? '★' : '☆'; };
  star(); $('#dSave').onclick = () => { saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]; store.set('saved', saved); star(); toast(saved.includes(id) ? T1('已收藏', 'Saved') : T1('已取消收藏', 'Removed')); };
  dStage.className = 'stage ' + stageClass(s);
  $$('img,.loading', dStage).forEach(x => x.remove());
  $('#hots').innerHTML = ''; partCard(null); toolbar(s); info(s, null); $('#dInfo').scrollTop = 0;
  const hint = $('#hint'); hint.textContent = T1('单指转动 · 双指缩放 · 双击放大 · 点身体“摸一摸”', 'Drag to turn · pinch to zoom · double-tap to dive in · tap to touch'); hint.style.opacity = 1;
  clearTimeout(drawDino.t); drawDino.t = setTimeout(() => hint.style.opacity = 0, 6000);
  const v = viewer();
  if (!v) { noGLBox(dStage, s); return; }
  v.detach();
  const run = ++stageRun, wait = loadingIn(dStage);
  later(() => {
    if (run !== stageRun || dlg.hidden) return;
    let m;
    try { m = fresh(model(id)); } catch (e) { console.error(e); wait.textContent = T1('模型生成失败。', 'The model could not be built.'); return; }
    v.attach(dStage); v.homeYaw = .62; v.homePitch = .13; v.show([{sp: s, model: m}]); wait.remove();
    const parts = partsOf(s, m).filter(p => m.hots[p.key]);
    $('#hots').innerHTML = parts.map(p => `<button type="button" data-part="${p.key}" aria-label="${esc(P(p.t))}"></button>`).join('');
    const btns = $$('#hots button');
    btns.forEach((b, i) => b.onclick = () => { partCard(parts[i]); v.focus(parts[i].key); vibrate(15); });
    v.onFrame = () => btns.forEach(b => { const p = v.screen(b.dataset.part); b.style.display = p ? '' : 'none'; if (p) b.style.transform = `translate(${p[0]}px,${p[1]}px)`; });
    v.onPick = hit => {
      if (!hit || !hit.part) { partCard(null); return; }
      vibrate(25);
      const p = parts.find(x => x.key === hit.part) || (GENERIC[hit.part] ? {key: hit.part, t: GENERIC[hit.part][0], d: GENERIC[hit.part][1](s)} : parts.find(x => x.key === 'skin'));
      if (p) partCard(p);
    };
    info(s, m);
    $('#dInfo').dataset.id = id;
  });
}
$('#dInfo').addEventListener('click', e => {
  const f = e.target.closest('[data-focus]');
  if (f && V && V.models.length) { const p = partsOf(cur, V.models[0].model).find(x => x.key === f.dataset.focus); partCard(p); V.focus(p.key); vibrate(15); }
  const m = e.target.closest('[data-site]'); if (m) { const s = BY[m.dataset.site]; popMap(s.site[0], s.site[1], 6, P([s.site[2], s.site[3]])); }
});

/* ---------- simple text window (stories) ---------- */
const modal = $('#modal');
function openStory(id) {
  const s = STORIES.find(x => x.id === id); if (!s) return;
  $('#mTitle').textContent = P(s.t);
  $('#mBody').innerHTML = `<h2 style="font-size:21px">${NB(s.t)}</h2><div class="story">${DESC([s.zh, s.en])}</div>
    <div class="chips">${s.ids.map(dchip).join('')}</div><p style="margin-top:10px"><button type="button" class="chip" data-wiki="${esc(s.wiki)}">📚 ${T1('维基百科', 'Wikipedia')}</button></p>`;
  modal.hidden = false; $('#mBody').scrollTop = 0; $('#mClose').focus({preventScroll: true});
}
const closeStory = () => { modal.hidden = true; };
$('#mClose').onclick = closeStory;
modal.addEventListener('click', e => { if (e.target === modal) closeStory(); });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!modal.hidden) closeStory(); else if (!dlg.hidden) closeDino(); });

/* ---------- routing ---------- */
const PAGES = {home, dinos, compare, map: mapPage, history: history_};
let basePath = null, opened = 0;
function openDino(id) { closeStory(); const h = '#/d/' + id; if (location.hash === h) return drawDino(id); if (dlg.hidden) { opened++; location.hash = h; } else { try { history.replaceState(null, '', h); } catch (e) {} route(); } }
function closeDino() { if (opened > 0) { opened = 0; history.back(); } else location.hash = basePath || '#/dinos'; }
$('#dClose').onclick = closeDino;
function route(force) {
  const parts = location.hash.replace(/^#\//, '').split('/');
  closePop(); closeStory();
  if (parts[0] === 'd' && BY[parts[1]]) {
    if (basePath === null) { basePath = '#/dinos'; show('#/dinos'); }
    drawDino(parts[1]); return;
  }
  const hash = location.hash || '#/home';
  const wasOpen = !dlg.hidden;
  if (wasOpen) { dlg.hidden = true; dlg.classList.remove('full'); opened = 0; cur = null; stageRun++; if (V) { V.onFrame = null; V.detach(); } }
  if (hash !== basePath || force) show(hash);
  else if (wasOpen) show(hash, true);
}
function show(hash, keepScroll) {
  const [p, sub] = hash.replace(/^#\//, '').split('/');
  const key = PAGES[p] ? p : 'home';
  const top = keepScroll ? view.scrollTop : 0;
  basePath = hash; stageRun++;
  if (V) { V.onFrame = null; V.onPick = null; V.detach(); }
  PAGES[key](sub);
  view.scrollTop = top;
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === key));
}
const rerender = () => show(basePath, true);
window.addEventListener('hashchange', () => route());

document.addEventListener('click', e => {
  const t = e.target.closest('[data-dino],[data-story],[data-wiki],[data-video],[data-go],[data-group]');
  if (!t) return;
  if (t.dataset.dino) openDino(t.dataset.dino);
  else if (t.dataset.story) openStory(t.dataset.story);
  else if (t.dataset.wiki) popWiki(t.dataset.wiki, 'en', true);
  else if (t.dataset.video) { const v = VIDEOS.find(x => x[0] === t.dataset.video); popVideo(v[0], P([v[1], v[2]])); }
  else if (t.dataset.go) location.hash = t.dataset.go;
  else if (t.dataset.group) { F.group = t.dataset.group; F.q = ''; F.per = F.diet = F.cont = ''; F.saved = false; location.hash = '#/dinos'; }
});

/* ---------- language and theme ---------- */
function chrome_() {
  document.documentElement.lang = lang() === 'en' ? 'en' : 'zh-CN';
  $$('#langs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang())));
  $$('#nav span').forEach(s => s.textContent = T1(s.dataset.zh, s.dataset.en));
  $('.brand b').textContent = T1('恐龙 360', 'Dinosaur 360');
  $('.brand small').textContent = lang() === 'zh' ? '3D 恐龙百科' : lang() === 'en' ? '3D encyclopedia' : 'Dinosaur Encyclopedia';
}
$$('#langs button').forEach(b => b.onclick = () => { setLang(b.dataset.lang); chrome_(); closePop(); if (!dlg.hidden && cur) { show(basePath, true); drawDino(cur.id); } else rerender(); });
const setTheme = d => { document.documentElement.classList.toggle('dark', d); store.set('dark', d); };
$('#btnTheme').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));
setTheme(store.get('dark', false));
if (THUMB.logo) { const l = $('#logo'); l.textContent = ''; l.style.backgroundImage = `url(${THUMB.logo})`; }
chrome_();
route();
window.__ready = true;
