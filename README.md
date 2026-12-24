# Oh-See

Oh-See is a marketing planner: each client is a building on a 3D street, with a calendar, to-dos, the morning trend
briefing and Meeks, the built-in assistant. Open https://osie-creations.github.io/Oh-See/ in Safari, then
Share → Add to Home Screen (iPhone) or File → Add to Dock (Mac).

## What's where

- `index.html` + `platform.js` + the app files (`store.js`, `ui.js`, `objects.js`, `world.js`, `worlds.js`,
  `worlds2.js`, `worlds3.js`, `pages.js`, `meeks.js`, `paper.js`, `app.js`, `app.css`, `worlds.css`, `thumbs/`):
  the current app (the December 2026 update). It was first written to run inside Claude, where it asks the page
  for services with `self.claude.use(name)`. `platform.js` answers those calls from this site's own Supabase
  project instead (saved records, sign-in, Meeks, file storage, downloads, notifications, voice) and shows the
  sign-in screen before loading the app.
- `extras.js`: additions on top of that app, without changing what it already does: profile pictures (planets
  and classic books) in the top bar and in Worlds settings, the lock-screen alert switch in Reminders, and a
  campaign built from a PDF (Campaigns tab, or Meeks' New campaign page).
- `classic/index.html`: the earlier one-file Oh-See, kept as a backup. It reads and writes the same records.
- `data/`: the morning briefings, key dates and posting times, published each morning by the scheduled task.
- `sw.js`: the service worker that shows lock-screen notifications. It does not cache pages.

## Saved records

Everything is in the Supabase table `oh_docs` (one row per record, `user_id` + `path` + `data`), for example
`projects/film`, `todos/<id>`, `campaigns/<id>`, `chats/<id>`, `prefs/ui`. Both versions of the app use the same
paths, so either one shows the same work. Uploads go to the private storage buckets `oh-media` (photos) and
`oh-docs` (anything else, up to 50 MB); the app shows them through short-lived signed links.

## Meeks and notifications (Supabase)

Two Supabase Edge Functions live in `supabase/functions/`:

- `nova` streams Claude's answers into the app. It needs the secrets `ANTHROPIC_API_KEY` and `ALLOWED_EMAILS`.
  It also takes tools the app runs itself (Meeks adding a to-do, a post or a date): the answer ends with
  `stop: "tool_use"` and Claude's turn, the app runs the tool and asks again with the result.
- `push` sends the lock-screen notification "Your daily briefing is in". A database schedule (`pg_cron` job
  `oh-see-briefing-push`) calls it every 10 minutes in the morning; it sends once a day, after 8 am Eastern,
  as soon as `data/briefings/<today>.json` is published. Its keys live in the server-only table `push_config`.
  Devices are stored in `push_subs`; the app keeps each device's subscription saved when it opens.
