// Island Life — core: renderer, curved-world materials, helpers, audio, tweens, dialogue, toasts
import * as THREE from 'three';
export { THREE };

export const $ = id => document.getElementById(id);
export const isTouch = matchMedia('(pointer:coarse)').matches;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function hash(...v) { let h = 2166136261; for (const x of v) { const s = String(x); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } } return h >>> 0; }
export const pick = (arr, r = Math.random) => arr[(r() * arr.length) | 0];
// Clock: real time by default. ?date=YYYY-MM-DD and ?hour=H shift it (handy for trying seasons and events).
let OFF = 0;
{ const q = new URLSearchParams(location.search), t = new Date(), dq = q.get('date'), hq = q.get('hour');
  const tgt = new Date(t); if (dq && /^\d{4}-\d{2}-\d{2}$/.test(dq)) { const [y, m, d] = dq.split('-').map(Number); tgt.setFullYear(y, m - 1, d); }
  if (hq !== null && !isNaN(+hq)) tgt.setHours(+hq, 0, 0, 0); OFF = tgt - t; }
export const now = () => new Date(Date.now() + OFF);
export const dayNum = () => { const d = now(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
export const hourNow = () => { const d = now(); return d.getHours() + d.getMinutes() / 60; };
const SEAS = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
const FLIP = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' };
export const seasonOf = (d = now(), hemi = 'N') => { const s = SEAS[d.getMonth()]; return hemi === 'S' ? FLIP[s] : s; };
export const inHours = (h, [a, b]) => a <= b ? (h >= a && h < b) : (h >= a || h < b);
export const lerpAng = (a, b, t) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * t; };
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- renderer & scene ---------- */
export const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
export const scene = new THREE.Scene();
scene.background = new THREE.Color('#8fd3f4');
scene.fog = new THREE.Fog('#8fd3f4', 34, 82);
export const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 260);
export const hemi = new THREE.HemisphereLight('#ffffff', '#7a9a5a', 1.3); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff1d6', 2.2); sun.position.set(-12, 22, 10); scene.add(sun);
export const U = { curve: { value: 0.0006 }, time: { value: 0 } };

// Animal-Crossing-style rolling horizon: bend everything down with view depth.
export function bend(m, waves) {
  m.onBeforeCompile = s => {
    s.uniforms.uCurve = U.curve; s.uniforms.uTime = U.time;
    s.vertexShader = 'uniform float uCurve;\nuniform float uTime;\n' + s.vertexShader;
    if (waves) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z+=sin(position.x*0.35+uTime*1.1)*0.06+cos(position.y*0.42+uTime*0.8)*0.05;');
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.y-=mvPosition.z*mvPosition.z*uCurve;\ngl_Position=projectionMatrix*mvPosition;');
  };
  m.customProgramCacheKey = () => waves ? 'bendw' : 'bend';
  return m;
}
const mats = {};
export function M(c, smooth) { const k = c + (smooth ? 's' : 'f'); return mats[k] || (mats[k] = bend(new THREE.MeshLambertMaterial({ color: c, flatShading: !smooth }))); }
const tmats = {};
export function MT(m) { const k = m.uuid; if (!tmats[k]) { const t = m.clone(); t.transparent = true; t.opacity = 0.28; t.depthWrite = false; tmats[k] = bend(t); } return tmats[k]; }
const bmats = {};
export function B(c, o = 1) { const k = c + o; return bmats[k] || (bmats[k] = bend(new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 }))); }
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export function disposeGeo(obj) { obj.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }

/* ---------- tweens ---------- */
const tweens = [];
export const tween = (d, fn) => new Promise(res => tweens.push({ d, t: 0, fn, res }));
export const wait = s => tween(s, () => { });
export const ease = k => k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
export function updTweens(dt) { for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt; const k = Math.min(1, w.t / w.d); w.fn(k); if (k >= 1) { tweens.splice(i, 1); w.res(); } } }

