// Main Character calendars. The app sends a private calendar link once; it stays here and is read again on a schedule.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { clean, events } from "./ics.ts";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const COLORS = ["#ff5fa8", "#2bcdf0", "#ffc23d", "#2bd48f", "#a384f7", "#ff7a45"];
class Oops extends Error {}
async function read(raw: string): Promise<string> {
  let u = clean(raw); if (!u) throw new Oops("That isn’t a Google, iCloud or Outlook calendar link. Copy the whole link and try again.");
  for (let i = 0; i < 4; i++) {
    let r: Response; try { r = await fetch(u.url, { redirect: "manual", signal: AbortSignal.timeout(15000), headers: { "User-Agent": "MainCharacter/1.0", Accept: "text/calendar" } }); } catch { throw new Oops("That calendar didn’t answer. Try again in a minute."); }
    if (r.status >= 300 && r.status < 400) { const n: ReturnType<typeof clean> = clean(new URL(r.headers.get("location") || "", u.url).href); await r.body?.cancel(); if (!n) throw new Oops("That link points somewhere I don’t recognize."); u = n; continue; }
    if (!r.ok) { await r.body?.cancel(); throw new Oops(r.status === 404 || r.status === 403 || r.status === 401 ? (u.kind === "icloud" ? "iCloud says that calendar isn’t shared. Make sure Public Calendar is on, then copy the link again." : "That link doesn’t open. Copy the Secret address again, not the public one.") : "That calendar didn’t answer. Try again in a minute."); }
    if (+(r.headers.get("content-length") || 0) > 15e6) throw new Oops("That calendar is too big to read."); const t = await r.text(); if (t.length > 15e6) throw new Oops("That calendar is too big to read."); if (!/BEGIN:VCALENDAR/.test(t.slice(0, 2000))) throw new Oops("That link opens a web page, not a calendar. Look for the one ending in .ics."); return t;
  }
  throw new Oops("That link keeps sending me somewhere else.");
}
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join("");
const tzOf = async (uid: string) => { const { data } = await db.from("hub_docs").select("data").eq("user_id", uid).eq("path", "settings/main").maybeSingle(); return (data?.data as { tz?: string })?.tz || "America/New_York"; };
const span = () => [Date.now() - 32 * 864e5, Date.now() + 75 * 864e5] as const;
async function sync(c: { id: string; user_id: string; url: string; sig: string }, tz: string) {
  try { const ev = events(await read(c.url), ...span(), tz), sig = await hash(JSON.stringify(ev)); await db.from("hub_cals").update({ synced_at: new Date().toISOString(), error: "", ...(sig !== c.sig ? { events: ev, sig } : {}) }).eq("id", c.id); }
  catch (e) { console.error("cal", c.id, String(e).slice(0, 200)); await db.from("hub_cals").update({ synced_at: new Date().toISOString(), error: e instanceof Oops ? e.message : "Couldn’t read this one just now." }).eq("id", c.id); }
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const h = req.headers.get("x-cron-secret"); if (h) {
    if (h !== (await db.rpc("bw_config", { k: "cron_secret" })).data) return json({ error: "forbidden" }, 403);
    const { data } = await db.from("hub_cals").select("id,user_id,url,sig").lt("synced_at", new Date(Date.now() - 10 * 6e4).toISOString()).order("synced_at").limit(40), tz: Record<string, string> = {}; for (const c of data || []) await sync(c, tz[c.user_id] ||= await tzOf(c.user_id)); return json({ ok: true, n: data?.length || 0 });
  }
  const { data: u } = await db.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, "")); if (!u?.user) return json({ error: "Sign in first." }, 401); const uid = u.user.id, b = await req.json().catch(() => ({}));
  if (b.add) {
    const l = clean(b.add.url); if (!l) return json({ error: "That isn’t a Google, iCloud or Outlook calendar link. Copy the whole link and try again." }, 400);
    const { data: have } = await db.from("hub_cals").select("id,url").eq("user_id", uid); if ((have || []).some((x) => x.url === l.url)) return json({ error: "That calendar is already connected." }, 409); if ((have || []).length >= 12) return json({ error: "Twelve calendars is the limit. Remove one first." }, 409);
    try { const text = await read(l.url), ev = events(text, ...span(), await tzOf(uid)), own = text.slice(0, 5000).match(/\nX-WR-CALNAME:(.+)/)?.[1]?.replace(/\\(.)/g, "$1").trim(), name = String(b.add.name || own || (l.kind === "google" ? "Google" : l.kind === "icloud" ? "iCloud" : "Calendar")).slice(0, 60); const { error } = await db.from("hub_cals").insert({ user_id: uid, url: l.url, kind: l.kind, name, area: b.add.area === "work" ? "work" : "me", color: COLORS[(have || []).length % COLORS.length], events: ev, sig: await hash(JSON.stringify(ev)), synced_at: new Date().toISOString() }); if (error) throw error; return json({ ok: true, name, n: ev.length }); }
    catch (e) { console.error("add", String(e).slice(0, 200)); return json({ error: e instanceof Oops ? e.message : "I couldn’t read that calendar. Check the link and try again." }, 400); }
  }
  if (b.refresh) { const { data } = await db.from("hub_cals").select("id,user_id,url,sig").eq("user_id", uid).lt("synced_at", new Date(Date.now() - 6e4).toISOString()), tz = await tzOf(uid); await Promise.all((data || []).map((c) => sync(c, tz))); return json({ ok: true, n: data?.length || 0 }); }
  return json({ error: "Bad request." }, 400);
});
