/* rklbasebuilding docs: the three tabs, the side menu and every interactive part of the page.
   Everything it shows comes from assets/data.js, which is read from the scripts' own config files. */
(() => {
'use strict';
const BB = window.BB, FM = window.FM, LB = window.LABELS || {}, PICS = new Set(window.PICS || []);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ITEM = {}; BB.items.forEach((i) => { ITEM[i.id] = i; });
const TECH_OF = {}; BB.techs.forEach((t) => t.items.forEach((x) => { TECH_OF[x] = t; }));
const pretty = (id) => String(id).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const lab = (id) => LB[id] || (ITEM[id] && ITEM[id].label) || (FM.labels && FM.labels[id]) || BB.materials[id]
  || (BB.food[id] && BB.food[id].label) || pretty(id);
const NOPIC = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8' fill='none' stroke='%236b7383' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E";
function picOf(id, prop) {
  if (id && PICS.has(id)) return 'img/items/' + id + '.webp';
  if (prop && PICS.has('p_' + prop)) return 'img/items/p_' + prop + '.webp';
  return null;
}
const itemPic = (id) => picOf(id, ITEM[id] && ITEM[id].prop) || NOPIC;
const img = (src, alt) => `<img src="${src || NOPIC}" alt="${esc(alt || '')}" loading="lazy">`;
const num = (n) => Number(n).toLocaleString('en-US');
const money = (n) => (n == null ? '&ndash;' : '$' + num(n));
const pct = (x) => (Math.round(x * 1000) / 10) + '%';
function dur(min) {
  if (min == null || !isFinite(min)) return '&ndash;';
  if (min < 1) return Math.round(min * 60) + ' s';
  if (min < 60) return (Math.round(min * 10) / 10) + ' min';
  let h = Math.floor(min / 60), m = Math.round(min - h * 60);
  if (m === 60) { h += 1; m = 0; }
  if (h >= 48) { const d = Math.floor(h / 24), hh = h % 24; return d + ' days' + (hh ? ' ' + hh + ' h' : ''); }
  return h + ' h' + (m ? ' ' + m + ' min' : '');
}
const secs = (s) => (s < 90 ? s + ' s' : dur(s / 60));

/* ------------------------------------------------------------------ icons */
const ICONS = {
  list: 'M4 6h16M4 12h16M4 18h16',
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  menu: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
  down: 'M12 4v12M6 10l6 6 6-6M4 20h16',
  box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7',
  paw: 'M8 14c-2 2-3 4-1 5.5s3.5-.5 5-.5 3 2 5 .5-1-3.5-1-5.5-2.5-3-4-3-2 1-4 3zM6.5 9.5a1.6 2 0 1 0 .1 0M10.2 6a1.6 2 0 1 0 .1 0M13.8 6a1.6 2 0 1 0 .1 0M17.5 9.5a1.6 2 0 1 0 .1 0',
  fish: 'M3 12c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2zM8 11v.01',
  x: 'M6 6l12 12M18 6L6 18',
};
const icon = (n) => `<svg viewBox="0 0 24 24"><path d="${ICONS[n] || ''}"/></svg>`;
$$('[data-i]').forEach((el) => { el.innerHTML = icon(el.dataset.i); });

/* ------------------------------------------------------------------ small helpers: materials, modal, toast, copy */
function matsHtml(list) {
  if (!list || !list.length) return '<span class="dim">&ndash;</span>';
  return '<div class="mats">' + list.map(([it, n]) => {
    const alts = Array.isArray(it) ? it : [it];
    const p = picOf(alts.find((a) => PICS.has(a)) || alts[0]);
    return `<span class="mat${alts.length > 1 ? ' alt' : ''}">${p ? `<img src="${p}" alt="">` : ''}<b>${n}&times;</b> ${esc(alts.map(lab).join(' or '))}</span>`;
  }).join('') + '</div>';
}
const M = $('#modal');
function modal(html, cls) {
  M.innerHTML = `<div class="box ${cls || ''}"><button class="btn sm x" aria-label="Close">${icon('x')}</button>${html}</div>`;
  M.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function closeModal() { M.classList.add('hidden'); M.innerHTML = ''; document.body.style.overflow = ''; }
M.addEventListener('click', (e) => { if (e.target === M || e.target.closest('.x')) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !M.classList.contains('hidden')) closeModal(); });
document.addEventListener('click', (e) => {
  const z = e.target.closest('[data-zoom]');
  if (z && !e.target.closest('#modal')) {
    const src = z.dataset.full || z.getAttribute('src') || ($('img', z) && $('img', z).getAttribute('src'));
    if (src) modal(`<img src="${esc(src)}" alt="${esc(z.getAttribute('alt') || '')}">`, 'img');
  }
  const it = e.target.closest('[data-item]');
  if (it && ITEM[it.dataset.item]) { e.preventDefault(); itemModal(it.dataset.item); }
});
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800);
}
function copyText(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
  const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) { /* nothing */ }
  ta.remove(); return Promise.resolve();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.code .cp'); if (!b) return;
  copyText($('pre', b.parentElement).textContent).then(() => toast('Copied'));
});
function hlLua(t) {
  return t.split('\n').map((l) => {
    const i = l.indexOf('--');
    let code = i >= 0 ? l.slice(0, i) : l; const com = i >= 0 ? l.slice(i) : '';
    code = esc(code).replace(/(&#39;[^&]*?&#39;)/g, '<span class="tok-s">$1</span>')
      .replace(/\b(local|function|end|if|then|return|true|false|nil)\b/g, '<span class="tok-k">$1</span>');
    return code + (com ? `<span class="tok-c">${esc(com)}</span>` : '');
  }).join('\n');
}
$$('.code[data-lang=lua] pre').forEach((p) => { p.innerHTML = hlLua(p.textContent); });
$$('.code').forEach((c) => { if ($('pre', c) && !$('.cp', c)) c.insertAdjacentHTML('beforeend', '<button class="cp">Copy</button>'); });
function cfgBlock(el, lines) {
  el.innerHTML = '<pre>' + lines.map((l) => {
    if (l.startsWith('#')) return `<span class="tok-c">${esc(l)}</span>`;
    const m = /^ensure (.*)$/.exec(l);
    if (m) return `<span class="tok-k">ensure</span> ${esc(m[1])}`;
    return hlLua(l);
  }).join('\n') + '</pre><button class="cp">Copy</button>';
}
function seg(el, list, onPick, start) {
  el.innerHTML = list.map(([id, txt]) => `<button data-id="${esc(id)}">${txt}</button>`).join('');
  const pick = (id) => { $$('button', el).forEach((b) => b.classList.toggle('on', b.dataset.id === String(id))); onPick(id); };
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); });
  pick(start != null ? start : list[0][0]);
  return pick;
}
const store = {
  get(k, d) { try { const v = localStorage.getItem('rklbb:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('rklbb:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};

/* ------------------------------------------------------------------ tabs + side menu */
const SIDE = {
  home: ['home', 'Base Building', '+ Farm System docs'],
  bb: ['home', 'Base Building', 'rklbuildbase ' + BB.version],
  fm: ['leaf', 'Farm System', 'rklfarmsystem ' + FM.version],
};
const FOOT = {
  home: `Docs for <b>rklbuildbase ${esc(BB.version)}</b>, <b>rklbasebuild_props ${esc(BB.propsVersion)}</b> and <b>rklfarmsystem ${esc(FM.version)}</b>.`,
  bb: `rklbuildbase <b>${esc(BB.version)}</b> &middot; rklbasebuild_props <b>${esc(BB.propsVersion)}</b>. Numbers are the config defaults.`,
  fm: `rklfarmsystem <b>${esc(FM.version)}</b>. Numbers are the config defaults.`,
};
const TITLE = { home: 'RKL Base Building + Farm System: docs', bb: 'Base Building docs: rklbuildbase', fm: 'Farm System docs: rklfarmsystem' };
let cur = null, spyLinks = [];
const tabOf = (id) => (/^bb(-|$)/.test(id) ? 'bb' : /^fm(-|$)/.test(id) ? 'fm' : 'home');
function buildNav(t) {
  const tab = $(`.tab[data-tab="${t}"]`), head = $('header[id]', tab);
  let html = `<a href="#${head.id}" data-sec="${head.id}"><span class="n">${icon('home')}</span>Overview</a>`, grp = null, n = 0;
  $$('section[id]', tab).forEach((s) => {
    const g = s.dataset.grp || (t === 'home' ? 'Home' : 'More');
    if (g !== grp) { html += `<div class="grp">${esc(g)}</div>`; grp = g; }
    n += 1;
    html += `<a href="#${s.id}" data-sec="${s.id}"><span class="n">${n}</span>${esc($('h2', s).textContent)}</a>`;
  });
  if (t === 'home') {
    html += '<div class="grp">Docs</div><a href="#bb"><span class="n">' + icon('home') + '</span>Base Building</a>'
      + '<a href="#fm"><span class="n">' + icon('leaf') + '</span>Farm System</a>';
  }
  $('#nav').innerHTML = html;
  spyLinks = $$('#nav a[data-sec]').map((a) => ({ a, el: document.getElementById(a.dataset.sec) }));
}
function spy() {
  if (!spyLinks.length) return;
  let on = spyLinks[0];
  for (const l of spyLinks) { if (l.el.getBoundingClientRect().top - 110 <= 0) on = l; else break; }
  spyLinks.forEach((l) => l.a.classList.toggle('on', l === on));
}
window.addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
function showTab(t) {
  cur = t;
  $$('.tab').forEach((el) => el.classList.toggle('hidden', el.dataset.tab !== t));
  document.body.className = 't-' + t;
  $$('.ttab').forEach((a) => a.classList.toggle('on', a.dataset.t === t));
  const s = SIDE[t];
  $('#side .logo .mk').innerHTML = `<span class="i">${icon(s[0])}</span>`;
  $('#sideTitle').innerHTML = esc(s[1]) + '<small>' + esc(s[2]) + '</small>';
  $('#sideFoot').innerHTML = FOOT[t];
  document.title = TITLE[t];
  buildNav(t);
}
function route(first) {
  const id = decodeURIComponent(location.hash.slice(1)) || 'home';
  const t = tabOf(id), switched = t !== cur;
  if (switched) showTab(t);
  const el = document.getElementById(id), how = switched || first ? 'instant' : 'smooth';
  const go = () => {
    if (!el || el.tagName === 'HEADER') window.scrollTo({ top: 0, behavior: how });
    else el.scrollIntoView({ behavior: how });
    spy();
  };
  go();                                   // now (a background tab may hold animation frames back) ...
  if (how === 'instant') requestAnimationFrame(go);   // ... and once more after the first paint of a switched tab
  $('#side').classList.remove('open');
}
window.addEventListener('hashchange', () => route(false));
$('#menu').addEventListener('click', () => $('#side').classList.toggle('open'));

/* ------------------------------------------------------------------ fills from the config */
const r1 = BB.base.rangePerLevel[0];
const V = {
  rope: secs(BB.siegeRope.lifetime),
  stream: BB.stream.distance + ' m',
  admins: BB.admin.groups.join(', '),
  mountBond: FM.care.mount.minBond,
  fmAdmins: FM.admin.groups.join(', '),
  account: FM.account,
};
$$('[data-v]').forEach((el) => { if (V[el.dataset.v] != null) el.innerHTML = esc(V[el.dataset.v]); });
$('#homeBbTag').textContent = `rklbuildbase ${BB.version} + rklbasebuild_props ${BB.propsVersion}`;
$('#homeFmTag').textContent = `rklfarmsystem ${FM.version}`;
$('#bbKicker').textContent = `rklbuildbase ${BB.version} · rklbasebuild_props ${BB.propsVersion}`;
$('#fmKicker').textContent = `rklfarmsystem ${FM.version}`;
const THEMES = ['halloween', 'survival', 'fantasy', 'mansion', 'garden', 'ninja'];
const INTERIORS = ['bedroom', 'living', 'dining', 'kitchen', 'bath', 'study', 'shop', 'smithy', 'hall'];
function stats(el, list) { el.innerHTML = list.map(([v, l]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join(''); }
stats($('#bbStats'), [
  [BB.items.length, 'buildable pieces'], [THEMES.length + 1, 'building sets'], [INTERIORS.length, 'interior sets'],
  [BB.techs.length, 'technologies'], [Object.keys(BB.turrets).length, 'turrets + towers'], [BB.cook.length, 'recipes'],
  [BB.progression.maxLevel, 'builder levels'],
]);
const FM_STRUCT = FM.structures.filter((s) => s.id !== 'farm_pond');
stats($('#fmStats'), [
  [FM_STRUCT.length, 'farm pieces'], [FM.crops.length, 'crops'], [Object.keys(FM.animals).length, 'animals'],
  [Object.keys(FM.sea).length, 'sea animals'], [Object.keys(FM.weather.types).length, 'weather types'], ['en + tl', 'languages'],
]);

/* ------------------------------------------------------------------ install: server.cfg builders + steps */
function bbInstall() {
  const fw = $('#bbFw').value, tg = $('#bbTarget').checked, wx = $('#bbWeather').value;
  const L = ['# server.cfg (this order)', 'ensure oxmysql', 'ensure ox_lib', 'ensure ' + fw, 'ensure ox_inventory'];
  if (tg) L.push('ensure ox_target');
  if (wx) L.push('# the solar panels read the weather from it', 'ensure ' + wx);
  L.push('ensure rklbasebuild_props', 'ensure rklbuildbase', '',
    "Config.Framework = 'auto'   -- config/main.lua: finds es_extended, qb-core or qbx_core",
    `Config.Interact.mode = '${tg ? 'target' : 'key'}'   -- ${tg ? 'ox_target options on every piece' : 'aim + E prompt'}`);
  cfgBlock($('#bbCfg'), L);
}
function fmInstall() {
  const fw = $('#fmFw').value, ox = $('#fmOx').checked, bb = $('#fmBb').checked, wx = $('#fmWeather').value;
  const L = ['# server.cfg', 'ensure oxmysql', 'ensure ox_lib', 'ensure ' + fw];
  if (ox) L.push('ensure ox_inventory');
  if (wx) L.push('# the crops read the weather from it', 'ensure ' + wx);
  if (bb) L.push('ensure rklbasebuild_props', 'ensure rklbuildbase');
  L.push('ensure rklfarmsystem', '', "Config.Framework = 'auto'   -- config/main.lua", `Config.Account   = '${FM.account}'   -- money for the Farm Supply`,
    `Config.Locale    = '${FM.locale}'   -- 'en' or 'tl'`);
  if (!ox) L.push('-- no ox_inventory: the framework inventory is used; add the item names there');
  if (bb) L.push('-- the on / off switch is then Base Building\'s Config.FarmSystem');
  cfgBlock($('#fmCfg'), L);
}
['#bbFw', '#bbTarget', '#bbWeather'].forEach((s) => $(s).addEventListener('change', bbInstall));
['#fmFw', '#fmOx', '#fmBb', '#fmWeather'].forEach((s) => $(s).addEventListener('change', fmInstall));
bbInstall(); fmInstall();
function steps(box, bar, key) {
  const st = $$('.step', box), saved = store.get(key, []);
  const upd = () => {
    const done = st.map((s) => $('input', s).checked);
    st.forEach((s, i) => s.classList.toggle('done', done[i]));
    bar.style.width = (100 * done.filter(Boolean).length / st.length) + '%';
    store.set(key, done);
  };
  st.forEach((s, i) => { $('input', s).checked = !!saved[i]; $('input', s).addEventListener('change', upd); });
  upd();
}
steps($('#bbSteps'), $('#bbProg'), 'steps-bb');
steps($('#fmSteps'), $('#fmProg'), 'steps-fm');

/* ------------------------------------------------------------------ UI tours */
const BB_TOUR = [
  ['build', 'Build menu', `${BB.keys.menu} opens it (or <code>/${BB.keys.menuCmd}</code>).`, ['Categories on the left, the pieces you carry in the middle with how many you have', 'The chosen piece on the right: durability, what it snaps to, its tiers', 'Craft it at the bench near you, or Place it', '"Only what I carry" hides the rest']],
  ['shop', 'Shop tab', 'The same catalogue with prices.', ['Buying is for admins only by default (<code>Config.ShopAdminOnly</code>): players craft', 'Money from <code>Config.Currencies</code>: cash, bank or your own coin']],
  ['tech', 'Technology tab', 'The tech tree inside the build menu.', ['Builder level and XP bar at the top', 'Technologies by level; a tick = unlocked', 'The chosen one: what it unlocks and its cost in Technology Points']],
  ['bench', 'Workbench', 'Each bench crafts its own pieces from materials.', ['Carpentry (wood), Masonry (stone), Workshop (metal), Potting (garden)', 'Pick how many and Craft', 'Locked pieces stay hidden until their technology is unlocked']],
  ['hud', 'Placing a piece', 'A ghost of the piece follows your aim and snaps to what is near.', ['The Controls guide on the left lists every key for the piece (H hides it)', 'The top shows the piece and how many you carry', 'ENTER places it, right mouse ends']],
  ['wheel', 'Build wheel', `${BB.keys.wheel} (or <code>/${BB.keys.wheelCmd}</code>): a quick way to pick a piece.`, ['Everything you have unlocked, by category', 'Q / E change category, the mouse wheel turns the page', 'Click a piece you carry to place it']],
  ['ctx', 'Piece actions', 'Aim at a piece: E (key mode) or the ox_target eye.', ['Open, set passcode, storage, inspect / repair / reinforce, power, demolish', 'What shows depends on the piece and your rights']],
  ['inspect', 'Inspect, repair, reinforce', 'Health and upkeep of one piece.', ['Durability and the time left until it decays to 0', 'Repair costs materials in proportion to the damage', 'Reinforce wood to stone or steel: more HP, the model changes in place', 'A warning when a structure is about to be removed']],
  ['keypad', 'Passcode keypad', 'Doors, windows and storage can be locked with a code.', ['Up to 8 digits', 'The owner and members with the Master key right open without typing']],
  ['base-overview', 'Base panel: overview', 'From the Base Core or the build menu (My base).', ['Level, pieces, weak and broken counts', 'Claim size and the upgrade cost', 'Upkeep: what a full repair costs, and repair everything at once']],
  ['base-members', 'Base panel: members', 'Everyone in the base.', ['A role or custom rights per member, one tick per right', 'Remove a member here']],
  ['base-invite', 'Base panel: invite', 'Ask a player near you to join.', ['Players near you, or type a server id', 'Pick a role or tick the rights', 'Send invite']],
  ['invite', 'The invitation', 'What the invited player sees.', ['The rights they would get', 'Accept or decline before it runs out']],
  ['cook', 'Cooking', 'E on a station: Cook.', ['Light the fire; the bar is the fire time left', 'What is on it and how far it is; take it off in time', 'Below: recipes you can put on and what they need']],
  ['farm', 'Crop Bed', "Base Building's own little garden.", ['Seeds you carry; pick one, click an empty spot', 'Each spot shows sprout, growing or ripe and the time left', 'Harvest, or pull up a plant']],
  ['solar', 'Solar panel', 'A power source with a battery.', ['Charging or running on the battery', 'Sun strength from the hour and the weather', `It carries up to 3 switched-on appliances`]],
  ['gen', 'Generator', 'Runs on fuel and carries any load.', [`${lab(BB.electric.fuelItem)} as fuel; a full tank lasts ${BB.electric.genRunHours} h with nothing on`, 'Add fuel, turn it on or off']],
];
const FM_TOUR = [
  ['f-field', 'Large Field', '24 spots (the Garden Plot has 9).', ['Soil (water) and fertilizer bars; rain waters the soil', 'Each spot with its crop and progress; click an empty spot to plant', 'Plant all empty spots, Water, Fertilize, Harvest ripe']],
  ['f-henhouse', 'Hen House', 'A pen panel: here the hens.', ['The trough and what this kind eats', 'Every animal with its product timer; take out, sell, butcher', 'Chicks grow up; ready to collect: eggs and fertilizer']],
  ['f-stable', 'Horse Stable', 'Animals you look after.', ['Feed and water stores', 'Hunger, thirst, clean, happy and bond per horse', 'Brush, pet, treat, rename, register as a mount; muck out']],
  ['f-aviary', 'Aviary', 'A section per kind: crows, seagulls, cormorants.', ['Each bird and how far it has grown', 'Finds: what the birds brought back', 'Collect, sell, pack up']],
  ['f-sea', 'Sea Pen', 'Fish and sea animals on GTA water.', ['Grain and meat stores', 'Room used and the water depth', 'Put in fry and pups; catch grown fish']],
  ['f-shop', 'Farm Supply', 'The farm shop ped.', ['Buy, Sell and Mill tabs', 'Your money at the top']],
];
function tour(list, shot, box, thumbs) {
  let i = 0;
  const show = (n) => {
    i = (n + list.length) % list.length;
    const [v, t, d, li] = list[i];
    const im = $('img', shot);
    im.src = `img/ui/${v}_c.webp`; im.alt = t;
    shot.dataset.full = `img/ui/${v}.webp`; shot.setAttribute('data-zoom', '');
    box.innerHTML = `<span class="num">${i + 1} / ${list.length}</span><h4>${esc(t)}</h4><p class="dim">${d}</p><ul>${li.map((x) => `<li>${x}</li>`).join('')}</ul>`
      + '<div class="nav"><button class="btn sm" data-d="-1">&larr; Back</button><button class="btn sm prime" data-d="1">Next &rarr;</button></div>';
    $$('button', thumbs).forEach((b, k) => b.classList.toggle('on', k === i));
  };
  thumbs.innerHTML = list.map(([v, t]) => `<button title="${esc(t)}"><img src="img/ui/${v}_c.webp" alt="${esc(t)}" loading="lazy"></button>`).join('');
  thumbs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show($$('button', thumbs).indexOf(b)); });
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) show(i + Number(b.dataset.d)); });
  show(0);
}
tour(BB_TOUR, $('#bbShot'), $('#bbTourBox'), $('#bbThumbs'));
tour(FM_TOUR, $('#fmShot'), $('#fmTourBox'), $('#fmThumbs'));

