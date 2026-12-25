/* Everything you hear goes through here, because iPhones are fussy about it.
   Small effects (sfx.js) stay quiet when the phone is on silent. Sound you asked for, like a piano key or a spoken word,
   plays anyway, the way music and videos do. */
const AC = self.AudioContext || self.webkitAudioContext, S = navigator.audioSession, IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let cx = null, seen = null, until = 0, quiet = null, timer = 0; const fresh = new Set();
/* one player for the whole app. Coming back from the background can leave it stuck, so a stuck one gets replaced */
export function player() {
  if (!AC) return null; const now = performance.now(); if (cx && (cx.state === 'closed' || (seen && now - seen[0] > 400 && cx.state === 'running' && cx.currentTime === seen[1]))) { try { cx.close(); } catch { } cx = null; }
  if (!cx) { cx = new AC({ latencyHint: 'interactive' }); seen = null; fresh.forEach(f => f(cx)); } if (cx.state !== 'running') cx.resume()?.catch?.(() => { }); seen = cx.state === 'running' ? [now, cx.currentTime] : null; return cx;
}
export const onPlayer = f => { fresh.add(f); if (cx) f(cx); };
const kind = t => { try { if (S && S.type !== t) S.type = t; } catch { } };
/* a tenth of a second of nothing. Playing it is what makes the phone switch over */
function hush() { const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => b[o + i] = c.charCodeAt(0)); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); let s = ''; b.forEach(x => s += String.fromCharCode(x)); const a = new Audio('data:audio/wav;base64,' + btoa(s)); a.setAttribute('playsinline', ''); a.disableRemotePlayback = true; return a; }
/* call this inside the tap, right before the sound */
export function loud(ms = 20000) {
  until = Math.max(until, Date.now() + ms); kind('playback'); if (IOS) try { quiet ||= hush(); quiet.loop = !S; quiet.currentTime = 0; quiet.play()?.catch?.(() => { }); } catch { }
  clearTimeout(timer); const rest = () => { if (Date.now() < until || ('speechSynthesis' in self && speechSynthesis.speaking)) { timer = setTimeout(rest, 3000); return; } if (quiet && !S) quiet.pause(); kind('ambient'); }; timer = setTimeout(rest, ms + 100); return player();
}
/* phones only allow sound after a real tap, and lifting the finger is what counts as one */
const wake = () => { if (Date.now() > until) kind('ambient'); player(); }; for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
/* without this, iPhones never show buttons being pressed */
document.addEventListener('touchstart', () => { }, { passive: true });

/* ---------- a note ---------- */
export function tone(m, len = .7) {
  try {
    const c = loud(); if (!c) return; const t = c.currentTime + .01, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len); g.connect(c.destination);
    for (const [k, v] of [[1, 1], [2, .35], [3, .12]]) { const o = c.createOscillator(), h = c.createGain(); o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12) * k; h.gain.value = v; o.connect(h).connect(g); o.start(t); o.stop(t + len); }
  } catch { }
}

/* ---------- speaking ---------- */
export const canTalk = 'speechSynthesis' in self && 'SpeechSynthesisUtterance' in self; const T = canTalk ? speechSynthesis : null; let hold = null, turn = 0; if (T) { T.getVoices(); T.addEventListener?.('voiceschanged', () => { }); }
/* the natural voice for each language first, the robotic novelty ones never */
const NICE = /paulina|m[oó]nica|marisol|thomas|audrey|am[eé]lie|aurelie|milena|katya|yuri|nora|henrik|lesya|google/i, ROBOT = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|albert|bells|bubbles|jester|organ|trinoids|whisper|zarvox/i;
export const voices = () => T ? T.getVoices() : [];
export function voiceFor(tags) { const V = voices(), key = v => v.lang.replace('_', '-').toLowerCase(); for (const w of tags) { const m = V.filter(v => key(v) === w.toLowerCase() || key(v).startsWith(w.toLowerCase() + '-')); if (m.length) { const r = v => (/premium|enhanced|siri/i.test(v.name) ? 4 : 0) + (NICE.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0) - (ROBOT.test(v.name) ? 9 : 0); return m.sort((a, b) => r(b) - r(a))[0]; } } return null; }
/* on(true) when it starts, on(false) when it's done. Stopping one word and starting the next in the same breath
   makes iPhones drop the second, so there's a short pause between, and a second try if it gets stuck in line. */
export function speak(text, { lang, voice, rate = .9 } = {}, on = () => { }) {
  if (!T) return false; loud(); const me = ++turn; let tries = 0, up = false; hold?.on?.(false);
  const go = () => {
    if (me !== turn) return; const u = new SpeechSynthesisUtterance(text); u.lang = voice?.lang || lang; if (voice) u.voice = voice; u.rate = rate; u.volume = 1; hold = { u, on }; const done = () => { if (me === turn) { on(false); hold = null; } }; u.onstart = () => { up = true; }; u.onend = done; u.onerror = done; if (T.paused) T.resume(); T.speak(u);
    setTimeout(() => { if (me === turn && !up && T.pending && !tries++) { T.cancel(); setTimeout(go, 140); } }, 1100); setTimeout(() => { if (me === turn && hold && !T.speaking && !T.pending) done(); }, 1500 + text.length * 130 / rate);
  };
  on(true); if (T.speaking || T.pending) { T.cancel(); setTimeout(go, 140); } else go(); return true;
}
export const shush = () => { turn++; hold?.on?.(false); hold = null; T?.cancel(); };
/* a word that will be spoken a moment after a tap needs the tap to have opened the door */
let primed = false; export function prime() { if (primed || !T || !IOS) return; primed = true; loud(); if (!T.speaking && !T.pending) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; T.speak(u); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (hold) shush(); } });
/* for the sound check in Settings */
export const report = () => ({ ios: IOS, session: S ? S.type : 'none', player: cx?.state || 'none', voices: voices().length });
