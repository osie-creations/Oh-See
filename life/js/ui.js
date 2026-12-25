/* Shared pieces: icons, sheets, forms, toasts and the comic burst you get for finishing something. */
import { esc, settings } from './core.js';
import { sfx } from './sfx.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches || settings().calm;

const P = {
  privacy: 'M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6zM9 12l2 2 4-4', subs: 'M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5',
  home: 'M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6', todo: 'M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M13 6h8M13 13h8M13 20h8', kitchen: 'M7 3v7a3 3 0 006 0V3M10 3v18M17 3c-2 2-2 7 0 9v9', cycle: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z',
  people: 'M8 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 2-7 6-7s6 3 6 7M16 4a4 4 0 010 7M17 14c3 0 5 3 5 7', birthdays: 'M4 21V12h16v9M4 16c2 2 4-1 6 0s4-2 6 0 3 0 4 0M8 12V8M12 12V8M16 12V8M8 5V4M12 5V4M16 5V4', travel: 'M3 13l18-9-6 17-4-7-8-1z', music: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z',
  books: 'M4 4h5v17H4zM9 4h5v17H9zM15 5l5-1 2 16-5 1z', articles: 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5', bible: 'M5 3h13a2 2 0 012 2v16H7a2 2 0 01-2-2zM12 7v8M9 10h6', money: 'M12 3v18M17 7c-1-2-9-3-9 1s9 3 9 7-8 3-10 1', marketing: 'M3 10v5h4l9 5V5l-9 5zM20 9v7',
  calendar: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5M8 15h2M14 15h2M8 18h2', lang: 'M3 4h12v9H9l-4 4v-4H3zM18 9h3v9h-2v3l-3-3h-5v-1M6.500 7h5M6.500 10h3', speak: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11', sand: 'M6 3h12M6 21h12M7.500 3c0 5 9 5.500 9 9s-9 4-9 9M16.500 3c0 5-9 5.500-9 9s9 4 9 9', star: 'M12 3l2.7 5.7 6.300.8-4.600 4.300 1.200 6.200-5.600-3-5.600 3 1.200-6.200L3 9.500l6.300-.8z',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', down: 'M12 3v12M6 11l6 6 6-6M4 21h16', off: 'M8 6a6 6 0 0110 5v4M6 11v6l-2 2h14M10 21h4M3 3l18 18', chart: 'M4 20V10M10 20V4M16 20v-8M21 20H3', plus: 'M12 4v16M4 12h16', x: 'M5 5l14 14M19 5L5 19', check: 'M4 13l5 5L20 6', back: 'M15 4l-8 8 8 8', next: 'M9 4l8 8-8 8', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3', bolt: 'M13 2L4 14h7l-1 8 10-13h-7z', scan: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 8v8M11 8v8M14 8v8M17 8v8', phone: 'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 2-2 2-3 2C10 21 3 13 3 6c0-1 0-3 2-3z', chat: 'M3 4h18v13H10l-5 4v-4H3z', cal: 'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5', gift: 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C9 9 6 7 8 5s4 1 4 4c0-3 2-6 4-4s-1 4-4 4z', spark: 'M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z', map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15', timer: 'M12 22a8 8 0 100-16 8 8 0 000 16zM12 10v4l3 2M9 2h6', play: 'M7 4l13 8-13 8z', brain: 'M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 1V6a2 2 0 00-3-2zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', bell: 'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4', link: 'M10 14a4 4 0 006 0l4-4a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-4 4a4 4 0 006 6l1-1', card: 'M3 5h18v14H3zM14 9h4v4h-4zM6 10h5M6 14h5', edit: 'M4 20l1-5L16 4l4 4L9 19z', water: 'M7 3h10l-1 18H8zM7.500 10h9'
};
/* the settings gear is a chunky cartoon one: ink outline, a shine, a shadow */
const GEAR = 'M40.8 21.4L41.9 9.8L58.1 9.8L59.2 21.4L66.6 25.0L76.3 18.6L86.5 31.3L78.0 39.3L79.9 47.4L91.0 51.0L87.4 66.9L75.8 65.3L70.6 71.8L74.8 82.7L60.1 89.7L54.2 79.7L45.8 79.7L39.9 89.7L25.2 82.7L29.4 71.8L24.2 65.3L12.6 66.9L9.0 51.0L20.1 47.4L22.0 39.3L13.5 31.3L23.7 18.6L33.4 25.0Z';
export const gear = (c = 'i') => `<svg class="${c}" viewBox="0 0 106 108" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round"><path d="${GEAR}" transform="translate(5 7)" fill="#160a2c" stroke="#160a2c" stroke-width="17"/><path d="${GEAR}" fill="#160a2c" stroke="#160a2c" stroke-width="17"/><path d="${GEAR}" fill="#2bcdf0" stroke="#2bcdf0" stroke-width="6"/><path d="M28 47A23 23 0 0 1 43 29" fill="none" stroke="#fff" stroke-width="7"/><circle cx="50" cy="50" r="12.5" fill="#ffe23d" stroke="#160a2c" stroke-width="7"/></g></svg>`;
export const ico = (n, c = '') => n === 'gear' ? gear('i ' + c) : `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.spark}"/></svg>`;

