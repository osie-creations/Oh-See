/* Privacy, the vault under the building: is your phone number or email out there, and how to get it taken down.
   People-search sites each have their own removal form (most ask you to confirm by email, some by a phone call),
   so this room keeps the list, opens the right page for you, and remembers where you got to. Sites tend to
   list people again after a few months, so anything done more than 90 days ago comes back up to check. */
import { all, get, put, today, diff, short, esc, safeUrl, plural, ai } from './core.js';
import { ico, toast, oops, burst, form, ring, empty, tabs, busy } from './ui.js';

/* key, name, where to search, where to opt out, what to expect. Links from Yael Grauer's Big Ass Data Broker Opt-Out List (Dec 2026). */
export const SITES = [
  ['spokeo', 'Spokeo', 'https://www.spokeo.com/search', 'https://www.spokeo.com/optout', 'Paste the link to your listing, then confirm by email.'],
  ['whitepages', 'Whitepages', 'https://www.whitepages.com/', 'https://www.whitepages.com/suppression_requests', 'They call you with a code to type in. Covers 411.com too.'],
  ['beenverified', 'BeenVerified', 'https://www.beenverified.com/', 'https://www.beenverified.com/app/optout/search', 'Confirm by email. Covers PeopleLooker and PeopleSmart too.'],
  ['intelius', 'Intelius and friends', 'https://www.intelius.com/', 'https://suppression.peopleconnect.us/login', 'One form for TruthFinder, Instant Checkmate, US Search, ZabaSearch, AnyWho and more.'],
  ['mylife', 'MyLife', 'https://www.mylife.com/', 'https://www.mylife.com/privacyrequest', 'May ask you to make an account. Or email privacy@mylife.com.'],
  ['radaris', 'Radaris', 'https://radaris.com/', 'https://radaris.com/control-privacy', 'Expect a few confirmation emails.'],
  ['thatsthem', 'That’s Them', 'https://thatsthem.com/', 'https://thatsthem.com/optout', 'You can search by phone or email here.'],
  ['searchpeoplefree', 'SearchPeopleFree', 'https://www.searchpeoplefree.com/', 'https://www.searchpeoplefree.com/opt-out', 'You can search by phone or email here.'],
  ['truepeoplesearch', 'TruePeopleSearch', 'https://truepeoplesearch.net/', 'https://docs.google.com/forms/d/e/1FAIpQLSeCPggzv4iXE20iUjcr6vdVWxBOblCyGwDLcO-jZA5j2YF5fQ/viewform', 'A short removal form. Close any extra pages it opens.'],
  ['checkpeople', 'CheckPeople', 'https://checkpeople.com/', 'https://checkpeople.com/opt-out', 'Asks for your full name and birthday.'],
  ['infotracer', 'InfoTracer', 'https://www.infotracer.com/', 'https://infotracer.com/optout/', ''],
  ['smartbg', 'SmartBackgroundChecks', 'https://www.smartbackgroundchecks.com/', 'https://www.smartbackgroundchecks.com/optout', 'Clears PeopleFinders too.'],
  ['acxiom', 'Acxiom', '', 'https://www.acxiom.com/optout/', 'A big seller of marketing lists. Nothing to search, just opt out.']
];
/* official ways to stop the calls, texts and mail that come from your details being sold */
const JUNK = [
  ['dnc', 'Do Not Call list', 'Stops most sales calls to your phone. Free, and it takes about two minutes.', 'https://www.donotcall.gov/', 'Open the list'],
  ['prescreen', 'Credit and insurance offers', 'Stops “you’re pre-approved” offers in the mail. Pick 5 years online, or forever by mail.', 'https://www.optoutprescreen.com/', 'Open OptOutPrescreen'],
  ['dma', 'Junk mail lists', 'DMAchoice takes you off marketing mail lists. There may be a small fee.', 'https://www.dmachoice.org/', 'Open DMAchoice'],
  ['texts', 'Spam texts', 'Forward the text to 7726 (it spells SPAM), then delete it. Don’t reply, not even STOP, to numbers you don’t know.', '', ''],
  ['emails', 'Marketing emails', 'Use the Unsubscribe link at the top of the email in Gmail or iPhone Mail. If an email looks like a scam, mark it as junk instead of unsubscribing.', '', '']
];
const ST = [['clear', 'Not listed'], ['found', 'Found me'], ['sent', 'Asked to remove'], ['gone', 'Removed']];
const me = () => get('privme', 'me') || {}, row = k => get('privsite', k) || {}, junk = k => get('privjunk', k) || {};
const due = r => (r.st === 'clear' || r.st === 'gone') && r.at && diff(today(), r.at) > 90;
const todo = () => SITES.filter(([k]) => { const r = row(k); return r.st === 'found' || due(r); }).length;
const digits = p => String(p || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
const nice = p => { const d = digits(p); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const site = u => { const h = host(u); return SITES.find(([, , s, o]) => [s, o].some(x => x && host(x) === h)); };
const link = (u, label, cls = '') => safeUrl(u) ? `<a class="bt sm ${cls}" href="${esc(u)}" target="_blank" rel="noopener">${label}</a>` : '';
const details = () => form('Your details to watch', [{ k: 'email', l: 'Email', t: 'email', p: 'you@example.com' }, { k: 'email2', l: 'Another email (optional)', t: 'email' }, { k: 'phone', l: 'Phone number', t: 'tel', p: '(555) 123-4567' }, { k: 'phone2', l: 'Another phone (optional)', t: 'tel' }], me(), o => { if (!o.email && !o.phone) throw new Error('Add an email or a phone number.'); put('privme', { id: 'me', ...o }); }, { ok: 'Save', top: '<p class="note">These stay in your app. They’re only sent out when you tap “Search the web for me”.</p>' });

export const privacy = {
  title: 'Privacy', tab: 'look', count: todo,
  render(s) {
    const m = me(), em = [m.email, m.email2].filter(Boolean), ph = [m.phone, m.phone2].filter(Boolean), n = todo(), done = SITES.filter(([k]) => { const r = row(k); return (r.st === 'clear' || r.st === 'gone' || r.st === 'sent') && !due(r); }).length;
    const T = tabs([['look', 'Search'], ['sites', 'Sites', n], ['junk', 'Stop junk']], s.tab);
    if (s.tab === 'sites') return T + `<section class="pn"><div class="row" style="gap:18px;flex-wrap:nowrap">${ring(done / SITES.length, `<b>${done}</b><small>of ${SITES.length}</small>`, 'var(--mi)')}<div class="grow"><h2>People-search sites</h2><p>For each one: search for yourself, and if you’re there, ask them to take you off. Then mark where you got to.</p></div></div></section>
      <section class="pn"><ul>${SITES.map(([k, name, sUrl, oUrl, note]) => { const r = row(k), d = due(r); return `<li class="li" style="flex-wrap:wrap;gap:8px"><span class="t" style="flex-basis:100%"><b>${esc(name)}</b>${d ? ' <em class="tag">Check again</em>' : ''}<small>${esc(note)}${r.at ? `${note ? ' ' : ''}Marked ${esc(short(r.at))}.` : ''}</small></span><span class="row" style="gap:6px;flex-wrap:wrap">${link(sUrl, `${ico('scan')}Search`)}${link(oUrl, `${ico('x')}Opt out`, 'go')}</span><span class="row" role="group" aria-label="Where you got to on ${esc(name)}" style="gap:6px;flex-wrap:wrap;flex-basis:100%">${ST.map(([v, l]) => `<button class="chip" type="button" data-a="pst" data-k="${k}" data-v="${v}" aria-pressed="${r.st === v}">${l}</button>`).join('')}</span></li>`; }).join('')}</ul><p class="note mt">Sites often list people again after a few months, so anything marked over 90 days ago comes back here to check.</p></section>`;
    if (s.tab === 'junk') return T + `<section class="pn"><header><h2>Stop the calls, texts and mail</h2></header><ul>${JUNK.map(([k, t, what, u, l]) => { const j = junk(k); return `<li class="li ${j.done ? 'done' : ''}" style="flex-wrap:wrap"><button class="ck" type="button" role="checkbox" aria-checked="${!!j.done}" aria-label="${esc(t)} done" data-a="pjunk" data-k="${k}">${ico('check')}</button><span class="t" style="flex-basis:200px"><b>${esc(t)}</b><small>${esc(what)}</small></span>${u ? link(u, l) : ''}</li>`; }).join('')}</ul></section>`;
    /* search */
    const has = em.length || ph.length;
    return T + `<section class="pn"><header><h2>Your details</h2><button class="bt sm" type="button" data-a="pme">${ico('edit')}${has ? 'Change' : 'Add'}</button></header>${has ? `<ul>${em.map(e => `<li class="li"><span class="t"><b>${esc(e)}</b><small>Email</small></span></li>`).join('')}${ph.map(p => `<li class="li"><span class="t"><b>${esc(nice(p))}</b><small>Phone</small></span></li>`).join('')}</ul>` : empty('Add what you want to watch', 'Your email and phone number. They stay in your app.', `<button class="bt go" type="button" data-a="pme">${ico('plus')}Add my details</button>`)}</section>
      ${has ? `<section class="pn"><h2>Where do they show up?</h2><p>I’ll search the web for pages showing your email or number, like people-search listings, directories and leaked lists.</p><button class="bt go big mt" style="width:100%" type="button" data-a="plook" ${s.pw ? 'disabled' : ''}>${ico('scan')}Search the web for me</button>${s.pw ? busy('Searching for your details') : ''}${s.found ? (s.found.length ? `<ul class="mt">${s.found.map(f => { const kn = site(f.url); return `<li class="li" style="flex-wrap:wrap"><span class="t" style="flex-basis:200px"><a href="${esc(safeUrl(f.url))}" target="_blank" rel="noopener"><b>${esc(f.site || host(f.url))}</b></a><small>${esc(f.shows || '')}</small></span>${kn ? link(kn[3], `${ico('x')}Opt out`, 'go') : link('https://www.google.com/search?q=' + encodeURIComponent('how to remove my information from ' + (f.site || host(f.url))), 'How to remove')}</li>`; }).join('')}</ul>` : `<p class="note mt"><b>Nothing public turned up.</b> Good sign. People-search sites keep many listings out of search engines, so still go through the Sites list.</p>`) : ''}<p class="note mt">This only finds what search engines can see. The Sites list checks the places that sell details directly.</p></section>
      <section class="pn"><h2>Was it in a data leak?</h2><p>Have I Been Pwned shows which leaks your email or phone number turned up in.</p>${link('https://haveibeenpwned.com/', `${ico('link')}Check on Have I Been Pwned`, 'go big mt')}<p class="note mt">If it was in one: change that site’s password, and turn on two-step sign-in where you can.</p></section>` : ''}`;
  },
  acts: {
    pme: () => details(),
    pst: e => { const k = e.dataset.k, v = e.dataset.v, r = row(k), off = r.st === v && r.at === today(); put('privsite', { id: k, st: off ? '' : v, at: off ? '' : today() }); if (!off && (v === 'gone' || v === 'clear')) burst(e, v === 'gone' ? 'GONE!' : 'CLEAN!'); },
    pjunk: e => { const k = e.dataset.k, j = junk(k); if (!j.done) burst(e, 'DONE!'); put('privjunk', { id: k, done: !j.done, at: today() }); },
    plook: async (e, c) => {
      const m = me(), input = { emails: [m.email, m.email2].filter(Boolean), phones: [m.phone, m.phone2].filter(Boolean).map(nice) }; if (!input.emails.length && !input.phones.length) return details();
      c.s.pw = 1; c.s.found = null; c.draw();
      try { c.s.found = ((await ai('exposed', input)).items || []).filter(f => safeUrl(f.url)); } catch (x) { oops(x); }
      c.s.pw = 0; c.draw(); if (c.s.found?.length) toast(`Found ${plural(c.s.found.length, 'page')} to look at.`);
    }
  }
};
