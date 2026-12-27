# Main Character
A life hub in a comic-book building. Plain files, no build step: serve the folder and open index.html.
Sign-in and saved data use the same Supabase project as Bloom Budget (tables starting with hub_). Marketing connects to the Oh-See project with its own sign-in.
- js/building.js draws the 3D rooms. js/daily.js and js/rooms.js hold the sections. js/logic.js holds the rules.
- To add a room: write it like the others, list it in ROOMS in js/app.js, and give it a room in js/building.js.
- js/calendar.js is the Calendar room in the attic. js/plan.js works out how a day fits together; js/day.js keeps the plan in step with to-dos, meals and events.
- Calendars are read from private links by supabase/functions/hub-cal, every 15 minutes. The link is stored on the server and never sent back to a device.
- js/quiz.js asks one question when the app opens. Each question is one line there; add your own.
- js/audio.js is where every sound starts: it keeps the piano and voices audible when an iPhone is on silent. js/lang.js is the Languages room; js/lang-data.js holds its words, phrases, basics and verbs, one per line. Anything not in there is worked out by the helper (tasks say and conj) and then kept.
- fonts/dela-ru and fira-ru are Dela Gothic One and Fira Sans (SIL Open Font License) for Russian letters.
- supabase/ holds the database setup and server functions. mac/ holds the iMessage helper; install.sh contains a copy of helper.js.
- Change V in sw.js with every release so phones pick it up.
- js/look.js holds each room's colours and paints its sky (gradient, brushed clouds, halftone, skyline). Change a colour there and the page, buttons and highlights follow.
- sounds/ has four short sounds (in, out, pop, win). Replace a file with one of the same name to change it, then bump V in sw.js.
- js/privacy.js is the Privacy room, the vault under the building (index 14 in ORDER; drawn by vault() in js/building.js). It keeps the people-search sites to check, with their search and opt-out links (from Yael Grauer's Big Ass Data Broker Opt-Out List), the official stop-junk lists, and a web search for your own email and phone (helper task exposed).
- js/subs.js is My subscriptions in the Money room: it finds charges that repeat in Bloom Budget (same place, about the same amount and day, two or more months running), well-known subscription names, and Bloom Budget's own repeats. Choices are kept in the hub (subx), never in Bloom Budget.

- `js/appt.js`: things that happen at a set time ("leave at 10", "breakfast around 11"). They're kept apart from to-dos, go on the calendar, and act as fixed blocks in the day plan. To-dos without a time still get fitted around them. The add form asks which kind it is, and "Type it out" (hub-ai `sort`) splits a typed paragraph into both kinds for you to check.
- Books are sorted into groups (GROUPS in js/rooms.js). Books saved without a cover get one looked up from Open Library the next time the Books room is opened.
