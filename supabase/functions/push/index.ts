// Oh-See · push
// Sends the lock-screen notification "Your daily briefing is in".
//  - Called every 10 minutes in the morning by a database schedule (pg_cron). It checks whether
//    today's briefing has been published and, once per day, notifies every subscribed device.
//  - Called by the app with {test:true} to send a test to the signed-in user's own devices.
// Keys live in the private table public.push_config (no client access); nothing to set up by hand.

import { createClient } from "npm:@supabase/supabase-js@2";
import { sendPush } from "./webpush.ts";

const SITE = "https://osie-creations.github.io/Oh-See/";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function config() {
  const { data, error } = await admin.from("push_config").select("key,value");
  if (error) throw error;
  const c: Record<string, string> = {};
  for (const r of data ?? []) c[r.key] = r.value;
  return c;
}

const nyNow = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false,
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24 };
};

async function sendAll(subs: any[], msg: unknown, c: Record<string, string>) {
  const vapid = { privateJwk: JSON.parse(c.vapid_private_jwk), publicKey: c.vapid_public_key, subject: c.vapid_subject || SITE };
  let sent = 0;
  const gone: number[] = [];
  await Promise.all(subs.map(async (s) => {
    try {
      const st = await sendPush({ endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth }, msg, vapid);
      if (st >= 200 && st < 300) sent++;
      else if (st === 404 || st === 410) gone.push(s.id);
      else console.log("push status", st, new URL(s.endpoint).host);
    } catch (e) { console.log("push error", String(e)); }
  }));
  if (gone.length) await admin.from("push_subs").delete().in("id", gone);
  return { sent, removed: gone.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ error: "bad_request" }, 405);
  let c: Record<string, string>;
  try { c = await config(); } catch (e) { return reply({ error: "config", detail: String(e) }, 500); }
  const body = await req.json().catch(() => ({}));

  // A. Morning check from the database schedule.
  if (req.headers.get("x-cron-secret")) {
    if (req.headers.get("x-cron-secret") !== c.cron_secret) return reply({ error: "forbidden" }, 403);
    const now = nyNow();
    if (now.hour < 8 && !body.force) return reply({ skipped: "before 8 am" });
    if (c.last_briefing_push === now.date && !body.force) return reply({ skipped: "already sent today" });
    const idx = await fetch(`${SITE}data/briefings/index.json?t=${Date.now()}`, { cache: "no-store" }).then((r) => r.json()).catch(() => null);
    if (!idx?.dates?.includes(now.date)) return reply({ skipped: "briefing not published yet" });
    const b = await fetch(`${SITE}data/briefings/${now.date}.json?t=${Date.now()}`).then((r) => r.json()).catch(() => ({}));
    const { data: subs } = await admin.from("push_subs").select("id,endpoint,p256dh,auth");
    if (!subs?.length) return reply({ skipped: "no devices yet" });
    const head = String(b?.headline || "Fresh trends, tips and dates are ready.");
    const res = await sendAll(subs ?? [], {
      title: "Your daily briefing is in",
      body: head.length > 170 ? head.slice(0, 167) + "…" : head,
      url: SITE + "#trends",
      tag: "briefing-" + now.date,
    }, c);
    await admin.from("push_config").upsert({ key: "last_briefing_push", value: now.date });
    return reply({ ok: true, date: now.date, ...res });
  }

  // B. Test from the app, for the signed-in user's own devices.
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = token ? await admin.auth.getUser(token) : { data: { user: null } };
  if (!user) return reply({ error: "sign_in" }, 401);
  if (body.test) {
    const { data: subs } = await admin.from("push_subs").select("id,endpoint,p256dh,auth").eq("user_id", user.id);
    if (!subs?.length) return reply({ error: "no_devices" }, 404);
    const res = await sendAll(subs, { title: "Oh-See notifications are on", body: "You'll get one of these each morning when your briefing is in.", url: SITE, tag: "test" }, c);
    return reply({ ok: true, ...res });
  }
  if (body.publicKey) return reply({ publicKey: c.vapid_public_key });
  return reply({ error: "bad_request" }, 400);
});
