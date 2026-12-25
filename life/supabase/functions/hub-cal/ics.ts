// Reads a calendar link's file (.ics) into plain events, repeats included. No network here, so it can be tested on its own.
// deno-lint-ignore-file no-explicit-any
import ICAL from "npm:ical.js@2.2.1";
export type Ev = { k: string; t: string; s: string; e: string; d?: 1; l?: string; u?: string };
/** only calendar hosts we know, and only over https */
export function clean(raw: string): { url: string; kind: string } | null {
  let u: URL; try { u = new URL(String(raw || "").trim().replace(/^webcals?:\/\//i, "https://")); } catch { return null; } if (u.protocol !== "https:" || u.username || u.port) return null; const h = u.hostname.toLowerCase();
  const kind = h === "calendar.google.com" || h === "www.google.com" && u.pathname.startsWith("/calendar/") ? "google" : /(^|\.)icloud\.com(\.cn)?$/.test(h) ? "icloud" : /^outlook\.(live|office365|office)\.com$/.test(h) ? "outlook" : ""; if (!kind) return null; if (kind === "google" && !/\.ics$/i.test(u.pathname)) return null; return { url: u.href, kind };
}
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
/** a wall-clock time in someone's own time zone, as a real moment */
export function wall(y: number, mo: number, d: number, h: number, mi: number, tz: string) { const g = Date.UTC(y, mo - 1, d, h, mi); const off = (t: number) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(t)).map((x) => [x.type, +x.value])) as any; return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t; }; return g - off(g - off(g)); }
/** years of old events are dropped as plain text first, since reading them properly is the slow part */
export function trim(text: string, from: number, to: number) {
  const head = text.slice(0, Math.max(0, text.indexOf("BEGIN:VEVENT"))) || "BEGIN:VCALENDAR\r\nVERSION:2.0\r\n", zones = (text.match(/BEGIN:VTIMEZONE[\s\S]*?END:VTIMEZONE/g) || []).filter((z) => !head.includes(z)), a = day(from - 45 * 864e5).replace(/-/g, ""), b = day(to + 864e5).replace(/-/g, ""), keep: string[] = [];
  for (const v of text.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g) || []) { const st = v.match(/\nDTSTART[^:\n]*:(\d{8})/)?.[1]; if (!st || st > b) { if (!/\nRECURRENCE-ID/.test(v)) continue; } const rep = /\n(RRULE|RDATE)/.test(v), un = v.match(/\nRRULE[^\n]*UNTIL=(\d{8})/)?.[1]; if (rep ? un && un < a : !/\nRECURRENCE-ID/.test(v) && st! < a) continue; keep.push(v); }
  return head + [...zones, ...keep].join("\r\n") + "\r\nEND:VCALENDAR";
}
export function events(text: string, from: number, to: number, tz: string, cap = 1500): Ev[] {
  if (!/BEGIN:VCALENDAR/.test(text.slice(0, 2000))) throw new Error("not a calendar"); const cal = new ICAL.Component(ICAL.parse(trim(text, from, to))), out: Ev[] = [], byId: Record<string, any> = {}, changed: any[] = [];
  for (const z of cal.getAllSubcomponents("vtimezone")) try { ICAL.TimezoneService.register(z); } catch { /* skip */ }
  for (const c of cal.getAllSubcomponents("vevent")) { const e = new ICAL.Event(c); if (e.isRecurrenceException()) changed.push(e); else byId[e.uid] = e; } for (const x of changed) if (byId[x.uid]) byId[x.uid].relateException(x);
  const ms = (t: any) => t.isDate ? Date.UTC(t.year, t.month - 1, t.day) : t.zone === ICAL.Timezone.utcTimezone || (t.zone && t.zone !== ICAL.Timezone.localTimezone && t.zone.tzid !== "floating") ? t.toUnixTime() * 1000 : wall(t.year, t.month, t.day, t.hour, t.minute, tz);
  const add = (item: any, st: any, en: any, rid: string) => { if (out.length >= cap || String(item.component.getFirstPropertyValue("status") || "").toUpperCase() === "CANCELLED") return; let s = ms(st), e = en ? ms(en) : s; if (st.isDate && e <= s) e = s + 864e5; if (e < from || s > to || (e === from && s < from)) return; const l = String(item.location || "").replace(/\s+/g, " ").trim(), all = [l, String(item.component.getFirstPropertyValue("url") || ""), String(item.component.getFirstPropertyValue("x-google-conference") || ""), String(item.description || "")].join(" "), u = all.match(/https:\/\/[^\s<>"]*(?:zoom\.us\/(?:j|my|w)|meet\.google\.com|teams\.(?:microsoft|live)\.com|webex\.com|facetime\.apple\.com)[^\s<>"]*/)?.[0]; out.push({ k: (item.uid + (rid ? "|" + rid : "")).slice(0, 160), t: String(item.summary || "Busy").trim().slice(0, 200), ...(st.isDate ? { s: day(s), e: day(e), d: 1 as const } : { s: new Date(s).toISOString(), e: new Date(e).toISOString() }), ...(l ? { l: l.slice(0, 160) } : {}), ...(u ? { u } : {}) }); };
  for (const e of Object.values(byId)) { if (!e.startDate) continue; if (!e.isRecurring()) { add(e, e.startDate, e.endDate, ""); continue; } const it = e.iterator(); let n: any, i = 0; while ((n = it.next()) && i++ < 20000) { if (ms(n) > to) break; const o = e.getOccurrenceDetails(n); add(o.item, o.startDate, o.endDate, n.toString()); } }
  // a changed date that now lands in view although its original date was outside it
  for (const x of changed) if (!byId[x.uid]) add(x, x.startDate, x.endDate, x.recurrenceId?.toString() || "x");
  const seen = new Set<string>(); return out.filter((x) => { const k = x.k + x.s; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.s < b.s ? -1 : a.s > b.s ? 1 : 0);
}