/* ------------------------------------------------------------------ keyboard */
const K = BB.keys;
const KEYINFO = {
  [K.menu]: ['c-menu', 'Build menu', `Opens the build menu (<code>/${K.menuCmd}</code>): the pieces you carry and what you can craft, the Shop tab, the Technology tab and your base.`],
  [K.wheel]: ['c-menu', 'Build wheel', `Everything you have unlocked, by category (<code>/${K.wheelCmd}</code>). Q / E change category, the mouse wheel turns the page, click a piece you carry to place it.`],
  [K.demolish]: ['c-menu', 'Demolish mode', `Aim at a piece of your base and press ENTER to remove it (<code>/${K.demolishCmd}</code>). Needs the Demolish right; the Base Core only with the Core right.`],
  E: ['c-act', 'Use, or turn', 'With <code>Config.Interact.mode = \'key\'</code>: aim at a piece and press E for its actions (open, passcode, storage, inspect / repair / reinforce, power, base panel). With ox_target (the default) the same actions are on the target eye. While placing: turn the piece.'],
  Q: ['c-place', 'Turn', 'While placing: turn the piece. On a wall, Q / E flips which side faces out; turning a door or window 180&deg; makes it open the other way. Roof pieces turn themselves.'],
  Shift: ['c-place', '15&deg; steps', 'Hold it with Q / E to turn in 15&deg; steps.'],
  R: ['c-place', 'Tilt', 'While placing: R / F and Z / X tilt the piece. Most pieces also lean with the ground by themselves.'],
  F: ['c-place', 'Tilt', 'While placing: R / F and Z / X tilt the piece.'],
  Z: ['c-place', 'Tilt', 'While placing: R / F and Z / X tilt the piece.'],
  X: ['c-place', 'Tilt, or stand up', 'While placing: tilt the piece (with Z). Sitting on a chair or lying on a bed: X stands you up.'],
  G: ['c-place', 'Snap or free', 'While placing: switch between snapping and free placing. On top of a castle wall: cut a Siege Rope (with rights on that base).'],
  H: ['c-place', 'Controls guide', 'Hides or shows the Controls guide panel while building.'],
  1: ['c-place', 'Switch piece', 'While placing: keys 1-6 switch to another piece without opening the menu.'],
  Enter: ['c-place', 'Place', 'Places the piece. In demolish mode: removes the piece you aim at.'],
  '←': ['c-place', 'Nudge', 'While placing: the arrow keys nudge the piece a little.'],
  Wheel: ['c-place', 'Height', 'While placing: raise or lower the piece. In the build wheel: the next page.'],
  RMB: ['c-place', 'Done', 'Stops placing.'],
  LMB: ['c-act', 'Fire', 'Manning a turret: the head follows your camera and the left mouse button fires.'],
  Esc: ['c-act', 'Close', 'Closes the panel you have open.'],
};
['2', '3', '4', '5', '6'].forEach((k) => { KEYINFO[k] = KEYINFO[1]; });
['↑', '↓', '→'].forEach((k) => { KEYINFO[k] = KEYINFO['←']; });
KEYINFO.V = undefined;
const ROWS = [
  ['Esc', '|', 'F1', 'F2', 'F3', 'F4', '|', 'F5', 'F6', 'F7', 'F8', '|', 'F9', 'F10', 'F11', 'F12'],
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Back:88'],
  ['Tab:66', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
  ['Caps:78', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Enter:92'],
  ['Shift:104', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift:104'],
  ['Ctrl:66', 'Alt:56', 'Space:250', 'Alt:56', '|', '←', '↑', '↓', '→', '|', 'LMB:56', 'RMB:56', 'Wheel:62'],
];
$('#bbKeys').innerHTML = ROWS.map((r) => '<div class="krow">' + r.map((k) => {
  if (k === '|') return '<span class="kgap"></span>';
  const [name, w] = k.split(':');
  const info = KEYINFO[name];
  return `<div class="key${info ? ' use ' + info[0] : ''}" data-k="${esc(name)}"${w ? ` style="min-width:${w}px"` : ''}>${esc(name)}</div>`;
}).join('') + '</div>').join('');
$('#bbKeys').addEventListener('click', (e) => {
  const k = e.target.closest('.key.use'); if (!k) return;
  const info = KEYINFO[k.dataset.k];
  $$('#bbKeys .key').forEach((x) => x.classList.toggle('on', x === k));
  $('#bbKeyBox').innerHTML = `<span class="num">${{ 'c-menu': 'Menu', 'c-place': 'While placing', 'c-act': 'Action' }[info[0]]}</span><h4><kbd>${esc(k.dataset.k)}</kbd> ${info[1]}</h4><p class="dim">${info[2]}</p>`;
});

/* ------------------------------------------------------------------ first house stepper */
const HOUSE = [
  ['Claim the land', 'r/core_row.webp', ['base_core'], `Craft a Base Core at the Masonry Bench and place it where the base should be. It claims a ${2 * r1} &times; ${2 * r1} m square; upgrading the base grows it.`],
  ['Lay the floor', 'r/house_wood_inside.webp', ['wood_floor', 'floor_tri'], 'Floor tiles sit flush on a 4.08 m grid and snap to each other. On a slope they stand on legs that go into the ground. Triangle floors make hexagon rooms.'],
  ['Posts and walls', 'r/house_wood_front.webp', ['foundation_post', 'wood_wall', 'wood_wall_door', 'wood_wall_window'], 'Posts go on the floor corners and walls between two posts: plain, with a doorway or with a window hole. The outside faces you; Q / E turns it round.'],
  ['Frames, doors, windows', 'r/house_stone_front.webp', ['door_frame', 'window_frame_single', 'wood_door', 'window_single'], 'A Door Frame or Window Frame goes into the opening, then the Door or Window into the frame. They swing on a real hinge; turn one 180&deg; while placing to make it open the other way. Lock them with a passcode.'],
  ['Beams and a roof', 'r/roofs_houses.webp', ['wood_beam', 'roof_hip', 'wood_roof', 'wood_roof_slant', 'wood_ridge', 'wood_gable'], 'Frame Beams on the post tops, then a Ceiling / Upper Floor for another storey, or a roof: the Hip Roof covers any house shape at once; on a house 2 or 4 tiles wide, Roof Panels tilt into a gable with a Ridge Beam and Gable Ends.'],
  ['Stairs and storeys', 'r/stairs_day.webp', ['stairs', 'stairs_ceiling', 'stairwell_spiral', 'ladder'], 'Entrance Steps at the door; a Staircase, an L or spiral staircase or a ladder up to the next storey.'],
  ['Move in', 'r/mansion_inside.webp', ['storage_crate', 'furniture_table', 'furniture_chair', 'sv_wall_lamp'], 'Storage, furniture from the 9 interior sets (sit on chairs, lie on beds), lights on a power network and a workbench. Then invite your friends.'],
];
(() => {
  let i = 0;
  const bar = $('#hsBar');
  bar.innerHTML = HOUSE.map((h, k) => `<button title="${esc(h[0])}" aria-label="Step ${k + 1}"></button>`).join('');
  const show = (n) => {
    i = Math.max(0, Math.min(HOUSE.length - 1, n));
    const [t, p, items, d] = HOUSE[i];
    const im = $('#hsPic img'); im.src = 'img/' + p; im.alt = t;
    $('#hsPic').dataset.full = 'img/' + p; $('#hsPic').setAttribute('data-zoom', '');
    $$('button', bar).forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); });
    $('#hsBox').innerHTML = `<span class="kicker">Step ${i + 1} of ${HOUSE.length}</span><h3 style="margin-top:0">${esc(t)}</h3><p class="dim">${d}</p>`
      + `<div class="pcs">${items.filter((x) => ITEM[x]).map((x) => `<span class="pc" data-item="${x}"><img src="${itemPic(x)}" alt="">${esc(ITEM[x].label)}</span>`).join('')}</div>`
      + `<div class="cta" style="margin-top:16px"><button class="btn sm" data-d="-1" ${i ? '' : 'disabled'}>&larr; Back</button><button class="btn sm prime" data-d="1" ${i < HOUSE.length - 1 ? '' : 'disabled'}>Next &rarr;</button></div>`;
  };
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show($$('button', bar).indexOf(b)); });
  $('#hsBox').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) show(i + Number(b.dataset.d)); });
  show(0);
})();

