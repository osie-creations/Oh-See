# Main Character
A life hub in a comic-book building. Plain files, no build step: serve the folder and open index.html.
Sign-in and saved data use the same Supabase project as Bloom Budget (tables starting with hub_). Marketing connects to the Oh-See project with its own sign-in.
- js/building.js draws the 3D rooms. js/daily.js and js/rooms.js hold the sections. js/logic.js holds the rules.
- To add a room: write it like the others, list it in ROOMS in js/app.js, and give it a room in js/building.js.
- supabase/ holds the database setup and server functions. mac/ holds the iMessage helper; install.sh contains a copy of helper.js.
- Change V in sw.js with every release so phones pick it up.
