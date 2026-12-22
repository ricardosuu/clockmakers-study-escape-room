// Tiny synthesized sound effects — no audio files, everything is WebAudio.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, { type = "sine", dur = 0.15, gain = 0.12, delay = 0, slideTo = null } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.12, gain = 0.08, delay = 0, freq = 900 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, { type: "triangle", dur: 0.07, gain: 0.07 }); },
  inspect() { tone(440, { type: "sine", dur: 0.12, gain: 0.08 }); tone(587, { dur: 0.14, gain: 0.06, delay: 0.07 }); },
  key() { tone(880, { type: "square", dur: 0.06, gain: 0.035 }); },
  wrong() { tone(196, { type: "sawtooth", dur: 0.22, gain: 0.07 }); tone(185, { type: "sawtooth", dur: 0.26, gain: 0.07, delay: 0.1 }); },
  unlock() {
    noise({ dur: 0.08, gain: 0.12, freq: 2400 });
    tone(523, { type: "triangle", dur: 0.16, gain: 0.1, delay: 0.05 });
    tone(784, { type: "triangle", dur: 0.22, gain: 0.1, delay: 0.16 });
  },
  pickup() { tone(784, { dur: 0.12, gain: 0.09 }); tone(1047, { dur: 0.18, gain: 0.09, delay: 0.09 }); },
  dial() { noise({ dur: 0.05, gain: 0.1, freq: 1600 }); tone(392, { type: "triangle", dur: 0.09, gain: 0.07 }); },
  crank() {
    for (let i = 0; i < 5; i++) noise({ dur: 0.07, gain: 0.09, freq: 700 + i * 160, delay: i * 0.16 });
    tone(330, { type: "triangle", dur: 0.3, gain: 0.08, delay: 0.85, slideTo: 494 });
  },
  creak() { tone(140, { type: "sawtooth", dur: 0.7, gain: 0.045, slideTo: 90 }); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: "triangle", dur: 0.34, gain: 0.11, delay: i * 0.16 }));
    tone(1319, { dur: 0.6, gain: 0.1, delay: 0.68 });
  },
};
