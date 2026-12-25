/* Subscriptions, from the Money room: finds the charges that repeat in your Bloom Budget card charges,
   so you can see them all in one place and pick any to cancel.
   It counts something as a subscription when the same place charged about the same amount, around the same day,
   in two or more months running; when it's a well-known subscription name; or when you set it to repeat in Bloom Budget.
   Your choices (keep, cancelling, not one) are kept in the hub, so nothing changes in Bloom Budget. */
import { all, get, put, today, addDays, short, usd, esc, plural, uid, budget, db } from './core.js';
import { $, ico, toast, burst, sheet, form, empty, busy } from './ui.js';

/* well-known subscriptions: how to spot them, a tidy name, and where to cancel when there's one clear page */
const KNOWN = [
  [/netflix/, 'Netflix', 'https://www.netflix.com/cancelplan'], [/spotify/, 'Spotify', 'https://www.spotify.com/account/'], [/hulu/, 'Hulu'], [/disney ?(\+|plus)|disneyplus/, 'Disney+'],
  [/apple\.com|itunes|apple (one|music|tv|arcade|services)/, 'Apple subscriptions', 'https://apps.apple.com/account/subscriptions'], [/icloud/, 'iCloud+', 'https://apps.apple.com/account/subscriptions'],
  [/google (one|storage|play|workspace)|^google$|google \*|googl/, 'Google', 'https://myaccount.google.com/payments-and-subscriptions'], [/youtube/, 'YouTube', 'https://myaccount.google.com/payments-and-subscriptions'],
  [/amazon prime|amzn prime|prime video|prime membership|amazon digital|kindle unlimited/, 'Amazon Prime'], [/audible/, 'Audible'], [/adobe/, 'Adobe'], [/canva/, 'Canva'],
  [/openai|chatgpt/, 'ChatGPT'], [/anthropic|claude/, 'Claude', 'https://claude.ai/settings/billing'], [/hbo|max\.com|^max$/, 'Max'], [/peacock/, 'Peacock'], [/paramount/, 'Paramount+'],
  [/microsoft|xbox|office ?365/, 'Microsoft'], [/dropbox/, 'Dropbox'], [/shopify/, 'Shopify'], [/patreon/, 'Patreon'], [/squarespace/, 'Squarespace'], [/\bwix\b/, 'Wix'], [/godaddy/, 'GoDaddy'],
  [/mailchimp|intuit mailchimp/, 'Mailchimp'], [/capcut/, 'CapCut'], [/notion/, 'Notion'], [/duolingo/, 'Duolingo'], [/elevenlabs|eleven labs/, 'ElevenLabs'], [/midjourney/, 'Midjourney'],
  [/planet fitness|\bgym\b|ymca|fitness|peloton/, ''], [/sirius/, 'SiriusXM'], [/nytimes|new york times/, 'The New York Times'], [/substack/, 'Substack'], [/linkedin/, 'LinkedIn'],
  [/grammarly/, 'Grammarly'], [/crunchyroll/, 'Crunchyroll'], [/life360/, 'Life360'], [/playstation|sony interactive/, 'PlayStation'], [/nintendo/, 'Nintendo'], [/github/, 'GitHub']
];
const norm = n => String(n || '').toLowerCase().replace(/https?:\/\/|www\./g, '').replace(/[#*]\s*\w*\d\w*/g, ' ').replace(/\d+/g, ' ').replace(/[^a-z+.& ]+/g, ' ').replace(/\b(inc|llc|ltd|co|corp|usa|us|the|payment|purchase|pos|debit|online)\b/g, ' ').replace(/\s+/g, ' ').trim();
const keyOf = n => norm(n).replace(/\.com\b/g, '').split(' ').slice(0, 2).join(' ') || 'x';
const known = n => { const s = norm(n); return KNOWN.find(([r]) => r.test(s)); };
const pretty = n => { const s = String(n || '').trim(); return s === s.toUpperCase() ? s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()) : s; };
const ymOf = d => d.slice(0, 7), dom = d => +d.slice(8, 10), mid = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const roll = d => { let n = d; for (let i = 0; i < 24 && n && n < today(); i++) n = addDays(n, 30); return n; };
const near = (a, b) => Math.abs(a - b) <= Math.max(1, b * .12);
const choice = k => get('subx', k) || {};

/* every month of card charges Bloom Budget has, up to a year back */
async function charges() {
  const from = addDays(today(), -400).slice(0, 7); let months = {};
  if (db.mode === 'live') { const { data, error } = await db.sb.from('user_months').select('ym,items').gte('ym', from); if (error) throw new Error('Couldn’t load your charges. Check your signal.'); (data || []).forEach(r => months[r.ym] = r.items || {}); }
  else { await budget.load(); months = budget.m; }
  const out = []; for (const [ym, items] of Object.entries(months)) for (const t of Object.values(items || {})) if (t && !t.x && t.d && +t.a > 0 && t.n) out.push({ ym, d: t.d, n: t.n, a: Math.round(+t.a * 100) / 100 });
  return out.sort((a, b) => a.d.localeCompare(b.d));
}
export function find(list, rec = []) {
  const by = new Map(); for (const t of list) { const k = keyOf(t.n); if (!by.has(k)) by.set(k, []); by.get(k).push(t); }
  const found = [];
  for (const [k, L] of by) {
    const kn = known(L[L.length - 1].n), months = [...new Set(L.map(t => t.ym))].sort(), perMonth = months.map(m => L.filter(t => t.ym === m));
    /* a store you shop at often isn't a subscription: allow at most two charges a month, at about the same amount */
    const steady = perMonth.every(p => p.length <= 2), last = L[L.length - 1], amt = mid(L.map(t => t.a)), same = L.filter(t => near(t.a, amt));
    const run = months.length >= 2 && steady && same.length >= months.length && Math.max(...same.map(t => dom(t.d))) - Math.min(...same.map(t => dom(t.d))) <= 7;
    if (!run && !kn) continue;
    const ref = run ? same[same.length - 1] : last;
    found.push({ id: 'k-' + k, name: (kn && kn[1]) || pretty(ref.n), raw: ref.n, a: run ? amt : ref.a, every: 'month', last: ref.d, next: roll(addDays(ref.d, 30)), times: L.length, why: run ? `Charged ${plural(months.length, 'month')} in a row` : 'Known subscription, seen once so far', cancel: kn && kn[2], sure: run });
  }
  /* the ones you set to repeat in Bloom Budget */
  for (const r of rec || []) {
    const a = Math.round((r.parts || []).reduce((t, p) => t + (+p.a || 0), 0) * 100) / 100, k = 'k-' + keyOf(r.n), had = found.find(f => f.id === k) || found.find(f => keyOf(f.name) === keyOf(r.n)), kn = known(r.n), every = /year/.test(r.every) ? 'year' : /week/.test(r.every) ? 'week' : 'month';
    if (had) { had.why = 'Repeats in Bloom Budget'; had.every = every; had.a = a || had.a; had.next = r.next || had.next; had.sure = true; continue; }
    found.push({ id: 'r-' + (r.id || keyOf(r.n)), name: pretty(r.n), raw: r.n, a, every, last: '', next: r.next || '', times: 0, why: 'Repeats in Bloom Budget', cancel: kn && kn[2], sure: true });
  }
  /* ones you added yourself */
  for (const m of all('subx').filter(x => x.manual)) found.push({ id: m.id, name: m.name, raw: m.name, a: +m.a || 0, every: m.every || 'month', last: '', next: m.next || '', times: 0, why: 'Added by you', cancel: known(m.name)?.[2], sure: true, manual: true });
  /* two with the same tidy name (Claude and Anthropic, say): show what the card called each one */
  for (const f of found) if (found.filter(x => x.name === f.name).length > 1 && pretty(f.raw).toLowerCase() !== f.name.toLowerCase()) f.name += ` (${pretty(f.raw)})`;
  return found;
}
const perMonth = s => s.every === 'year' ? s.a / 12 : s.every === 'week' ? s.a * 52 / 12 : s.a;
const howTo = s => s.cancel || 'https://www.google.com/search?q=' + encodeURIComponent('how to cancel ' + s.name + ' subscription');

export async function subsSheet() {
  const b = sheet('Your subscriptions', busy('Looking through your charges')); let S = [], since = '', open = '';
  try { const list = await charges(); since = list[0]?.d || ''; S = find(list, budget.s?.recurring); } catch (x) { b.innerHTML = empty('Couldn’t look just now', x.message); return; }
  const draw = () => {
    const live = s => { const c = choice(s.id); if (c.st === 'no') return false; if (c.st === 'gone') return s.last > (c.at || ''); return true; };
    const on = S.filter(live).sort((x, y) => perMonth(y) - perMonth(x)), hid = S.filter(s => !live(s)), mo = on.reduce((t, s) => t + perMonth(s), 0);
    const item = s => { const c = choice(s.id), again = c.st === 'gone' && s.last > (c.at || ''); return `<li class="li" style="flex-wrap:wrap;gap:8px" data-k="${esc(s.id)}"><span class="t" style="flex-basis:180px"><b>${esc(s.name)}</b><small>${usd(s.a)} a ${s.every}${s.last ? `, last ${esc(short(s.last))}` : ''}${s.next ? `, next about ${esc(short(s.next))}` : ''}. ${esc(s.why)}.</small>${again ? '<em class="tag" style="background:var(--rd);color:#fff">Charged again after you cancelled</em>' : c.st === 'keep' ? '<em class="tag">Keeping</em>' : c.st === 'cancel' ? '<em class="tag">Cancelling</em>' : ''}</span>
      <span class="row" style="gap:6px;flex-wrap:wrap"><button class="chip" type="button" data-s="keep" aria-pressed="${c.st === 'keep'}">Keep</button><button class="chip" type="button" data-s="cancel" aria-pressed="${c.st === 'cancel' || open === s.id}">Cancel it</button><button class="chip" type="button" data-s="no">Not one</button></span>
      ${open === s.id || c.st === 'cancel' ? `<span class="row" style="gap:6px;flex-wrap:wrap;flex-basis:100%"><a class="bt sm go" href="${esc(howTo(s))}" target="_blank" rel="noopener">${ico('link')}${s.cancel ? 'Open the cancel page' : 'How to cancel'}</a><button class="bt sm" type="button" data-s="todo">${ico('plus')}Add a to-do</button><button class="bt sm" type="button" data-s="gone">${ico('check')}I cancelled it</button></span>` : ''}</li>`; };
    b.innerHTML = `<div class="pn"><h2>${usd(Math.round(mo))} a month</h2><p>About ${usd(Math.round(mo * 12))} a year across ${plural(on.length, 'subscription')}.</p><p class="note mt">From your card charges in Bloom Budget${since ? ` since ${esc(short(since))}` : ''}. A yearly one shows up after it charges.</p></div>
      ${on.length ? `<ul>${on.map(item).join('')}</ul>` : empty('No repeating charges yet', 'Once a charge repeats in Bloom Budget, it shows up here.')}
      <button class="bt mt" type="button" data-s="add" style="width:100%">${ico('plus')}Add one it missed</button>
      ${hid.length ? `<details class="mt"><summary>Hidden and cancelled (${hid.length})</summary><ul>${hid.map(s => `<li class="li" data-k="${esc(s.id)}"><span class="t"><b>${esc(s.name)}</b><small>${usd(s.a)} a ${s.every}. ${choice(s.id).st === 'gone' ? `Cancelled ${esc(short(choice(s.id).at))}` : 'Not a subscription'}.</small></span><button class="bt sm" type="button" data-s="back">Show again</button></li>`).join('')}</ul></details>` : ''}`;
  };
  b.addEventListener('click', e => {
    const el = e.target.closest('[data-s]'); if (!el) return; const a = el.dataset.s;
    if (a === 'add') return form('Add a subscription', [{ k: 'name', l: 'What is it?', req: 1, p: 'Gym' }, { k: 'a', l: 'How much', t: 'num', req: 1, p: '9.99' }, { k: 'every', l: 'How often', t: 'one', o: [['month', 'Monthly'], ['year', 'Yearly'], ['week', 'Weekly']] }, { k: 'next', l: 'Next charge', t: 'date' }], { every: 'month' }, o => { if (!(o.a > 0)) throw new Error('Enter an amount above zero.'); put('subx', { id: 'm' + uid(), manual: true, ...o }); setTimeout(() => subsSheet(), 60); });
    const li = el.closest('[data-k]'), s = S.find(x => x.id === li?.dataset.k); if (!s) return; const c = choice(s.id), set = st => put('subx', { ...c, id: s.id, st, at: today(), name: s.name, ...(s.manual ? { manual: true } : {}) });
    if (a === 'keep') { set(c.st === 'keep' ? '' : 'keep'); open = ''; }
    if (a === 'cancel') { if (c.st === 'cancel') { set(''); open = ''; } else { set('cancel'); open = s.id; } }
    if (a === 'no') { const was = { ...c }; set('no'); toast(`${s.name} hidden.`, () => { put('subx', { ...was, id: s.id }); draw(); }); }
    if (a === 'back') set('');
    if (a === 'gone') { set('gone'); burst(el, 'CANCELLED!'); toast(`${s.name} cancelled. If it charges again, it’ll come back here.`); open = ''; }
    if (a === 'todo') { put('todo', { t: 'Cancel ' + s.name, area: 'me', due: today(), steps: [], created: Date.now() }); toast('Added to your to-dos.'); }
    draw();
  });
  draw();
}