/* ---------- audio ---------- */
export const snd = { on: true };
let AC = null, master = null, rainGain = null;
export function initAudio() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = snd.on ? 0.7 : 0; master.connect(AC.destination);
    const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const mk = (freq, vol) => { const s = AC.createBufferSource(); s.buffer = b; s.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; const g = AC.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(); return g; };
    const wv = mk(420, 0.05); const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 0.12; lg.gain.value = 0.035; l.connect(lg); lg.connect(wv.gain); l.start();
    rainGain = mk(2400, 0);
    const sc = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]; let step = 0;
    setInterval(() => { if (!snd.on || document.hidden) return; step++; if (step % 8 === 0) tone(sc[[0, 3, 4, 2][(step / 8 | 0) % 4]] / 2, 1.4, 'sine', 0.05); if (Math.random() < 0.5) tone(sc[(Math.random() * sc.length) | 0], 0.9, 'sine', 0.032); }, 480);
  } catch (e) { AC = null; }
}
export function setSound(on) { snd.on = on; if (master) master.gain.value = on ? 0.7 : 0; }
export function setRain(v) { if (rainGain) rainGain.gain.value = v * 0.06; }
export function tone(f, d, type, v, when = 0) {
  if (!AC) return; const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
}
export function noiseBurst(d, freq, v) {
  if (!AC) return; const n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; const g = AC.createGain(); g.gain.value = v; s.connect(f); f.connect(g); g.connect(master); s.start();
}
export const sfx = {
  blip: p => tone(360 * p * (0.85 + Math.random() * 0.5), 0.07, 'triangle', 0.08),
  chime: () => { tone(880, 0.25, 'sine', 0.12); tone(1320, 0.3, 'sine', 0.09, 0.08); },
  coin: () => { tone(988, 0.12, 'square', 0.05); tone(1319, 0.3, 'square', 0.05, 0.09); },
  fanfare: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, i * 0.11)); },
  rustle: () => noiseBurst(0.35, 1800, 0.25),
  chop: () => { noiseBurst(0.12, 700, 0.5); tone(160, 0.12, 'square', 0.04); },
  clink: () => { tone(1800, 0.15, 'square', 0.04); noiseBurst(0.08, 3000, 0.3); },
  dig: () => noiseBurst(0.25, 500, 0.5),
  splash: () => noiseBurst(0.5, 900, 0.5),
  plop: () => { tone(700, 0.08, 'sine', 0.08); tone(400, 0.1, 'sine', 0.06, 0.05); },
  swish: () => noiseBurst(0.18, 2500, 0.25),
  tick: () => tone(1200, 0.04, 'sine', 0.05),
  hop: () => tone(300, 0.15, 'triangle', 0.06),
  boom: () => { noiseBurst(0.9, 160, 0.7); tone(70, 0.6, 'sine', 0.08); },
  whistle: () => { if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(1800, t + 0.7); g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.85); },
};

/* ---------- toasts ---------- */
let toastT = 0;
export function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2300); }

/* ---------- dialogue ---------- */
export const D = { on: false, text: '', acc: 0, shown: 0, typing: false, res: null, choice: null, pitch: 1, vars: {} };
export function say(name, text, choice, opts = {}) {
  text = text.replace(/\{(\w+)\}/g, (m, k) => D.vars[k] ?? m);
  Object.assign(D, { on: true, text, acc: 0, shown: 0, typing: true, choice: choice || null, pitch: opts.pitch || 1 });
  $('dlg').hidden = false; const n = $('dname'); n.textContent = name; n.style.background = opts.color || '#e8834f';
  $('dtext').textContent = ''; $('dnext').hidden = true; $('dchoices').innerHTML = '';
  return new Promise(r => D.res = r);
}
export function finishDlg(v) { const r = D.res; D.res = null; D.on = false; D.choice = null; $('dlg').hidden = true; r && r(v); }
export function advance() { if (!D.on) return; if (D.typing) { D.acc = 1e9; return; } if (!D.choice) finishDlg(); }
export function updDlg(dt) {
  if (!D.on || !D.typing) return;
  D.acc += dt * 46; const n = Math.min(D.text.length, Math.floor(D.acc));
  if (n > D.shown) { if ((n >> 1) !== (D.shown >> 1) && D.text[n - 1] !== ' ') sfx.blip(D.pitch); D.shown = n; $('dtext').textContent = D.text.slice(0, n); }
  if (n < D.text.length) return;
  D.typing = false; const box = $('dchoices');
  if (D.choice === 'name') {
    box.innerHTML = '<form id="nf"><input id="ni" maxlength="12" autocomplete="off" placeholder="Your name" aria-label="Your name"><button>That\'s me</button></form>';
    $('nf').onsubmit = e => { e.preventDefault(); const v = $('ni').value.trim().replace(/[<>{}]/g, ''); finishDlg(v || 'Sunny'); };
    setTimeout(() => $('ni').focus(), 50);
  } else if (D.choice) {
    D.choice.forEach((c, i) => { const b = document.createElement('button'); b.textContent = c; b.onclick = e => { e.stopPropagation(); finishDlg(i); }; box.appendChild(b); });
    setTimeout(() => box.firstChild && box.firstChild.focus(), 50);
  } else $('dnext').hidden = false;
}
$('dlg').addEventListener('pointerdown', e => { if (e.target.closest('#dchoices')) return; advance(); });

/* ---------- input state ---------- */
export const keys = {};
export const joy = { x: 0, y: 0, mag: 0, id: null, ox: 0, oy: 0 };
