// Island Life — original generative soundtrack. Four moods follow the clock (morning, day, evening, night),
// with seasonal colour (winter bells, summer shakers) and softer, sparser playing in the rain or indoors.
const MOODS = {
  morning: { bpm: 92, root: 67, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12]], lead: 'triangle', perc: 0.5, swing: 0.08 },
  day: { bpm: 108, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], lead: 'square', perc: 1, swing: 0.12 },
  evening: { bpm: 84, root: 63, scale: [0, 2, 3, 5, 7, 9, 10], prog: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [9, 12, 16, 19]], lead: 'sine', perc: 0.6, swing: 0.18 },
  night: { bpm: 66, root: 57, scale: [0, 2, 3, 5, 7, 8, 10], prog: [[0, 3, 7, 10], [8, 12, 15, 19], [5, 8, 12, 15], [7, 11, 14, 17]], lead: 'sine', perc: 0.25, swing: 0.1 },
};
const moodFor = h => h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 20 ? 'evening' : 'night';
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function startMusic(ac, out, getState) {
  const bus = ac.createGain(); bus.gain.value = 0.9;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; bus.connect(lp); lp.connect(out);
  const noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  let mood = null, M = null, melody = [], step = 0, next = ac.currentTime + 0.2, bar = 0;

  const note = (f, t, d, type, v, det = 0) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05); };
  const pad = (fs, t, d, v) => fs.forEach(f => { for (const det of [-7, 7]) { const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; fl.type = 'lowpass'; fl.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.3); g.gain.linearRampToValueAtTime(0, t + d); o.connect(fl); fl.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05); } });
  const hit = (t, freq, d, v, type = 'bandpass') => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + d + 0.02); };
  const kick = (t, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.2); };

  function compose(key, daySeed) {
    // An 8-bar melody per mood and day: a gentle random walk over the scale, anchored on chord tones.
    const r = rng(daySeed * 31 + key.length * 977), m = MOODS[key], mel = [];
    let deg = 2;
    for (let b = 0; b < 8; b++) for (let s = 0; s < 8; s++) {
      const rest = r() < (key === 'night' ? 0.55 : 0.3) || (s % 2 === 1 && r() < 0.5);
      if (s === 0) deg = m.scale.indexOf(m.prog[b % 4][0] % 12) >= 0 ? m.scale.indexOf(m.prog[b % 4][0] % 12) + m.scale.length : deg;
      else deg += [-2, -1, -1, 0, 1, 1, 2][(r() * 7) | 0];
      deg = Math.max(2, Math.min(m.scale.length * 2 + 2, deg));
      mel.push(rest ? null : deg);
    }
    return mel;
  }
  function tick() {
    const st = getState(); if (!st) return;
    const key = moodFor(st.hour);
    if (key !== mood || st.day !== tick.day) { mood = key; tick.day = st.day; M = MOODS[key]; melody = compose(key, st.day); step = 0; bar = 0; }
    const spb = 60 / M.bpm / 2, quiet = st.indoor ? 0.6 : 1, wet = st.weather === 'rain' || st.weather === 'snow';
    lp.frequency.setTargetAtTime(wet || st.indoor ? 2200 : 9000, ac.currentTime, 0.5);
    bus.gain.setTargetAtTime(st.on ? 0.9 * quiet : 0, ac.currentTime, 0.3);
    while (next < ac.currentTime + 0.25) {
      const s = step % 8, b = bar % 8, chord = M.prog[b % 4], t = next + (s % 2 ? spb * M.swing : 0), R = M.root;
      if (s === 0) { pad(chord.slice(0, 3).map(c => mtof(R - 12 + c)), t, spb * 8, 0.012); note(mtof(R - 24 + chord[0]), t, spb * 3, 'triangle', 0.09); }
      if (s === 4) note(mtof(R - 24 + chord[st.hour % 2 ? 2 : 0]), t, spb * 2.5, 'triangle', 0.07);
      if (key !== 'night' && (s === 2 || s === 6)) { const c = chord[(s / 2) % chord.length]; note(mtof(R + c), t, spb * 1.2, 'sine', 0.025); }
      const d = melody[b * 8 + s];
      if (d != null) {
        const oct = Math.floor(d / M.scale.length), pc = M.scale[d % M.scale.length], f = mtof(R + pc + 12 * (oct - 1));
        note(f, t, key === 'night' ? spb * 4 : spb * 1.8, M.lead, key === 'day' ? 0.022 : 0.045);
        if (st.season === 'winter') note(f * 2, t, spb * 5, 'sine', 0.018); // sleigh-bell sparkle
      }
      const pk = M.perc * (wet ? 0.3 : 1) * quiet;
      if (pk > 0.2) {
        if (s === 0 || (key === 'day' && s === 4)) kick(t, 0.09 * pk);
        if (s === 4 && key !== 'night') hit(t, 1800, 0.12, 0.05 * pk);
        if (s % 2 === 1 || st.season === 'summer') hit(t, 7000, 0.04, (st.season === 'summer' ? 0.03 : 0.018) * pk, 'highpass');
      }
      next += spb; step++; if (step % 8 === 0) bar++;
    }
  }
  setInterval(() => { if (!document.hidden) tick(); }, 60);
}