/* ------------------------------------------------------------------ base core map */
(() => {
  const B = BB.base, R = B.rangePerLevel, maxR = R[R.length - 1], s = 170 / maxR, c = 200;
  const rules = [
    B.required ? 'Pieces can only be built inside a base you own or are a member of.' : 'Pieces can be built anywhere.',
    B.onePerPlayer ? 'One Base Core per player (admins are exempt).' : 'Players may own more than one core.',
    `A new core must be ${B.minDistance} m from another core (centre to centre) and ${B.minGap} m past its edge.`,
    `Building reaches ${B.buildHeight} m above and below the core.`,
    `Up to ${BB.permissions.maxMembers} members; invites go to players within ${BB.permissions.inviteRange} m and run out after ${BB.permissions.inviteTimeout} s.`,
    `The core never decays (${num((ITEM.base_core || {}).hp || 1000)} HP). Demolishing it needs the Core right and tears the whole base down.`,
  ];
  $('#coreRules').innerHTML = rules.map((x) => `<li>${esc(x)}</li>`).join('');
  const draw = (lv) => {
    const r = R[lv - 1], tile = 4.08;
    let g = '';
    for (let k = R.length; k >= 1; k -= 1) {
      const rr = R[k - 1] * s;
      g += `<rect x="${c - rr}" y="${c - rr}" width="${2 * rr}" height="${2 * rr}" fill="${k === lv ? 'rgba(245,165,36,0.10)' : 'none'}" stroke="${k === lv ? '#f5a524' : 'rgba(255,255,255,0.18)'}" stroke-width="${k === lv ? 2 : 1}" stroke-dasharray="${k === lv ? '' : '4 4'}"/>`;
      if (k !== lv) g += `<text x="${c + rr - 4}" y="${c - rr + 13}" text-anchor="end" fill="#6b7383" font-size="11">L${k}</text>`;
    }
    const n = Math.floor(r / tile);
    for (let k = -n; k <= n; k += 1) {
      const p = c + k * tile * s;
      g += `<line x1="${p}" y1="${c - r * s}" x2="${p}" y2="${c + r * s}" stroke="rgba(245,165,36,0.18)"/><line x1="${c - r * s}" y1="${p}" x2="${c + r * s}" y2="${p}" stroke="rgba(245,165,36,0.18)"/>`;
    }
    g += `<circle cx="${c}" cy="${c}" r="7" fill="#f5a524"/><text x="${c}" y="${c + 24}" text-anchor="middle" fill="#ffd27a" font-size="12">${esc(BB.coreNames[lv - 1])}</text>`;
    g += `<text x="${c}" y="${c - r * s - 8}" text-anchor="middle" fill="#e8ebf0" font-size="13" font-weight="600">${2 * r} &#215; ${2 * r} m</text>`;
    $('#coreMap').innerHTML = g;
    $('#corePic').src = `img/r/rkl_core_${lv}.webp`; $('#corePic').alt = BB.coreNames[lv - 1];
    const cost = B.upgradeCost[String(lv)];
    $('#coreInfo').innerHTML = `<h4>Level ${lv}: ${esc(BB.coreNames[lv - 1])}</h4><dl class="kv">`
      + `<dt>Claim</dt><dd>${2 * r} &times; ${2 * r} m (${r} m each way)</dd>`
      + `<dt>Floor tiles</dt><dd>about ${num(Math.floor(2 * r / tile) ** 2)} (4.08 m)</dd>`
      + `<dt>Upgrade</dt><dd>${lv === 1 ? 'the first level: place the core' : `${money(cost)} from level ${lv - 1}, in the Base panel`}</dd>`
      + `<dt>Model</dt><dd><code>${esc(B.levelProps[lv - 1])}</code></dd></dl>`;
  };
  seg($('#coreSeg'), R.map((x, k) => [k + 1, `${k + 1} &middot; ${esc(BB.coreNames[k])}`]), (v) => draw(Number(v)), 1);
})();

