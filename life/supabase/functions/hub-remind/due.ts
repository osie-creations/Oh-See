// Decides what to remind you about at a given minute. No network here, so it can be tested on its own.
// deno-lint-ignore-file no-explicit-any
type Doc = Record<string, any>;
export type Note = { key: string; title: string; body: string; url: string };
const min = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const add = (d: string, n: number) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const gap = (a: string, b: string) => Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / 864e5);
const SL: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", snack: "Snack", dinner: "Dinner" };
const DEF: any = { quiet: ["22:00", "07:00"], checks: ["09:00", "12:30", "16:00", "19:30"], mealEvery: 30, meals: { breakfast: ["08:00", "10:00", true], lunch: ["12:00", "14:00", true], snack: ["15:30", "16:30", true], dinner: ["18:00", "20:00", true] }, remind: { todo: true, meals: true, birthdays: true, people: true, cycle: true, bible: true } };
/** rows: [path, data]; texts: rows from hub_texts; today "YYYY-MM-DD" and hm "HH:MM" in her time zone; step = minutes between runs */
export function due(rows: [string, Doc][], texts: Doc[], today: string, hm: string, step = 5): Note[] {
  const col: Record<string, Doc[]> = {}; for (const [p, d] of rows) { const i = p.indexOf("/"); (col[p.slice(0, i)] ||= []).push({ ...d, id: p.slice(i + 1) }); }
  const c = (k: string) => col[k] || [], one = (k: string, id: string) => c(k).find((x) => x.id === id) || {}, s0: any = one("settings", "main");
  const S = { ...DEF, ...s0, meals: { ...DEF.meals, ...(s0.meals || {}) }, remind: { ...DEF.remind, ...(s0.remind || {}) } }, now = min(hm), at = (t: string) => { const m = min(t); return now >= m && now < m + step; }, out: Note[] = [];
  const [q1, q2] = S.quiet.map(min), quiet = q1 === q2 ? false : q1 > q2 ? now >= q1 || now < q2 : now >= q1 && now < q2;
  // to-dos with their own time were asked for at that time, so they come even in quiet hours
  const open = c("todo").filter((t) => !t.done && (!t.due || t.due <= today));
  if (S.remind.todo) for (const t of open) if (t.time && t.due && at(t.time)) out.push({ key: `t:${t.id}:${today}`, title: t.t, body: t.cue || (t.steps?.find((x: any) => !x.d)?.t ? "Start with: " + t.steps.find((x: any) => !x.d).t : "Two minutes is enough to start."), url: "#todo" });
  if (quiet) return out;
  if (S.remind.meals) for (const k of Object.keys(SL)) {
    const [a, b, on] = S.meals[k]; if (!on || now < min(a) || now >= min(b)) continue; const every = Math.max(10, +S.mealEvery || 30), n = Math.floor((now - min(a)) / every), into = (now - min(a)) % every; if (into >= step) continue;
    if (c("meal").some((m) => m.date === today && m.slot === k) || (one("mealday", today) as Doc)[k]) continue;
    out.push({ key: `m:${k}:${today}:${n}`, title: n ? `${SL[k]}? Still open` : `Time for ${SL[k].toLowerCase()}`, body: n ? "Anything counts. Tap to say you ate, or to stop these." : `Your window is open until ${say(b)}.`, url: "#kitchen" });
  }
  if (S.remind.todo) for (const t of S.checks) if (at(t)) {
    const wd = String(new Date(today + "T12:00:00Z").getUTCDay()), tick: Doc = one("tick", today), h = min(t) / 60, hab = c("routine").filter((r) => (!r.days?.length || r.days.includes(wd)) && !tick[r.id] && (r.when === "am" ? h < 15 : r.when === "pm" ? h >= 17 : true)).sort((a, b) => (a.order || 0) - (b.order || 0));
    const list = [...hab, ...open.sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0))]; if (list.length) out.push({ key: `c:${today}:${t}`, title: list.length === 1 ? "One thing left" : `${list.length} still open`, body: `Just start here: ${list[0].t}`, url: "#todo" });
  }
  const morning = at("09:00") || (q2 > 540 && now >= q2 && now < q2 + step);
  if (S.remind.birthdays && morning) for (const p of c("person")) if (/^\d{4}-\d{2}-\d{2}$/.test(p.bday || "")) for (const [n, t, b] of [[7, `${p.name}’s birthday is in a week`, "Still time to order something. Tap for ideas."], [1, `${p.name}’s birthday is tomorrow`, "Card, call or cake?"], [0, `It’s ${p.name}’s birthday`, "Send some love."]] as [number, string, string][]) { const d = add(today, n); if (d.slice(5) === p.bday.slice(5) || (p.bday.slice(5) === "02-29" && d.slice(5) === "02-28" && add(d, 1).slice(5) === "03-01")) out.push({ key: `b:${p.id}:${n}:${today}`, title: t, body: b, url: "#birthdays" }); }
  if (S.remind.people) { const T = Object.fromEntries(texts.map((t) => [t.handle, t])); for (const p of c("person")) { const t = T[handle(p.phone)], li = t?.last_in ? Date.parse(t.last_in) : 0, lo = t?.last_out ? Date.parse(t.last_out) : 0, man = p.waitAt || 0; const auto = Math.max(li, lo) > man, u = auto ? li > lo && !!t.urgent : p.wait === "me" && !!p.urgent; if (!u) continue; for (const h of ["09:30", "11:30", "13:30", "15:30", "17:30", "19:30"]) if (at(h)) out.push({ key: `p:${p.id}:${today}:${h}`, title: `${p.name} is waiting on you`, body: (auto ? t.reason : p.urgentWhy) || "You marked this one time sensitive.", url: "#people" }); }
    for (const p of c("person")) if (p.plan?.date === today && morning) out.push({ key: `pl:${p.id}:${today}`, title: `${p.plan.what || "Plans"} with ${p.name} today`, body: p.plan.time ? "At " + say(p.plan.time) + "." : "Have fun.", url: "#people" }); }
  if (S.remind.cycle && at("10:00")) { const b = c("cycle").filter((d) => d.flow >= 2).map((d) => d.id).sort(), st: string[] = []; let e = ""; for (const d of b) { if (!e || gap(d, e) > 3) st.push(d); e = d; } const L = st.slice(1).map((d, i) => gap(d, st[i])).filter((x) => x <= 90).slice(-6); if (L.length >= 2) { const len = Math.round(L.reduce((a, x) => a + x, 0) / L.length); if (gap(add(st[st.length - 1], len), today) === 2) out.push({ key: `y:${today}`, title: "Heads up for the next few days", body: "Good time to restock your bag and keep the list short.", url: "#cycle" }); } }
  if (S.remind.bible && at("20:00")) { const p = c("plan").filter((x) => !x.off).sort((a, b) => b.created - a.created)[0]; if (p && !p.readOn?.[today]) { const i = p.days.findIndex((d: string[], k: number) => d.length && !p.done?.[k]); if (i >= 0) out.push({ key: `r:${today}`, title: "Tonight’s reading", body: p.days[i].join(", "), url: "#bible" }); } }
  return out;
}
const say = (t: string) => { let [h, m] = t.split(":").map(Number); const p = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return h + (m ? ":" + String(m).padStart(2, "0") : "") + " " + p; };
export const handle = (s: string) => { s = String(s || "").trim().toLowerCase(); if (s.includes("@")) return s; const d = s.replace(/\D/g, ""); return d.length === 10 ? "+1" + d : d ? "+" + d : ""; };
/** more than one at once arrives as a single notification */
export const bundle = (n: Note[]): Note => n.length === 1 ? n[0] : { key: "", title: n[0].title, body: [n[0].body, ...n.slice(1, 4).map((x) => "Also: " + x.title)].join("\n"), url: n[0].url };