/* ---------- toast with undo ---------- */
let tt = 0;
export function toast(msg, undo) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button class="bt sm" type="button">Undo</button>' : ''}`; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, undo ? 7000 : 4000);
  if (undo) $('button', t).onclick = () => { undo(); t.hidden = true; };
}
export const oops = e => toast(e?.message || String(e));

/* ---------- finishing something should feel like something ---------- */
const WORDS = ['POW!', 'DONE!', 'BOOM!', 'YES!', 'ZAP!', 'NAILED IT!', 'KA-CHING!', 'WHAM!'];
let wi = 0;
export function burst(el, word) {
  sfx(/SWEEP|END!|GO!|TIME/.test(word || '') ? 'win' : 'pop'); if (navigator.vibrate) navigator.vibrate(12); const r = el?.getBoundingClientRect?.() || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const b = document.createElement('div'); b.className = 'burst'; b.style.left = Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2)) + 'px'; b.style.top = Math.max(80, r.top + r.height / 2) + 'px';
  const pts = [...Array(28)].map((_, i) => { const a = i / 28 * 6.283, k = i % 2 ? 62 : 92 + (i * 37 % 17); return (100 + Math.cos(a) * k * 1.05).toFixed(0) + ',' + (100 + Math.sin(a) * k * .8).toFixed(0); }).join(' ');
  b.innerHTML = `<svg viewBox="-10 -10 220 220"><polygon points="${pts}" transform="translate(6 7)" fill="#160a2c"/><polygon points="${pts}" fill="var(--hi)" stroke="#160a2c" stroke-width="5" stroke-linejoin="round"/></svg><b>${esc(word || WORDS[wi++ % WORDS.length])}</b>`;
  document.body.append(b); setTimeout(() => b.remove(), calm() ? 700 : 900);
}