/* ------------------------------------------------------------------ ranks and rights */
(() => {
  const F = BB.permissions.flags, ranks = BB.ranks.concat([{ id: 'owner', label: 'Owner', all: true }]);
  const has = (r, f) => r.all || r[f] === true;
  const draw = (sel) => {
    const rk = ranks.find((r) => r.id === sel);
    $('#rightsTbl').innerHTML = '<tr><th>Right</th><th>What it allows</th>' + ranks.map((r) => `<th class="c"${r.id === sel ? ' style="color:var(--accent-hi)"' : ''}>${esc(r.label)}</th>`).join('') + '</tr>'
      + F.map((f) => `<tr class="${has(rk, f.id) ? 'on' : ''}"><td><b>${esc(f.label)}</b></td><td class="dim">${esc(f.desc)}</td>`
        + ranks.map((r) => `<td class="c">${has(r, f.id) ? '<span class="tick">&#10003;</span>' : '<span class="no">&ndash;</span>'}</td>`).join('') + '</tr>').join('');
  };
  seg($('#rankSeg'), ranks.map((r) => [r.id, esc(r.label)]), draw, 'builder');
})();

/* ------------------------------------------------------------------ item modal */
const hasTierVariant = (it) => !it.tier && !!(ITEM['stone_' + it.id.replace(/^wood_/, '')] || ITEM['stone_' + it.id]);
function itemModal(id) {
  const it = ITEM[id]; if (!it) return;
  const t = TECH_OF[id], D = BB.durability;
  const extra = [];
  if (it.stash) extra.push('storage');
  if (it.seats) extra.push(it.seats > 1 ? `${it.seats} seats` : 'sit on it');
  if (it.bed) extra.push('lie down');
  if (it.light) extra.push('a light (needs power)');
  if (it.turret) extra.push('a turret');
  if (it.furniture) extra.push('furniture');
  const tierTxt = it.tier ? (BB.tiers[it.tier] || {}).label : hasTierVariant(it) ? 'Wood (reinforce to stone or steel)' : null;
  const decay = it.type === 'core' ? 'Never' : `${it.days} days from full HP to 0; then it is ${(D.deleteAtZero || {})[it.type] ? 'removed' : 'broken until repaired'}`;
  const tu = BB.turrets[id];
  modal(`<div class="top"><div class="pic"><img src="${itemPic(id)}" alt=""></div><div class="info">
    <span class="kicker">${esc(it.cat)}</span><h3 style="margin:0 0 6px">${esc(it.label)}</h3><p class="dim">${esc(it.desc || '')}</p>
    <dl>
      <dt>Workbench</dt><dd>${esc(BB.benches[it.bench] || 'none')}</dd>
      <dt>Recipe</dt><dd>${matsHtml(it.mats)}</dd>
      <dt>HP</dt><dd>${num(it.hp || 100)}${tierTxt ? ` &middot; ${esc(tierTxt)}` : ''}</dd>
      <dt>Decay</dt><dd>${decay}</dd>
      ${it.repair && it.repair.length ? `<dt>Full repair</dt><dd>${matsHtml(it.repair)}</dd>` : ''}
      ${t ? `<dt>Technology</dt><dd>${esc(t.label)}: level ${t.level}, ${t.cost} point${t.cost === 1 ? '' : 's'}</dd>` : ''}
      ${tu ? `<dt>Turret</dt><dd>${tu.minRange ? tu.minRange + '-' : ''}${tu.range} m, ${tu.damage} damage, ${tu.burst} shot${tu.burst > 1 ? 's' : ''} then ${tu.pause} s${tu.power ? ', needs power' : ''}</dd>` : ''}
      ${extra.length ? `<dt>It is</dt><dd>${esc(extra.join(', '))}</dd>` : ''}
      <dt>Shop price</dt><dd>${money(it.price)} <span class="dim">(admin shop)</span></dd>
      <dt>Item name</dt><dd><code>${esc(id)}</code></dd>
    </dl></div></div>`);
}

