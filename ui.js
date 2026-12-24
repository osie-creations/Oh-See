/* Oh-See shell: small helpers, icons, the ten worlds, sheets, toasts, the trend ticker and touch effects. */
(() => {
'use strict';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = u => /^https:\/\//i.test(u || '') ? e(u) : '';
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (x) { return ''; } };
const calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 900px)'), touch = matchMedia('(pointer: coarse)');

/* ---------- icons ---------- */
const I = {
  home: 'M4 11.4 12 4.5l8 6.9V19a1.5 1.5 0 0 1-1.5 1.5H14.5v-5.5h-5v5.5H5.5A1.5 1.5 0 0 1 4 19z', clients: 'M5 20.5V8l7-4 7 4v12.5M3.5 20.5h17M10 20.5V16h4v4.5M9 9.7h.01M15 9.7h.01M9 12.8h.01M15 12.8h.01M12 9.7h.01M12 12.8h.01', calendar: 'M5.5 5.5h13A1.5 1.5 0 0 1 20 7v11.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V7a1.5 1.5 0 0 1 1.5-1.5zM4 10h16M8.5 3.5v4M15.5 3.5v4', todo: 'M9 11.3l2.6 2.6 8-8.4M20 12.2v6.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4H14.5',
  trends: 'M3.5 17l6-6 4 4 7-7.5M15 7.2h5.7v5.6', bulb: 'M9.2 18h5.6M10.2 20.8h3.6M12 3.2a6 6 0 0 0-3.6 10.8c.7.5 1.2 1.3 1.2 2.2h4.8c0-.9.5-1.7 1.2-2.2A6 6 0 0 0 12 3.2z', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', left: 'M14.5 5.5L8 12l6.5 6.5', right: 'M9.5 5.5L16 12l-6.5 6.5', down: 'M5.5 9.5L12 16l6.5-6.5', mic: 'M12 3.5a2.7 2.7 0 0 1 2.7 2.7v5a2.7 2.7 0 0 1-5.4 0v-5A2.7 2.7 0 0 1 12 3.5zM6 11a6 6 0 0 0 12 0M12 17v3.5', send: 'M12 19V5.5M6 11.3l6-6 6 6',
  bell: 'M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6.5 2 6.5h-15s2-1.5 2-6.5M10.2 19.8a2 2 0 0 0 3.6 0', file: 'M7 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM13.5 3.8V8.5h4.7', link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1', release: 'M4 9.5V7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2.5a2.5 2.5 0 0 0 0 5V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2.5a2.5 2.5 0 0 0 0-5zM14 6v2M14 11v2M14 16v2', industry: 'M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H4.8c0 3 1.2 4.5 3.4 4.8M16 5.5h3.2c0 3-1.2 4.5-3.4 4.8M12 13v4M8.5 20h7M10 17h4', holiday: 'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2.8v1.7M12 19.5v1.7M2.8 12h1.7M19.5 12h1.7M5.5 5.5l1.2 1.2M17.3 17.3l1.2 1.2M18.5 5.5l-1.2 1.2M6.7 17.3l-1.2 1.2', flag: 'M6 21V4.5M6 5c4-2.5 8 2.5 12.5 0v9C14 16.5 10 11.5 6 14',
  image: 'M5.5 4.5h13A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.5zM4.5 16.5l4.5-4.5 4 4 2.5-2.5 4 4M15.5 9h.01', pencil: 'M4.5 19.5l1-4L16 5a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8.5 18.5zM14.5 6.5l3 3', trash: 'M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v5.5M13.5 10.5v5.5', check: 'M5 12.7l4.6 4.6L19.5 7', undo: 'M8.5 5L4.5 9l4 4M4.8 9H14a5.5 5.5 0 0 1 0 11H9', more: 'M5.5 12h.01M12 12h.01M18.5 12h.01', search: 'M10.5 4.5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5', play: 'M8 5.5v13l10.5-6.5z', download: 'M12 4v11M7 10.5l5 5 5-5M5 20h14', target: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12h.01', chart: 'M5 20V11M12 20V4.5M19 20v-6', clock: 'M12 3.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4zM12 7.5V12l3 2', upload: 'M12 16V5M7 9.5l5-5 5 5M5 20h14', world: 'M12 3.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4zM4 12h16M12 4c2.3 2.3 3.4 5 3.4 8s-1.1 5.7-3.4 8c-2.3-2.3-3.4-5-3.4-8S9.7 6.3 12 4z', dump: 'M4.5 13.5h4l1.5 2.5h4l1.5-2.5h4M4.5 13.5L7 6h10l2.5 7.5V19h-15zM12 3v6M9.5 7L12 9.5 14.5 7', next: 'M5 5.5l7 6.5-7 6.5zM13 5.5l7 6.5-7 6.5z', post: 'M8 3.5h8A1.5 1.5 0 0 1 17.5 5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5zM10.8 9.5v5l4-2.5z', caption: 'M4 6h16M4 10.5h16M4 15h10M17 14.5l3.5 3.5-3.5 3.5', pitch: 'M4 5h16v10.5H4zM12 15.5V20M8.5 20h7M8 11.5l2.5-2.5 2 2L16 7.7', share: 'M12 15V4M8 7.8 12 3.8l4 4M6.5 11.5v7A1.5 1.5 0 0 0 8 20h8a1.5 1.5 0 0 0 1.5-1.5v-7', chat: 'M5.5 5h13A1.5 1.5 0 0 1 20 6.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 4v-4h-1A1.5 1.5 0 0 1 4 14.5v-8A1.5 1.5 0 0 1 5.5 5z', snooze: 'M12 6.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 10v3.7l2.3 1.5M4 6l3-2.5M20 6l-3-2.5', camera: 'M4.5 8h3L9 5.5h6L16.5 8h3A.5.5 0 0 1 20 8.5v10a.5.5 0 0 1-.5.5h-15a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5zM12 10.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', layers: 'M12 4l8.5 4.5L12 13 3.5 8.5zM4 12.5l8 4.2 8-4.2M4 16l8 4.2 8-4.2'
};
const ic = (n, c) => `<svg class="i${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n] || I.more}"/></svg>`;

