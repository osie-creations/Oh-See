// Main Character reminders. A database schedule calls this every 5 minutes, and every minute on days with a plan ({blocks:true}); the app calls it with {test:true}.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";
import { blocks, bundle, due, type Ev } from "./due.ts";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const cfg = async (k: string) => (await db.rpc("bw_config", { k })).data as string;
function local(tz: string) { let f; const o = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const; try { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o }); } catch { f = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", ...o }); } const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value])); return { today: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${String(Math.floor(+p.minute / 5) * 5).padStart(2, "0")}`, exact: `${p.hour}:${p.minute}` }; }
/* today's calendar, turned into her local day and time */
async function cal(uid: string, tz: string): Promise<Ev[]> { const { data } = await db.rpc("hub_cal_near", { p_user: uid }); let f: Intl.DateTimeFormat; const o = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" } as const; try { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o }); } catch { f = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", ...o }); } const today = local(tz).today; return ((data || []) as { ev: { k: string; t: string; s: string; e: string; d?: 1; l?: string } }[]).map(({ ev }) => { if (ev.d) return { k: ev.k, t: ev.t, date: ev.s <= today && today < ev.e ? today : ev.s, hm: "00:00", all: true, l: ev.l }; const p = Object.fromEntries(f.formatToParts(new Date(ev.s)).map((x) => [x.type, x.value])); return { k: ev.k, t: ev.t, date: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}`, l: ev.l }; }); }
async function send(uid: string, m: { title: string; body: string; url: string }) {
  webpush.setVapidDetails("mailto:noreply@brightwork.app", await cfg("vapid_public"), await cfg("vapid_private")); const { data } = await db.from("hub_push").select("id,sub").eq("user_id", uid); let n = 0;
  for (const s of data || []) try { await webpush.sendNotification(s.sub, JSON.stringify(m), { TTL: 3600, urgency: "high" }); n++; } catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) await db.from("hub_push").delete().eq("id", s.id); else console.error("push", c); }
  return n;
}
async function docs(uid: string) { const out: [string, Record<string, unknown>][] = []; for (let i = 0; ; i += 1000) { const { data, error } = await db.from("hub_docs").select("path,data").eq("user_id", uid).or("path.like.settings/%,path.like.todo/%,path.like.appt/%,path.like.routine/%,path.like.tick/%,path.like.meal/%,path.like.mealday/%,path.like.person/%,path.like.cycle/%,path.like.plan/%").order("path").range(i, i + 999); if (error) throw error; for (const r of data) out.push([r.path, r.data]); if (data.length < 1000) return out; } }
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const h = req.headers.get("x-cron-secret");
  if (h) {
    if (h !== await cfg("cron_secret")) return json({ error: "forbidden" }, 403);
    const { data: subs } = await db.from("hub_push").select("user_id"), res: unknown[] = [], plan = !!(await req.json().catch(() => ({}))).blocks;
    for (const uid of new Set((subs || []).map((s) => s.user_id))) try {
      let list; if (plan) { const { data: s } = await db.from("hub_docs").select("path,data").eq("user_id", uid).eq("path", "settings/main"), l = local((s?.[0]?.data as { tz?: string })?.tz || "America/New_York"), { data: b } = await db.from("hub_docs").select("path,data").eq("user_id", uid).eq("path", "block/" + l.today); list = blocks([...(s || []), ...(b || [])].map((r) => [r.path, r.data]), l.today, l.exact); }
      else { const rows = await docs(uid), tz = (rows.find((r) => r[0] === "settings/main")?.[1] as { tz?: string } | undefined)?.tz || "America/New_York", { today, hm } = local(tz), { data: tx } = await db.from("hub_texts").select("*").eq("user_id", uid); list = due(rows, tx || [], today, hm, 5, await cal(uid, tz)); }
      const fresh = []; for (const n of list) { const { error } = await db.from("hub_sent").insert({ user_id: uid, key: n.key }); if (!error) fresh.push(n); }
      if (fresh.length) res.push({ n: fresh.length, sent: await send(uid, bundle(fresh)) });
    } catch (e) { console.error("remind", String(e)); }
    if (!plan) await db.from("hub_sent").delete().lt("sent_at", new Date(Date.now() - 14 * 864e5).toISOString()); return json({ ok: true, res });
  }
  const { data: u } = await db.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, "")); if (!u?.user) return json({ error: "Sign in first." }, 401);
  return json({ sent: await send(u.user.id, { title: "Reminders are working", body: "You’ll hear from me when it matters.", url: "#home" }) });
});