/* ------------------------------------------------------------------ catalogue */
(() => {
  const GROUPS = [
    ['Building', ['Base', 'Foundations', 'Structure', 'Walls', 'Frames', 'Openings', 'Roofs', 'Access', 'Castle']],
    ['Utility', ['Electrical', 'Lights', 'Storage', 'Furniture', 'Cooking', 'Farming', 'Crafting', 'Defense']],
    ['Sets', ['Halloween', 'Survival', 'Fantasy', 'Mansion', 'Garden', 'Ninja']],
    ['Interiors', ['Bedroom', 'Living Room', 'Dining + Cafe', 'Kitchen', 'Bathroom', 'Study', 'Shop + Alchemy', 'Smithy', 'Great Hall']],
    ['Nature', ['Trees', 'Plants', 'Potted Plants', 'Rocks']],
  ];
  const known = new Set(GROUPS.flatMap((g) => g[1]));
  const other = BB.categories.filter((c) => !known.has(c));
  if (other.length) GROUPS.push(['Other', other]);
  const count = {}; BB.items.forEach((i) => { count[i.cat] = (count[i.cat] || 0) + 1; });
  const S = { q: '', cat: '', bench: '', tier: '', shown: 60 };
  $('#pcCats').innerHTML = `<div><span class="gl">All</span><button class="chip on" data-cat="">Everything<em>${BB.items.length}</em></button></div>`
    + GROUPS.map(([g, cats]) => `<div><span class="gl">${esc(g)}</span>${cats.filter((c) => count[c]).map((c) => `<button class="chip" data-cat="${esc(c)}">${esc(c)}<em>${count[c]}</em></button>`).join('')}</div>`).join('');
  $('#pcBench').insertAdjacentHTML('beforeend', Object.entries(BB.benches).map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`).join(''));
  const KIT = new Set(GROUPS[0][1]);
  const tierOf = (i) => i.tier || (KIT.has(i.cat) || hasTierVariant(i) ? 'wood' : '');
  const list = () => BB.items.filter((i) => (!S.cat || i.cat === S.cat) && (!S.bench || i.bench === S.bench) && (!S.tier || tierOf(i) === S.tier)
    && (!S.q || (i.label + ' ' + i.id + ' ' + i.cat + ' ' + (i.desc || '')).toLowerCase().includes(S.q)));
  const draw = () => {
    const L = list();
    $('#pcCount').textContent = `${L.length} piece${L.length === 1 ? '' : 's'}`;
    $('#pcGrid').innerHTML = L.length ? L.slice(0, S.shown).map((i) => {
      const tc = BB.tiers[i.tier];
      return `<button class="itm" data-item="${esc(i.id)}"><span class="lv">Lv ${i.lvl || 1}</span><div class="pic"><img src="${itemPic(i.id)}" alt="" loading="lazy"></div>`
        + `<div class="tx"><b>${esc(i.label)}</b><small>${tc ? `<span class="tierdot" style="background:${tc.color}"></span>` : ''}${esc(i.cat)}</small></div></button>`;
    }).join('') : '<div class="empty" style="grid-column:1/-1">Nothing matches. Try another word or clear the filters.</div>';
    $('#pcMore').classList.toggle('hidden', L.length <= S.shown);
    $('#pcMore').textContent = `Show more (${L.length - S.shown} left)`;
  };
  window.__pcSet = (cat) => {
    S.cat = cat; S.shown = 60;
    $$('#pcCats .chip').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat));
    draw();
  };
  $('#pcCats').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) window.__pcSet(b.dataset.cat); });
  let qt;
  $('#pcSearch').addEventListener('input', (e) => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim().toLowerCase(); S.shown = 60; draw(); }, 120); });
  $('#pcBench').addEventListener('change', (e) => { S.bench = e.target.value; S.shown = 60; draw(); });
  $('#pcTier').addEventListener('change', (e) => { S.tier = e.target.value; S.shown = 60; draw(); });
  $('#pcMore').addEventListener('click', () => { S.shown += 60; draw(); });
  draw();
})();

/* ------------------------------------------------------------------ building sets gallery */
(() => {
  const SETS = [
    ['kit', 'The kit', ['Foundations', 'Structure', 'Walls', 'Frames', 'Openings', 'Roofs', 'Access'], ['house_wood_front', 'house_stone_front', 'house_steel_front', 'house_wood_inside', 'roofs_houses', 'roofs_hex', 'hex_room', 'stairs_day', 'roofs_walkway'],
      'Every building part in wood, stone and steel. Stone and steel are their own items too, or reinforce a placed wood piece. Hip roofs for any house shape, triangle pieces for hexagon rooms, stairs, balconies and walkways.'],
    ['castle', 'Castle', ['Castle'], ['castle_stone_out', 'castle_stone_gate', 'castle_stone_walk', 'castle_wood_out', 'castle_steel_out', 'castle_steel_gate', 'stair_tower_door', 'stair_tower_ladders', 'towers_day', 'towers_night'],
      'Walls with a wall walk and battlements that chain on and follow the ground, a gatehouse with gate doors and a portcullis, round towers and a stair tower. Wood, stone and steel.'],
    ['halloween', 'Halloween', ['Halloween'], ['house_hw_night', 'themes_houses'],
      "Crooked plank walls, gothic hoods, amber leaded windows and ragged shakes. Jack-o'-lanterns, gravestones, a coffin for storage, cauldron, scarecrow, lantern post."],
    ['survival', 'Survival', ['Survival'], ['house_sv_front', 'survival_camp', 'survival_shelter_detail'],
      'Corrugated tin on 2x4 frames, boarded shutters, a tin roof held down with tyres. Sandbags, spike barricade, czech hedgehog, razor wire, fire barrel, floodlight.'],
    ['fantasy', 'Fantasy', ['Fantasy'], ['house_fn_night', 'house_fn_inside'],
      'Cut stone with marble pilasters and a rune band, arched windows with stained glass, a teal scale roof. Crystal clusters, arcane lamps, rune circle, orb pedestal.'],
    ['mansion', 'Mansion', ['Mansion'], ['mansion_front', 'mansion_night', 'mansion_inside'],
      'Stucco on a rusticated base, cornices, Ionic columns, pedimented doors, sash windows with shutters, a slate roof, marble steps and an iron estate fence.'],
    ['garden', 'Garden', ['Garden'], ['mansion_garden'],
      'Hedge walls and garden paths that chain end to end, a tiered fountain, hedge arch, topiary, pergola with roses, gazebo, lily pond and a fish pond with koi.'],
    ['ninja', 'Ninja', ['Ninja'], ['house_nj_front', 'house_nj_night', 'house_nj_inside'],
      'Charred cedar and white plaster in a dark timber frame, tatami floors, a kawara tile roof and sliding shoji doors and windows. Torii gate, stone lanterns, training dummy.'],
    ['interiors', 'Interior sets', ['Bedroom', 'Living Room', 'Dining + Cafe', 'Kitchen', 'Bathroom', 'Study', 'Shop + Alchemy', 'Smithy', 'Great Hall'], ['house_wood_inside', 'mansion_inside', 'house_fn_inside', 'house_nj_inside'],
      'Nine rooms of furniture and decor. Wall pieces hang on the wall you aim at, chandeliers from the ceiling; sit on chairs and sofas, lie down on beds.'],
  ];
  const G = $('#setGal'), main = $('.main', G), th = $('.thumbs', G), side = $('.side', G);
  let pics = [];
  const showPic = (k) => {
    const im = $('img', main); im.src = `img/r/${pics[k]}.webp`; im.alt = pics[k].replace(/_/g, ' ');
    main.dataset.full = im.src; main.setAttribute('data-zoom', '');
    $$('button', th).forEach((b, j) => b.classList.toggle('on', j === k));
  };
  th.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showPic($$('button', th).indexOf(b)); });
  const show = (id) => {
    const [, name, cats, p, text] = SETS.find((s) => s[0] === id);
    pics = p;
    th.innerHTML = p.map((x) => `<button title="${esc(x)}"><img src="img/r/${x}.webp" alt="" loading="lazy"></button>`).join('');
    showPic(0);
    const items = BB.items.filter((i) => cats.includes(i.cat));
    const benches = [...new Set(items.map((i) => BB.benches[i.bench]).filter(Boolean))];
    const lv = Math.min(...items.map((i) => i.lvl || 1));
    side.innerHTML = `<h4>${esc(name)}</h4><p class="dim">${esc(text)}</p><ul>`
      + `<li><b>${items.length}</b> pieces${cats.length > 1 ? ` in ${cats.length} categories` : ''}</li>`
      + `<li>Crafted at: ${esc(benches.join(', ') || 'none')}</li><li>First pieces open at Builder level ${lv}</li></ul>`
      + `<button class="btn sm" data-cat="${esc(cats.length === 1 ? cats[0] : '')}">See its pieces &rarr;</button>`;
  };
  side.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    window.__pcSet(b.dataset.cat); document.getElementById('bb-pieces').scrollIntoView({ behavior: 'smooth' });
  });
  seg($('#setSeg'), SETS.map((s) => [s[0], esc(s[1])]), show);
})();

/* ------------------------------------------------------------------ tech tree */
(() => {
  const P = BB.progression, X = P.xp;
  const need = (l) => Math.floor(P.xpBase * P.xpGrowth ** (l - 1) + 0.5);   // XP from level l to l + 1
  const total = (l) => { let s = 0; for (let k = 1; k < l; k += 1) s += need(k); return s; };
  const points = (l) => P.startPoints + P.pointsPerLevel * (l - 1);
  const levels = [...new Set(BB.techs.map((t) => t.level))].sort((a, b) => a - b);
  const allCost = BB.techs.reduce((s, t) => s + t.cost, 0);
  let allLv = 0; for (let l = 1; l <= P.maxLevel; l += 1) { if (points(l) >= allCost) { allLv = l; break; } }
  $('#tkLvl').max = P.maxLevel;
  const techPic = (t) => picOf(null, t.icon) || itemPic(t.items[0]);
  const draw = () => {
    const L = Number($('#tkLvl').value);
    $('#tkLvlV').textContent = L;
    const open = BB.techs.filter((t) => t.level <= L), cost = open.reduce((s, t) => s + t.cost, 0), pts = points(L);
    $('#tkInfo').innerHTML = `<div class="result ${pts >= cost ? 'yes' : 'mid'}"><div class="big">${pts} points</div>`
      + `<span class="dim">by level ${L}; the ${open.length} technologies open to it cost ${cost}${pts >= cost ? ': enough for all of them.' : ': pick the ones you need first.'}</span></div>`
      + `<p class="dim" style="margin:10px 0 0;font-size:13.5px">${L < P.maxLevel ? `Level ${L} &rarr; ${L + 1}: <b>${num(need(L))} XP</b>. ` : 'The top level. '}Total to reach level ${L}: <b>${num(total(L))} XP</b>. The whole tree costs ${allCost} points${allLv ? `, enough at level ${allLv}` : ''}.</p>`;
    $('#tkTree').innerHTML = levels.map((lv) => `<div class="trow${lv > L ? ' locked' : ''}"><div class="lvl"><span>Level<b>${lv}</b></span></div><div class="tcs">`
      + BB.techs.filter((t) => t.level === lv).map((t) => `<button class="tc${lv <= L ? ' can' : ''}" data-tech="${esc(t.id)}"><img src="${techPic(t)}" alt="" loading="lazy"><span>${esc(t.label)}<small>${t.cost} pt &middot; ${t.items.length} piece${t.items.length === 1 ? '' : 's'}</small></span></button>`).join('')
      + '</div></div>').join('');
  };
  const pl = Object.entries(X.placeType).sort((a, b) => b[1] - a[1]);
  $('#tkXp').innerHTML = `<ul class="plain" style="margin:0">`
    + `<li>Place a piece: ${X.place} (${pl.map(([k, v]) => `${esc(k)} ${v}`).join(', ')})</li>`
    + `<li>Craft ${X.craft}, repair ${X.repair}, reinforce ${X.reinforce}</li>`
    + `<li>Cook ${X.cook}, harvest ${X.harvest}, water ${X.water}, eggs ${X.eggs}</li>`
    + `<li>Stone pieces &times;${X.tierMult.stone}, steel &times;${X.tierMult.steel}</li></ul>`;
  $('#tkLvl').addEventListener('input', draw);
  $('#tkTree').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tech]'); if (!b) return;
    const t = BB.techs.find((x) => x.id === b.dataset.tech);
    modal(`<div class="info"><span class="kicker">Technology &middot; level ${t.level} &middot; ${t.cost} point${t.cost === 1 ? '' : 's'}</span><h3 style="margin:0 0 12px">${esc(t.label)}</h3>`
      + `<p class="dim">Unlocks ${t.items.length} piece${t.items.length === 1 ? '' : 's'} in the build menu, the shop, the benches and the build wheel:</p>`
      + `<div class="pcs">${t.items.filter((x) => ITEM[x]).map((x) => `<span class="pc" data-item="${esc(x)}"><img src="${itemPic(x)}" alt="">${esc(ITEM[x].label)}</span>`).join('')}</div></div>`);
  });
  draw();
})();

/* ------------------------------------------------------------------ defenses */
(() => {
  const T = BB.turrets;
  $('#turTbl').innerHTML = '<tr><th>Turret</th><th class="num">Range</th><th class="num">Damage</th><th>Fire</th><th>Runs on</th><th class="num">Level</th><th>Bench</th></tr>'
    + Object.entries(T).map(([id, t]) => {
      const it = ITEM[id] || {};
      return `<tr><td><span class="nm" data-item="${esc(id)}" style="cursor:pointer"><img src="${itemPic(id)}" alt="">${esc(t.label)}</span></td>`
        + `<td class="num">${t.minRange ? t.minRange + '-' : ''}${t.range} m</td><td class="num">${t.damage}</td>`
        + `<td>${t.burst > 1 ? `${t.burst} shots, ${t.every} s apart` : '1 shot'}, then ${t.pause} s</td>`
        + `<td class="dim" style="min-width:220px">${t.power ? '<b style="color:var(--blue)">Power.</b> ' : ''}${esc(t.desc)}</td>`
        + `<td class="num">${it.lvl || ''}</td><td>${esc(BB.benches[t.bench] || '')}</td></tr>`;
    }).join('');
  const D = BB.defense, R = BB.raid, ctrl = D.controllerRange || 120;
  const run = () => {
    const who = $('#shWho').value, raid = $('#shRaid').checked, online = $('#shOnline').checked, near = $('#shNear').checked;
    let cls = 'yes', big = 'Safe', txt;
    if (who === 'owner' || who === 'member') txt = 'Turrets never aim at anyone with rights on the base: the owner and every member.';
    else if (who === 'admin') txt = 'An admin in admin build mode has every right on every base, like its owner.';
    else if (who === 'calm') txt = 'Calm NPCs, deer, cows, birds and farm animals are left alone. An NPC that attacks a base member becomes a target.';
    else if (who === 'player') {
      if (D.targetPlayers === false) txt = 'Turrets do not shoot players on this server (<code>targetPlayers = false</code>).';
      else if (raid && R.ownerMustBeOnline && !online) txt = 'The owner is offline and <code>Config.Raid.ownerMustBeOnline</code> is on: no offline raids, the turrets hold fire.';
      else { cls = 'no'; big = 'Shot'; txt = `A red laser warns for ${D.warnSeconds} s, then real shots, never through walls. Only while it has ammo or power.`; }
    } else if (who === 'npc') {
      if (D.targetNpcs === false) txt = 'Turrets leave NPCs alone on this server (<code>targetNpcs = false</code>).';
      else if (!near) { cls = 'mid'; big = 'Not now'; txt = `NPCs are handled by the game of a base member within ${ctrl} m. With nobody near, nothing fires at them.`; }
      else { cls = 'no'; big = 'Shot'; txt = 'An NPC that hates players, or attacks a member, is a target while a member is near.'; }
    }
    $('#shRes').className = 'result ' + cls;
    $('#shRes').innerHTML = `<div class="big">${big}</div><span class="dim">${txt}</span>`;
  };
  ['#shWho', '#shRaid', '#shOnline', '#shNear'].forEach((s) => $(s).addEventListener('change', run));
  run();
})();

/* ------------------------------------------------------------------ power */
(() => {
  const E = BB.electric, SOL = 3, WIND = 5, PER_BOX = 6;
  const run = () => {
    const s = Number($('#pwSol').value), w = Number($('#pwWind').value), g = $('#pwGen').checked, a = Number($('#pwApp').value);
    $('#pwSolV').textContent = s; $('#pwWindV').textContent = w; $('#pwAppV').textContent = a;
    const cap = s * SOL + w * WIND;
    let cls, big, txt;
    if (!a) { cls = 'yes'; big = 'Nothing on'; txt = 'Switch some appliances on.'; }
    else if (g) { cls = 'yes'; big = 'Runs'; txt = `A running generator carries any load. With ${a} appliance${a > 1 ? 's' : ''} on, a full tank lasts about ${dur(60 * 100 / (100 / E.genRunHours + 2 * a))}.`; }
    else if (!cap) { cls = 'no'; big = 'No power'; txt = 'There is no source on this network.'; }
    else if (a > cap) { cls = 'no'; big = 'Trips'; txt = `${a} appliances on fuel-free sources that carry ${cap}. Switch ${a - cap} off, add sources, or run a generator.`; }
    else { cls = 'yes'; big = 'Runs'; txt = `${a} of the ${cap} appliances these sources carry.`; }
    $('#pwRes').className = 'result ' + cls;
    $('#pwRes').innerHTML = `<div class="big">${big}</div><span class="dim">${txt}</span>`;
    $('#pwNotes').innerHTML = [
      `Solar Panel: ${SOL} appliances each; it charges its battery from empty to full in ${BB.solar.chargeMinutes} min of noon sun (from ${BB.solar.sunrise}:00 to ${BB.solar.sunset}:00, weaker in clouds, none in rain). A full battery runs one appliance ${BB.solar.appMinutes} min.`,
      `Wind Turbine: ${WIND} appliances each, no fuel.`,
      `Generator: any load on <b>${esc(lab(E.fuelItem))}</b>; a full tank lasts ${E.genRunHours} h with nothing on, each appliance burns 2% more per hour.`,
      `Junction boxes needed: <b>${Math.ceil(a / PER_BOX) || 0}</b> (up to ${PER_BOX} appliances each, within ${E.deviceLinkRange} m).`,
    ].map((x) => `<li>${x}</li>`).join('');
  };
  ['#pwSol', '#pwWind', '#pwApp'].forEach((s) => $(s).addEventListener('input', run));
  $('#pwGen').addEventListener('change', run);
  run();
})();

/* ------------------------------------------------------------------ cooking */
(() => {
  const ST = BB.stations, FIRE = { campfire: 20, grill: 30, cookpot: 30, smoker: 60, furnace: 30 };
  let sel = null;
  const line = (r) => {
    const burn = r.burn ? r.burn : 0;
    $('#ckLine').innerHTML = `<h4 style="margin:0">${esc(r.label)}</h4>`
      + `<div class="tl"><span class="raw" style="flex:${r.cook}">${r.slots[0] === 'smelt' ? 'Smelting' : 'Raw'} ${r.cook} s</span>`
      + (burn ? `<span class="ok" style="flex:${burn}">Done: take it off within ${burn} s</span><span class="burnt" style="flex:${Math.max(20, Math.round((r.cook + burn) / 4))}">Burnt</span>`
        : `<span class="safe" style="flex:${Math.max(30, r.cook / 2)}">Done, never burns</span>`) + '</div>'
      + `<p class="dim" style="margin:0;font-size:13.5px">Needs ${esc(r.needs.map(([it, n]) => `${n} ${(Array.isArray(it) ? it : [it]).map(lab).join(' or ')}`).join(', '))}; gives ${r.gives[1]} ${esc(lab(r.gives[0]))}.`
      + `${burn ? ` Burnt food becomes ${esc(lab(BB.cooking.burntItem))}.` : ''}</p>`;
  };
  const show = (st) => {
    const S = ST[st], slots = new Set(S.slots);
    const L = BB.cook.filter((r) => r.slots.some((x) => slots.has(x)));
    $('#ckTbl').innerHTML = '<tr><th>Recipe</th><th>Needs</th><th class="num">Cooks in</th><th class="num">Burns after</th><th>Food</th></tr>'
      + L.map((r, k) => {
        const f = BB.food[r.gives[0]] || {};
        const food = [f.hunger ? `+${Math.round(f.hunger / 10000)}% hunger` : '', f.thirst ? `+${Math.round(f.thirst / 10000)}% thirst` : ''].filter(Boolean).join(', ');
        return `<tr class="click" data-k="${k}"><td><span class="nm"><img src="${picOf(r.gives[0]) || NOPIC}" alt="">${esc(r.label)}${r.gives[1] > 1 ? ` &times;${r.gives[1]}` : ''}</span></td>`
          + `<td>${matsHtml(r.needs)}</td><td class="num">${r.cook} s</td><td class="num">${r.burn ? r.burn + ' s' : 'never'}</td><td class="dim">${food || '&ndash;'}</td></tr>`;
      }).join('');
    const heat = S.heat === 'power' ? 'Runs on power from a junction box.'
      : `One firewood (${esc(BB.cooking.fuel.map(lab).join(' or '))}) burns ${FIRE[st] || 20} min; add more up to ${BB.cooking.maxFireMinutes} min.`;
    $('#ckTbl').insertAdjacentHTML('beforeend', `<tr><td colspan="5" class="dim" style="font-size:13px">${esc(S.label)}: ${S.slots.length} slot${S.slots.length > 1 ? 's' : ''} (${esc(S.slots.join(', '))}). ${heat} Click a recipe for its timeline.</td></tr>`);
    $$('#ckTbl tr.click').forEach((tr) => tr.addEventListener('click', () => {
      $$('#ckTbl tr.click').forEach((x) => x.classList.toggle('sel', x === tr)); line(L[Number(tr.dataset.k)]);
    }));
    sel = L[0]; if (sel) { $('#ckTbl tr.click').classList.add('sel'); line(sel); }
  };
  seg($('#ckSeg'), Object.entries(ST).map(([k, s]) => [k, esc(s.label)]), show, 'campfire');
})();

/* ------------------------------------------------------------------ decay */
(() => {
  const D = BB.durability, REP = D.repair || { wood: [['wood_plank', 2], ['nails', 1]], stone: [['stone_block', 2]], steel: [['metal_sheet', 2]] };
  const items = BB.items.filter((i) => i.type !== 'core');
  const byCat = {}; items.forEach((i) => { (byCat[i.cat] = byCat[i.cat] || []).push(i); });
  $('#dcItem').innerHTML = BB.categories.filter((c) => byCat[c]).map((c) => `<optgroup label="${esc(c)}">${byCat[c].map((i) => `<option value="${esc(i.id)}"${i.id === 'wood_wall' ? ' selected' : ''}>${esc(i.label)}</option>`).join('')}</optgroup>`).join('');
  const run = () => {
    const it = ITEM[$('#dcItem').value], tierSel = $('#dcTier'), canTier = hasTierVariant(it);
    if (it.tier) { tierSel.value = it.tier; tierSel.disabled = true; } else if (!canTier) { tierSel.value = 'wood'; tierSel.disabled = true; } else tierSel.disabled = false;
    const tier = tierSel.value, p = Number($('#dcHp').value);
    $('#dcHpV').textContent = p + '%';
    const mult = !it.tier && canTier ? ((BB.tiers[tier] || {}).hpMult || 1) : 1;
    const hp = Math.round((it.hp || 100) * mult), days = it.days, left = days * p / 100;
    const gone = (D.deleteAtZero || {})[it.type];
    const frac = (100 - p) / 100;
    const base = it.repair && it.repair.length ? it.repair : REP[it.tier || tier] || REP.wood;
    const rep = base.map(([m, n]) => [m, Math.max(1, Math.ceil(n * frac))]);
    $('#dcRes').className = 'result ' + (p > 50 ? 'yes' : p > 20 ? 'mid' : 'no');
    $('#dcRes').innerHTML = `<div class="big">${dur(left * 1440)} left</div>`
      + `<span class="dim">${esc(it.label)}: ${num(Math.round(hp * p / 100))} / ${num(hp)} HP. It loses ${num(Math.round(hp / days))} HP a day (${days} days from full to 0, offline too); at 0 it is ${gone ? '<b>removed</b>' : '<b>broken</b>: it stays but stops working until repaired'}.</span>`
      + `<h4 style="margin:14px 0 6px">Repair to full</h4>${p >= 100 ? '<span class="dim">Nothing to repair.</span>' : matsHtml(rep)}`
      + (canTier && tier !== 'steel' ? `<h4 style="margin:14px 0 6px">Reinforce to ${tier === 'wood' ? 'stone' : 'steel'}</h4>${matsHtml(BB.tiers[tier === 'wood' ? 'stone' : 'steel'].mats)}<span class="dim" style="font-size:13px"> HP &times;${BB.tiers[tier === 'wood' ? 'stone' : 'steel'].hpMult}</span>` : '');
  };
  ['#dcItem', '#dcTier'].forEach((s) => $(s).addEventListener('change', run));
  $('#dcHp').addEventListener('input', run);
  run();
  $('#dcCards').innerHTML = [
    ['The building', D.buildingDays, 'Floors, walls, roofs, stairs, frames, doors and windows, walkways and the structural parts of every set.'],
    ['Furniture', D.furnitureDays, 'Furniture, storage, workbenches and every piece with storage.'],
    ['Everything else', D.decayDays, `Decor, lights, cooking, farming, electrics, defenses and plants. Nothing decays faster than ${D.minDays} days; the Base Core never does.`],
  ].map(([t, d, x]) => `<div class="card"><h4>${esc(t)}</h4><div class="big" style="font-size:1.5rem;font-weight:700">${d} days</div><p class="dim" style="font-size:13.5px">${esc(x)}</p></div>`).join('');
})();

/* ------------------------------------------------------------------ the Farm System switch */
(() => {
  const F = BB.farmSwitch;
  const rows = [
    ['enabled', 'Farming on the server. false: no farm pieces, menus or ticks; nothing placed is deleted.'],
    ['buildMenu', 'Farm pieces show in the build menu.'],
    ['menuCategory', 'The build-menu category they show in.'],
    ['baseRights', 'Inside a base, farm pieces follow the base rights (placing needs Build; every member may feed, plant and harvest).'],
    ['baseOwner', 'A farm piece placed inside a base belongs to the base owner, and counts against their limits.'],
    ['xp', 'Farm actions give Builder XP.'],
    ['resource', 'The farm resource name.'],
  ];
  $('#fsTbl').innerHTML = '<tr><th>Option</th><th>Default</th><th>What it does</th></tr>'
    + rows.filter(([k]) => F[k] !== undefined).map(([k, d]) => `<tr><td><code>${esc(k)}</code></td><td><code>${esc(JSON.stringify(F[k]))}</code></td><td class="dim">${esc(d)}</td></tr>`).join('');
})();

/* ================================================================== FARM SYSTEM */
const SHOP_BUY = {}, SHOP_SELL = {};
FM.shop.buy.forEach((b) => { SHOP_BUY[b.item] = b.price; });
FM.shop.sell.forEach((b) => { SHOP_SELL[b.item] = b.price; });
const fmPic = (id) => picOf(id) || NOPIC;
const homesOf = (kind) => FM_STRUCT.filter((s) => s.animals.includes(kind)).map((s) => s.label);

/* farm pieces */
(() => {
  $('#stGrid').innerHTML = FM_STRUCT.map((s) => {
    const what = s.kind === 'plot' ? `${s.spots} crop spots` : s.kind === 'sea' ? `room ${s.capacity}, sea animals`
      : `${s.capacity} ${s.animals.length > 1 ? (s.oneKind ? 'birds of one kind' : s.sections.length ? 'birds, 3 per kind' : 'dogs') : '&times; ' + esc((FM.animals[s.animals[0]] || {}).label || s.animals[0])}`;
    return `<button class="itm" data-st="${esc(s.id)}"><div class="pic" style="aspect-ratio:4/3"><img src="img/r/rkl_${esc(s.id)}.webp" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"></div>`
      + `<div class="tx"><b>${esc(s.label)}</b><small>${what} &middot; ${money(s.price)} &middot; max ${s.limit}</small></div></button>`;
  }).join('');
  $('#stGrid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-st]'); if (!b) return;
    const s = FM_STRUCT.find((x) => x.id === b.dataset.st);
    const an = s.animals.map((k) => FM.animals[k]).filter(Boolean);
    modal(`<div class="top"><div class="pic" style="padding:0"><img src="img/r/rkl_${esc(s.id)}.webp" alt="" style="width:100%;height:100%;object-fit:cover"></div><div class="info">
      <span class="kicker">${s.kind === 'plot' ? 'Crops' : s.kind === 'sea' ? 'Sea pen' : 'Animals'}</span><h3 style="margin:0 0 6px">${esc(s.label)}</h3>
      <dl>
        ${s.kind === 'plot' ? `<dt>Spots</dt><dd>${s.spots}</dd>` : `<dt>Holds</dt><dd>${s.kind === 'sea' ? `room for ${s.capacity} (a fish takes 1, a shark 4)` : s.capacity + (s.sections.length ? ' (a section per kind)' : '')}</dd>`}
        ${an.length ? `<dt>Takes</dt><dd>${esc(an.map((a) => a.label).join(', '))}${s.oneKind ? ' (one kind at a time: the first decides)' : ''}</dd>` : ''}
        ${s.care ? '<dt>Care</dt><dd>hunger, thirst, clean, happy and bond; a water store next to the trough</dd>' : ''}
        ${s.muck ? '<dt>Muck out</dt><dd>yes: clean for every animal and fertilizer for you</dd>' : ''}
        <dt>Per player</dt><dd>up to ${s.limit}</dd>
        <dt>Price</dt><dd>${money(s.price)} at the Farm Supply</dd>
        <dt>Item name</dt><dd><code>${esc(s.id)}</code></dd>
      </dl></div></div>`);
  });
})();

