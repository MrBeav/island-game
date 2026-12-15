// Island Life — placeholder low-poly models built from primitives (swap for glTF later)
import { THREE, M, B, mesh } from './core.js';
const G = THREE;

const LEAVES = { spring: ['#6cc062', '#78c96b', '#63b85c'], summer: ['#5fae5a', '#69bb62', '#57a454'], autumn: ['#e58a3a', '#d9603b', '#e8b13a', '#c9a13a'], winter: ['#4f8f5a', '#5a9a63', '#4a8754'] };
const BLOSSOM = ['#f6b7cf', '#f9c9da', '#f2a6c2'];
export function makeTree(fruitCol, s, r, season = 'summer') {
  const g = new G.Group(); g.add(mesh(new G.CylinderGeometry(0.14, 0.2, 1.2, 6), M('#8a5a34'), 0, 0.6, 0));
  const can = new G.Group(); can.position.y = 1.15; g.add(can);
  const green = season === 'spring' && r() < 0.35 ? BLOSSOM : LEAVES[season], au = season === 'autumn';
  [[0, 0.5, 0, 0.9], [0.38, 0.95, 0.12, 0.66], [-0.36, 0.88, -0.16, 0.62], [0.05, 1.3, -0.05, 0.5]].forEach((b, i) => {
    can.add(mesh(new G.IcosahedronGeometry(b[3], 0), M(au ? green[(r() * green.length) | 0] : green[i % 3]), b[0], b[1], b[2]));
    if (season === 'winter') { const cap = mesh(new G.IcosahedronGeometry(b[3] * 0.82, 0), M('#f4f8fb'), b[0], b[1] + b[3] * 0.42, b[2]); cap.scale.y = 0.45; can.add(cap); }
  });
  const fr = [];
  if (fruitCol) [[0.55, 0.3, 0.6], [-0.5, 0.5, 0.55], [0.1, 0.05, 0.85]].forEach(p => { const f = mesh(new G.SphereGeometry(0.14, 10, 8), M(fruitCol, 1), ...p); can.add(f); fr.push(f); });
  g.scale.setScalar(s); g.rotation.y = r() * 6.28; return { g, can, fr };
}
export function makePalm(s, r) {
  const g = new G.Group(), th = 0.22 + r() * 0.15;
  const tr = mesh(new G.CylinderGeometry(0.1, 0.17, 2.6, 6), M('#b08452')); tr.rotation.z = th; tr.position.set(-Math.sin(th) * 1.3, Math.cos(th) * 1.3, 0); g.add(tr);
  const can = new G.Group(); can.position.set(-Math.sin(th) * 2.6, Math.cos(th) * 2.6, 0); g.add(can);
  for (let i = 0; i < 7; i++) { const l = mesh(new G.BoxGeometry(1.2, 0.04, 0.32), M(i % 2 ? '#4fa35a' : '#5cb465')); const a = i / 7 * 6.28; l.position.set(Math.cos(a) * 0.55, -0.1, Math.sin(a) * 0.55); l.rotation.y = -a; l.rotation.z = -0.45; can.add(l); }
  const fr = [mesh(new G.SphereGeometry(0.13, 8, 6), M('#6b4a2a'), 0.12, -0.18, 0.05), mesh(new G.SphereGeometry(0.13, 8, 6), M('#6b4a2a'), -0.08, -0.2, -0.1)]; can.add(...fr);
  g.scale.setScalar(s); g.rotation.y = r() * 6.28; return { g, can, fr };
}
export function makeRock(s, r) { const m = mesh(new G.DodecahedronGeometry(s, 0), M(r() < 0.5 ? '#9aa3a8' : '#aeb5b0')); m.rotation.set(r(), r() * 6, r()); m.scale.y = 0.75; return m; }

