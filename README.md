# Oh-See

Home-screen launcher for the Oh-See Marketing Hub. Open https://osie-creations.github.io/oh-see/ in Safari, then Share → Add to Home Screen.

## In-app Nova (optional setup)

Nova answers inside Oh-See through a small Supabase Edge Function that holds your Anthropic API key.
Until it's set up, Nova falls back to opening Claude.

1. Get an API key at console.anthropic.com (add billing credit and set a monthly spend limit).
2. Supabase → Edge Functions → Deploy a new function → Via Editor. Name it `nova` and paste
   [`supabase/functions/nova/index.ts`](supabase/functions/nova/index.ts). Deploy.
3. Supabase → Edge Functions → Secrets: add `ANTHROPIC_API_KEY` (your key) and
   `ALLOWED_EMAILS` (the email you sign in to Oh-See with).
4. Reopen Oh-See. Nova shows a Send button when it's live.