/* crops + growth simulator */
(() => {
  $('#cropTbl').innerHTML = '<tr><th>Crop</th><th>Seed</th><th class="num">Ripe in</th><th class="num">Harvest</th><th class="num">Seed back</th><th class="num">Sells for</th><th class="num">XP</th></tr>'
    + FM.crops.map((c) => `<tr><td><span class="nm"><img src="img/r/rkl_farm_crop_${esc(c.id)}_3.webp" alt="" loading="lazy" style="width:40px;height:40px;object-fit:cover;border-radius:6px">${esc(c.label)}</span></td>`
      + `<td><span class="nm"><img src="${fmPic(c.seed)}" alt="">${esc(lab(c.seed))} <span class="dim">${money(SHOP_BUY[c.seed])}</span></span></td>`
      + `<td class="num">${dur(c.minutes)}</td><td class="num">${c.yield[0]}-${c.yield[1]} ${esc(lab(c.item))}</td><td class="num">${pct(c.seedBack)}</td>`
      + `<td class="num">${money(SHOP_SELL[c.item])}</td><td class="num">${c.xp}</td></tr>`).join('');
  const P = FM.plots, W = FM.weather;
  $('#grCrop').innerHTML = FM.crops.map((c) => `<option value="${esc(c.id)}">${esc(c.label)} (${dur(c.minutes)})</option>`).join('');
  const wx = Object.keys(W.types).sort();
  $('#grWeather').innerHTML = wx.map((w) => `<option${w === 'CLEAR' ? ' selected' : ''}>${esc(w)}</option>`).join('');
  const sim = (crop, w, mode, fert) => {
    const T = W.types[w] || { growth: 1 }, rain = !!T.water && W.rainWaters !== false, full = crop.minutes * 60, dt = 10;
    let g = 0, t = 0, wet = mode === 'never' ? 0 : P.water.minutes * 60, f = fert ? P.fertilizer.minutes * 60 : 0, waters = mode === 'never' ? 0 : 1, sprout = null;
    while (g < full && t < 30 * 86400) {
      if (mode === 'keep' && !rain && wet <= 0) { wet = Math.min(P.water.max * 60, wet + P.water.minutes * 60); waters += 1; }
      let wetSec;
      if (rain) { wetSec = dt; wet = Math.max(wet, (W.rainMinutes || 20) * 60); } else { const d = T.dry || 1; wetSec = Math.min(dt, wet / d); wet = Math.max(0, wet - dt * d); }
      const fs = Math.min(dt, Math.max(0, f)); f -= dt;
      g += (wetSec + (dt - wetSec) * P.dryGrowth) * (T.growth == null ? 1 : T.growth) * ((fs * P.fertilizer.boost + (dt - fs)) / dt);
      t += dt;
      if (sprout == null && g >= full * P.stage2) sprout = t;
    }
    return { t, sprout, waters, done: g >= full, rain, T };
  };
  const run = () => {
    const c = FM.crops.find((x) => x.id === $('#grCrop').value), w = $('#grWeather').value, mode = $('#grWater').value, fert = $('#grFert').checked;
    const r = sim(c, w, mode, fert), ratio = r.t / 60 / c.minutes;
    $('#grRes').className = 'result ' + (ratio <= 1.05 ? 'yes' : ratio <= 2 ? 'mid' : 'no');
    $('#grRes').innerHTML = r.done ? `<div class="big">Ripe in ${dur(r.t / 60)}</div><span class="dim">${esc(c.label)} needs ${dur(c.minutes)} on wet soil in neutral weather`
      + ` &middot; ${ratio < 1 ? 'faster' : ratio > 1.01 ? Math.round(ratio * 10) / 10 + '&times; as long' : 'the same'}. Sprouts after ${dur(r.sprout / 60)}.</span>`
      : '<div class="big">Not in 30 days</div><span class="dim">Nothing grows in this weather.</span>';
    $('#grNotes').innerHTML = [
      r.rain ? `${esc(w)} waters every field: wet all along, and ${W.rainMinutes} min after the rain stops.` : `Water used: <b>${r.waters}</b> (one item = ${P.water.minutes} min of wet soil, up to ${P.water.max} min; ${esc(w)} dries it ${r.T.dry || 1}&times; as fast).`,
      `${esc(w)}: growth &times;${r.T.growth == null ? 1 : r.T.growth}. Dry soil grows at ${pct(P.dryGrowth)} of the speed.`,
      fert ? `Fertilizer: &times;${P.fertilizer.boost} for ${P.fertilizer.minutes} min.` : `Fertilizer would add &times;${P.fertilizer.boost} for ${P.fertilizer.minutes} min.`,
      P.rotMinutes ? `Ripe crops rot after ${P.rotMinutes} min.` : 'Ripe crops wait for you: they never rot.',
    ].map((x) => `<li>${x}</li>`).join('');
  };
  ['#grCrop', '#grWeather', '#grWater', '#grFert'].forEach((s) => $(s).addEventListener('change', run));
  run();
})();

