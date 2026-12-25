#!/bin/bash
# Text Helper for Main Character. Builds a tiny app on this Mac that checks who texted last.
# It reads times only for people you've added, decides on this Mac if something sounds urgent,
# and never sends your messages anywhere. To remove it:  bash install.sh remove
set -e
APP="$HOME/Applications/Text Helper.app"; LA="$HOME/Library/LaunchAgents/com.maincharacter.texthelper.plist"; CFG="$HOME/Library/Application Support/Text Helper"
[ "$(uname)" = Darwin ] || { echo "This only works on a Mac."; exit 1; }
if [ "$1" = remove ]; then launchctl unload "$LA" 2>/dev/null || true; osascript -e 'quit app "Text Helper"' 2>/dev/null || true; /bin/rm -rf "$APP" "$CFG" "$LA"; echo "Text Helper is gone."; exit 0; fi
echo "$1" | grep -Eq '^[0-9a-f]{48}$' || { echo "That setup line is incomplete. Copy it again from the app."; exit 1; }
osascript -e 'quit app "Text Helper"' 2>/dev/null || true
mkdir -p "$HOME/Applications" "$HOME/Library/LaunchAgents" "$CFG"; printf %s "$1" > "$CFG/key"; chmod 600 "$CFG/key"
SRC="$(mktemp -d)/helper.js"
cat > "$SRC" <<'JS'
var URL_ = 'https://ayjmnlzyrwiydtyrlvym.supabase.co/functions/v1/hub-texts';
/* newer macOS keeps the words in a packed form; this finds the text inside it */
function unpack(hex) {
  var i = hex.indexOf('4E53537472696E67'); if (i < 0) return ''; i = hex.indexOf('2B', i + 16); if (i < 0) return ''; if (i % 2) i = hex.indexOf('2B', i + 1); i += 2;
  var b = function (k) { return parseInt(hex.substr(i + k * 2, 2), 16) }, n = b(0), s = 1; if (n === 0x81) { n = b(1) + b(2) * 256; s = 3 } else if (n === 0x82) { n = b(1) + b(2) * 256 + b(3) * 65536; s = 5 }
  var h = hex.substr(i + s * 2, n * 2); try { return decodeURIComponent(h.replace(/(..)/g, '%$1')) } catch (e) { return '' }
}
/* 1 today, 2 tonight, 3 tomorrow, 4 needs an answer, 5 urgent, 6 deadline */
function urgent(t) {
  t = String(t || '').toLowerCase(); if (/\b(asap|urgent|emergency|right away|call me (now|back)|need you)\b/.test(t)) return 5; if (/\b(deadline|due (today|tomorrow|by)|rsvp|by (noon|midnight|\d{1,2} ?(am|pm)|end of day|eod))\b/.test(t)) return 6;
  var ask = /\?|\blet me know\b|\bconfirm\b/.test(t); if (ask && /\btonight\b/.test(t)) return 2; if (ask && /\b(today|this (morning|afternoon|evening)|in an hour|rn|right now)\b/.test(t)) return 1; if (ask && /\btomorrow\b/.test(t)) return 3; if (/\blet me know\b|\bare you (coming|free|in)\b|\bwhat time\b|\bcan you confirm\b/.test(t)) return 4; return 0;
}
function query(watch) { var L = watch.filter(function (h) { return /^[+a-z0-9@._-]+$/i.test(h) }).map(function (h) { return "'" + h + "'" }).join(','); return "select lower(c.chat_identifier), m.is_from_me, max(m.date), replace(replace(coalesce(m.text,''),char(10),' '),'|',' '), hex(coalesce(m.attributedBody,x'')) from message m join chat_message_join j on j.message_id=m.ROWID join chat c on c.ROWID=j.chat_id where c.style=45 and lower(c.chat_identifier) in (" + L + ") and m.item_type=0 and coalesce(m.associated_message_type,0)=0 group by lower(c.chat_identifier), m.is_from_me;" }
function digest(out) { var M = {}; out.split(/[\r\n]+/).forEach(function (l) { var f = l.split('|'); if (f.length < 5) return; var r = M[f[0]] = M[f[0]] || { h: f[0], in: 0, out: 0, u: 0 }, t = Math.floor(+f[2] / 1e9) + 978307200; if (f[1] === '1') r.out = Math.max(r.out, t); else if (t > r.in) { r.in = t; r.w = f[3] && f[3] !== '\ufffc' ? f[3] : unpack(f[4]) } }); return Object.keys(M).map(function (k) { var r = M[k]; return { h: r.h, in: r.in, out: r.out, u: r.in > r.out ? urgent(r.w) : 0 } }) }
/* ---- mac only below ---- */
var last = '', seen = 0;
function tick() {
  var A = Application.currentApplication(); A.includeStandardAdditions = true; var q = function (s) { return "'" + String(s).replace(/'/g, "'\\''") + "'" }, H = A.pathTo('home folder').toString(), K = '"$(cat ' + q(H + '/Library/Application Support/Text Helper/key') + ')"', C = '/usr/bin/curl -fsS -m 20 -H "x-helper-key: "' + K + ' ';
  var w = JSON.parse(A.doShellScript(C + q(URL_))).watch; if (!w.length) return; var rows = digest(A.doShellScript('/usr/bin/sqlite3 -readonly ' + q(H + '/Library/Messages/chat.db') + ' ' + q(query(w)), { alteringLineEndings: false })), b = JSON.stringify({ rows: rows });
  if (b === last && Date.now() - seen < 9e5) return; A.doShellScript(C + '-H "content-type: application/json" -d ' + q(b) + ' ' + q(URL_)); last = b; seen = Date.now();
}
function run() { }
function idle() { try { tick() } catch (e) { console.log(e) } return 60 }
JS
/bin/rm -rf "$APP"; osacompile -l JavaScript -s -o "$APP" "$SRC"
defaults write "$APP/Contents/Info" LSUIElement -bool true; defaults write "$APP/Contents/Info" CFBundleIdentifier com.maincharacter.texthelper; plutil -convert xml1 "$APP/Contents/Info.plist"; codesign --force --deep -s - "$APP" 2>/dev/null
cat > "$LA" <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>Label</key><string>com.maincharacter.texthelper</string><key>ProgramArguments</key><array><string>/usr/bin/open</string><string>-g</string><string>$APP</string></array><key>RunAtLoad</key><true/></dict></plist>
P
launchctl unload "$LA" 2>/dev/null || true; launchctl load "$LA"
open "x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles"; open -R "$APP"
echo; echo "Almost there. In the Settings window, turn on Text Helper under Full Disk Access."; echo "If it isn't listed, drag Text Helper from the Finder window into that list."; echo "Then log out and back in, or open Text Helper once."
