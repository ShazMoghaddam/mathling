/* Sound, a little buzz on phones, and reading questions aloud. All optional, all switchable in the grown-up corner. */

import { sayFractions } from "./engine.js";

let audio = null;

function tone(freq, start, length, volume = 0.06) {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, audio.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(audio.currentTime + start);
  osc.stop(audio.currentTime + start + length + 0.05);
}

/** kind: "right", "notyet" or "done". The "not yet" sound is soft on purpose: a mistake isn't a failure. */
export function play(kind, on) {
  if (!on) return;
  try {
    if (kind === "right") { tone(660, 0, 0.12); tone(880, 0.1, 0.18); navigator.vibrate?.(20); }
    if (kind === "notyet") { tone(392, 0, 0.2, 0.04); }
    if (kind === "done") { tone(523, 0, 0.12); tone(659, 0.12, 0.12); tone(784, 0.24, 0.25); navigator.vibrate?.([20, 40, 20]); }
  } catch { /* no sound on this device */ }
}

export const canSpeak = () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";

/** Read text aloud in a British English voice where there is one. */
export function speak(text) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(sayFractions(text).replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus "));
  const voice = synth.getVoices().find((v) => v.lang === "en-GB") ?? synth.getVoices().find((v) => v.lang?.startsWith("en"));
  if (voice) u.voice = voice;
  u.lang = "en-GB";
  u.rate = 0.92;
  synth.speak(u);
}

export const stopSpeaking = () => { if (canSpeak()) window.speechSynthesis.cancel(); };