/* animals */
(() => {
  const A = FM.animals;
  const GR = [
    ['farm', 'Farm animals', ['cow', 'pig', 'boar', 'deer', 'hen', 'rabbit']],
    ['care', 'Looked after', Object.keys(A).filter((k) => A[k].care)],
    ['birds', 'Birds', ['pigeon', 'crow', 'seagull', 'cormorant']],
  ];
  const show = (g) => {
    const kinds = GR.find((x) => x[0] === g)[2].filter((k) => A[k]);
    $('#anTbl').innerHTML = '<tr><th>Animal</th><th>Lives in</th><th>Eats</th><th>Makes</th><th>Grows up</th><th class="num">Breeds</th><th class="num">Buy</th><th class="num">Sells for</th></tr>'
      + kinds.map((k) => {
        const a = A[k];
        const grows = a.stages ? a.stages.map((s) => s.minutes ? `${esc(s.label)} ${dur(s.minutes)}` : esc(s.label)).join(' &rarr; ') : a.grow ? `${esc(a.young || 'young')}: ${dur(a.grow)}` : '&ndash;';
        const makes = [a.product ? `${esc(lab(a.product.item))} every ${dur(a.product.minutes)} (holds ${a.product.stock})` : '',
          a.butcher ? `butcher: ${a.butcher.map(([i, n]) => `${n} ${esc(lab(i))}`).join(', ')}` : '', a.hunt ? 'hunts (falconry)' : '', a.mount ? 'a mount with RKL Mounts' : ''].filter(Boolean).join('<br>');
        return `<tr><td><span class="nm"><img src="${fmPic(a.item)}" alt="" loading="lazy">${esc(a.label)}</span></td><td>${esc(homesOf(k).join(', '))}</td>`
          + `<td class="dim">${esc(a.diet.map(lab).join(', '))}</td><td class="dim">${makes || '&ndash;'}</td><td class="dim">${grows}</td>`
          + `<td class="num">${a.breed ? dur(a.breed) : '&ndash;'}</td><td class="num">${money(a.price)}</td><td class="num">${money(a.sell)}</td></tr>`;
      }).join('');
  };
  seg($('#anSeg'), GR.map((g) => [g[0], esc(g[1])]), show);
})();