/* ---------- sheets ---------- */
let closer = null, lastFocus = null, bye = 0;
export function sheet(title, html, o = {}) {
  const d = $('#sheet'); if (bye) { clearTimeout(bye); bye = 0; d.classList.remove('bye'); } if (!d.open) lastFocus = document.activeElement; closer?.(); closer = o.onClose || null;
  d.innerHTML = `<div class="sh ${o.wide ? 'wide' : ''}"><header><h2>${esc(title)}</h2><button class="ib" type="button" data-close aria-label="Close">${ico('x')}</button></header><div class="sb">${html}</div></div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; $('.sb', d).scrollTop = 0; return $('.sb', d);
}
export function closeSheet() { const d = $('#sheet'); if (!d.open || bye) return; if (calm()) return d.close(); d.classList.add('bye'); bye = setTimeout(() => { bye = 0; d.classList.remove('bye'); d.close(); }, 170); }
export function bindSheet() {
  const d = $('#sheet'); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) closeSheet(); });
  d.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
  d.addEventListener('close', () => { const c = closer; closer = null; c?.(); d.innerHTML = ''; lastFocus?.focus?.({ preventScroll: true }); });
}

/* ---------- one form builder for everything ----------
   fields: { k, l, t: text|area|date|time|num|sel|chips|one|on|file, o: options, p: placeholder, h: hint, req } */
export function field(f, v) {
  const id = 'f-' + f.k, L = `<label for="${id}">${esc(f.l)}</label>`, H = f.h ? `<small>${esc(f.h)}</small>` : '', opt = x => Array.isArray(x) ? x : [x, x];
  if (f.t === 'area') return `<div class="fl">${L}<textarea id="${id}" rows="${f.rows || 4}" placeholder="${esc(f.p || '')}">${esc(v ?? '')}</textarea>${H}</div>`;
  if (f.t === 'sel') return `<div class="fl">${L}<select id="${id}">${f.o.map(opt).map(([a, b]) => `<option value="${esc(a)}" ${String(v ?? '') === String(a) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>${H}</div>`;
  if (f.t === 'chips' || f.t === 'one') { const on = [].concat(v ?? []).map(String); return `<fieldset class="fl" id="${id}" data-kind="${f.t}"><legend>${esc(f.l)}</legend><div class="chips">${f.o.map(opt).map(([a, b]) => `<button type="button" class="chip" data-v="${esc(a)}" aria-pressed="${on.includes(String(a))}">${esc(b)}</button>`).join('')}</div>${H}</fieldset>`; }
  if (f.t === 'on') return `<label class="sw"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}><i></i><span>${esc(f.l)}${H}</span></label>`;
  if (f.t === 'file') return `<div class="fl">${L}<input type="file" id="${id}" accept="${f.accept || '*'}">${H}</div>`;
  const ty = { date: 'date', time: 'time', num: 'number', email: 'email', tel: 'tel', url: 'url', password: 'password' }[f.t] || 'text';
  return `<div class="fl">${L}<input id="${id}" type="${ty}" ${ty === 'number' ? 'step="any" inputmode="decimal"' : ''} value="${esc(v ?? '')}" placeholder="${esc(f.p || '')}" ${f.ac ? `autocomplete="${f.ac}"` : 'autocomplete="off"'}>${H}</div>`;
}
export function read(fields, root = $('#sheet')) {
  const o = {}; for (const f of fields) { const e = $('#f-' + f.k, root); if (!e) continue;
    o[f.k] = f.t === 'chips' ? $$('[aria-pressed=true]', e).map(b => b.dataset.v) : f.t === 'one' ? $('[aria-pressed=true]', e)?.dataset.v ?? '' : f.t === 'on' ? e.checked : f.t === 'file' ? e.files[0] || null : f.t === 'num' ? (e.value === '' ? null : +e.value) : e.value.trim(); }
  return o;
}
export function form(title, fields, vals, save, o = {}) {
  const b = sheet(title, `<form novalidate>${o.top || ''}${fields.map(f => field(f, vals?.[f.k])).join('')}<p class="err" role="alert" hidden></p><div class="row end">${o.del ? `<button type="button" class="bt ghost" data-del>${ico('trash')}Delete</button>` : ''}<button class="bt go">${esc(o.ok || 'Save')}</button></div></form>`, o);
  const err = m => { const e = $('.err', b); e.textContent = m; e.hidden = !m; };
  $('form', b).addEventListener('submit', async e => {
    e.preventDefault(); const v = read(fields, b), miss = fields.find(f => f.req && !v[f.k]); if (miss) { err(miss.l + ' is needed.'); $('#f-' + miss.k, b)?.focus?.(); return; }
    const go = $('.go', b); go.disabled = true; try { const r = await save(v); if (r !== false) closeSheet(); } catch (x) { err(x.message || String(x)); } go.disabled = false;
  });
  if (o.del) $('[data-del]', b).onclick = () => { closeSheet(); o.del(); };
  if (innerWidth > 700) $('input:not([type=checkbox]),textarea', b)?.focus(); o.ready?.(b); return b;
}
document.addEventListener('click', e => { const c = e.target.closest('fieldset[data-kind] .chip'); if (!c) return; const one = c.closest('fieldset').dataset.kind === 'one', was = c.getAttribute('aria-pressed') === 'true'; if (one) $$('.chip', c.parentNode).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', String(!was)); });

/* ---------- small pictures ---------- */
export const ring = (p, label, color = 'var(--pk)', over) => { p = Math.max(0, Math.min(1, p || 0)); return `<div class="ring" style="--c:${over ? '#ff2d4a' : color}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40"/><circle class="v" cx="50" cy="50" r="40" pathLength="100" stroke-dasharray="${(p * 100).toFixed(1)} 200"/></svg><div>${label}</div></div>`; };
export const bar = (p, color, over) => `<div class="bar" style="--c:${over ? '#ff2d4a' : color || 'var(--pk)'}"><i style="width:${Math.max(p > 0 ? 3 : 0, Math.min(100, p * 100)).toFixed(1)}%"></i></div>`;
export const empty = (t, s, btn = '') => `<div class="empty"><b>${esc(t)}</b><p>${esc(s)}</p>${btn}</div>`;
export const tabs = (list, cur) => `<div class="tabs" role="tablist" style="--n:${list.length}">${list.map(([k, l, n]) => `<button role="tab" type="button" data-a="tab" data-k="${k}" aria-selected="${k === cur}">${esc(l)}${n ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`;
export const busy = t => `<div class="busy" role="status"><i></i><i></i><i></i><span>${esc(t)}</span></div>`;
export function save(blob, name) { if (/claude/.test(location.hostname)) return toast('Downloads work in the live app.'); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
export const script = src => new Promise((ok, no) => { if ($(`script[data-s="${src}"]`)?.dataset.ok) return ok(); const s = document.createElement('script'); s.src = src; s.dataset.s = src; s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = () => no(new Error('Couldn’t load that tool. Check your signal.')); document.head.append(s); });
