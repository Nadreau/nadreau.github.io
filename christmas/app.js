import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const SECTIONS = [['big', 'The big ones'], ['favs', "Niko's favorites"], ['clothes', 'Clothes'], ['everyday', 'Everyday stuff'], ['travel', 'Travel and home'], ['fun', 'Fun stuff'], ['bills', 'Bills (lol)']];
const SEC = Object.fromEntries(SECTIONS);
const HASH = { niko: 'for-niko', fam: 'not-for-niko', home: '' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(u.trim()) ? u.trim() : '';
const num = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.]/g, '')); return isFinite(n) ? n : null };
const usd = n => '$' + (Math.round(n * 100) / 100).toLocaleString('en-US');
const rid = () => Math.random().toString(36).slice(2, 7);
const store = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } }, del: k => { try { localStorage.removeItem(k) } catch (e) { } } };
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms) } };

const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SUPABASE_URL || '') && !!SUPABASE_ANON_KEY;
const sb = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
const STORE_PREFIX = (SUPABASE_URL || '') + '/storage/v1/object/public/photos/';
const PHOTO_RE = /^img\/[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/;
const src = v => typeof v === 'string' && (PHOTO_RE.test(v) || (configured && v.startsWith(STORE_PREFIX) && /^[A-Za-z0-9._-]+$/.test(v.slice(STORE_PREFIX.length)))) ? v : '';

const S = { owner: false, uid: null, anon: true, email: '', status: 'loading', rows: [], items: {}, claims: [], comments: [], prices: null, view: 'home', gate: 1, gateErr: '', spoiler: false, name: store.get('nn_name') || '', filter: 'open', editing: null, buf: null, adding: false, drafts: {}, signin: false, otpSent: '', dragging: false };

const lockSm='<svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M3.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="7" width="12" height="9" rx="2" fill="currentColor"/></svg>';
const lockMd='<svg width="30" height="34" viewBox="0 0 14 16" aria-hidden="true"><path d="M3.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="7" width="12" height="9" rx="2" fill="currentColor"/></svg>';
const bigLock=`<svg viewBox="0 0 220 290" role="img" aria-label="A padlock wearing a tag that says No Nikos">
<g class="shk"><path d="M66 124V80a44 44 0 0 1 88 0v44" fill="none" stroke="#f3dfc0" stroke-width="20" stroke-linecap="round"/><path d="M73 112V82a37 37 0 0 1 30-36" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/></g>
<ellipse cx="110" cy="246" rx="70" ry="8" fill="#000" opacity=".18"/>
<rect x="34" y="114" width="152" height="120" rx="20" fill="#ddb987"/>
<path d="M34 178h152v36a20 20 0 0 1-20 20H54a20 20 0 0 1-20-20z" fill="#c59a62"/>
<rect x="48" y="122" width="124" height="6" rx="3" fill="#fff" opacity=".5"/>
<circle cx="110" cy="164" r="14" fill="#2d2015"/><rect x="104" y="170" width="12" height="30" rx="5" fill="#2d2015"/>
<path d="M160 212c16 14 16 30 8 44" fill="none" stroke="#fff" stroke-width="2.5"/>
<g transform="rotate(-10 168 262)"><path d="M140 246h74v34h-74l-13-17z" fill="#fff"/><circle cx="139" cy="263" r="3.5" fill="#c8102e"/><text x="179" y="269" text-anchor="middle" font-family="Caveat,cursive" font-size="18" font-weight="700" fill="#c8102e">No Nikos</text></g>
</svg>`;

const ART={
'iphone-duo':`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An open foldable phone next to a folded one"><defs><linearGradient id="dg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4b8f"/><stop offset=".55" stop-color="#7a4fa8"/><stop offset="1" stop-color="#e0617a"/></linearGradient><linearGradient id="dg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset="1" stop-color="#e0617a"/></linearGradient></defs><rect width="320" height="200" fill="#f4f1ec"/><ellipse cx="150" cy="182" rx="118" ry="7" fill="#000" opacity=".12"/><rect x="52" y="22" width="180" height="156" rx="16" fill="#23252b"/><rect x="59" y="29" width="166" height="142" rx="11" fill="url(#dg1)"/><rect x="141" y="22" width="2" height="156" fill="#000" opacity=".28"/><circle cx="196" cy="42" r="3.5" fill="#000" opacity=".5"/><g fill="#fff" opacity=".9"><rect x="74" y="52" width="52" height="8" rx="4"/><rect x="74" y="66" width="36" height="6" rx="3" opacity=".7"/><rect x="156" y="120" width="54" height="36" rx="7" opacity=".35"/></g><rect x="246" y="60" width="54" height="112" rx="13" fill="#23252b"/><rect x="251" y="65" width="44" height="102" rx="9" fill="url(#dg2)"/><circle cx="273" cy="74" r="3" fill="#000" opacity=".55"/><text x="273" y="124" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="17" font-weight="700" fill="#fff">9:41</text></svg>`,
'tree-deductible':`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A tree lying across a red car"><rect width="320" height="200" fill="#e3eff5"/><circle cx="262" cy="42" r="18" fill="#fff4c9"/><rect y="166" width="320" height="34" fill="#c9d2bc"/><path d="M44 162v-22q0-10 10-12l26-6 22-26q6-6 16-6h70q10 0 18 8l26 24 34 6q14 3 14 17v17z" fill="#c8102e"/><path d="M108 122l18-22q3-3 7-3h28v25zM170 97h20q6 0 10 5l16 20h-46z" fill="#d4e9f3"/><path d="M44 152h232v10H44z" fill="#9b0c22"/><circle cx="96" cy="162" r="18" fill="#2d2015"/><circle cx="96" cy="162" r="7" fill="#cfc8bd"/><circle cx="232" cy="162" r="18" fill="#2d2015"/><circle cx="232" cy="162" r="7" fill="#cfc8bd"/><g transform="rotate(16 160 92)"><rect x="6" y="80" width="300" height="22" rx="10" fill="#7a5233"/><rect x="6" y="80" width="300" height="7" rx="3" fill="#96693f"/></g><circle cx="296" cy="146" r="28" fill="#2c7444"/><circle cx="306" cy="114" r="22" fill="#3a8f55"/><circle cx="272" cy="126" r="20" fill="#2c7444"/><path d="M140 64l6-12 5 9 9-8M182 70l5-11 6 8" fill="none" stroke="#2d2015" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
'rent':`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An apartment building and a big key"><rect width="320" height="200" fill="#f5ece1"/><rect y="178" width="320" height="22" fill="#e2d3c1"/><rect x="62" y="34" width="136" height="146" fill="#ddb987"/><rect x="62" y="34" width="136" height="12" fill="#c59a62"/><g fill="#fff8ec">${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${78+c*40}" y="${58+r*32}" width="24" height="20" rx="2"/>`).join('')).join('')}</g><rect x="114" y="150" width="32" height="30" fill="#c8102e"/><g transform="rotate(-28 246 112)"><circle cx="246" cy="74" r="22" fill="none" stroke="#d39a1c" stroke-width="10"/><rect x="241" y="94" width="10" height="78" fill="#d39a1c"/><rect x="251" y="156" width="16" height="8" fill="#d39a1c"/><rect x="251" y="142" width="11" height="8" fill="#d39a1c"/></g></svg>`,
'audible':`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Headphones resting on an open book"><rect width="320" height="200" fill="#fdf1e3"/><path d="M60 150q50-18 100 0q50-18 100 0v20q-50-18-100 0q-50-18-100 0z" fill="#c59a62"/><path d="M60 146q50-18 100 0v-70q-50-18-100 0z" fill="#fff"/><path d="M160 146q50-18 100 0v-70q-50-18-100 0z" fill="#f6ecdf"/><g stroke="#d9c7b0" stroke-width="3" stroke-linecap="round"><path d="M78 92q36-10 66 0M78 108q36-10 66 0M78 124q36-10 66 0M176 92q36-10 66 0M176 108q36-10 66 0M176 124q36-10 66 0"/></g><path d="M104 96V70a56 56 0 0 1 112 0v26" fill="none" stroke="#2d2015" stroke-width="10" stroke-linecap="round"/><rect x="88" y="84" width="30" height="46" rx="12" fill="#f39c12"/><rect x="202" y="84" width="30" height="46" rx="12" fill="#f39c12"/><rect x="94" y="90" width="10" height="34" rx="5" fill="#ffc66d"/></svg>`,
'idea-stock':`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A chart going up"><rect width="320" height="200" fill="#fff"/><g fill="#efe5d8">${[0,1,2,3,4,5].map(i=>`<rect x="${40+i*42}" y="${150-i*20}" width="28" height="${30+i*20}"/>`).join('')}</g><path d="M40 150L90 128 130 136 176 96 214 104 270 48" fill="none" stroke="#0d5a3f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M252 44l22 0-4 22" fill="none" stroke="#0d5a3f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
'idea-checkers':`<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Hockey sticks and a puck on ice"><rect width="320" height="200" fill="#eef6fb"/><rect x="155" width="10" height="200" fill="#c8102e" opacity=".75"/><rect x="66" width="6" height="200" fill="#2f6fd6" opacity=".5"/><rect x="248" width="6" height="200" fill="#2f6fd6" opacity=".5"/><circle cx="160" cy="100" r="44" fill="none" stroke="#2f6fd6" stroke-width="4" opacity=".5"/><path d="M70 22l78 128q4 8 14 8h34" fill="none" stroke="#2d2015" stroke-width="10" stroke-linecap="round"/><path d="M250 22l-78 128q-4 8-14 8h-34" fill="none" stroke="#7a5233" stroke-width="10" stroke-linecap="round"/><ellipse cx="160" cy="176" rx="26" ry="9" fill="#111"/><rect x="134" y="168" width="52" height="8" fill="#111"/><ellipse cx="160" cy="168" rx="26" ry="9" fill="#333"/></svg>`
};
const grip = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><g fill="currentColor"><circle cx="5.5" cy="3.5" r="1.5"/><circle cx="10.5" cy="3.5" r="1.5"/><circle cx="5.5" cy="8" r="1.5"/><circle cx="10.5" cy="8" r="1.5"/><circle cx="5.5" cy="12.5" r="1.5"/><circle cx="10.5" cy="12.5" r="1.5"/></g></svg>';

/* ---------- data ---------- */
function norm(r) {
  r = r || {}; const arr = a => Array.isArray(a) ? a : [];
  const id = String(r.id || '');
  const pr = (S.prices && S.prices.items && typeof S.prices.items[id] === 'object' && S.prices.items[id]) || {};
  const ph = r.photos && typeof r.photos === 'object' && !Array.isArray(r.photos) ? Object.fromEntries(Object.entries(r.photos).filter(([k, v]) => src(v))) : {};
  return {
    id, photos: ph, title: String(r.title || 'Untitled'), note: String(r.note || ''), pitch: String(r.pitch || ''),
    section: SEC[r.section] ? r.section : 'fun', order: typeof r.sort === 'number' ? r.sort : Number(r.sort) || 0,
    status: ['active', 'suggested', 'dismissed'].includes(r.status) ? r.status : 'active', kind: r.kind === 'fund' ? 'fund' : 'gift',
    goal: r.goal == null ? null : (Number(r.goal) || null), pick: typeof r.pick === 'string' ? r.pick : null,
    options: arr(r.options).filter(o => o && typeof o === 'object').map((o, i) => {
      const oid = String(o.id || 'o' + i), p = pr[oid] && typeof pr[oid] === 'object' && pr[oid].price ? pr[oid] : null;
      return { id: oid, name: String(o.name || ''), price: String(p ? p.price : (o.price || '')), was: String(p ? (p.was || '') : (o.was || '')), url: String(o.url || ''), detail: String(o.detail || '') };
    }),
    specs: arr(r.specs).filter(s => s && typeof s === 'object').map(s => ({ k: String(s.k || ''), v: String(s.v || '') }))
  };
}
const rowOf = it => ({ id: it.id, title: it.title, note: it.note, pitch: it.pitch, section: it.section, sort: it.order, status: it.status, kind: it.kind, goal: it.goal, pick: it.pick, options: it.options.map(({ id, name, price, was, url, detail }) => ({ id, name, price, was, url, detail })), specs: it.specs, photos: rawPhotos(it.id) });
const rawPhotos = id => { const r = S.rows.find(r => String(r.id) === id); return r && r.photos && typeof r.photos === 'object' && !Array.isArray(r.photos) ? { ...r.photos } : {} };
function rebuild() { const o = {}; for (const r of S.rows) { const it = norm(r); if (it.id) o[it.id] = it } S.items = o; if (S.editing && !o[S.editing]) { S.editing = null; S.buf = null } }
const secIdx = k => SECTIONS.findIndex(s => s[0] === k);
const listOf = st => Object.values(S.items).filter(i => i.status === st).sort((a, b) => secIdx(a.section) - secIdx(b.section) || a.order - b.order || a.title.localeCompare(b.title));
const maxSort = sec => Math.max(-1, ...Object.values(S.items).filter(i => i.section === sec && i.status === 'active').map(i => i.order));
const claimsFor = id => S.claims.filter(c => c.item === id);
const total = cl => cl.reduce((s, c) => s + (typeof c.amount === 'number' ? c.amount : 0), 0);
const covered = (it, cl) => it.kind === 'fund' ? (it.goal ? total(cl) >= it.goal : false) : cl.length > 0;
function ago(t) { const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'; return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) }
const normClaim = x => ({ id: String(x.id || ''), item: String(x.item || ''), by: String(x.by || ''), from: String(x.name || '').slice(0, 40), amount: x.amount != null && Number(x.amount) > 0 ? Number(x.amount) : null, at: Date.parse(x.created_at) || 0 });
const normCmt = x => ({ id: String(x.id || ''), item: String(x.item || ''), by: String(x.by || ''), from: String(x.name || '').slice(0, 40), text: String(x.body || '').slice(0, 400), at: Date.parse(x.created_at) || 0 });

let loadSeq = 0;
async function load() {
  if (!sb) return;
  const seq = ++loadSeq, owner = S.owner;
  let res;
  try { res = await Promise.all([sb.from('items').select('*'), ...(owner ? [] : [sb.from('claims').select('*'), sb.from('comments').select('*')])]) }
  catch (e) { if (S.status !== 'ok') { S.status = 'error'; render() } return }
  if (seq !== loadSeq) return;
  if (res[0].error) { if (S.status !== 'ok') { S.status = 'error'; render() } return }
  S.rows = res[0].data || []; rebuild();
  if (!owner) { if (!res[1].error) S.claims = (res[1].data || []).map(normClaim); if (!res[2].error) S.comments = (res[2].data || []).map(normCmt) }
  else { S.claims = []; S.comments = [] }
  S.status = 'ok';
  if (!S.dragging) render();
}
const reload = debounce(load, 250);
let rt = null;
function live() {
  if (!sb || rt) return;
  rt = sb.channel('xmas-' + rid()).on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, reload);
  if (!S.owner) rt.on('postgres_changes', { event: '*', schema: 'public', table: 'claims' }, reload).on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, reload);
  rt.subscribe();
}
async function loadPrices() {
  try {
    const r = await fetch('prices.json?v=' + Math.floor(Date.now() / 60000), { cache: 'no-store' }); if (!r.ok) return;
    const p = await r.json(); if (p && typeof p === 'object' && p.items && typeof p.items === 'object') { S.prices = p; rebuild(); if (!S.dragging) render() }
  } catch (e) { }
}
function pricesLine() { const d = S.prices && Date.parse(S.prices.updated); return d ? `Prices checked ${new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : '' }

/* ---------- who's here ---------- */
async function applySession(sess) {
  const u = sess && sess.user; S.uid = u ? u.id : null; S.anon = !u || !!u.is_anonymous; S.email = (u && u.email) || '';
  let own = false;
  if (u && !u.is_anonymous) { try { const { data } = await sb.rpc('is_owner'); own = data === true } catch (e) { } }
  if (own !== S.owner) { S.owner = own; S.claims = []; S.comments = []; if (rt) { try { sb.removeChannel(rt) } catch (e) { } rt = null } live() }
}
async function ensureUser() {
  if (S.uid) return S.uid;
  const { data, error } = await sb.auth.signInAnonymously();
  if (error || !data || !data.user) throw error || new Error('no user');
  S.uid = data.user.id; S.anon = true; return S.uid;
}

/* ---------- views ---------- */
function view() {
  if (S.view === 'home') return landing();
  if (S.view === 'gate') return bar() + gate();
  return bar() + (S.view === 'niko' ? nikoView() : famView());
}
function bar() { const f = S.view !== 'niko'; return `<header class="bar paper"><div class="wrap"><button class="brand" data-a="home">Niko's Christmas List</button><nav class="seg" aria-label="Views"><button data-a="go-niko" aria-pressed="${!f}">For Niko</button><button data-a="go-fam" aria-pressed="${f}">${lockSm} Not for Niko</button></nav></div></header>` }
function landing() {
  return `<main class="land paper"><div class="wrap"><h1>Niko's Christmas List</h1><p class="lede">Two doors. Pick the one that's true.</p><div class="doors">
<button class="door d1" data-a="go-niko"><span class="hole"></span><span class="hand">To: Niko</span><span class="dt">For Niko</span><span class="ds">The list, the sizes, the links. Pick options, add stuff, drag things around.</span></button>
<button class="door d2" data-a="go-fam"><span class="hole"></span><span class="hand">To: everyone else</span><span class="dt">${lockMd} Not for Niko</span><span class="ds">Claim a gift, chip in, leave a note. Locked so Niko can't peek.</span></button>
</div></div></main>`}
function gate() {
  const st = S.gate; let body;
  if (st === 1) body = `<h2>Hold it right there.</h2><p>This side is where everyone figures out who's getting Niko what.</p><p class="q">Are you Niko?</p><div class="gbtns"><button class="btn white" data-a="g-no">No</button><button class="btn line" data-a="g-yes">Yes, I'm Niko</button></div>`;
  else if (st === 2) body = `<h2>Are you sure you're not Niko?</h2><p>Think carefully. Lying on a Christmas list is how you end up with coal.</p><div class="gbtns"><button class="btn white" data-a="g-sure">I am definitely not Niko</button><button class="btn line" data-a="g-yes">Okay fine, I'm Niko</button></div>`;
  else if (S.owner) body = `<h2>Our records say otherwise.</h2><p>You literally made this page. You are Niko.</p><p>You can have the spoiler-free version: same list, but who's getting what stays hidden.</p><div class="gbtns"><button class="btn white" data-a="g-spoil">Show me the spoiler-free version</button><button class="btn line" data-a="go-niko">Back to my list</button></div>`;
  else body = `<h2>Then who are you?</h2><p>Your name goes on the tag so nobody doubles up. No account, no password.</p><form class="gform" data-f="g-name"><label for="g-name" class="sr">Your name</label><input class="in" id="g-name" autocomplete="given-name" maxlength="40" required placeholder="Mom, Aunt Dee, Grandpa…" value="${esc(S.name)}"><button class="btn white" type="submit">Let me in</button></form>${S.gateErr ? `<p class="gerr" role="alert">${esc(S.gateErr)}</p>` : ''}`;
  return `<main class="gate paper" data-step="${st === 3 && S.owner ? '3o' : st}"><div class="wrap gbox"><div class="lock">${bigLock}</div><div>${body}</div></div></main>`;
}
function statusBlock() {
  const m = { loading: ['Loading the list…', ''], error: ["Can't reach the list right now.", 'Check your connection and reload the page.'], unconfigured: ["The list isn't connected yet.", 'Niko is still setting this up. Check back soon.'] }[S.status] || ['Loading…', ''];
  return `<main class="wrap list"><div class="statusb"><h2>${m[0]}</h2>${m[1] ? `<p>${m[1]}</p>` : ''}</div></main>`;
}
function groups(list, fn, drag) { return SECTIONS.map(([k, l]) => { const g = list.filter(i => i.section === k); return g.length ? `<section class="sec"><h2>${esc(l)}</h2><div class="grid"${drag ? ` data-sec="${k}"` : ''}>${g.map(fn).join('')}</div></section>` : '' }).join('') }
function specs(it, niko) { const sp = it.specs.filter(s => s.v || niko); if (!sp.length) return ''; return `<div class="chips">${sp.map(s => s.v ? `<span class="chip"><b>${esc(s.k)}</b>${esc(s.v)}</span>` : `<span class="chip unset"><b>${esc(s.k)}</b>set this</span>`).join('')}</div>` }
function heroKey(it) { const p = it.photos, pk = it.options.find(o => o.id === it.pick); if (pk && p[pk.id]) return pk.id; if (p._main) return '_main'; const f = it.options.find(o => p[o.id]); return f ? f.id : '' }
function fileIn(iid, k) { return `<input type="file" accept="image/*" class="sr" data-ph="${esc(iid)}|${esc(k)}">` }
function hero(it, edit) {
  const k = heroKey(it), s = k ? src(it.photos[k]) : '';
  if (s) return `<div class="photo"${edit ? ` data-drop="${esc(it.id)}|${esc(k)}"` : ''}><img src="${esc(s)}" alt="${esc(it.title)}" loading="lazy">${edit ? `<label class="pbtn">${fileIn(it.id, k)}Change photo</label>` : ''}</div>`;
  if (ART[it.id]) return `<div class="photo">${ART[it.id]}${edit ? `<label class="pbtn" data-drop="${esc(it.id)}|_main">${fileIn(it.id, '_main')}Add a real photo</label>` : ''}</div>`;
  if (edit) return `<label class="photo none" data-drop="${esc(it.id)}|_main">${fileIn(it.id, '_main')}Add a photo<br>(tap, or drop one here)</label>`;
  return '';
}
function thumb(it, o, edit) {
  const s = src(it.photos[o.id]) || (edit ? src(it.photos._main) : '');
  if (edit) return `<label class="thumb${s ? '' : ' none'}" data-drop="${esc(it.id)}|${esc(o.id)}" title="${s ? 'Change photo' : 'Add photo'}">${fileIn(it.id, o.id)}${s ? `<img src="${esc(s)}" alt="">` : '+ photo'}</label>`;
  return s ? `<span class="thumb"><img src="${esc(s)}" alt="" loading="lazy"></span>` : '';
}
const priceOf = o => `${esc(o.price)}${o.was ? ` <s>${esc(o.was)}</s>` : ''}`;
function optLine(o, it) { const u = safeUrl(o.url), t = it ? thumb(it, o, false) : ''; return `<div class="oline${t ? ' t' : ''}">${t}<div><strong>${esc(o.name)}</strong>${o.detail ? `<small>${esc(o.detail)}</small>` : ''}</div><span class="price">${priceOf(o)}</span>${u ? `<a class="btn sm dark" href="${esc(u)}" target="_blank" rel="noopener">Open link</a>` : ''}</div>` }
function pickFam(it) { const o = it.options, p = o.find(x => x.id === it.pick); if (p) return `<div class="pick"><p class="lbl">Niko's pick</p>${optLine(p)}</div>`; if (!o.length) return ''; return `<div class="pick"><p class="lbl">${o.length > 1 ? 'Any of these work' : 'This one'}</p>${o.map(x => optLine(x, it)).join('')}</div>` }

/* Niko's side */
function signinPanel() {
  if (S.email && !S.anon && !S.owner) return `<div class="panel signin"><p>You're signed in as <b>${esc(S.email)}</b>, which isn't Niko's email.</p><div class="actions"><button class="btn ghost" data-a="signout">Sign out</button></div></div>`;
  if (!S.signin) return '';
  if (S.otpSent) return `<form class="panel signin" data-f="otp"><h2>Check your email</h2><p>We sent a sign-in email to <b>${esc(S.otpSent)}</b>. Tap the link in it on this device, or type the code from it here.</p><div class="row2"><label for="otp" class="sr">Code from the email</label><input class="in" id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Code"><button class="btn" type="submit">Sign in</button></div><button type="button" class="link" data-a="otp-reset">Use a different email</button></form>`;
  return `<form class="panel signin" data-f="signin"><h2>Sign in to edit</h2><p>Only Niko's email can edit the list. No password: we email you a link.</p><div class="row2"><label for="si-email" class="sr">Email</label><input class="in" id="si-email" type="email" autocomplete="email" required placeholder="you@example.com"><button class="btn" type="submit">Email me a link</button></div></form>`;
}
function nikoView() {
  if (S.status !== 'ok') return statusBlock();
  const ro = !S.owner, act = listOf('active'), ideas = ro ? [] : listOf('suggested');
  const undecided = act.filter(i => i.kind !== 'fund' && i.options.length > 1 && !i.pick).length;
  const pl = pricesLine();
  const sub = ro ? "This is where Niko keeps his list. To claim something or coordinate, head to Not for Niko." : `${act.length} on the list · ${undecided} still need a pick${ideas.length ? ` · ${ideas.length} ideas from Claude at the bottom` : ''}`;
  const heroB = `<section class="hero paper"><div class="wrap"><h1>${ro ? "Niko's side of the list" : 'Your list'}</h1><p>${esc(sub)}</p>${!ro ? `<p class="tip">Drag the ${grip} handle to reorder.${pl ? ' ' + esc(pl) + ', every morning.' : ''}</p>` : ''}<div class="row">${ro ? '<button class="btn white" data-a="go-fam">Go to Not for Niko</button>' + (S.signin || (S.email && !S.anon) ? '' : '<button class="link light" data-a="signin-open">I\'m Niko: sign in to edit</button>') : '<button class="btn white" data-a="add-open">Add something</button><button class="link light" data-a="signout">Sign out</button>'}</div></div></section>`;
  let body = ro ? signinPanel() : (S.adding ? addForm() : '');
  if (!act.length) body += `<p class="empty">${ro ? 'Nothing on the list yet.' : 'Nothing on the list yet. Add the first thing.'}</p>`;
  body += groups(act, it => nikoCard(it, ro), !ro);
  if (ideas.length) body += `<section class="sec"><h2>Ideas from Claude</h2><p class="sub">Add the ones you like. Family only sees them once you do.</p><div class="grid">${ideas.map(ideaCard).join('')}</div></section>`;
  return heroB + `<main class="wrap list">${body}</main>`;
}
function nikoCard(it, ro) {
  if (!ro && S.editing === it.id && S.buf) return editCard();
  const id = esc(it.id);
  const tools = ro ? '' : `<span class="tools"><button class="btn sm ghost" data-a="edit" data-id="${id}">Edit</button><button class="handle" data-handle="${id}" aria-label="Drag to reorder ${esc(it.title)}. Arrow keys move it." title="Drag to reorder">${grip}</button></span>`;
  const main = it.kind === 'fund' ? `<p class="fund">${it.goal ? `Goal: <strong>${usd(it.goal)}</strong>` : (ro ? 'Any amount' : 'No amount set yet. Hit Edit to add one.')}</p>${ro ? '' : '<p class="hint">Family can chip in any amount. You won\'t see who.</p>'}` : (ro ? pickFam(it) : optsNiko(it));
  return `<article class="tag"${ro ? '' : ` data-card="${id}"`}><span class="hole"></span><div class="thead"><span class="hand">To: Niko</span>${tools}</div>${hero(it, !ro)}<h3>${esc(it.title)}</h3>${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}${specs(it, !ro)}${main}</article>`;
}
function optsNiko(it) {
  const o = it.options; if (!o.length) return `<p class="hint">No options yet. Hit Edit to add a link or two.</p>`;
  return `<p class="lbl">${o.length > 1 ? (it.pick ? 'Your pick' : 'Pick one') : 'The one'}</p><div class="opts" role="radiogroup" aria-label="Which ${esc(it.title)}">${o.map(x => { const u = safeUrl(x.url); return `<div class="opt" role="radio" tabindex="0" aria-checked="${it.pick === x.id}" data-a="pick" data-id="${esc(it.id)}" data-o="${esc(x.id)}"><span class="radio"></span>${thumb(it, x, true)}<span><strong>${esc(x.name)}</strong>${x.detail ? `<small>${esc(x.detail)}</small>` : ''}</span><span class="pr">${priceOf(x)}${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">View</a>` : ''}</span></div>` }).join('')}</div>`;
}
function ideaCard(it) { const id = esc(it.id); return `<article class="tag idea"><span class="hole"></span><div class="thead"><span class="hand">Claude's idea</span></div>${hero(it, false)}<h3>${esc(it.title)}</h3>${it.pitch ? `<p class="note">${esc(it.pitch)}</p>` : ''}<div class="pick">${it.options.map(x => optLine(x)).join('')}</div><div class="actions"><button class="btn" data-a="approve" data-id="${id}">Add to my list</button><button class="btn ghost" data-a="toss" data-id="${id}">Nah</button></div></article>` }
function addForm() {
  return `<form class="panel" data-f="add"><h2>Add something</h2><div class="fgrid">
<div class="f wide"><label for="a-title">What is it?</label><input class="in" id="a-title" maxlength="80" required placeholder="Hockey tape, black"></div>
<div class="f wide"><label for="a-url">Link (optional)</label><input class="in" id="a-url" type="url" inputmode="url" placeholder="https://…"></div>
<div class="f"><label for="a-price">Price (optional)</label><input class="in" id="a-price" placeholder="$25"></div>
<div class="f"><label for="a-size">Size or details (optional)</label><input class="in" id="a-size" placeholder="Large, 44mm, black…"></div>
<div class="f wide"><label for="a-note">Note for family (optional)</label><input class="in" id="a-note" maxlength="200" placeholder="Anything they should know"></div>
<div class="f"><label for="a-sec">Section</label><select class="in" id="a-sec">${SECTIONS.map(([k, l]) => `<option value="${k}"${k === 'fun' ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
</div><div class="actions"><button class="btn" type="submit">Add to list</button><button class="btn ghost" type="button" data-a="add-open">Cancel</button></div></form>`}
function editCard() {
  const b = S.buf, id = esc(b.id);
  return `<article class="tag" data-card="${id}"><span class="hole"></span><form class="ef" data-f="save" data-id="${id}">
<div><label for="e-title">Name</label><input class="in" id="e-title" data-b="title" maxlength="80" value="${esc(b.title)}"></div>
<div><label for="e-note">Note for family</label><textarea class="in" id="e-note" data-b="note" rows="2" maxlength="300">${esc(b.note)}</textarea></div>
<div><label for="e-sec">Section</label><select class="in" id="e-sec" data-b="section">${SECTIONS.map(([k, l]) => `<option value="${k}"${b.section === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
${b.kind === 'fund' ? `<div><label for="e-goal">Goal in dollars (blank = any amount)</label><input class="in" id="e-goal" data-b="goal" inputmode="decimal" value="${esc(b.goal ?? '')}"></div>` : ''}
<fieldset><legend>Sizes and details</legend>${b.specs.map((s, i) => `<div class="srow"><input class="in" id="e-sk${i}" data-b="specs.${i}.k" placeholder="Size" aria-label="Detail name" value="${esc(s.k)}"><input class="in" id="e-sv${i}" data-b="specs.${i}.v" placeholder="44mm" aria-label="Detail value" value="${esc(s.v)}"><button type="button" class="x" data-a="rm-spec" data-i="${i}" aria-label="Remove detail">×</button></div>`).join('')}<div><button type="button" class="btn sm ghost" data-a="add-spec">Add a detail</button></div></fieldset>
${b.kind === 'fund' ? '' : `<fieldset><legend>Options (family sees your pick, or all of them if you don't pick). Prices also update on their own each morning.</legend>${b.options.map((o, i) => `<div class="orow"><input class="in" id="e-on${i}" data-b="options.${i}.name" placeholder="What it is" aria-label="Option name" value="${esc(o.name)}"><input class="in" id="e-op${i}" data-b="options.${i}.price" placeholder="Price" aria-label="Price" value="${esc(o.price)}"><input class="in" id="e-ow${i}" data-b="options.${i}.was" placeholder="Was" aria-label="Regular price, shown crossed out" value="${esc(o.was || '')}"><button type="button" class="x" data-a="rm-opt" data-i="${i}" aria-label="Remove option">×</button><input class="in full" id="e-ou${i}" data-b="options.${i}.url" type="url" placeholder="https://link" aria-label="Link" value="${esc(o.url)}"><input class="in full" id="e-od${i}" data-b="options.${i}.detail" placeholder="Detail (color, size…)" aria-label="Detail" value="${esc(o.detail)}"></div>`).join('')}<div><button type="button" class="btn sm ghost" data-a="add-opt">Add an option</button></div></fieldset>`}
<div class="actions"><button class="btn" type="submit">Save</button><button type="button" class="btn ghost" data-a="cancel-edit">Cancel</button><button type="button" class="btn ghost danger" data-a="del-item" data-id="${id}">Delete</button></div>
</form></article>`;
}

/* Everyone else's side */
function famView() {
  if (S.status !== 'ok') return statusBlock();
  const act = listOf('active'), sp = S.spoiler;
  const cov = act.filter(i => covered(i, claimsFor(i.id))), n = cov.length, m = act.length, pct = m ? Math.round(n / m * 100) : 0;
  const heroB = sp ? `<section class="hero paper"><div class="wrap"><h1>Nice try, Niko.</h1><p>Spoiler-free mode. This is what family sees, minus who's getting what.</p><div class="row"><button class="btn white" data-a="go-niko">Back to my list</button></div></div></section>`
    : `<section class="hero paper"><div class="wrap"><h1>Hi, ${esc(S.name || 'friend')}.</h1><p>${n} of ${m} covered. Claim something so nobody doubles up.</p><div class="meter big" role="img" aria-label="${n} of ${m} covered"><i style="width:${pct}%"></i></div><div class="row"><button class="link" data-a="rename">Not ${esc(S.name || 'you')}? Switch</button></div></div></section>`;
  let list = act;
  if (!sp) { if (S.filter === 'open') list = act.filter(i => !cov.includes(i)); else if (S.filter === 'done') list = cov }
  const tabs = sp ? '' : `<div class="filters" role="tablist" aria-label="Filter">${[['open', 'Still needed', m - n], ['done', 'Covered', n], ['all', 'Everything', m]].map(([k, l, c]) => `<button role="tab" aria-selected="${S.filter === k}" data-a="filter" data-v="${k}">${l}<span>${c}</span></button>`).join('')}</div>`;
  const body = list.length ? groups(list, famCard) : `<p class="empty">${!m ? "Niko hasn't put anything on the list yet. Classic." : S.filter === 'open' ? 'Everything is covered. Christmas is saved.' : 'Nothing covered yet. Be the hero.'}</p>`;
  return heroB + `<main class="wrap list">${tabs}${body}</main>`;
}
function famCard(it) {
  const sp = S.spoiler, cl = sp ? [] : claimsFor(it.id), mine = S.uid ? cl.find(c => c.by === S.uid) : null, cov = !sp && covered(it, cl), id = esc(it.id);
  const names = cl.map(c => c.from || 'Someone').join(' & ');
  let main, acts;
  if (it.kind === 'fund') {
    const t = total(cl), g = it.goal;
    main = sp ? `<p class="fund"><strong>${g ? usd(g) : 'Any amount'}</strong>${g ? ' goal' : ''}</p>`
      : `<p class="fund"><strong>${usd(t)}</strong> ${g ? `of ${usd(g)}` : 'so far'}</p>${g ? `<div class="meter" role="img" aria-label="${usd(t)} of ${usd(g)}"><i style="width:${Math.min(100, Math.round(t / g * 100))}%"></i></div>` : ''}${cl.length ? `<p class="who">${cl.map(c => `${esc(c.from || 'Someone')} ${usd(c.amount || 0)}`).join(' · ')}</p>` : ''}`;
    acts = sp ? '<span class="mute">Hands off, Niko.</span>' : `<form class="chipf" data-f="chip" data-id="${id}"><label class="sr" for="amt-${id}">Amount in dollars</label><input class="in" id="amt-${id}" inputmode="decimal" placeholder="$ amount" value="${mine && mine.amount ? esc(mine.amount) : ''}"><button class="btn" type="submit">${mine ? 'Update' : 'Chip in'}</button>${mine ? `<button type="button" class="link" data-a="unclaim" data-id="${id}">Remove mine</button>` : ''}</form>`;
  } else {
    main = pickFam(it);
    acts = sp ? '<span class="mute">Hands off, Niko.</span>' : mine ? `<span class="mute">You've got this one.</span><button class="btn sm ghost" data-a="unclaim" data-id="${id}">Unclaim</button>` : cov ? `<span class="mute">Taken. Comment if you want to go in on it.</span>` : `<button class="btn" data-a="claim" data-id="${id}">I'll get this</button>`;
  }
  const sig = sp ? '?' : it.kind === 'fund' ? '' : names;
  const cms = sp ? [] : S.comments.filter(c => c.item === it.id).sort((a, b) => a.at - b.at);
  const cmts = sp ? '' : `<div class="cmts">${cms.map(c => `<div class="cmt"><div class="cmeta"><b>${esc(c.from || 'Someone')}</b><time>${ago(c.at)}</time>${S.uid && c.by === S.uid ? `<button class="link sm" data-a="cdel" data-cid="${esc(c.id)}">Delete</button>` : ''}</div><p>${esc(c.text)}</p></div>`).join('')}<form class="cform" data-f="cmt" data-id="${id}"><label class="sr" for="c-${id}">Comment on ${esc(it.title)}</label><input class="in" id="c-${id}" maxlength="400" placeholder="${cms.length ? 'Reply…' : 'Leave a note. Want to split it?'}"><button class="btn sm dark" type="submit">Post</button></form></div>`;
  return `<article class="tag"><span class="hole"></span><div class="thead"><span class="hand">To: Niko</span>${sp ? '' : `<span class="pill${cov ? ' ok' : ''}">${cov ? 'Covered' : 'Still needed'}</span>`}</div>${hero(it, false)}<h3>${esc(it.title)}</h3>${it.note ? `<p class="note"><b>Niko:</b> ${esc(it.note)}</p>` : ''}${specs(it, false)}${main}<div class="from"><span class="hand">From:</span><span class="sig hand">${esc(sig)}</span><div class="acts">${acts}</div></div>${cmts}</article>`;
}

/* ---------- render, keeping what people are typing ---------- */
function render() {
  if (S.dragging) return;
  const a = document.activeElement, aid = a && a.id; let s1 = null, s2 = null; try { s1 = a.selectionStart; s2 = a.selectionEnd } catch (e) { }
  const hid = a && a.dataset && a.dataset.handle;
  app.querySelectorAll('input[id],textarea[id],select[id]').forEach(el => { if (el.dataset.b) return; if (el.tagName === 'SELECT' || el.value !== el.defaultValue) S.drafts[el.id] = el.value; else delete S.drafts[el.id] });
  app.innerHTML = view();
  for (const [k, v] of Object.entries(S.drafts)) { const el = document.getElementById(k); if (el && el.value !== v) el.value = v }
  if (aid) { const el = document.getElementById(aid); if (el && app.contains(el)) { el.focus({ preventScroll: true }); try { if (s1 != null) el.setSelectionRange(s1, s2) } catch (e) { } } }
  else if (hid) { const el = app.querySelector(`[data-handle="${CSS.escape(hid)}"]`); if (el) el.focus({ preventScroll: true }) }
}
function clearInputs(ids) { ids.forEach(k => { const el = document.getElementById(k); if (el) el.value = el.tagName === 'SELECT' ? el.options[0].value : ''; delete S.drafts[k] }) }
let tt; function toast(msg, undo) { toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button class="link" id="undo" style="color:inherit">Undo</button>' : ''}`; toastEl.classList.add('on'); if (undo) document.getElementById('undo').onclick = () => { toastEl.classList.remove('on'); undo() }; clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), undo ? 6000 : 3200) }

function route() {
  const h = location.hash.replace('#', '');
  if (h === 'for-niko') S.view = 'niko';
  else { if (S.owner ? S.spoiler : !!S.name) S.view = 'fam'; else { if (S.view !== 'gate') { S.gate = 1; S.gateErr = '' } S.view = 'gate' } }
  render();
}
function go(v) { const h = HASH[v] ?? ''; if (location.hash.replace('#', '') === h) { route() } else { location.hash = h } window.scrollTo(0, 0) }
addEventListener('hashchange', route);

/* ---------- writes ---------- */
async function w(fn, msg) {
  if (!sb) { toast("The list isn't connected yet."); return false }
  try { const r = await fn(); if (r && r.error) throw r.error; if (msg) toast(msg); reload(); return true }
  catch (e) { console.warn(e); const m = String(e && (e.message || e.code) || ''); toast(/rate|limit|429/i.test(m) ? 'Too many tries. Wait a minute and try again.' : /row-level|permission|42501/i.test(m) ? "You can't change that one." : "That didn't save. Try again."); return false }
}
function setPath(o, p, v) { const k = p.split('.'); let t = o; for (let i = 0; i < k.length - 1; i++) { t = t[k[i]]; if (!t) return } t[k[k.length - 1]] = v }
function needName() { if (S.name) return false; S.view = 'gate'; S.gate = 3; render(); return true }
const items = () => sb.from('items');

async function act(a, b) {
  const id = b.dataset.id, it = id ? S.items[id] : null;
  switch (a) {
    case 'home': return go('fam');
    case 'go-niko': return go('niko');
    case 'go-fam': return go('fam');
    case 'g-no': S.gate = 2; return render();
    case 'g-sure': S.gate = 3; S.gateErr = ''; return render();
    case 'g-yes': toast('Then this side is off limits. Back you go.'); return go('niko');
    case 'g-spoil': S.spoiler = true; return go('fam');
    case 'rename': S.name = ''; store.del('nn_name'); S.gate = 3; S.gateErr = ''; S.view = 'gate'; return render();
    case 'filter': S.filter = b.dataset.v; return render();
    case 'claim': if (!it || needName()) return; return w(async () => { const uid = await ensureUser(); return sb.from('claims').upsert({ item: id, by: uid, name: S.name, amount: null }, { onConflict: 'item,by' }) }, "It's yours. Niko will never know.");
    case 'unclaim': if (!S.uid) return; return w(() => sb.from('claims').delete().eq('item', id).eq('by', S.uid), 'Removed.');
    case 'cdel': return w(() => sb.from('comments').delete().eq('id', b.dataset.cid), 'Comment deleted.');
    case 'pick': if (!it || !S.owner) return; { const o = b.dataset.o; return w(() => items().update({ pick: it.pick === o ? null : o }).eq('id', id)) }
    case 'edit': if (!it) return; S.editing = id; S.buf = JSON.parse(JSON.stringify(it)); S.adding = false; render(); document.getElementById('e-title')?.focus(); return;
    case 'cancel-edit': S.editing = null; S.buf = null; return render();
    case 'add-spec': S.buf.specs.push({ k: '', v: '' }); return render();
    case 'rm-spec': S.buf.specs.splice(+b.dataset.i, 1); return render();
    case 'add-opt': S.buf.options.push({ id: 'o' + rid(), name: '', price: '', was: '', url: '', detail: '' }); return render();
    case 'rm-opt': S.buf.options.splice(+b.dataset.i, 1); return render();
    case 'del-item': { if (!it) return; const row = rowOf(it); S.editing = null; S.buf = null; render(); if (await w(() => items().delete().eq('id', id))) toast(`Deleted "${it.title}".`, () => w(() => items().insert(row), 'Restored.')); return }
    case 'approve': if (!it) return; return w(() => items().update({ status: 'active', sort: maxSort(it.section) + 1 }).eq('id', id), 'Added to your list.');
    case 'toss': if (!it) return; if (await w(() => items().update({ status: 'dismissed' }).eq('id', id))) toast('Tossed.', () => w(() => items().update({ status: 'suggested' }).eq('id', id))); return;
    case 'add-open': S.adding = !S.adding; S.editing = null; S.buf = null; render(); if (S.adding) document.getElementById('a-title')?.focus(); return;
    case 'signin-open': S.signin = true; render(); document.getElementById('si-email')?.focus(); return;
    case 'otp-reset': S.otpSent = ''; render(); return;
    case 'signout': if (sb) { await sb.auth.signOut(); S.signin = false; S.otpSent = '' } return;
  }
}
async function onSubmit(f) {
  const k = f.dataset.f, id = f.dataset.id;
  if (k === 'g-name') {
    const v = (document.getElementById('g-name').value || '').trim().slice(0, 40); if (!v) return;
    if (/^nik(o|olas|olai)?\.?$/i.test(v)) { S.gateErr = 'Nice try, Niko.'; return render() }
    S.name = v; store.set('nn_name', v); S.gateErr = ''; clearInputs(['g-name']); return go('fam');
  }
  if (k === 'cmt') {
    const el = document.getElementById('c-' + id), t = (el && el.value || '').trim(); if (!t || needName()) return;
    clearInputs(['c-' + id]);
    if (!await w(async () => { const uid = await ensureUser(); return sb.from('comments').insert({ item: id, by: uid, name: S.name, body: t.slice(0, 400) }) })) { const e2 = document.getElementById('c-' + id); if (e2) e2.value = t }
    return;
  }
  if (k === 'chip') {
    if (needName()) return; const el = document.getElementById('amt-' + id), n = num(el && el.value);
    if (!n || n <= 0) { toast('Enter an amount.'); return }
    if (await w(async () => { const uid = await ensureUser(); return sb.from('claims').upsert({ item: id, by: uid, name: S.name, amount: Math.round(n * 100) / 100 }, { onConflict: 'item,by' }) }, `You're in for ${usd(n)}.`)) delete S.drafts['amt-' + id];
    return;
  }
  if (k === 'signin') {
    const email = (document.getElementById('si-email').value || '').trim(); if (!email || !sb) return;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname + '?niko=1', shouldCreateUser: true } });
    if (error) { toast(/rate|limit|429/i.test(String(error.message)) ? 'Too many emails. Wait a bit and try again.' : "Couldn't send the email. Try again."); return }
    S.otpSent = email; clearInputs(['si-email']); return render();
  }
  if (k === 'otp') {
    const token = (document.getElementById('otp').value || '').replace(/\s/g, ''); if (!token || !sb) return;
    const { error } = await sb.auth.verifyOtp({ email: S.otpSent, token, type: 'email' });
    if (error) { toast("That code didn't work. Try the newest email."); return }
    S.signin = false; S.otpSent = ''; clearInputs(['otp']); return;
  }
  if (k === 'save') return saveEdit();
  if (k === 'add') return addItem();
}
async function saveEdit() {
  const b = S.buf; if (!b) return; const t = String(b.title || '').trim(); if (!t) { toast('Give it a name.'); return }
  const badLink = b.options.some(o => String(o.url || '').trim() && !safeUrl(o.url));
  const options = b.options.map(o => ({ id: String(o.id || 'o' + rid()), name: String(o.name || '').trim(), price: String(o.price || '').trim(), was: String(o.was || '').trim(), url: safeUrl(o.url), detail: String(o.detail || '').trim() })).filter(o => o.name || o.url).map(o => ({ ...o, name: o.name || 'This one' }));
  const specs = b.specs.map(s => ({ k: String(s.k || '').trim(), v: String(s.v || '').trim() })).filter(s => s.k);
  const pick = options.some(o => o.id === b.pick) ? b.pick : (options.length === 1 ? options[0].id : null);
  const section = SEC[b.section] ? b.section : 'fun';
  const patch = { title: t, note: String(b.note || '').trim(), section, options, specs, pick, goal: b.kind === 'fund' ? num(b.goal) : null };
  if (S.items[b.id] && S.items[b.id].section !== section) patch.sort = maxSort(section) + 1;
  if (await w(() => items().update(patch).eq('id', b.id), badLink ? 'Saved. A link was skipped: links need to start with https://' : 'Saved.')) { S.editing = null; S.buf = null; render() }
}
async function addItem() {
  const g = k => (document.getElementById(k)?.value || '').trim(); const t = g('a-title'); if (!t) { toast('Give it a name.'); return }
  const url = g('a-url'), u = safeUrl(url), price = g('a-price'), size = g('a-size'), note = g('a-note'), sec = SEC[g('a-sec')] ? g('a-sec') : 'fun';
  const options = (u || price) ? [{ id: 'o1', name: t, price, was: '', url: u, detail: '' }] : [];
  const id = (t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item') + '-' + rid();
  const row = { id, title: t, note, pitch: '', section: sec, sort: maxSort(sec) + 1, status: 'active', kind: 'gift', goal: null, pick: options.length ? 'o1' : null, options, specs: size ? [{ k: 'Size', v: size }] : [], photos: {} };
  if (await w(() => items().insert(row), url && !u ? 'Added. The link was skipped: it needs to start with https://' : 'Added.')) { clearInputs(['a-title', 'a-url', 'a-price', 'a-size', 'a-note', 'a-sec']); S.adding = false; render() }
}

/* ---------- drag to reorder (mouse and touch), arrow keys as a backup ---------- */
let D = null;
const multiCol = grid => getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length > 1;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest && e.target.closest('.handle'); if (!h || !S.owner || (e.button && e.button > 0)) return;
  const card = h.closest('[data-card]'); if (!card || !card.parentElement.matches('.grid[data-sec]')) return;
  e.preventDefault();
  const r = card.getBoundingClientRect();
  const ghost = card.cloneNode(true); ghost.classList.add('ghost'); ghost.removeAttribute('data-card'); ghost.style.width = r.width + 'px'; ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px'; ghost.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ghost); card.classList.add('dragging'); document.body.classList.add('is-dragging');
  D = { card, ghost, dx: e.clientX - r.left, dy: e.clientY - r.top, pid: e.pointerId, moved: false, x: e.clientX, y: e.clientY };
  S.dragging = true;
  try { h.setPointerCapture(e.pointerId) } catch (_) { }
  scrollLoop();
});
function scrollLoop() { if (!D) return; const edge = 80; if (D.y < edge) scrollBy(0, -Math.ceil((edge - D.y) / 5)); else if (D.y > innerHeight - edge) scrollBy(0, Math.ceil((D.y - (innerHeight - edge)) / 5)); place(); requestAnimationFrame(scrollLoop) }
function place() {
  if (!D) return;
  D.ghost.style.left = (D.x - D.dx) + 'px'; D.ghost.style.top = (D.y - D.dy) + 'px';
  D.ghost.style.visibility = 'hidden'; const el = document.elementFromPoint(D.x, D.y); D.ghost.style.visibility = '';
  if (!el) return;
  const over = el.closest('[data-card]'), grid = el.closest('.grid[data-sec]');
  if (over && over !== D.card && over.parentElement.matches('.grid[data-sec]')) {
    const rr = over.getBoundingClientRect(), g = over.parentElement;
    const after = multiCol(g) ? D.x > rr.left + rr.width / 2 : D.y > rr.top + rr.height / 2;
    const ref = after ? over.nextSibling : over;
    if (ref !== D.card && D.card.nextSibling !== ref) g.insertBefore(D.card, ref);
  } else if (grid && !over && !grid.contains(D.card)) grid.appendChild(D.card);
}
document.addEventListener('pointermove', e => { if (!D || e.pointerId !== D.pid) return; e.preventDefault(); D.moved = true; D.x = e.clientX; D.y = e.clientY; place() }, { passive: false });
async function endDrag(e) {
  if (!D || (e && e.pointerId !== D.pid)) return;
  const d = D; D = null; d.ghost.remove(); d.card.classList.remove('dragging'); document.body.classList.remove('is-dragging'); S.dragging = false;
  if (!d.moved) { render(); return }
  await saveOrder();
}
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
async function saveOrder() {
  const changes = [];
  document.querySelectorAll('.grid[data-sec]').forEach(g => {
    const sec = g.dataset.sec;
    [...g.children].filter(c => c.dataset && c.dataset.card).forEach((c, i) => { const it = S.items[c.dataset.card]; if (it && (it.order !== i || it.section !== sec)) changes.push({ id: it.id, sort: i, section: sec }) });
  });
  for (const c of changes) { const r = S.rows.find(r => String(r.id) === c.id); if (r) { r.sort = c.sort; r.section = c.section } }
  rebuild(); render();
  if (!changes.length) return;
  const res = await Promise.all(changes.map(c => items().update({ sort: c.sort, section: c.section }).eq('id', c.id)));
  if (res.some(r => r && r.error)) { toast("The new order didn't save. Try again."); load() } else toast('Order saved.');
}
document.addEventListener('keydown', e => {
  const h = e.target.closest && e.target.closest('.handle');
  if (h && S.owner && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    e.preventDefault(); const card = h.closest('[data-card]'), g = card && card.parentElement; if (!g || !g.matches('.grid[data-sec]')) return;
    const back = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
    const sib = back ? card.previousElementSibling : card.nextElementSibling; if (!sib) return;
    g.insertBefore(card, back ? sib : sib.nextSibling); h.focus(); saveOrder(); return;
  }
  const b = e.target.closest && e.target.closest('.opt[role=radio]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act('pick', b) }
});

/* ---------- photos: tap a slot or drop an image on it; trimmed, shrunk, stored ---------- */
let pq = Promise.resolve();
const enqueue = (iid, k, f) => { pq = pq.then(() => uploadPhoto(iid, k, f)).catch(() => { }) };
async function prep(file) {
  const bmp = await createImageBitmap(file), W = bmp.width, H = bmp.height;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, r0 = d[0], g0 = d[1], b0 = d[2];
  const bg = i => Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) < 36;
  const rowBg = y => { for (let q = 0; q < W; q += 2) if (!bg((y * W + q) * 4)) return false; return true };
  const colBg = q => { for (let y = 0; y < H; y += 2) if (!bg((y * W + q) * 4)) return false; return true };
  let t = 0, b = H - 1, l = 0, r = W - 1;
  while (t < b && rowBg(t)) t++; while (b > t && rowBg(b)) b--; while (l < r && colBg(l)) l++; while (r > l && colBg(r)) r--;
  let cw = r - l + 1, ch = b - t + 1; if (cw < 24 || ch < 24) { l = 0; t = 0; cw = W; ch = H }
  const pad = Math.round(Math.max(cw, ch) * .04), sc = Math.min(1, 900 / (Math.max(cw, ch) + 2 * pad));
  const o = document.createElement('canvas'); o.width = Math.round((cw + 2 * pad) * sc); o.height = Math.round((ch + 2 * pad) * sc);
  const ox = o.getContext('2d'); ox.fillStyle = `rgb(${r0},${g0},${b0})`; ox.fillRect(0, 0, o.width, o.height); ox.drawImage(c, l, t, cw, ch, pad * sc, pad * sc, cw * sc, ch * sc);
  return await new Promise(res => o.toBlob(bl => res(bl || file), 'image/jpeg', .86));
}
async function uploadPhoto(iid, k, file) {
  if (!sb || !S.owner) { toast('Only Niko can change photos.'); return }
  if (!file || !/^image\//.test(file.type)) { toast("That file isn't an image."); return }
  if (!S.items[iid]) return;
  toast('Adding photo…');
  let blob = file; try { blob = await prep(file) } catch (e) { }
  const path = `${iid.replace(/[^a-z0-9-]/gi, '')}-${Date.now()}.jpg`;
  const up = await sb.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
  if (up.error) { toast("That photo didn't upload. Try another."); return }
  const url = sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
  if (!src(url)) { toast("That photo didn't upload. Try another."); return }
  await w(() => items().update({ photos: { ...rawPhotos(iid), [k]: url } }).eq('id', iid), 'Photo added.');
}
document.addEventListener('change', e => { const t = e.target; if (t.matches && t.matches('input[type=file][data-ph]')) { const f = t.files && t.files[0]; if (f) { const [iid, k] = t.dataset.ph.split('|'); enqueue(iid, k, f) } t.value = '' } });
document.addEventListener('dragover', e => { const z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); document.querySelectorAll('.drag').forEach(n => n !== z && n.classList.remove('drag')); z.classList.add('drag') });
document.addEventListener('dragleave', e => { const z = e.target.closest && e.target.closest('[data-drop]'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('drag') });
document.addEventListener('drop', e => { const z = e.target.closest && e.target.closest('[data-drop]'); if (!z) return; e.preventDefault(); document.querySelectorAll('.drag').forEach(n => n.classList.remove('drag')); const f = [...((e.dataTransfer && e.dataTransfer.files) || [])].find(f => /^image\//.test(f.type)); if (f) { const [iid, k] = z.dataset.drop.split('|'); enqueue(iid, k, f) } });

document.addEventListener('click', e => { if (e.target.closest('a,label')) return; const b = e.target.closest('[data-a]'); if (!b || b.disabled || !app.contains(b)) return; act(b.dataset.a, b) });
const bind = e => { const p = e.target.dataset && e.target.dataset.b; if (p && S.buf) setPath(S.buf, p, e.target.value) };
document.addEventListener('input', bind); document.addEventListener('change', bind);
document.addEventListener('submit', e => { e.preventDefault(); onSubmit(e.target) });

/* ---------- boot ---------- */
async function boot() {
  route();
  loadPrices();
  if (!sb) { S.status = 'unconfigured'; return render() }
  const q = new URLSearchParams(location.search);
  try { const { data } = await sb.auth.getSession(); await applySession(data && data.session) } catch (e) { }
  if (q.has('niko') || q.has('code')) history.replaceState(null, '', location.pathname + '#for-niko');
  sb.auth.onAuthStateChange((ev, sess) => { if (ev === 'INITIAL_SESSION') return; setTimeout(async () => { await applySession(sess); route(); load() }, 0) });
  live();
  await load();
  route();
  setInterval(() => { if (document.visibilityState === 'visible') { load(); } }, 30000);
  setInterval(() => { if (document.visibilityState === 'visible') loadPrices() }, 30 * 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') load() });
}
boot();
