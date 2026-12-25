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
