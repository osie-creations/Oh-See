// Oh-See · Nova
// Lets the Oh-See app ask Claude and get the answer back inside the app.
// Your Anthropic API key stays here on the server; the app never sees it.
//
// Secrets this function needs (Supabase → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY  your key from console.anthropic.com
//   ALLOWED_EMAILS     the email(s) you sign in to Oh-See with, comma-separated
// Optional:
//   NOVA_MODEL         defaults to claude-sonnet-5-5

import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ error: "bad_request" }, 405);

  // 1. Only you, signed in, may use your key.
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const supa = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data: { user } } = token ? await supa.auth.getUser(token) : { data: { user: null } };
  if (!user) return reply({ error: "sign_in" }, 401);
  const allowed = (Deno.env.get("ALLOWED_EMAILS") ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  if (!allowed.includes((user.email ?? "").toLowerCase())) return reply({ error: "not_allowed" }, 403);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return reply({ error: "not_configured" }, 503);

  let body: any;
  try { body = await req.json(); } catch { return reply({ error: "bad_request" }, 400); }
  if (body?.ping) return reply({ ok: true });

  const system = String(body?.system ?? "").slice(0, 80000);
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-30) : [];
  if (!messages.length) return reply({ error: "bad_request" }, 400);
  const tools = body?.search === false ? undefined : [{ type: "web_search_20250305", name: "web_search", max_uses: 6 }];

  // Claude needs the conversation to end on your message, so drop any trailing replies.
  while (messages.length && messages[messages.length - 1]?.role !== "user") messages.pop();
  if (!messages.length) return reply({ error: "bad_request" }, 400);

  // 2. Ask Claude. A long web search can pause the answer; when it does, hand back what
  //    Claude has so far and ask it to carry on (up to 4 rounds).
  const content: any[] = [];
  let searches = 0, input = 0, output = 0;
  for (let i = 0; i < 4; i++) {
    const convo = content.length
      ? [...messages, { role: "assistant", content }, { role: "user", content: "Please continue where you left off." }]
      : messages;
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: Deno.env.get("NOVA_MODEL") || "claude-sonnet-5-5",
        max_tokens: Math.min(Number(body?.max_tokens) || 4000, 8000),
        system,
        messages: convo,
        ...(tools ? { tools } : {}),
      }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      // If a follow-up round fails, still send back the answer written so far.
      if (content.some((b) => b.type === "text" && b.text?.trim())) break;
      return reply({ error: "api", detail: d?.error?.message ?? r.statusText }, 502);
    }
    content.push(...(d.content ?? []));
    searches += d.usage?.server_tool_use?.web_search_requests ?? 0;
    input += d.usage?.input_tokens ?? 0;
    output += d.usage?.output_tokens ?? 0;
    if (d.stop_reason !== "pause_turn") break;
  }

  // 3. Send back the answer text and the pages it cited.
  const text = content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  const seen = new Set<string>();
  const sources: { url: string; title: string }[] = [];
  for (const b of content) for (const c of b.citations ?? []) {
    if (c.url && !seen.has(c.url)) { seen.add(c.url); sources.push({ url: c.url, title: c.title ?? c.url }); }
  }
  return reply({ text, sources: sources.slice(0, 12), searches, usage: { input, output } });
});
