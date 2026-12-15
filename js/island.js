// Island Life — seeded island generator: coastline, three cliff tiers with ramps, river with waterfalls and bridges, ponds
import { THREE, mulberry, sm, clamp, lerp, bend, M, mesh } from './core.js';
import { FRUITS } from './data.js';

export const BASE = 0.45, TH = 1.3;
const SYL = ['ka', 'lu', 'mo', 'ri', 'pa', 'no', 'shi', 'ta', 've', 'lo', 'mi', 'sa', 'ne', 'to', 'ra', 'bel', 'fen', 'wyn', 'dor', 'ma', 'hal', 'pi', 'ko', 'ze'];
const SUF = ['', '', ' Isle', ' Cay', ' Island', ' Key'];
export function islandName(r) { const n = 2 + (r() < 0.35); let s = ''; for (let i = 0; i < n; i++) s += SYL[(r() * SYL.length) | 0]; return s[0].toUpperCase() + s.slice(1) + SUF[(r() * SUF.length) | 0]; }

export function genIsland(seed) {
  for (let a = 0; a < 60; a++) { const I = tryGen((seed + a * 7919) >>> 0); if (I) return I; }
  return tryGen(seed >>> 0, true);
}

function tryGen(seed, force) {
  const r = mulberry(seed || 1), R = (a, b) => a + (b - a) * r();
  // Rounded-square coastline (same area as before) with a gentle wobble, so islands read as tidy and Animal-Crossing-like.
  const SP = R(3, 4.2), R0 = 45 + (4 - SP) * 1.2, rot = R(-0.12, 0.12);
  const HA = [2, 3, 5, 7, 11].map(k => [k, k <= 3 ? R(0.5, 1.6) : k <= 7 ? R(0.25, 0.9) : R(0.1, 0.35), r() * 6.2832]);
  const Rf = a => { const b = a + rot; let s = R0 / Math.pow(Math.abs(Math.cos(b)) ** SP + Math.abs(Math.sin(b)) ** SP, 1 / SP); for (const h of HA) s += h[1] * Math.sin(h[0] * a + h[2]); return s; };
  const sd = (x, z) => Rf(Math.atan2(z, x)) - Math.hypot(x, z);
  const SHORE_Z = Rf(Math.PI / 2);
  const DOCK = { x0: -1, x1: 1, z0: SHORE_Z - 2.4, z1: SHORE_Z + 6.5, y: 0.32 };
  const CAMP = { x: 0, z: Math.round(SHORE_Z - 15) };
  const NF = []; for (let i = 0; i < 4; i++) { const a = r() * 6.2832, f = R(0.04, 0.095); NF.push([Math.cos(a) * f, Math.sin(a) * f, r() * 6.2832, R(0.22, 0.38)]); }
  const t1 = R(-0.05, 0.2), t2 = t1 + R(0.42, 0.58);
  const noise = (x, z) => { let s = 0; for (const q of NF) s += q[3] * Math.sin(q[0] * x + q[1] * z + q[2]); return s; };
  const cd = (x, z) => Math.hypot(x - CAMP.x, z - CAMP.z);
  function vf(x, z, w) {
    const d = sd(x, z), c = cd(x, z); let v = noise(x, z);
    if (w === 1) { if (d < 13) v -= (13 - d) * 0.3; if (c < 17) v -= (17 - c) * 0.3; return v - t1; }
    if (d < 24) v -= (24 - d) * 0.3; if (c < 25) v -= (25 - c) * 0.3; return v - t2;
  }
  // Cliff tiers live on a 2.5-unit grid, cleaned up with a majority filter, so cliffs run in straight lines and 45-degree corners.
  const CS = 2.5, G0 = -70, GN = Math.ceil(140 / CS);
  function grid(w) {
    let g = new Uint8Array(GN * GN);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) g[j * GN + i] = vf(G0 + (i + 0.5) * CS, G0 + (j + 0.5) * CS, w) > 0 ? 1 : 0;
    for (let it = 0; it < 3; it++) { const o = new Uint8Array(GN * GN); for (let j = 1; j < GN - 1; j++) for (let i = 1; i < GN - 1; i++) { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) n += g[(j + b) * GN + i + a]; o[j * GN + i] = n >= 5 ? 1 : 0; } g = o; }
    return g;
  }
  const GR1 = grid(1), GR2 = grid(2);
  for (let j = 1; j < GN - 1; j++) for (let i = 1; i < GN - 1; i++) if (GR2[j * GN + i]) { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!GR1[(j + b) * GN + i + a]) GR2[j * GN + i] = 0; }
  function occ(g, x, z) {
    const u = (x - G0) / CS - 0.5, v = (z - G0) / CS - 0.5, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    const s = (a, b) => (a < 0 || b < 0 || a >= GN || b >= GN) ? 0 : g[b * GN + a];
    return (s(i, j) * (1 - fu) + s(i + 1, j) * fu) * (1 - fv) + (s(i, j + 1) * (1 - fu) + s(i + 1, j + 1) * fu) * fv;
  }
  const Lf = (x, z, w) => sm((occ(w === 1 ? GR1 : GR2, x, z) - 0.5) / 0.16 + 0.5);
  const lv = (x, z) => { if (sd(x, z) < 9) return [0, 0]; const L1 = Lf(x, z, 1); return [L1, L1 < 0.001 ? 0 : Math.min(L1, Lf(x, z, 2))]; };
  const band = q => (q[0] > 0.03 && q[0] < 0.97) || (q[1] > 0.03 && q[1] < 0.97);
  const tierOf = q => (q[0] > 0.5) + (q[1] > 0.5);
  const tierB = (x, z) => tierOf(lv(x, z));
  const beachH = d => d >= 4.6 ? BASE : d >= 4 ? 0.12 + 0.33 * sm((d - 4) / 0.6) : d >= 0 ? -0.2 + 0.32 * (d / 4) : Math.max(-1.6, -0.2 + d * 0.28);
  function baseH(x, z) { const d = sd(x, z); if (d < 9) return beachH(d); const q = lv(x, z); return BASE + TH * (q[0] + q[1]); }

  /* ponds */
  const PONDS = []; const np = 1 + ((r() * 3) | 0);
  for (let i = 0; i < 300 && PONDS.length < np; i++) {
    const a = r() * 6.2832, rad = R(12, 40), x = Math.cos(a) * rad, z = Math.sin(a) * rad, pr = R(3, 4.8);
    if (sd(x, z) < pr + 11 || cd(x, z) < pr + 9) continue;
    const c = lv(x, z); if (band(c)) continue; const tc = tierOf(c); let ok = true;
    for (let k = 0; k < 14 && ok; k++) { const b = k / 14 * 6.2832; const q = lv(x + Math.cos(b) * (pr + 2.2), z + Math.sin(b) * (pr + 2.2)); if (band(q) || tierOf(q) !== tc) ok = false; }
    if (ok && PONDS.every(p => Math.hypot(p[0] - x, p[1] - z) > p[2] + pr + 10)) PONDS.push([x, z, pr, BASE + TH * tc - 0.1]);
  }
  function pondQ(x, z) { let best = null, bd = 1e9; for (const p of PONDS) { const d = Math.hypot(x - p[0], z - p[1]) - p[2]; if (d < bd) { bd = d; best = p; } } return best ? { d: bd, p: best } : null; }

  /* river */
  let RIV = null;
  for (let tries = 0; tries < 40 && !RIV; tries++) {
    let S = null, best = -1e9;
    for (let i = 0; i < 80; i++) { const a = r() * 6.2832, rad = R(4, 30), x = Math.cos(a) * rad, z = Math.sin(a) * rad - 6; if (sd(x, z) < 18 || cd(x, z) < 22) continue; const v = noise(x, z) + r() * 0.3; if (v > best) { best = v; S = [x, z]; } }
    if (!S) continue;
    const am = r() * 6.2832, diff = Math.abs(Math.atan2(Math.sin(am - Math.PI / 2), Math.cos(am - Math.PI / 2)));
    if (diff < 1.05) continue;
    const mr = Rf(am), Mx = Math.cos(am) * mr, Mz = Math.sin(am) * mr, dx = Mx - S[0], dz = Mz - S[1], fr = R(0.3, 0.65);
    const xMain = Math.abs(dx) > Math.abs(dz);
    let way = xMain ? [S, [S[0] + dx * fr, S[1]], [S[0] + dx * fr, Mz], [Mx, Mz], [Mx + Math.sign(dx) * 8, Mz]] : [S, [S[0], S[1] + dz * fr], [Mx, S[1] + dz * fr], [Mx, Mz], [Mx, Mz + Math.sign(dz) * 8]];
    { const o = [way[0]]; for (let i = 1; i < way.length - 1; i++) { const a = way[i - 1], b = way[i], c = way[i + 1], la = Math.min(4, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5), lc = Math.min(4, Math.hypot(c[0] - b[0], c[1] - b[1]) / 2.5), da = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
      o.push([b[0] - (b[0] - a[0]) / da * la, b[1] - (b[1] - a[1]) / da * la], [b[0] + (c[0] - b[0]) / dc * lc, b[1] + (c[1] - b[1]) / dc * lc]); } o.push(way[way.length - 1]); way = o; }
    const samp = []; for (let i = 0; i < way.length - 1; i++) { const a = way[i], b = way[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9)); for (let k = 0; k < n; k++) samp.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
    samp.push(way[way.length - 1]); const N = samp.length - 1;
    const pts = [], ys = [], hw = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, [x, z] = samp[i];
      const y = Math.min(ys.length ? ys[ys.length - 1] : 99, baseH(x, z) - 0.12);
      pts.push([x, z]); ys.push(Math.max(-0.1, y)); hw.push(1.25 + 0.6 * sm((t - 0.8) / 0.2));
      if (sd(x, z) < -3) break;
    }
    const bad = pts.some(([x, z]) => cd(x, z) < 12 || (Math.abs(x) < 4 && z > CAMP.z - 2) || PONDS.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] + 4));
    if (bad || pts.length < 20) continue;
    RIV = { pts, ys, hw, tier: pts.map(([x, z], i) => Math.round((ys[i] + 0.12 - BASE) / TH)) };
  }
  function riverQ(x, z) {
    if (!RIV) return null; const P = RIV.pts; let bd = 1e9, by = 0, bh = 0, bi = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1]; if (Math.abs(x - a[0]) > 6 || Math.abs(z - a[1]) > 6) continue;
      const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
      const d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d < bd) { bd = d; by = lerp(RIV.ys[i], RIV.ys[i + 1], t); bh = lerp(RIV.hw[i], RIV.hw[i + 1], t); bi = i + t; }
    }
    return bd < 1e8 ? { d: bd, y: by, hw: bh, i: bi } : null;
  }

  /* ramps between tiers */
  const RAMPS = [];
  const nearWater = (x, z, m) => { const rv = riverQ(x, z); if (rv && rv.d < rv.hw + m) return true; const p = pondQ(x, z); return p && p.d < m; };
  for (const w of [1, 2]) {
    const cands = [], gL = (x, z) => lv(x, z)[w - 1];
    for (let x = -62; x <= 62; x += 1.3) for (let z = -62; z <= 62; z += 1.3) {
      if (sd(x, z) < 12) continue; const q = lv(x, z), L = q[w - 1]; if (L < 0.3 || L > 0.7) continue; if (w === 1 && q[1] > 0.02) continue;
      const e = 0.4; let gx = gL(x + e, z) - gL(x - e, z), gz = gL(x, z + e) - gL(x, z - e); const gl = Math.hypot(gx, gz); if (gl < 1e-4) continue; gx /= gl; gz /= gl;
      const ok = [-1.3, 0, 1.3].every(o => {
        const sx = x - gz * o, sz = z + gx * o, lo = [sx - gx * 3, sz - gz * 3], hi = [sx + gx * 3, sz + gz * 3], ql = lv(...lo), qh = lv(...hi);
        return !band(ql) && !band(qh) && tierOf(ql) === w - 1 && tierOf(qh) === w && !nearWater(sx, sz, 2) && !nearWater(...lo, 1.5) && !nearWater(...hi, 1.5) && sd(...lo) > 7;
      });
      if (ok) cands.push({ x, z, dx: gx, dz: gz });
    }
    cands.sort((a, b) => cd(a.x, a.z) - cd(b.x, b.z));
    const max = w === 1 ? 4 : 3, gap = w === 1 ? 20 : 17;
    for (const c of cands) { if (RAMPS.filter(p => p.w === w).length >= max) break; if (RAMPS.some(p => Math.hypot(p.x - c.x, p.z - c.z) < gap)) continue; RAMPS.push({ ...c, w, h0: baseH(c.x - c.dx * 2.9, c.z - c.dz * 2.9), h1: baseH(c.x + c.dx * 2.9, c.z + c.dz * 2.9) }); }
  }
  function rampQ(x, z) {
    for (const p of RAMPS) { const ox = x - p.x, oz = z - p.z, u = ox * p.dx + oz * p.dz; if (u < -2.9 || u > 2.9) continue; const v = -ox * p.dz + oz * p.dx; if (v < -1.3 || v > 1.3) continue; return lerp(p.h0, p.h1, (u + 2.9) / 5.8); }
    return null;
  }

  /* bridges */
  const BR = [];
  if (RIV) {
    const P = RIV.pts, cands = [];
    for (let i = 4; i < P.length - 4; i++) {
      const [x, z] = P[i]; if (sd(x, z) < 8) continue;
      if (Math.abs(RIV.ys[i - 3] - RIV.ys[i + 3]) > 0.05) continue;
      const tx = P[i + 1][0] - P[i - 1][0], tz = P[i + 1][1] - P[i - 1][1], tl = Math.hypot(tx, tz), ux = tx / tl, uz = tz / tl, nx = -uz, nz = ux, h = RIV.hw[i];
      const tc = RIV.tier[i]; let ok = true;
      for (const s of [-1, 1]) for (const o of [-1.2, 0, 1.2]) for (const dd of [h + 1.2, h + 2.4]) { const q = lv(x + nx * dd * s + ux * o, z + nz * dd * s + uz * o); if (band(q) || tierOf(q) !== tc) ok = false; }
      if (ok && RAMPS.every(p => Math.hypot(p.x - x, p.z - z) > 6)) cands.push({ i, x, z, nx, nz, ux, uz, hw: h, y: RIV.ys[i] + 0.45, L: h + 1.7 });
    }
    cands.sort((a, b) => cd(a.x, a.z) - cd(b.x, b.z));
    for (const c of cands) { if (BR.length >= 3) break; if (BR.some(b => Math.abs(b.i - c.i) < 20)) continue; BR.push(c); }
  }
  function bridgeQ(x, z) {
    for (const b of BR) { const ox = x - b.x, oz = z - b.z, u = ox * b.nx + oz * b.nz; if (u < -b.L || u > b.L) continue; const v = ox * b.ux + oz * b.uz; if (v < -0.95 || v > 0.95) continue; return b.y + 0.15 * (1 - (u / b.L) ** 2); }
    return null;
  }

  /* validity */
  if (!force) {
    if (!RIV || !BR.length) return null;
    let land = 0, t1c = 0, t2c = 0;
    for (let i = 0; i < 500; i++) { const a = r() * 6.2832, rad = Math.sqrt(r()) * 46, x = Math.cos(a) * rad, z = Math.sin(a) * rad; if (sd(x, z) < 9) continue; land++; const t = tierB(x, z); if (t >= 1) t1c++; if (t === 2) t2c++; }
    const f1 = t1c / land; if (f1 < 0.14 || f1 > 0.62) return null;
    if (RAMPS.filter(p => p.w === 1).length < 2) return null;
    if (t2c > 8 && !RAMPS.some(p => p.w === 2)) return null;
  }

  const onDock = (x, z) => x > DOCK.x0 && x < DOCK.x1 && z > DOCK.z0 && z < DOCK.z1;
  function terrainH(x, z) {
    let h = baseH(x, z);
    const p = pondQ(x, z); if (p && p.d < 0) h = p.p[3] - 0.05 - Math.min(0.75, -p.d * 0.35);
    const rv = riverQ(x, z);
    if (rv && rv.d < rv.hw + 0.6) { const deep = sd(x, z) < 4 ? 0.16 : 0.6; if (rv.d < rv.hw) h = Math.min(h, rv.y - 0.08 - deep * sm(1 - rv.d / rv.hw)); else h = Math.min(h, rv.y + 0.02 + (rv.d - rv.hw) * 0.25); }
    return h;
  }
  const groundH = (x, z) => { const rp = rampQ(x, z); return rp !== null ? rp : terrainH(x, z); };
  function heightAt(x, z) { if (onDock(x, z)) return DOCK.y; const b = bridgeQ(x, z); if (b !== null) return b; return groundH(x, z); }
  function inBand(x, z) { return sd(x, z) > 9 && rampQ(x, z) === null && band(lv(x, z)); }
  function walkable(x, z) {
    if (onDock(x, z) || bridgeQ(x, z) !== null) return true;
    const d = sd(x, z); if (d < -0.7) return false;
    if (rampQ(x, z) !== null) return true;
    if (d > 9 && band(lv(x, z))) return false;
    const p = pondQ(x, z); if (p && p.d < -0.45) return false;
    const rv = riverQ(x, z); if (rv && rv.d < rv.hw - 0.25 && d > 4) return false;
    return true;
  }
  const tierAt = (x, z) => tierB(x, z);
  function waterAt(x, z) {
    const p = pondQ(x, z); if (p && p.d < -0.4) return { type: 'pond', y: p.p[3] };
    const d = sd(x, z), rv = riverQ(x, z);
    if (rv && rv.d < rv.hw - 0.2 && d > 3) return { type: 'river', y: rv.y, high: RIV.tier[Math.round(rv.i)] >= 2 };
    if (d < -0.6 && !onDock(x, z) && bridgeQ(x, z) === null) return { type: 'sea', y: -0.1 };
    return null;
  }
  let falls = 0; if (RIV) for (let i = 0; i < RIV.ys.length - 2; i++) if (RIV.ys[i] - RIV.ys[i + 2] > 0.5 && (i === 0 || RIV.ys[i - 1] - RIV.ys[i + 1] <= 0.5)) falls++;
  const fruit = FRUITS[(r() * FRUITS.length) | 0];
  return {
    seed, name: islandName(r), fruit, Rf, sd, SHORE_Z, DOCK, CAMP, PONDS, RIV, RAMPS, BR, t1, t2,
    lv, band, tierOf, baseH, terrainH, groundH, heightAt, walkable, inBand, tierAt, waterAt, riverQ, pondQ, rampQ, bridgeQ, onDock,
    stats: { falls, ponds: PONDS.length, ramps: RAMPS.length, bridges: BR.length, high: RAMPS.some(p => p.w === 2) },
  };
}