/* ---------- the ten worlds ---------- */
const WORLDS = [
  { id: 'manhattan', name: 'Manhattan', gf: 'Instrument+Serif&family=DM+Sans:opsz,wght@9..40,400..9', face: ['900 90px "DM Sans"', '400 40px "Instrument Serif"'], tone: '#190d18', months: [11, 0] },
  { id: 'comic', name: 'Comic city', fresh: 1, gf: 'Dela+Gothic+One&family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@700', face: ['400 90px "Dela Gothic One"'], tone: '#ff3d8b' },
  { id: 'hologram', name: 'Hologram', fresh: 1, gf: 'Oxanium:wght@500;600;700&family=Inter+Tight:wght@400;500;600;700', face: ['700 90px Oxanium'], tone: '#06202a' },
  { id: 'classic', name: 'Oh-See Classic', gf: 'Cormorant+Garamond:wght@600;700&family=Jost:wght@400;500;600', face: ['700 90px "Cormorant Garamond"'], tone: '#cdb4d8' },
  { id: 'winter', name: 'Winter', gf: 'Marcellus&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700', face: ['400 90px Marcellus'], tone: '#12294a', months: [0, 1] },
  { id: 'spring', name: 'Spring', gf: 'Fraunces:opsz,wght@9..144,600;9..144,700&family=Nunito:wght@400;600;700', face: ['700 90px Fraunces'], tone: '#cfe3c0', months: [2, 3, 4] },
  { id: 'summer', name: 'Summer', gf: 'Shrikhand&family=Karla:wght@400;600;700', face: ['400 90px Shrikhand'], tone: '#a6e2dc', months: [5, 6, 7] },
  { id: 'autumn', name: 'Autumn', gf: 'Caprasimo&family=DM+Sans:opsz,wght@9..40,400..7', face: ['400 90px Caprasimo'], tone: '#e2b988', months: [8, 9, 10] },
  { id: 'regency', name: 'Regency', gf: 'Bodoni+Moda:opsz,wght@6..96,600;6..96,700&family=Libre+Baskerville:wght@400;700&family=Pinyon+Script', face: ['700 90px "Bodoni Moda"'], tone: '#ece0c0' },
  { id: 'space', name: 'Space', gf: 'Krona+One&family=Albert+Sans:wght@400;500;600;700', face: ['400 90px "Krona One"'], tone: '#0b0f2c' }
];
const world = id => WORLDS.find(w => w.id === id) || WORLDS[0];

