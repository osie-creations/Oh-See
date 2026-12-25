// The Mac text helper talks to this. It proves who it is with a private key, asks who to look for,
// and reports only times and a short reason. No message text is accepted.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const WHY = ["Asked about today", "Asked about tonight", "Asked about tomorrow", "Needs an answer", "Sounds urgent", "Has a deadline"];
const handle = (s: string) => { s = String(s || "").trim().toLowerCase(); if (s.includes("@")) return s; const d = s.replace(/\D/g, ""); return d.length === 10 ? "+1" + d : d ? "+" + d : ""; };
Deno.serve(async (req) => {
  const k = req.headers.get("x-helper-key") || ""; if (!/^[0-9a-f]{48}$/.test(k)) return json({ error: "key" }, 401);
  const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const { data: o } = await db.from("hub_keys").select("user_id").eq("hash", h).maybeSingle(); if (!o) return json({ error: "key" }, 401);
  const { data: P } = await db.from("hub_docs").select("data").eq("user_id", o.user_id).like("path", "person/%"), watch = [...new Set((P || []).map((p) => handle(p.data?.phone)).filter(Boolean))];
  if (req.method === "POST") {
    const b = await req.json().catch(() => null); if (!Array.isArray(b?.rows)) return json({ error: "bad" }, 400); const iso = (v: unknown) => typeof v === "number" && v > 1e9 && v < 4e9 ? new Date(v * 1000).toISOString() : null, now = new Date().toISOString();
    const rows = b.rows.slice(0, 500).filter((r: { h: string }) => watch.includes(r.h)).map((r: { h: string; in: number; out: number; u: number }) => ({ user_id: o.user_id, handle: r.h, last_in: iso(r.in), last_out: iso(r.out), urgent: r.u > 0, reason: WHY[r.u - 1] || "", updated_at: now }));
    if (rows.length) { const { error } = await db.from("hub_texts").upsert(rows, { onConflict: "user_id,handle" }); if (error) return json({ error: "save" }, 500); } return json({ ok: rows.length });
  }
  return json({ watch });
});
