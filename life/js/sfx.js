/* Four short sounds. Drop a new file with the same name in sounds/ to change one.
   Off switch in Settings. They mix with your music and stay quiet when the phone is on silent. */
const NAMES = ['in', 'out', 'pop', 'win'], VOL = { in: .5, out: .4, pop: .5, win: .5 }, buf = {}, tag = {}; let cx = null, bad = false, seen = null;
export const sound = { get on() { try { return localStorage.getItem('mc-sound') !== 'off'; } catch { return true; } }, set on(v) { try { localStorage.setItem('mc-sound', v ? '' : 'off'); } catch { } } };
const url = n => `sounds/${n}.mp3`;
function wake() {
  if (!sound.on) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { }
  try { if (!cx) { cx = new (self.AudioContext || self.webkitAudioContext)({ latencyHint: 'interactive' }); NAMES.forEach(async n => { try { buf[n] = await cx.decodeAudioData(await (await fetch(url(n))).arrayBuffer()); } catch { } }); } if (cx.state !== 'running') cx.resume(); } catch { bad = true; }
}
/* phones only allow sound after a tap */
for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
export function sfx(n, vol = 1) {
  if (!sound.on || document.hidden) return; const v = VOL[n] * vol;
  /* some iPhones leave the clock frozen after the app has been in the background: use a plain player then */
  if (cx) { const now = performance.now(); if (seen && now - seen[0] > 400 && cx.state === 'running' && cx.currentTime === seen[1]) bad = true; seen = [now, cx.currentTime]; }
  try { if (!bad && cx?.state === 'running' && buf[n]) { const s = cx.createBufferSource(), g = cx.createGain(); s.buffer = buf[n]; g.gain.value = v; s.connect(g).connect(cx.destination); s.start(); return; } if (!cx && !bad) return; const a = tag[n] ||= new Audio(url(n)); a.volume = v; a.currentTime = 0; a.play().catch(() => { }); } catch { }
}