/* ---------- patch the page in place, so focus, scroll and motion survive an update ---------- */
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || (a.nodeType === 1 && (a.dataset.k || '') !== (b.dataset.k || ''))) { a.replaceWith(b); return; }
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; } if (a.nodeType !== 1 || a.hasAttribute('data-keep') || a.nodeName.startsWith('CLAUDE-')) return;
  const field = /^(INPUT|TEXTAREA|SELECT)$/.test(a.nodeName), on = field && document.activeElement === a;
  for (const t of [...a.attributes]) if (!b.hasAttribute(t.name) && !(t.name === 'open' && a.nodeName === 'DETAILS') && !t.name.startsWith('data-j')) a.removeAttribute(t.name);
  for (const t of b.attributes) if (a.getAttribute(t.name) !== t.value && !(t.name === 'open' && a.nodeName === 'DETAILS') && !(on && t.name === 'value')) a.setAttribute(t.name, t.value);
  if (field && !on) { if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.checked; else if (a.nodeName !== 'SELECT' && a.value !== b.value) a.value = b.value; } if (a.nodeName === 'TEXTAREA') return; if (a.nodeName === 'svg') { if (a.innerHTML !== b.innerHTML) a.innerHTML = b.innerHTML; return; }
  const keyed = {}; for (const c of a.children) if (c.dataset && c.dataset.k) keyed[c.dataset.k] = c;
  let i = 0; for (const n of [...b.childNodes]) { let cur = a.childNodes[i]; const k = n.nodeType === 1 && n.dataset && n.dataset.k; if (k && keyed[k]) { if (cur !== keyed[k]) a.insertBefore(keyed[k], cur || null); morph(keyed[k], n); } else if (!cur) a.appendChild(n); else if (k || (cur.nodeType === 1 && cur.dataset && cur.dataset.k)) a.insertBefore(n, cur); else morph(cur, n); i++; }
  while (a.childNodes.length > i) a.lastChild.remove();
}
const paint = (el, html) => { const t = document.createElement('template'); const shell = el.cloneNode(false); shell.innerHTML = html; t.content.append(shell); const from = [...shell.childNodes]; if (!el.childNodes.length) { el.append(...from); return; } morph(el, shell); };

/* ---------- sheets: slide up on a phone, sit beside the work on a computer ---------- */
const stack = [];
function sheet(o) {
  const d = document.createElement('dialog'); d.className = 'sheet ' + (o.cls || ''); d.innerHTML = `<div class="grab" aria-hidden="true"></div><header><h2 id="sh${stack.length}">${e(o.title || '')}</h2><button class="ib" data-do="close" aria-label="Close">${ic('x')}</button></header><div class="sb"></div><footer></footer>`; d.setAttribute('aria-labelledby', 'sh' + stack.length);
  const s = { el: d, o, draw() { paint($('.sb', d), o.body()); const f = o.foot ? o.foot() : ''; $('footer', d).hidden = !f; paint($('footer', d), f); if (o.after) o.after(d, s); }, title(t) { $('h2', d).textContent = t; }, close(v) { if (s.gone) return; s.gone = 1; d.classList.add('out'); const i = stack.indexOf(s); if (i >= 0) stack.splice(i, 1); o.shut && o.shut(v); const t = $('#toast', d); if (t) document.body.append(t); setTimeout(() => { const t = $('#toast', d); if (t) document.body.append(t); d.close(); d.remove(); }, calm.matches ? 0 : 240); } };
  d.addEventListener('cancel', x => { x.preventDefault(); s.close(); }); d.addEventListener('pointerdown', x => { if (x.target === d) s.close(); });
  /* drag down to put it away */
  let y0 = null, dy = 0; const h = $('header', d), g = $('.grab', d); for (const n of [h, g]) { n.addEventListener('pointerdown', x => { if (wide.matches || x.target.closest('button')) return; y0 = x.clientY; dy = 0; n.setPointerCapture(x.pointerId); d.style.transition = 'none'; }); n.addEventListener('pointermove', x => { if (y0 == null) return; dy = Math.max(0, x.clientY - y0); d.style.transform = `translateY(${dy}px)`; }); const up = () => { if (y0 == null) return; y0 = null; d.style.transition = ''; d.style.transform = ''; if (dy > 90) s.close(); }; n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up); }
  document.body.append(d); stack.push(s); s.draw(); d.showModal(); { const b = $('.sb', d), f = o.focus && $('textarea,input:not([type=file]):not([type=color])', b); const may = !navigator.userActivation || navigator.userActivation.hasBeenActive; if (f && may) f.focus(); else if (may) { b.tabIndex = -1; b.focus({ preventScroll: true }); } } return s;
}
const top = () => stack[stack.length - 1] || null;