/* ---------- meshes ---------- */
const WATER = bend(new THREE.MeshLambertMaterial({ color: '#3fb8d0', transparent: true, opacity: 0.8, flatShading: true }), true);
const RIVER = bend(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
export { WATER };
const C = s => new THREE.Color(s);
const PAL = {
  spring: [['#86d06c', '#78c662'], ['#92d676', '#84cb6a'], ['#9fdc82', '#91d175']],
  summer: [['#7cc66a', '#6db85e'], ['#88ce71', '#79c165'], ['#96d57c', '#88c96d']],
  autumn: [['#a8b85a', '#98a94e'], ['#b4bf62', '#a5b256'], ['#c0c56b', '#b2b95f']],
  winter: [['#eef4f6', '#e2ecf0'], ['#f3f7f9', '#e8f0f3'], ['#f7fafb', '#edf3f6']],
};
export function setSeasonPalette(season) { COL.t = PAL[season].map(p => p.map(C)); }
const COL = {
  t: PAL.summer.map(p => p.map(C)), plaza: C('#dcc9a0'), plaza2: C('#cfbb90'),
  sand: C('#f5e4b4'), wet: C('#e2cc8e'), edge: C('#c9a874'), sea: C('#b9d6a8'), ramp: C('#d9bd8c'), bank: C('#d8c48f'), bed: C('#93b59c'), cliff: C('#b08b5e'), cliff2: C('#9c7a50'),
};
function classify(I, x, z, c) {
  const d = I.sd(x, z);
  if (d < -0.3) return c.copy(COL.wet).lerp(COL.sea, Math.min(1, -d / 5));
  if (d < 0.7) return c.copy(COL.wet);
  if (d < 4) { const rv = I.riverQ(x, z); return c.copy(rv && rv.d < rv.hw ? COL.wet : COL.sand); }
  if (d < 4.6) return c.copy(COL.edge);
  if (I.rampQ(x, z) !== null) return c.copy(COL.ramp);
  const pd = Math.hypot(x - I.CAMP.x, z - I.CAMP.z); if (pd < 7.5) return c.copy(((Math.floor(x / 1.5) + Math.floor(z / 1.5)) & 1) ? COL.plaza : COL.plaza2);
  const rv = I.riverQ(x, z); if (rv) { if (rv.d < rv.hw) return c.copy(COL.bed); if (rv.d < rv.hw + 0.7) return c.copy(COL.bank); }
  const p = I.pondQ(x, z); if (p) { if (p.d < 0) return c.copy(COL.bed); if (p.d < 0.75) return c.copy(COL.sand); }
  const t = I.tierOf(I.lv(x, z)), n = Math.sin(x * 1.7 + z * 0.3) * Math.cos(z * 1.3 - x * 0.6);
  return c.copy(COL.t[t][0]).lerp(COL.t[t][1], n * 0.5 + 0.5);
}

export function buildIsland(I, q = 1) {
  const grp = new THREE.Group();
  let maxR = 0; for (let i = 0; i < 360; i++) maxR = Math.max(maxR, I.Rf(i / 360 * 6.2832));
  const size = Math.ceil(maxR * 2 + 12), seg = Math.min(Math.round(210 * q), Math.round(size / 0.62 / q));
  const g0 = new THREE.PlaneGeometry(size, size, seg, seg); g0.rotateX(-Math.PI / 2);
  const p0 = g0.attributes.position, col = new Float32Array(p0.count * 3), c = new THREE.Color();
  for (let i = 0; i < p0.count; i++) { const x = p0.getX(i), z = p0.getZ(i); p0.setY(i, I.groundH(x, z)); classify(I, x, z, c); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g0.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const g = g0.toNonIndexed(); g0.dispose();
  const P = g.attributes.position.array, CL = g.attributes.color.array, a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  for (let f = 0; f < P.length; f += 9) {
    a.set(P[f + 3] - P[f], P[f + 4] - P[f + 1], P[f + 5] - P[f + 2]); b.set(P[f + 6] - P[f], P[f + 7] - P[f + 1], P[f + 8] - P[f + 2]); n.crossVectors(a, b).normalize();
    const cy = (P[f + 1] + P[f + 4] + P[f + 7]) / 3;
    if (Math.abs(n.y) < 0.6 && cy > 0.3) { const k = Math.floor(cy / 0.55) % 2 ? COL.cliff : COL.cliff2; for (let v = 0; v < 3; v++) { CL[f + v * 3] = k.r; CL[f + v * 3 + 1] = k.g; CL[f + v * 3 + 2] = k.b; } }
  }
  grp.add(new THREE.Mesh(g, bend(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(440, 440, 100, 100), WATER); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.1; grp.add(sea);
  for (const [px, pz, pr, py] of I.PONDS) { const w = new THREE.Mesh(new THREE.CircleGeometry(pr + 0.4, 40), WATER); w.rotation.x = -Math.PI / 2; w.position.set(px, py, pz); grp.add(w); }
  if (I.RIV) {
    const R = I.RIV, pos = [], idx = [], cl = [], cw = new THREE.Color('#52c6da'), cf = new THREE.Color('#e9f8ff'); let n2 = 0;
    for (let i = 0; i < R.pts.length; i++) {
      const pa = R.pts[Math.max(0, i - 1)], pb = R.pts[Math.min(R.pts.length - 1, i + 1)], tx = pb[0] - pa[0], tz = pb[1] - pa[1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl, w = R.hw[i] + 0.55, [x, z] = R.pts[i], y = R.ys[i] + 0.04, steep = Math.abs(R.ys[Math.max(0, i - 1)] - R.ys[Math.min(R.ys.length - 1, i + 1)]) > 0.2, c = steep ? cf : cw;
      pos.push(x + nx * w, y, z + nz * w, x - nx * w, y, z - nz * w); cl.push(c.r, c.g, c.b, c.r, c.g, c.b);
      if (i) idx.push(n2 - 2, n2 - 1, n2, n2 - 1, n2 + 1, n2); n2 += 2;
      if (I.sd(x, z) < -1.5) break;
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); rg.setIndex(idx); rg.computeVertexNormals();
    grp.add(new THREE.Mesh(rg, RIVER));
    for (let i = 0; i < R.ys.length - 2; i++) if (R.ys[i] - R.ys[i + 2] > 0.4) { const [x, z] = R.pts[i + 2]; for (let k = 0; k < 3; k++) { const f = mesh(new THREE.IcosahedronGeometry(0.22 + k * 0.07, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }), x + (k - 1) * 0.6, R.ys[i + 2] + 0.1, z); f.userData.foam = k; bend(f.material); grp.add(f); } }
  }
  { const d = new THREE.Group(), D = I.DOCK;
    for (let z = D.z0; z < D.z1; z += 0.48) d.add(mesh(new THREE.BoxGeometry(2.1, 0.1, 0.42), M(Math.round(z * 2) % 2 ? '#b07a4a' : '#a56f42'), 0, D.y - 0.05, z + 0.22));
    for (let z = D.z0 + 1; z < D.z1; z += 2.2) for (const x of [-1, 1]) d.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.8, 6), M('#7a5232'), x, -0.6, z));
    d.userData.dock = 1; grp.add(d); }
  for (const br of I.BR) grp.add(bridgeMesh(br));
  return grp;
}

export function bridgeMesh(br) {
  const g2 = new THREE.Group(); g2.position.set(br.x, 0, br.z); g2.rotation.y = Math.atan2(-br.nz, br.nx);
  for (let u = -br.L; u <= br.L + 0.01; u += 0.45) g2.add(mesh(new THREE.BoxGeometry(0.42, 0.1, 1.9), M(Math.round(u * 2.2) % 2 ? '#b07a4a' : '#a56f42'), u, br.y + 0.15 * (1 - (u / br.L) ** 2) - 0.05, 0));
  for (const s of [-1, 1]) { g2.add(mesh(new THREE.BoxGeometry(br.L * 2, 0.08, 0.08), M('#8a5a34'), 0, br.y + 0.55, s * 0.92)); for (const u of [-br.L, 0, br.L]) g2.add(mesh(new THREE.BoxGeometry(0.1, 0.55, 0.1), M('#8a5a34'), u, br.y + 0.3 + (u ? 0 : 0.12), s * 0.92)); }
  return g2;
}
// A built incline: a dirt slope with low side walls, laid over the cliff.
export function rampMesh(rp) {
  const g = new THREE.Group(), px = -rp.dz, pz = rp.dx, geo = new THREE.PlaneGeometry(1, 1, 4, 12), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = p.getX(i) * 2.6, u = p.getY(i) * 5.8, y = lerp(rp.h0, rp.h1, (u + 2.9) / 5.8) + 0.04; p.setXYZ(i, rp.x + rp.dx * u + px * v, y, rp.z + rp.dz * u + pz * v); }
  geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, M('#d9bd8c')));
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const u = -2.9 + (k + 0.5) * 5.8 / 6, y = lerp(rp.h0, rp.h1, (u + 2.9) / 5.8); const w = mesh(new THREE.BoxGeometry(0.18, y - rp.h0 + 0.3, 5.8 / 6), M('#b08b5e'), rp.x + rp.dx * u + px * s * 1.35, (y + rp.h0) / 2 - 0.1, rp.z + rp.dz * u + pz * s * 1.35); w.rotation.y = Math.atan2(rp.dx, rp.dz); g.add(w); }
  return g;
}

