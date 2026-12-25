/* Four short sounds. Drop a new file with the same name in sounds/ to change one.
   Off switch in Settings. They mix with your music and stay quiet when the phone is on silent. */
import { player, onPlayer } from './audio.js';
const NAMES = ['in', 'out', 'pop', 'win'], VOL = { in: .5, out: .4, pop: .5, win: .5 }, buf = {}, tag = {};
export const sound = { get on() { try { return localStorage.getItem('mc-sound') !== 'off'; } catch { return true; } }, set on(v) { try { localStorage.setItem('mc-sound', v ? '' : 'off'); } catch { } } };
const url = n => `sounds/${n}.mp3`;
onPlayer(c => NAMES.forEach(async n => { if (buf[n]) return; try { buf[n] = await c.decodeAudioData(await (await fetch(url(n))).arrayBuffer()); } catch { } }));
export function sfx(n, vol = 1) {
  if (!sound.on || document.hidden) return; const v = VOL[n] * vol;
  try { if (!navigator.userActivation || navigator.userActivation.hasBeenActive) { const c = player(); if (c?.state === 'running' && buf[n]) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf[n]; g.gain.value = v; s.connect(g).connect(c.destination); s.start(); return; } if (!c) { const a = tag[n] ||= new Audio(url(n)); a.volume = v; a.currentTime = 0; a.play().catch(() => { }); } } } catch { }
}