/* ---------- a word at the bottom of the screen, with a way back ---------- */
let tt = 0; function toast(msg, act, fn) { const t = $('#toast'); t.innerHTML = `<span>${e(msg)}</span>${act ? `<button>${e(act)}</button>` : ''}`; t.classList.add('on'); if (act) $('button', t).onclick = () => { t.classList.remove('on'); fn(); }; const host = top() ? top().el : document.body; if (t.parentNode !== host) host.append(t); clearTimeout(tt); tt = setTimeout(() => { t.classList.remove('on'); if (t.parentNode !== document.body) document.body.append(t); }, act ? 5200 : 2600); }

/* ---------- buttons answer your finger, each world in its own way ---------- */
addEventListener('pointerdown', x => { const b = x.target.closest && x.target.closest('.bt,.ib,.ob,.day,.chip,.send'); if (!b || b.disabled) return; if (navigator.vibrate && x.pointerType === 'touch') try { navigator.vibrate(6); } catch (z) {} if (calm.matches) return; const r = b.getBoundingClientRect(), f = document.createElement('i'); f.className = 'fx'; f.style.left = x.clientX - r.left + 'px'; f.style.top = x.clientY - r.top + 'px'; b.append(f); setTimeout(() => f.remove(), 620); }, { passive: true });

/* ---------- the trend ticker: drifts by itself, stops when you touch it ---------- */
const ticker = (() => {
  let el, run = 0, last = 0, x = 0, hold = 0, key = ''; const step = t => { run = requestAnimationFrame(step); const d = Math.min(.05, (t - last) / 1000); last = t; if (hold > t || document.hidden || !el || !el.offsetParent) return; const half = el.scrollWidth / 2; if (half < el.clientWidth * .6) return; if (Math.abs(el.scrollLeft - x) > 3) x = el.scrollLeft; x += d * 38; if (x >= half) x -= half; el.scrollLeft = x; };
  return { mount(node) { el = node; const stop = ms => () => { hold = performance.now() + ms; }; el.addEventListener('pointerdown', stop(6000), { passive: true }); el.addEventListener('pointerenter', z => { if (z.pointerType === 'mouse') hold = Infinity; }); el.addEventListener('pointerleave', stop(400)); el.addEventListener('focusin', () => hold = Infinity); el.addEventListener('focusout', stop(800)); el.addEventListener('touchmove', stop(3500), { passive: true }); }, fill(items, still) { const k = JSON.stringify(items) + still; if (k === key || !el) return; key = k; const one = dup => items.map((t, i) => `<button class="ti" data-do="trend" data-i="${i}"${dup ? ' tabindex="-1" aria-hidden="true"' : ''}>${e(t.t)}</button>`).join(''); el.innerHTML = one(0) + (still || calm.matches ? '' : one(1)); cancelAnimationFrame(run); run = 0; if (!still && !calm.matches && items.length) { last = performance.now(); run = requestAnimationFrame(step); } } };
})();

self.UI = { $, $$, e, link, host, ic, I, calm, wide, touch, WORLDS, world, morph, paint, sheet, top, stack, toast, ticker };
})();