/* ---------- 2D map ---------- */
export function mapImage(I) {
  if (I._map) return I._map;
  const N = 260, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N), c = new THREE.Color();
  const put = (i, s) => { const v = parseInt(s.slice(1), 16); im.data[i] = v >> 16; im.data[i + 1] = (v >> 8) & 255; im.data[i + 2] = v & 255; im.data[i + 3] = 255; };
  const tc = ['#7cc66a', '#96d57c', '#b2e397'];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const wx = (i / N - 0.5) * 134, wz = (j / N - 0.5) * 134, k = (j * N + i) * 4, d = I.sd(wx, wz);
    if (d < -1.2) put(k, '#7fd0e6'); else if (d < 0) put(k, '#a8e2ee'); else if (d < 4.5) { const rv = I.riverQ(wx, wz); put(k, rv && rv.d < rv.hw ? '#5ec3dc' : '#f5e4b4'); }
    else { const rv = I.riverQ(wx, wz), p = I.pondQ(wx, wz);
      if ((rv && rv.d < rv.hw) || (p && p.d < 0)) put(k, '#5ec3dc'); else if (I.rampQ(wx, wz) !== null) put(k, '#d9bd8c'); else { const q = I.lv(wx, wz); put(k, I.band(q) ? '#8f6e48' : tc[I.tierOf(q)]); } }
  }
  x.putImageData(im, 0, 0); I._map = cv; return cv;
}
export function drawMap(cv, I, marks = []) {
  const x = cv.getContext('2d'), W = cv.width, sc = W / 134, o = W / 2, P = (a, b) => [o + a * sc, o + b * sc];
  x.imageSmoothingEnabled = true; x.drawImage(mapImage(I), 0, 0, W, W);
  x.fillStyle = '#8a5a34'; { const [a, b] = P(I.DOCK.x0, I.DOCK.z0); x.fillRect(a, b, (I.DOCK.x1 - I.DOCK.x0) * sc, (I.DOCK.z1 - I.DOCK.z0) * sc); }
  for (const br of I.BR) { x.save(); x.translate(...P(br.x, br.z)); x.rotate(Math.atan2(br.nz, br.nx)); x.fillRect(-br.L * sc, -0.9 * sc, br.L * 2 * sc, 1.8 * sc); x.restore(); }
  for (const m of marks) {
    const [a, b] = P(m.x, m.z);
    if (m.dot) { x.fillStyle = m.dot; x.beginPath(); x.arc(a, b, m.r || 3, 0, 7); x.fill(); continue; }
    if (m.arrow != null) { x.save(); x.translate(a, b); x.rotate(-m.arrow); x.fillStyle = '#4a3b2a'; x.strokeStyle = '#fff'; x.lineWidth = W / 160; const s = W / 40; x.beginPath(); x.moveTo(0, s); x.lineTo(s * 0.7, -s * 0.55); x.lineTo(0, -s * 0.2); x.lineTo(-s * 0.7, -s * 0.55); x.closePath(); x.stroke(); x.fill(); x.restore(); continue; }
    x.fillStyle = m.col; x.strokeStyle = '#fff'; x.lineWidth = W / 160; x.beginPath(); x.arc(a, b, W / 58, 0, 7); x.fill(); x.stroke();
    if (m.label) { x.font = `600 ${Math.round(W / 29)}px Fredoka,sans-serif`; x.textAlign = 'center'; x.lineWidth = W / 128; x.strokeStyle = '#fff8e7'; x.strokeText(m.label, a, b - W / 34); x.fillStyle = '#4a3b2a'; x.fillText(m.label, a, b - W / 34); }
  }
}
