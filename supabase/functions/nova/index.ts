// Oh-See · Nova
// Lets the Oh-See app ask Claude and get the answer back inside the app, streamed word by word.
// Your Anthropic API key stays here on the server; the app never sees it.
//
// Secrets this function needs (Supabase → Edge Functions → Secrets):
//   ANTHROPIC_API_KEY  your key from the Claude Console
//   ALLOWED_EMAILS     the email(s) you sign in to Oh-See with, comma-separated
// Optional:
//   NOVA_MODEL         defaults to claude-sonnet-5-5
//
// Request body: { system, messages, search?: boolean, max_tokens?: number, stream?: boolean, tools?: [...] }
//  - stream:true  → Server-Sent Events: {t:"text"} chunks, {status:"searching"}, then {done:true, sources, stop}
//  - otherwise    → JSON { text, sources, searches, usage, stop }
//  - tools: [{ name, description, input_schema }] the app runs itself (Meeks adding a to-do, a post or a date).
//    When Claude asks for one, the answer ends with stop:"tool_use" plus content (Claude's whole turn); the app
//    runs the tool and asks again with that turn and a tool_result added to messages.

import { createClient } from "npm:@supabase/supabase-js@2";

const API = "https://api.anthropic.com/v1/messages";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const CONTINUE = { role: "user", content: "Please continue where you left off." };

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
  if (body?.ping) return reply({ ok: true, stream: true });

  const system = String(body?.system ?? "").slice(0, 90000);
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-30) : [];
  // Claude needs the conversation to end on your message, so drop any trailing replies.
  while (messages.length && messages[messages.length - 1]?.role !== "user") messages.pop();
  if (!messages.length) return reply({ error: "bad_request" }, 400);
  // The app's own tools: names and schemas only; the app runs them itself and sends back what happened.
  const own = (Array.isArray(body?.tools) ? body.tools : []).slice(0, 8).filter((t: any) =>
    t && /^[A-Za-z0-9_-]{1,64}$/.test(String(t.name)) && t.input_schema && typeof t.input_schema === "object" &&
    JSON.stringify(t.input_schema).length < 6000
  ).map((t: any) => ({ name: String(t.name), description: String(t.description ?? "").slice(0, 1000), input_schema: t.input_schema }));
  const tools = [...(body?.search === false ? [] : [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }]), ...own];
  const base = {
    model: Deno.env.get("NOVA_MODEL") || "claude-sonnet-5-5",
    max_tokens: Math.min(Number(body?.max_tokens) || 4000, 12000),
    system,
    ...(tools.length ? { tools } : {}),
  };
  const call = (msgs: unknown[], stream: boolean) =>
    fetch(API, {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ ...base, messages: msgs, ...(stream ? { stream: true } : {}) }),
    });

  // 2a. Streaming: pass Claude's words through as they arrive.
  if (body?.stream) {
    const enc = new TextEncoder(), dec = new TextDecoder();
    const stream = new ReadableStream({
      async start(ctrl) {
        const send = (o: unknown) => ctrl.enqueue(enc.encode(`data: ${JSON.stringify(o)}\n\n`));
        const sources: { url: string; title: string }[] = [];
        const seen = new Set<string>();
        let text = "";
        let blocks: any[] = [];
        let last: string | null = null;
        try {
          for (let round = 0; round < 4; round++) {
            // A long web search can pause the answer: hand back what Claude has so far and ask it to carry on.
            const msgs = round === 0 ? messages : [...messages, { role: "assistant", content: blocks }, CONTINUE];
            let r = await call(msgs, true);
            if (!r.ok && round > 0) r = await call([...messages, { role: "assistant", content: text || "…" }, CONTINUE], true);
            if (!r.ok) {
              const d = await r.json().catch(() => ({}));
              if (!text) send({ error: "api", detail: d?.error?.message ?? r.statusText });
              break;
            }
            const reader = r.body!.getReader();
            let buf = "", stop: string | null = null;
            const turn: any[] = [];
            const partial: Record<number, string> = {};
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              buf += dec.decode(value, { stream: true });
              let i;
              while ((i = buf.indexOf("\n\n")) >= 0) {
                const chunk = buf.slice(0, i);
                buf = buf.slice(i + 2);
                const line = chunk.split("\n").find((l) => l.startsWith("data:"));
                if (!line) continue;
                let ev: any;
                try { ev = JSON.parse(line.slice(5)); } catch { continue; }
                if (ev.type === "content_block_start") {
                  turn[ev.index] = structuredClone(ev.content_block);
                  if (ev.content_block?.type === "server_tool_use") send({ status: "searching" });
                  if (ev.content_block?.type === "web_search_tool_result") send({ status: "reading" });
                } else if (ev.type === "content_block_delta") {
                  const b = turn[ev.index];
                  if (ev.delta?.type === "text_delta") {
                    text += ev.delta.text;
                    if (b) b.text = (b.text ?? "") + ev.delta.text;
                    send({ t: ev.delta.text });
                  } else if (ev.delta?.type === "citations_delta") {
                    const c = ev.delta.citation;
                    if (b) (b.citations ??= []).push(c);
                    if (c?.url && !seen.has(c.url)) { seen.add(c.url); sources.push({ url: c.url, title: c.title ?? c.url }); }
                  } else if (ev.delta?.type === "input_json_delta") {
                    partial[ev.index] = (partial[ev.index] ?? "") + (ev.delta.partial_json ?? "");
                  }
                } else if (ev.type === "content_block_stop") {
                  const b = turn[ev.index];
                  if (b && partial[ev.index] != null) { try { b.input = JSON.parse(partial[ev.index] || "{}"); } catch { b.input = {}; } }
                } else if (ev.type === "message_delta") {
                  stop = ev.delta?.stop_reason ?? stop;
                } else if (ev.type === "error") {
                  if (!text) send({ error: "api", detail: ev.error?.message ?? "stream error" });
                }
              }
            }
            blocks = [...blocks, ...turn.filter(Boolean)];
            last = stop;
            if (stop !== "pause_turn") break;
          }
          send({ done: true, sources: sources.slice(0, 12), stop: last, ...(last === "tool_use" ? { content: blocks } : {}) });
        } catch (e) {
          send({ error: "stream", detail: String(e) });
        }
        ctrl.close();
      },
    });
    return new Response(stream, { headers: { ...CORS, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
  }

  // 2b. One-shot JSON answer.
  const content: any[] = [];
  let searches = 0, input = 0, output = 0, stop: string | null = null;
  for (let i = 0; i < 4; i++) {
    const convo = content.length ? [...messages, { role: "assistant", content }, CONTINUE] : messages;
    const r = await call(convo, false);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (content.some((b) => b.type === "text" && b.text?.trim())) break;
      return reply({ error: "api", detail: d?.error?.message ?? r.statusText }, 502);
    }
    content.push(...(d.content ?? []));
    searches += d.usage?.server_tool_use?.web_search_requests ?? 0;
    input += d.usage?.input_tokens ?? 0;
    output += d.usage?.output_tokens ?? 0;
    stop = d.stop_reason ?? null;
    if (d.stop_reason !== "pause_turn") break;
  }
  const text = content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
  const seen = new Set<string>();
  const sources: { url: string; title: string }[] = [];
  for (const b of content) for (const c of b.citations ?? []) {
    if (c.url && !seen.has(c.url)) { seen.add(c.url); sources.push({ url: c.url, title: c.title ?? c.url }); }
  }
  return reply({ text, sources: sources.slice(0, 12), searches, usage: { input, output }, stop, ...(stop === "tool_use" ? { content } : {}) });
});