function limb(rig, mat, x, y, len, rad) { const p = new G.Group(); p.position.set(x, y, 0); p.add(mesh(new G.CapsuleGeometry(rad, len, 3, 8), mat, 0, -len / 2 - rad * 0.5, 0)); rig.add(p); return p; }
export function makeHuman(c = {}) {
  const g = new G.Group(), rig = new G.Group(); g.add(rig);
  const skin = M(c.skin || '#f5c9a0', 1), shirt = M(c.shirt || '#f2c94c', 1), pants = M(c.pants || '#4a6fa5', 1), hair = M(c.hair || '#5b3a29', 1), dark = M('#2b2230', 1), pink = M('#f29a9a', 1);
  rig.add(mesh(new G.CapsuleGeometry(0.2, 0.16, 4, 12), shirt, 0, 0.5, 0));
  const head = new G.Group(); head.position.y = 0.98; rig.add(head);
  head.add(mesh(new G.SphereGeometry(0.32, 20, 16), skin));
  const h = mesh(new G.SphereGeometry(0.345, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hair); h.rotation.x = -0.3; head.add(h);
  for (const s of [-1, 1]) { const e = mesh(new G.SphereGeometry(0.045, 10, 8), dark, s * 0.11, -0.02, 0.29); e.scale.z = 0.5; head.add(e); const c = mesh(new G.SphereGeometry(0.05, 10, 8), pink, s * 0.19, -0.1, 0.25); c.scale.z = 0.4; head.add(c); }
  const legs = [-1, 1].map(s => limb(rig, pants, s * 0.09, 0.34, 0.16, 0.07));
  const arms = [-1, 1].map(s => limb(rig, skin, s * 0.25, 0.64, 0.16, 0.055));
  const hand = new G.Group(); hand.position.set(0, -0.3, 0.05); arms[1].add(hand);
  g.userData = { rig, head, legs, arms, hand, ph: 0 }; return g;
}
// Animal villagers from a few parts: species changes ears, snout and tail.
export function makeAnimal(sp, col, belly, accent = '#4f9a6a') {
  const g = new G.Group(), rig = new G.Group(); g.add(rig);
  const br = M(col, 1), cr = M(belly, 1), dk = M('#2b2230', 1);
  rig.add(mesh(new G.CapsuleGeometry(0.24, 0.2, 4, 12), br, 0, 0.5, 0));
  const bl = mesh(new G.SphereGeometry(0.19, 14, 10), cr, 0, 0.47, 0.12); bl.scale.set(1, 1.3, 0.6); rig.add(bl);
  const sc = mesh(new G.TorusGeometry(0.19, 0.06, 8, 18), M(accent, 1), 0, 0.78, 0); sc.rotation.x = Math.PI / 2; rig.add(sc);
  const head = new G.Group(); head.position.y = 1.0; rig.add(head);
  head.add(mesh(new G.SphereGeometry(0.3, 20, 16), br));
  for (const s of [-1, 1]) { const e = mesh(new G.SphereGeometry(0.04, 8, 6), dk, s * 0.12, 0.06, 0.26); e.scale.z = 0.5; head.add(e); }
  if (sp === 'owl') {
    for (const s of [-1, 1]) { head.add(mesh(new G.SphereGeometry(0.12, 12, 10), M('#fff8e7', 1), s * 0.12, 0.05, 0.22)); const e = mesh(new G.SphereGeometry(0.06, 10, 8), dk, s * 0.12, 0.05, 0.32); head.add(e); const tuft = mesh(new G.ConeGeometry(0.06, 0.2, 5), br, s * 0.18, 0.3, -0.02); tuft.rotation.z = -s * 0.4; head.add(tuft); const w = mesh(new G.SphereGeometry(0.2, 10, 8), br, s * 0.27, 0.52, -0.02); w.scale.set(0.35, 1, 0.8); rig.add(w); }
    const bk = mesh(new G.ConeGeometry(0.06, 0.14, 6), M('#e8a53a', 1), 0, -0.06, 0.3); bk.rotation.x = Math.PI / 2 + 0.4; head.add(bk);
    const gl = mesh(new G.TorusGeometry(0.1, 0.015, 6, 16), M('#55606b', 1), -0.12, 0.05, 0.33); head.add(gl);
  } else if (sp === 'frog') {
    for (const s of [-1, 1]) { head.add(mesh(new G.SphereGeometry(0.11, 10, 8), br, s * 0.15, 0.24, 0.08), mesh(new G.SphereGeometry(0.06, 8, 6), dk, s * 0.15, 0.27, 0.17)); }
    const mouth = mesh(new G.TorusGeometry(0.14, 0.015, 6, 14, Math.PI), M('#2b2230', 1), 0, -0.06, 0.26); mouth.rotation.z = Math.PI; head.add(mouth);
  } else if (sp === 'penguin') {
    const bk = mesh(new G.ConeGeometry(0.06, 0.16, 6), M('#f2a531', 1), 0, -0.04, 0.3); bk.rotation.x = Math.PI / 2; head.add(bk);
    const face = mesh(new G.SphereGeometry(0.22, 12, 10), cr, 0, -0.02, 0.12); face.scale.z = 0.6; head.add(face);
  } else if (sp === 'duck') {
    const bk = mesh(new G.SphereGeometry(0.13, 12, 8), M('#f2a531', 1), 0, -0.05, 0.27); bk.scale.set(1.3, 0.45, 1.1); head.add(bk);
    const tf = mesh(new G.ConeGeometry(0.12, 0.3, 6), br, 0, 0.35, -0.38); tf.rotation.x = -2; rig.add(tf);
  } else {
    const mz = mesh(new G.SphereGeometry(0.14, 12, 10), cr, 0, -0.07, 0.23); mz.scale.set(1.25, 0.8, sp === 'deer' ? 1.1 : 0.8); head.add(mz);
    head.add(mesh(new G.SphereGeometry(0.05, 8, 6), dk, 0, -0.02, sp === 'deer' ? 0.38 : 0.35));
    for (const s of [-1, 1]) {
      if (sp === 'deer') { const ear = mesh(new G.SphereGeometry(0.09, 8, 6), br, s * 0.27, 0.15, -0.02); ear.scale.set(1.6, 0.6, 0.5); ear.rotation.z = s * 0.4; head.add(ear); const an = mesh(new G.CylinderGeometry(0.025, 0.035, 0.28, 5), M('#e8d6b0', 1), s * 0.12, 0.36, -0.05); an.rotation.z = -s * 0.35; head.add(an); }
      else if (sp === 'rabbit') { const ear = mesh(new G.CapsuleGeometry(0.055, 0.32, 4, 8), br, s * 0.1, 0.42, -0.03); ear.rotation.z = -s * 0.15; head.add(ear); head.add(mesh(new G.CapsuleGeometry(0.03, 0.22, 4, 6), cr, s * 0.1, 0.42, 0.01)); }
      else if (sp === 'cat' || sp === 'fox') { const ear = mesh(new G.ConeGeometry(0.09, 0.2, 4), br, s * 0.18, 0.28, 0); ear.rotation.z = -s * 0.3; head.add(ear); }
      else if (sp === 'pig' || sp === 'cow' || sp === 'dog') { const ear = mesh(new G.SphereGeometry(0.09, 8, 6), br, s * 0.26, 0.14, 0); ear.scale.set(0.6, 1.2, 0.4); ear.rotation.z = s * (sp === 'dog' ? -0.3 : 0.6); head.add(ear); if (sp === 'cow') { const h = mesh(new G.ConeGeometry(0.035, 0.14, 5), M('#efe6d2', 1), s * 0.17, 0.28, -0.02); h.rotation.z = -s * 0.5; head.add(h); } }
      else if (sp === 'sheep') { head.add(mesh(new G.SphereGeometry(0.08, 8, 6), br, s * 0.27, 0.08, 0)); }
      else head.add(mesh(new G.SphereGeometry(sp === 'hedgehog' ? 0.07 : 0.08, 8, 6), br, s * 0.22, 0.2, -0.02));
    }
    if (sp === 'hedgehog') for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 1.6 - 0.8, y = 0.45 + (i % 3) * 0.22; const s2 = mesh(new G.ConeGeometry(0.06, 0.28, 5), M('#5e4634'), Math.sin(a) * 0.24, y, -0.12 - Math.cos(a) * 0.12); s2.rotation.x = -1.2; s2.rotation.z = -Math.sin(a) * 0.8; rig.add(s2); const s3 = mesh(new G.ConeGeometry(0.06, 0.26, 5), M('#5e4634'), Math.sin(a) * 0.2, 0.15 + (i % 3) * 0.08, -0.2); s3.rotation.x = -1.6; head.add(s3); }
    if (sp === 'sheep') for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; head.add(mesh(new G.SphereGeometry(0.11, 8, 6), M('#fbf7ef', 1), Math.cos(a) * 0.2, 0.22 + Math.sin(i) * 0.04, Math.sin(a) * 0.12 - 0.05)); rig.add(mesh(new G.SphereGeometry(0.14, 8, 6), M('#fbf7ef', 1), Math.cos(a) * 0.22, 0.5 + (i % 3) * 0.1, Math.sin(a) * 0.18)); }
    if (sp === 'pig') { const sn = mesh(new G.CylinderGeometry(0.08, 0.08, 0.06, 10), M('#f2a0b0', 1), 0, -0.06, 0.32); sn.rotation.x = Math.PI / 2; head.add(sn); }
    if (sp === 'cat' || sp === 'fox') { const tl = mesh(new G.CapsuleGeometry(0.06, 0.45, 4, 8), br, 0, 0.35, -0.32); tl.rotation.x = 0.9; rig.add(tl); if (sp === 'fox') rig.add(mesh(new G.SphereGeometry(0.07, 8, 6), cr, 0, 0.55, -0.5)); }
    if (sp === 'rabbit' || sp === 'bear' || sp === 'sheep' || sp === 'pig' || sp === 'cow') rig.add(mesh(new G.SphereGeometry(0.08, 8, 6), sp === 'rabbit' ? cr : br, 0, 0.35, -0.26));
    if (sp === 'otter') { const tl = mesh(new G.ConeGeometry(0.11, 0.7, 8), br, 0, 0.25, -0.38); tl.rotation.x = -Math.PI / 2 + 0.5; rig.add(tl); }
    if (sp === 'deer') { const tl = mesh(new G.SphereGeometry(0.09, 8, 6), cr, 0, 0.45, -0.25); rig.add(tl); }
  }
  const legs = [-1, 1].map(s => limb(rig, br, s * 0.1, 0.32, 0.12, 0.07));
  const arms = [-1, 1].map(s => limb(rig, br, s * 0.27, 0.66, 0.14, 0.055));
  g.userData = { rig, head, legs, arms, ph: 0 }; return g;
}
export function animChar(g, speed, dt, t) {
  const u = g.userData, a = Math.min(1, speed / 3); u.ph += dt * speed * 3.4; const s = Math.sin(u.ph);
  u.legs[0].rotation.x = s * 0.75 * a; u.legs[1].rotation.x = -s * 0.75 * a;
  if (!u.pose) { u.arms[0].rotation.x = -s * 0.6 * a; u.arms[1].rotation.x = s * 0.6 * a; }
  u.rig.position.y = Math.abs(Math.cos(u.ph)) * 0.07 * a; u.head.rotation.z = a > 0.05 ? 0 : Math.sin(t * 1.6) * 0.04;
}
export function shadow() { const s = mesh(new G.CircleGeometry(0.36, 18), B('#000000', 0.18)); s.rotation.x = -Math.PI / 2; return s; }