/* care */
(() => {
  const C = FM.care;
  const rows = [
    ['Pet', `+${C.pet.happy} happy, +${C.pet.bond} bond`, C.pet.cooldown],
    ['Brush', `+${C.brush.clean} clean, +${C.brush.happy} happy, +${C.brush.bond} bond (horses need a ${esc(lab(C.brush.tool.horse))}; the hawk bathes instead)`, C.brush.cooldown],
    ['Treat', `+${C.treat.hunger} hunger, +${C.treat.happy} happy, +${C.treat.bond} bond (uses one treat)`, C.treat.cooldown],
    ['Muck out', `+${C.muck.clean} clean for every animal, ${C.muck.fertilizer} ${esc(lab(C.muck.item))} for you (the stable)`, C.muck.cooldown],
    ['Trough with feed', `hunger +${C.hunger.rise} an hour`, null],
    ['Water store', `thirst +${C.thirst.rise} an hour; one water = ${C.water.units} units, holds ${C.water.max}`, null],
  ];
  $('#careTbl').innerHTML = '<tr><th>Action</th><th>Raises</th><th class="num">Again after</th></tr>'
    + rows.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td class="dim">${b}</td><td class="num">${c ? c + ' min' : '&ndash;'}</td></tr>`).join('');
  $('#careRules').innerHTML = [
    `Hunger and thirst fall ${C.hunger.fall} an hour once the trough or water store runs dry; clean falls ${C.cleanFall} an hour.`,
    `Happy moves ${C.happyDrift} an hour towards the mean of hunger, thirst and clean.`,
    `Bond falls ${C.bondFall} an hour while happy is below ${C.bondFallBelow}. Care adds at most ${C.bondDailyCap} bond per animal per day.`,
    `A young one grows only while hunger and thirst are both ${C.growNeeds}+. Two adults breed when they are ${C.breed.happy}+ happy.`,
    `New animals start at hunger ${C.start.hunger}, thirst ${C.start.thirst}, clean ${C.start.clean}, happy ${C.start.happy}, bond ${C.start.bond}.`,
    `Names: up to ${C.nameMax} letters. Every animal drinks ${C.water.drinkPerHour} unit an hour.`,
    `Builder XP: pet ${C.xp.pet}, brush ${C.xp.brush}, treat ${C.xp.treat}, muck out ${C.xp.muck}, register a mount ${C.xp.mount}.`,
  ].map((x) => `<li>${esc(x)}</li>`).join('');
})();

/* falconry + finds */
(() => {
  const H = FM.care.hunt, tot = H.prey.reduce((s, p) => s + p.weight, 0);
  $('#huntTxt').innerHTML = `A grown hawk with bond ${H.minBond}+ flies off your ${esc(lab(H.tool))} and comes back after ${H.awaySec} s with prey. Once every ${H.cooldown} min per hawk;`
    + ` +${H.happy} happy, +${H.bond} bond, ${H.xp} Builder XP. A full inventory refuses the hunt before anything is spent.`;
  $('#huntTbl').innerHTML = '<tr><th>It brings back</th><th class="num">Chance</th></tr>'
    + H.prey.map((p) => `<tr><td>${p.item ? `<span class="nm"><img src="${fmPic(p.item)}" alt="">${p.count} ${esc(lab(p.item))}</span>` : '<span class="dim">Nothing this time</span>'}</td><td class="num">${pct(p.weight / tot)}</td></tr>`).join('');
  const groups = {};
  Object.entries(FM.finds).forEach(([k, f]) => {
    const key = JSON.stringify([f.label, f.minutes, f.stock, f.needHappy, f.loot]);
    (groups[key] = groups[key] || { f, kinds: [] }).kinds.push(k);
  });
  const G = Object.values(groups);
  const name = (g) => (g.kinds.length > 2 && g.kinds.every((k) => k.startsWith('dog_')) ? 'Dogs' : g.kinds.map((k) => (FM.animals[k] || {}).label || pretty(k)).join(', '));
  const show = (i) => {
    const g = G[Number(i)], f = g.f, tot2 = f.loot.reduce((s, l) => s + (l[0] === false ? l[1] : l[3]), 0);
    $('#fdTbl').innerHTML = `<tr><td colspan="3" class="dim" style="font-size:13.5px"><b style="color:var(--text)">${esc(f.label)}</b> (${esc(g.kinds.map((k) => (FM.animals[k] || {}).label || pretty(k)).join(', '))}): a find every ${dur(f.minutes)}, piles up to ${f.stock}${f.needHappy ? `, only while ${f.needHappy}+ happy` : ''}.</td></tr>`
      + '<tr><th>Find</th><th class="num">Amount</th><th class="num">Chance</th></tr>'
      + f.loot.map((l) => (l[0] === false ? `<tr><td class="dim">Nothing</td><td class="num">&ndash;</td><td class="num">${pct(l[1] / tot2)}</td></tr>`
        : `<tr><td><span class="nm"><img src="${fmPic(l[0])}" alt="">${esc(lab(l[0]))}</span></td><td class="num">${l[1] === l[2] ? l[1] : l[1] + '-' + l[2]}</td><td class="num">${pct(l[3] / tot2)}</td></tr>`)).join('');
  };
  seg($('#fdSeg'), G.map((g, i) => [i, esc(name(g))]), show, 0);
})();

/* sea pen planner */
(() => {
  const S = FM.sea, pen = FM_STRUCT.find((s) => s.kind === 'sea') || { capacity: 16 }, CAP = pen.capacity;
  const kinds = Object.keys(S).sort((a, b) => S[a].room - S[b].room || S[a].depth - S[b].depth);
  const n = store.get('sea', { bass: 4, carp: 2, stingray: 1, shark_tiger: 1 });
  const diet = (d) => (d === 'meat' ? `${Object.keys(FM.seaCfg.meat).map(lab).join(', ')} (meat store)` : `${lab('fish_feed')} (grain store)`);
  const picFor = (k) => fmPic(S[k].item || (S[k].fry ? 'fish_fry' : k));
  $('#seaTbl').innerHTML = '<tr><th>Animal</th><th class="num">Room</th><th class="num">Depth</th><th>Eats</th><th class="num">Grows in</th><th class="num">Sell / catch</th><th class="num">Buy</th></tr>'
    + kinds.map((k) => { const a = S[k]; return `<tr><td><span class="nm"><img src="${picFor(k)}" alt="">${esc(a.label)}</span></td><td class="num">${a.room}</td><td class="num">${a.depth} m</td>`
      + `<td class="dim">${esc(diet(a.diet))}</td><td class="num">${dur(a.minutes)}</td><td class="num">${a.sell ? money(a.sell) : a.catch ? `catch: ${a.catch[1]} ${esc(lab(a.catch[0]))}` : '&ndash;'}</td>`
      + `<td class="num">${a.fry ? `${esc(lab('fish_fry'))} ${money(SHOP_BUY.fish_fry)}` : money(SHOP_BUY[a.item])}</td></tr>`; }).join('');
  const run = () => {
    const depth = Number($('#spDepth').value);
    $('#spDepthV').textContent = depth + ' m';
    $('#spList').innerHTML = kinds.map((k) => `<div class="prow"><img src="${picFor(k)}" alt=""><span class="sp">${esc(S[k].label)} <span class="dim" style="font-size:12px">room ${S[k].room} &middot; ${S[k].depth} m</span></span>`
      + `<button data-k="${k}" data-d="-1" aria-label="Fewer">&minus;</button><span class="cnt">${n[k] || 0}</span><button data-k="${k}" data-d="1" aria-label="More">+</button></div>`).join('');
    const used = kinds.reduce((s, k) => s + (n[k] || 0) * S[k].room, 0);
    const shallow = kinds.filter((k) => n[k] && S[k].depth > depth);
    const ok = used <= CAP && !shallow.length;
    $('#spRes').className = 'result ' + (ok ? 'yes' : 'no');
    $('#spRes').innerHTML = `<div class="big">${used} / ${CAP} room</div><span class="dim">${ok ? (used ? 'Everything fits.' : 'Add animals with +.')
      : [used > CAP ? `Too full by ${used - CAP}.` : '', shallow.length ? `Too shallow for ${esc(shallow.map((k) => `${S[k].label} (needs ${S[k].depth} m)`).join(', '))}.` : ''].filter(Boolean).join(' ')}</span>`;
    let cells = '', c = 0;
    kinds.forEach((k) => { for (let j = 0; j < (n[k] || 0) * S[k].room; j += 1) { c += 1; cells += `<i class="${c > CAP ? 'over' : 'f'}" title="${esc(S[k].label)}"></i>`; } });
    for (; c < CAP; c += 1) cells += '<i></i>';
    $('#spPen').innerHTML = cells;
    store.set('sea', n);
  };
  $('#spList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    n[b.dataset.k] = Math.max(0, Math.min(16, (n[b.dataset.k] || 0) + Number(b.dataset.d))); run();
  });
  $('#spDepth').addEventListener('input', run);
  run();
})();

/* farm shop */
(() => {
  const B = FM.shop.buy;
  const isPiece = (i) => i.startsWith('farm_'), isSeed = (i) => i.startsWith('seed_');
  const animalItems = new Set(Object.values(FM.animals).map((a) => a.item).concat(Object.values(FM.sea).map((a) => a.item)).filter(Boolean).concat(['fish_fry']));
  const TABS = [
    ['pieces', 'Farm pieces', () => B.filter((b) => isPiece(b.item))],
    ['seeds', 'Seeds', () => B.filter((b) => isSeed(b.item))],
    ['animals', 'Animals', () => B.filter((b) => animalItems.has(b.item))],
    ['supplies', 'Feed + tools', () => B.filter((b) => !isPiece(b.item) && !isSeed(b.item) && !animalItems.has(b.item))],
    ['sell', 'It buys', null], ['mill', 'Mill', null],
  ];
  const show = (t) => {
    if (t === 'sell') {
      $('#shTbl').innerHTML = '<tr><th>Your produce</th><th class="num">It pays</th></tr>'
        + FM.shop.sell.map((s) => `<tr><td><span class="nm"><img src="${fmPic(s.item)}" alt="" loading="lazy">${esc(lab(s.item))}</span></td><td class="num">${money(s.price)}</td></tr>`).join('');
    } else if (t === 'mill') {
      $('#shTbl').innerHTML = '<tr><th>Put in</th><th>Get</th></tr>'
        + FM.shop.mill.map((m) => `<tr><td>${matsHtml(m.needs)}</td><td><span class="nm"><img src="${fmPic(m.item)}" alt="">${m.count} ${esc(lab(m.item))}</span></td></tr>`).join('');
    } else {
      const L = TABS.find((x) => x[0] === t)[2]();
      $('#shTbl').innerHTML = '<tr><th>Item</th><th class="num">Price</th></tr>'
        + L.map((b) => `<tr><td><span class="nm"><img src="${isPiece(b.item) ? `img/r/rkl_${esc(b.item)}.webp` : fmPic(b.item)}" alt="" loading="lazy" style="${isPiece(b.item) ? 'width:44px;object-fit:cover;border-radius:6px' : ''}">${esc(lab(b.item))}</span></td><td class="num">${money(b.price)}</td></tr>`).join('');
    }
  };
  seg($('#shSeg'), TABS.map((x) => [x[0], esc(x[1])]), show);
})();

/* weather */
(() => {
  const W = FM.weather;
  const L = Object.entries(W.types).sort((a, b) => (b[1].growth == null ? 1 : b[1].growth) - (a[1].growth == null ? 1 : a[1].growth));
  $('#wxTbl').innerHTML = '<tr><th>Weather</th><th class="num">Growth</th><th class="num">Soil dries</th><th>Waters fields</th></tr>'
    + L.map(([k, v]) => `<tr><td><code>${esc(k)}</code></td><td class="num">&times;${v.growth == null ? 1 : v.growth}</td><td class="num">&times;${v.dry == null ? 1 : v.dry}</td><td>${v.water ? '<span class="yes">&#10003; rain</span>' : '<span class="no">&ndash;</span>'}</td></tr>`).join('');
  $('#wxSrc').innerHTML = '<tr><th>Script</th><th>Read from</th></tr>'
    + W.sources.map((s) => `<tr><td>${s.clients ? '<span class="dim">none found</span>' : `<code>${esc(s.resource)}</code>`}</td><td class="dim">${
      s.clients ? "the players' own game weather" : s.globalState ? `<code>GlobalState.${esc(s.globalState)}</code>` : s.export ? `export <code>${esc(s.export)}</code>` : s.clientEvent ? `event <code>${esc(s.clientEvent)}</code>` : ''}</td></tr>`).join('');
})();

/* link + performance */
(() => {
  const L = FM.link;
  const rows = [
    ['buildbase', 'The Base Building resource it links with.'], ['waitSec', 'How long the farm waits for it on start.'],
    ['buildMenu', 'Farm pieces in its build menu.'], ['menuCategory', 'The build-menu category.'],
    ['baseRights', 'Base rights decide who may use farm pieces inside a base.'], ['baseOwner', 'Pieces inside a base belong to the base owner.'],
    ['xp', 'Farm actions give Builder XP.'],
  ];
  $('#lkTbl').innerHTML = '<tr><th>Option</th><th>Default</th><th>What it does</th></tr>'
    + rows.filter(([k]) => L[k] !== undefined).map(([k, d]) => `<tr><td><code>${esc(k)}</code></td><td><code>${esc(JSON.stringify(L[k]))}</code></td><td class="dim">${esc(d)}</td></tr>`).join('');
  const R = FM.ranges;
  $('#fmPerf').innerHTML = [
    `Farm pieces are created within ${R.stream} m of a player; crops, animals and fish within ${R.detail} m.`,
    `The server works out growth and production every ${R.tick} s, and catches up for offline time and restarts.`,
    `Changed pieces are written to MySQL every ${R.save} s and when the resource stops.`,
  ].map((x) => `<li>${esc(x)}</li>`).join('');
})();

route(true);
})();
