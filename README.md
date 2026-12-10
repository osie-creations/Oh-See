# Oh-See

Home-screen launcher for the Oh-See Marketing Hub. Open https://osie-creations.github.io/oh-see/ in Safari, then Share → Add to Home Screen.

## Nova and notifications (Supabase)

Two Supabase Edge Functions live in `supabase/functions/`:

- `nova` streams Claude's answers into the app. It needs the secrets `ANTHROPIC_API_KEY` and `ALLOWED_EMAILS`.
- `push` sends the lock-screen notification "Your daily briefing is in". A database schedule (`pg_cron` job
  `oh-see-briefing-push`) calls it every 10 minutes in the morning; it sends once a day, after 8 am Eastern,
  as soon as `data/briefings/<today>.json` is published. Its keys live in the server-only table `push_config`.
  Devices sign up from Settings → Notifications (or the banner on Today), and are stored in `push_subs`.

`sw.js` is the service worker that shows those notifications. It does not cache pages.