export function toolMesh(t) {
  const g = new G.Group(), wd = M('#8a5a34'), mt = M('#a6aeb2');
  if (t === 'rod') { const p = mesh(new G.CylinderGeometry(0.02, 0.03, 1.4, 5), wd, 0, 0, 0.55); p.rotation.x = Math.PI / 2 - 0.5; g.add(p); }
  if (t === 'net') { const p = mesh(new G.CylinderGeometry(0.025, 0.03, 0.9, 5), wd, 0, 0, 0.35); p.rotation.x = Math.PI / 2 - 0.3; g.add(p); const r = mesh(new G.TorusGeometry(0.2, 0.02, 5, 14), M('#7a8a96'), 0, 0.28, 0.85); g.add(r); const n = mesh(new G.SphereGeometry(0.19, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), B('#ffffff', 0.5), 0, 0.28, 0.85); n.rotation.x = Math.PI; g.add(n); }
  if (t === 'axe') { const p = mesh(new G.CylinderGeometry(0.03, 0.03, 0.7, 5), wd, 0, 0, 0.2); p.rotation.x = Math.PI / 2 - 0.4; g.add(p); g.add(mesh(new G.BoxGeometry(0.05, 0.2, 0.18), mt, 0, 0.18, 0.5)); }
  if (t === 'shovel') { const p = mesh(new G.CylinderGeometry(0.03, 0.03, 0.8, 5), wd, 0, 0, 0.25); p.rotation.x = Math.PI / 2 - 0.4; g.add(p); const h = mesh(new G.BoxGeometry(0.2, 0.03, 0.24), mt, 0, 0.2, 0.62); h.rotation.x = -0.4; g.add(h); }
  if (t === 'ladder') { for (const x of [-0.12, 0.12]) g.add(mesh(new G.BoxGeometry(0.04, 0.8, 0.04), wd, x, 0.1, 0.1)); for (let i = 0; i < 4; i++) g.add(mesh(new G.BoxGeometry(0.24, 0.03, 0.03), wd, 0, -0.2 + i * 0.2, 0.1)); }
  return g;
}
export function itemMesh(id, ITEMS) {
  const g = new G.Group(), it = ITEMS[id] || {};
  if (id === 'branch') { const a = mesh(new G.CylinderGeometry(0.045, 0.055, 0.7, 6), M('#8a5a34')); a.rotation.z = Math.PI / 2; g.add(a); g.add(mesh(new G.IcosahedronGeometry(0.07, 0), M('#6db85e'), 0.2, 0.02, 0.15)); }
  else if (id === 'shell' || id === 'conch') { const s = mesh(new G.SphereGeometry(0.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(id === 'conch' ? '#f4b393' : '#f7c6c0')); s.scale.set(1, 0.55, 0.85); g.add(s); }
  else if (id === 'fruit') g.add(mesh(new G.SphereGeometry(0.14, 12, 10), M(it.col || '#ffa25c', 1), 0, 0.1, 0));
  else if (id === 'coconut') g.add(mesh(new G.SphereGeometry(0.15, 10, 8), M('#6b4a2a'), 0, 0.12, 0));
  else if (id === 'wood') { const w = mesh(new G.CylinderGeometry(0.12, 0.12, 0.45, 7), M('#b07a4a')); w.rotation.z = Math.PI / 2; w.position.y = 0.12; g.add(w); }
  else if (id === 'stone' || id === 'iron' || id === 'clay') g.add(mesh(new G.DodecahedronGeometry(0.15, 0), M(id === 'iron' ? '#7f8a96' : id === 'clay' ? '#d98c5f' : '#a6aeb2'), 0, 0.1, 0));
  else g.add(mesh(new G.BoxGeometry(0.4, 0.25, 0.3), M('#c9a874'), 0, 0.12, 0));
  return g;
}
export function tentMesh(col = '#5aa0d8', dark = '#2f6e9e') { const t = new G.Group(); const c = mesh(new G.ConeGeometry(1.15, 1.45, 4), M(col), 0, 0.72, 0); c.rotation.y = Math.PI / 4; t.add(c); const d = mesh(new G.ConeGeometry(0.42, 0.85, 3), M(dark), 0, 0.42, 0.53); d.scale.z = 0.2; t.add(d); t.add(mesh(new G.SphereGeometry(0.08, 8, 6), M('#ffd34d'), 0, 1.5, 0)); return t; }
export function cabinMesh() {
  const g = new G.Group(); g.add(mesh(new G.BoxGeometry(2.4, 1.5, 2.2), M('#e8d2a8'), 0, 0.75, 0));
  const roof = mesh(new G.ConeGeometry(2.1, 1.2, 4), M('#d9634a'), 0, 2.05, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.85; g.add(roof);
  g.add(mesh(new G.BoxGeometry(0.6, 1.0, 0.08), M('#8a5a34'), 0, 0.5, 1.12), mesh(new G.BoxGeometry(0.5, 0.45, 0.06), B('#ffe08a', 1), 0.75, 0.95, 1.12), mesh(new G.BoxGeometry(0.3, 0.5, 0.3), M('#9aa3a8'), -0.7, 2.3, -0.3));
  return g;
}
export function furnMesh(id) {
  const g = new G.Group(), w = M('#b07a4a'), d = M('#8a5a34');
  furnMesh.known = furnMesh.known || new Set(['chair', 'table', 'bench', 'fence', 'lantern', 'firepit', 'planter', 'blossomlamp', 'icelamp', 'snowman', 'leafpile', 'shelllamp', 'trophy']);
  if (!furnMesh.known.has(id)) { g.add(mesh(new G.BoxGeometry(0.6, 0.5, 0.6), M('#c49a6a'), 0, 0.25, 0), mesh(new G.BoxGeometry(0.62, 0.06, 0.62), M('#8a5a34'), 0, 0.52, 0)); return g; }
  if (id === 'chair') { g.add(mesh(new G.BoxGeometry(0.5, 0.08, 0.5), w, 0, 0.42, 0), mesh(new G.BoxGeometry(0.5, 0.55, 0.08), w, 0, 0.72, -0.21)); for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) g.add(mesh(new G.BoxGeometry(0.06, 0.42, 0.06), d, x, 0.21, z)); }
  if (id === 'table') { g.add(mesh(new G.BoxGeometry(1.1, 0.08, 0.8), w, 0, 0.62, 0)); for (const x of [-0.45, 0.45]) for (const z of [-0.3, 0.3]) g.add(mesh(new G.BoxGeometry(0.07, 0.6, 0.07), d, x, 0.3, z)); }
  if (id === 'bench') { const l = mesh(new G.CylinderGeometry(0.2, 0.2, 1.4, 8), w, 0, 0.42, 0); l.rotation.z = Math.PI / 2; g.add(l); g.add(mesh(new G.BoxGeometry(0.15, 0.25, 0.3), d, -0.5, 0.12, 0), mesh(new G.BoxGeometry(0.15, 0.25, 0.3), d, 0.5, 0.12, 0)); }
  if (id === 'fence') { for (const x of [-0.5, 0.5]) g.add(mesh(new G.BoxGeometry(0.1, 0.8, 0.1), d, x, 0.4, 0)); g.add(mesh(new G.BoxGeometry(1.1, 0.08, 0.06), M('#c49a6a'), 0, 0.55, 0), mesh(new G.BoxGeometry(1.1, 0.08, 0.06), M('#c49a6a'), 0, 0.3, 0)); }
  if (id === 'lantern') { g.add(mesh(new G.CylinderGeometry(0.05, 0.07, 1.3, 6), M('#55606b'), 0, 0.65, 0), mesh(new G.BoxGeometry(0.3, 0.36, 0.3), B('#ffd34d', 1), 0, 1.45, 0), mesh(new G.ConeGeometry(0.25, 0.18, 4), M('#55606b'), 0, 1.72, 0)); const h = mesh(new G.SphereGeometry(0.6, 10, 8), B('#ffe08a', 0.12), 0, 1.45, 0); h.userData.halo = 1; g.add(h); }
  if (id === 'firepit') { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; g.add(mesh(new G.DodecahedronGeometry(0.14, 0), M('#9aa3a8'), Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42)); } const f = mesh(new G.ConeGeometry(0.22, 0.55, 6), B('#ff8a3d'), 0, 0.3, 0); f.userData.flame = 1; g.add(f); g.add(mesh(new G.ConeGeometry(0.12, 0.35, 6), B('#ffd34d'), 0, 0.28, 0.02)); }
  if (id === 'blossomlamp') { g.add(mesh(new G.CylinderGeometry(0.05, 0.07, 1.1, 6), M('#8a5a34'), 0, 0.55, 0), mesh(new G.SphereGeometry(0.3, 12, 10), B('#f9c9da', 1), 0, 1.25, 0)); const h = mesh(new G.SphereGeometry(0.65, 10, 8), B('#ffd6e6', 0.12), 0, 1.25, 0); g.add(h); }
  if (id === 'icelamp') { g.add(mesh(new G.BoxGeometry(0.4, 0.7, 0.4), B('#cdeefe', 0.9), 0, 0.45, 0), mesh(new G.BoxGeometry(0.2, 0.3, 0.2), B('#ffffff', 1), 0, 0.45, 0), mesh(new G.SphereGeometry(0.6, 10, 8), B('#cdeefe', 0.12), 0, 0.5, 0)); }
  if (id === 'snowman') { g.add(mesh(new G.SphereGeometry(0.38, 14, 10), M('#ffffff', 1), 0, 0.36, 0), mesh(new G.SphereGeometry(0.26, 14, 10), M('#ffffff', 1), 0, 0.92, 0)); const n = mesh(new G.ConeGeometry(0.05, 0.22, 6), M('#f08a30', 1), 0, 0.92, 0.32); n.rotation.x = Math.PI / 2; g.add(n); for (const x of [-0.09, 0.09]) g.add(mesh(new G.SphereGeometry(0.03, 6, 4), M('#2b2230', 1), x, 1.0, 0.23)); for (const s2 of [-1, 1]) { const a = mesh(new G.CylinderGeometry(0.02, 0.02, 0.5, 4), M('#7a5232'), s2 * 0.5, 0.65, 0); a.rotation.z = s2 * 1.0; g.add(a); } g.add(mesh(new G.CylinderGeometry(0.2, 0.2, 0.22, 10), M('#3a3a4a', 1), 0, 1.25, 0)); }
  if (id === 'leafpile') { const m = mesh(new G.SphereGeometry(0.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M('#e2702f')); m.scale.y = 0.5; g.add(m); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.add(mesh(new G.IcosahedronGeometry(0.1, 0), M(i % 2 ? '#f0a33a' : '#d9603b'), Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55)); } }
  if (id === 'shelllamp') { g.add(mesh(new G.CylinderGeometry(0.05, 0.07, 1.0, 6), M('#8a5a34'), 0, 0.5, 0)); const sh = mesh(new G.SphereGeometry(0.32, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), B('#ffd27a', 1), 0, 1.0, 0); g.add(sh); g.add(mesh(new G.SphereGeometry(0.6, 10, 8), B('#ffe6a8', 0.12), 0, 1.05, 0)); }
  if (id === 'trophy') { g.add(mesh(new G.BoxGeometry(0.5, 0.25, 0.5), M('#8a5a34'), 0, 0.12, 0), mesh(new G.CylinderGeometry(0.06, 0.06, 0.3, 6), M('#f2c230', 1), 0, 0.4, 0), mesh(new G.CylinderGeometry(0.25, 0.1, 0.35, 10), M('#f2c230', 1), 0, 0.72, 0)); }
  if (id === 'planter') { g.add(mesh(new G.BoxGeometry(1, 0.35, 0.5), M('#d98c5f'), 0, 0.18, 0)); ['#ff8fa3', '#ffd34d', '#b48cff', '#ffffff'].forEach((c, i) => g.add(mesh(new G.IcosahedronGeometry(0.11, 0), M(c), -0.36 + i * 0.24, 0.45, 0))); }
  return g;
}
export function workbenchMesh() { const g = new G.Group(); g.add(mesh(new G.BoxGeometry(1.5, 0.12, 0.8), M('#b07a4a'), 0, 0.75, 0)); for (const x of [-0.65, 0.65]) for (const z of [-0.3, 0.3]) g.add(mesh(new G.BoxGeometry(0.1, 0.75, 0.1), M('#8a5a34'), x, 0.37, z)); g.add(mesh(new G.BoxGeometry(0.4, 0.15, 0.2), M('#a6aeb2'), -0.3, 0.88, 0), mesh(new G.CylinderGeometry(0.04, 0.04, 0.4, 5), M('#8a5a34'), 0.35, 0.85, 0.1)); return g; }
export function stallMesh() {
  const g = new G.Group(); g.add(mesh(new G.BoxGeometry(2.2, 0.9, 0.9), M('#b07a4a'), 0, 0.45, 0));
  for (const x of [-1, 1]) g.add(mesh(new G.BoxGeometry(0.1, 2.2, 0.1), M('#8a5a34'), x, 1.1, -0.35));
  for (let i = 0; i < 6; i++) g.add(mesh(new G.BoxGeometry(0.4, 0.06, 1.2), M(i % 2 ? '#ffffff' : '#e8834f'), -1 + 0.4 * i + 0.2, 2.2, 0));
  g.add(mesh(new G.SphereGeometry(0.15, 8, 6), M('#ff6b81'), -0.6, 1.0, 0.1), mesh(new G.SphereGeometry(0.15, 8, 6), M('#ffd34d'), -0.2, 1.0, 0.1), mesh(new G.BoxGeometry(0.4, 0.3, 0.3), M('#5aa0d8'), 0.5, 1.05, 0));
  return g;
}
export function boardMesh() { const g = new G.Group(); for (const x of [-0.6, 0.6]) g.add(mesh(new G.BoxGeometry(0.1, 1.6, 0.1), M('#8a5a34'), x, 0.8, 0)); g.add(mesh(new G.BoxGeometry(1.4, 0.9, 0.08), M('#c49a6a'), 0, 1.3, 0)); for (const [x, y, c] of [[-0.35, 1.4, '#fff3b8'], [0.1, 1.25, '#ffffff'], [0.4, 1.45, '#ffd6e0']]) g.add(mesh(new G.BoxGeometry(0.32, 0.36, 0.02), M(c), x, y, 0.05)); return g; }
export function digSpotMesh() { const g = new G.Group(); for (let i = 0; i < 4; i++) { const m = mesh(new G.BoxGeometry(0.55, 0.02, 0.08), B('#6b4a2a', 0.75), 0, 0.03, 0); m.rotation.y = i * Math.PI / 4; g.add(m); } return g; }
export function bobberMesh() { const g = new G.Group(); g.add(mesh(new G.SphereGeometry(0.1, 10, 8), M('#e2503f', 1), 0, 0.05, 0), mesh(new G.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#ffffff', 1), 0, 0.05, 0)); return g; }
export function fishShadowMesh(size) { const s = [0.25, 0.35, 0.48, 0.62, 0.85][size]; const m = mesh(new G.CircleGeometry(1, 16), B('#10283a', 0.45)); m.rotation.x = -Math.PI / 2; m.scale.set(s * 0.6, s * 1.25, 1); return m; }
export function bugMesh(b) {
  const g = new G.Group(), c = M(b.col, 1);
  if (b.shape === 'bfly' || b.shape === 'dfly') { const wl = new G.Group(), wr = new G.Group(); const geo = new G.CircleGeometry(0.16, 8); const ml = mesh(geo, B(b.col, 0.95), -0.15, 0, 0); ml.rotation.x = -Math.PI / 2; ml.scale.set(b.shape === 'dfly' ? 1.4 : 1, b.shape === 'dfly' ? 0.4 : 1, 1); wl.add(ml); const mr = ml.clone(); mr.position.x = 0.15; wr.add(mr); g.add(wl, wr, mesh(new G.CapsuleGeometry(0.03, 0.14, 3, 6), M('#333333', 1))); g.userData.wings = [wl, wr]; }
  else if (b.shape === 'glow') { g.add(mesh(new G.SphereGeometry(0.06, 8, 6), B(b.col, 1)), mesh(new G.SphereGeometry(0.2, 8, 6), B(b.col, 0.25))); }
  else if (b.shape === 'stick') { const s = mesh(new G.CylinderGeometry(0.02, 0.02, 0.35, 5), c); s.rotation.z = Math.PI / 2; g.add(s); }
  else if (b.shape === 'crab') { g.add(mesh(new G.SphereGeometry(0.13, 8, 6), M('#d8c2a0', 1), 0, 0.12, -0.04), mesh(new G.SphereGeometry(0.1, 8, 6), c, 0, 0.06, 0.06)); }
  else if (b.shape === 'petal') { const p = mesh(new G.CircleGeometry(0.09, 6), B(b.col, 0.95)); p.scale.x = 0.6; g.add(p); }
  else if (b.shape === 'flake') { for (let i = 0; i < 3; i++) { const a = mesh(new G.BoxGeometry(0.22, 0.025, 0.025), B('#ffffff', 0.95)); a.rotation.z = i * Math.PI / 3; g.add(a); } g.add(mesh(new G.SphereGeometry(0.14, 8, 6), B('#dff2ff', 0.25))); }
  else { const s = mesh(new G.SphereGeometry(b.shape === 'hopper' ? 0.07 : 0.09, 8, 6), c); s.scale.set(1, 0.7, b.shape === 'hopper' ? 1.8 : 1.3); g.add(s); }
  return g;
}
export function flowerMesh(col, stage) {
  const g = new G.Group();
  g.add(mesh(new G.CylinderGeometry(0.02, 0.02, 0.25 + stage * 0.1, 4), M('#4f9a4c'), 0, 0.12 + stage * 0.05, 0));
  if (stage === 0) g.add(mesh(new G.IcosahedronGeometry(0.06, 0), M('#6db85e'), 0, 0.27, 0));
  if (stage === 1) g.add(mesh(new G.IcosahedronGeometry(0.08, 0), M(col), 0, 0.36, 0));
  if (stage >= 2) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; g.add(mesh(new G.SphereGeometry(0.08, 8, 6), M(col, 1), Math.cos(a) * 0.1, 0.46, Math.sin(a) * 0.1)); } g.add(mesh(new G.SphereGeometry(0.06, 8, 6), M('#ffd34d', 1), 0, 0.48, 0)); }
  return g;
}
export function saplingMesh(stage) { const g = new G.Group(); const h = 0.3 + stage * 0.35; g.add(mesh(new G.CylinderGeometry(0.03 + stage * 0.02, 0.05 + stage * 0.03, h, 5), M('#8a5a34'), 0, h / 2, 0), mesh(new G.IcosahedronGeometry(0.2 + stage * 0.2, 0), M('#69bb62'), 0, h + 0.1, 0)); return g; }

/* ---------- event decorations ---------- */
export function festiveTree() {
  const g = new G.Group(); g.add(mesh(new G.CylinderGeometry(0.18, 0.25, 0.8, 6), M('#7a5232'), 0, 0.4, 0));
  [[1.4, 1.6, 1.2], [1.1, 1.4, 2.1], [0.75, 1.2, 2.9]].forEach(([r, h, y]) => g.add(mesh(new G.ConeGeometry(r, h, 8), M('#3f8f56'), 0, y, 0)));
  const lights = []; const cols = ['#ff5a5a', '#ffd34d', '#6ad0ff', '#ff8fd0', '#8affa0'];
  for (let i = 0; i < 26; i++) { const t = i / 26, a = t * Math.PI * 7, y = 0.9 + t * 2.6, r = 1.35 * (1 - t * 0.78); const l = mesh(new G.SphereGeometry(0.07, 6, 4), B(cols[i % 5], 1), Math.cos(a) * r, y, Math.sin(a) * r); l.userData.blink = i; g.add(l); lights.push(l); }
  const st = mesh(new G.OctahedronGeometry(0.26, 0), B('#ffe27a', 1), 0, 3.75, 0); g.add(st);
  for (let i = 0; i < 4; i++) { const p = mesh(new G.BoxGeometry(0.4, 0.3, 0.4), M(cols[i]), Math.cos(i * 1.6) * 1.2, 0.15, Math.sin(i * 1.6) * 1.2); p.rotation.y = i; g.add(p); }
  g.userData.lights = lights; return g;
}
export function pumpkin() {
  const g = new G.Group(); const b = mesh(new G.SphereGeometry(0.32, 12, 8), M('#f08a30', 1), 0, 0.28, 0); b.scale.y = 0.8; g.add(b);
  g.add(mesh(new G.CylinderGeometry(0.04, 0.05, 0.14, 5), M('#5a7a34'), 0, 0.58, 0));
  for (const x of [-0.11, 0.11]) g.add(mesh(new G.ConeGeometry(0.06, 0.08, 3), B('#ffe08a', 1), x, 0.34, 0.29));
  const m = mesh(new G.BoxGeometry(0.2, 0.05, 0.02), B('#ffe08a', 1), 0, 0.2, 0.3); g.add(m); return g;
}

// Stand-in for fish that don't have a model yet: a chunky low-poly fish in the species colour.
export function simpleFish(col) {
  const g = new G.Group(), m = M(col, 1), b = mesh(new G.SphereGeometry(0.5, 12, 10), m); b.scale.set(1, 0.7, 0.42); g.add(b);
  const t = mesh(new G.ConeGeometry(0.28, 0.4, 4), m, 0.62, 0, 0); t.rotation.z = Math.PI / 2; t.scale.z = 0.3; g.add(t);
  const fin = mesh(new G.ConeGeometry(0.16, 0.3, 3), m, 0, 0.38, 0); fin.scale.z = 0.3; g.add(fin);
  for (const z of [-0.2, 0.2]) { g.add(mesh(new G.SphereGeometry(0.09, 8, 6), M('#ffffff', 1), -0.3, 0.08, z), mesh(new G.SphereGeometry(0.05, 8, 6), M('#2b2230', 1), -0.33, 0.08, z * 1.25)); }
  return g;
}

/* ---------- buildings and interior pieces ---------- */
export function museumMesh() {
  const g = new G.Group(), stone = M('#efe6d2'), trim = M('#c9b99a');
  g.add(mesh(new G.BoxGeometry(6.4, 0.3, 5.4), trim, 0, 0.15, 0), mesh(new G.BoxGeometry(6, 2.6, 4.6), stone, 0, 1.6, -0.2));
  const roof = mesh(new G.CylinderGeometry(0.01, 3.6, 1.4, 4, 1), M('#7a8aa0'), 0, 3.6, -0.2); roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.95); g.add(roof);
  g.add(mesh(new G.BoxGeometry(6.6, 0.25, 0.6), trim, 0, 2.95, 2.25));
  for (const x of [-2.4, -0.9, 0.9, 2.4]) g.add(mesh(new G.CylinderGeometry(0.22, 0.25, 2.6, 10), M('#f8f2e4', 1), x, 1.6, 2.4));
  for (let i = 0; i < 3; i++) g.add(mesh(new G.BoxGeometry(2.4 - i * 0.3, 0.12, 0.5), trim, 0, 0.06 + i * 0.12, 3.05 - i * 0.35));
  g.add(mesh(new G.BoxGeometry(1.1, 1.7, 0.08), M('#5a3a2a'), 0, 1.15, 2.12), mesh(new G.BoxGeometry(2.2, 0.45, 0.06), M('#3a6a8a'), 0, 2.65, 2.14));
  const owl = mesh(new G.SphereGeometry(0.18, 10, 8), M('#f2c230', 1), 0, 2.65, 2.2); owl.scale.z = 0.3; g.add(owl);
  return g;
}
export function plotMesh() {
  const g = new G.Group(), wd = M('#8a5a34');
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) g.add(mesh(new G.CylinderGeometry(0.06, 0.06, 0.6, 6), wd, x, 0.3, z));
  for (const [x, z, r] of [[0, -1.1, 0], [0, 1.1, 0], [-1.1, 0, Math.PI / 2], [1.1, 0, Math.PI / 2]]) { const rope = mesh(new G.BoxGeometry(2.2, 0.04, 0.04), M('#e8d6b0'), x, 0.5, z); rope.rotation.y = r; g.add(rope); }
  g.add(mesh(new G.BoxGeometry(0.08, 1.1, 0.08), wd, 0.8, 0.55, 1.4), mesh(new G.BoxGeometry(0.8, 0.5, 0.06), M('#fff8e7'), 0.8, 1.0, 1.44));
  return g;
}
export function bedroll() { const g = new G.Group(); g.add(mesh(new G.BoxGeometry(0.9, 0.12, 1.8), M('#5aa0d8'), 0, 0.06, 0), mesh(new G.BoxGeometry(0.92, 0.14, 0.8), M('#e8eef2'), 0, 0.08, 0.5), mesh(new G.BoxGeometry(0.6, 0.12, 0.35), M('#ffffff', 1), 0, 0.18, -0.65)); return g; }
export function mirror() { const g = new G.Group(); g.add(mesh(new G.BoxGeometry(0.9, 1.5, 0.08), M('#b07a4a'), 0, 1.3, 0), mesh(new G.BoxGeometry(0.72, 1.3, 0.02), B('#cfe6f2', 1), 0, 1.3, 0.05)); const sh = mesh(new G.BoxGeometry(0.1, 1.0, 0.01), B('#ffffff', 0.6), -0.18, 1.4, 0.065); sh.rotation.z = 0.3; g.add(sh); return g; }
export function fossilMesh(id, col) {
  const g = new G.Group(), m = M(col, 1);
  if (id === 'ammonite') { const t = mesh(new G.TorusGeometry(0.25, 0.1, 8, 20), m, 0, 0.35, 0); g.add(t, mesh(new G.TorusGeometry(0.12, 0.06, 8, 16), m, 0, 0.35, 0.02)); }
  else if (id === 'amber') g.add(mesh(new G.OctahedronGeometry(0.28, 0), bend2('#e8a53a'), 0, 0.35, 0));
  else if (id === 'tooth') { const c = mesh(new G.ConeGeometry(0.16, 0.5, 5), m, 0, 0.35, 0); g.add(c); }
  else if (id === 'egg') { const e = mesh(new G.SphereGeometry(0.22, 12, 10), m, 0, 0.35, 0); e.scale.y = 1.3; g.add(e); }
  else if (id === 'fern') { const l = mesh(new G.BoxGeometry(0.5, 0.06, 0.32), m, 0, 0.3, 0); l.rotation.x = -0.9; g.add(l); for (let i = 0; i < 4; i++) { const f = mesh(new G.BoxGeometry(0.12, 0.07, 0.04), M('#7a7a5a', 1), -0.18 + i * 0.12, 0.33, 0.04); f.rotation.x = -0.9; g.add(f); } }
  else { for (let i = 0; i < 5; i++) { const s = mesh(new G.CapsuleGeometry(0.1 - i * 0.012, 0.18, 3, 8), m, 0, 0.3, -0.24 + i * 0.12); s.rotation.x = Math.PI / 2; g.add(s); } }
  return g;
}
const bend2 = c => B(c, 0.85);
