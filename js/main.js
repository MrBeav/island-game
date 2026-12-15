// Island Life — game: state, world population, interactions, tools, critters, UI panels, story and main loop
import { musicState, now, seasonOf, bend, THREE, $, isTouch, clamp, mulberry, hash, pick, dayNum, hourNow, inHours, lerpAng, esc, renderer, scene, camera, hemi, sun, U, M, MT, B, mesh, disposeGeo, tween, wait, ease, updTweens, initAudio, setSound, setRain, sfx, snd, toast, D, say, advance, updDlg, keys, joy } from './core.js';
import { genIsland, buildIsland, drawMap, BASE, setSeasonPalette, bridgeMesh, rampMesh } from './island.js';
import { eventsOn } from './events.js';
import { LOGBUGS, ITEMS, FISH, BUGS, FOSSILS, RECIPES, SHOP, VILLAGERS, TASKS, setFruit, STARTERS, OUTFITS, SKINS, HAIRS, CLOTHES, DECOR } from './data.js';
import * as MD from './models.js';
import * as MA from './assets.js';

const SAVE_KEY = 'islandlife.save.v3';
const QP = new URLSearchParams(location.search), QUALITY = QP.get('q') === 'low' ? 0.55 : 1, TEST = { speed: 1 };
let store = null; try { store = window.localStorage; store.getItem('x'); } catch (e) { store = null; }
const loadSave = () => { try { const s = JSON.parse(store.getItem(SAVE_KEY)); return s && s.v === 3 ? s : null; } catch (e) { return null; } };
const S = { ARRIVE: 0, FOLLOW: 1, BRANCH: 2, TENT: 3, SHELL: 4, REST: 5, CRAFT: 6, FISH: 7, BUG: 8, FREE: 9 };
const R2 = (a, b) => a + (b - a) * Math.random();
const nofc = o => { o.traverse(c => c.frustumCulled = false); return o; };

let I = null, world = null, G = null, season = 'summer', pickHemi = 'N', EV = [];
const ev = id => EV.some(e => e.id === id);
function fresh(seed) { return { v: 3, seed, home: { furn: [], wall: 'wall_cream', floor: 'floor_wood' }, museum: { d: {}, n: 0, rw: {}, spot: null, built: false, buildDay: 0, met: 0 }, look: { outfit: 'Casual_Male', skin: '#f5c9a0', hair: '#5b3a29', shirt: null, pants: null }, wardrobe: OUTFITS.filter(o => !o[2]).map(o => o[0]), plots: [], paths: {}, built: { br: [], rp: [] }, residents: null, formers: [], hemi: 'N', island: '', name: '', state: 0, money: 0, inv: [], slots: 20, tent: null, cabin: false, px: 0, pz: 0, trees: {}, rocks: {}, shellDay: -1, shells: [], stoneDay: -1, stones: [], digDay: -1, digs: [], drops: [], furn: [], plants: [], plantSeq: 0, log: {}, recipes: [], tool: null, tasksDay: -1, tasks: [], vill: {}, villOn: false, bought: {}, flags: {}, sound: snd.on, firstDay: dayNum() }; }

/* ======================= world ======================= */
let trees = [], rocks = [], pickups = [], digSpots = [], furnObjs = [], plantObjs = [], cols = [], flowerPts = [], npcs = [], shadows = [], bugs = [], foam = [], flames = [];
let camp = {}, homeObj = null, maple = null;
const player = nofc(MD.makeHuman()); scene.add(player); player.visible = false; const pShadow = nofc(MD.shadow()); scene.add(pShadow);
const boat = new THREE.Group();
{ boat.add(mesh(new THREE.BoxGeometry(1.4, 0.5, 2.4), M('#c4703f'), 0, 0.1, 0)); for (const x of [-0.66, 0.66]) boat.add(mesh(new THREE.BoxGeometry(0.1, 0.3, 2.4), M('#fff8e7'), x, 0.45, 0));
  boat.add(mesh(new THREE.BoxGeometry(1.42, 0.3, 0.1), M('#fff8e7'), 0, 0.45, 1.18)); const bow = mesh(new THREE.ConeGeometry(0.75, 1, 4), M('#c4703f'), 0, 0.1, -1.6); bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(0.95, 1, 0.37); boat.add(bow);
  boat.add(mesh(new THREE.BoxGeometry(1.25, 0.06, 2.3), M('#8a5a34'), 0, 0.33, 0), mesh(new THREE.BoxGeometry(1.2, 0.1, 0.4), M('#a56f42'), 0, 0.45, 0.6)); }
scene.add(nofc(boat)); boat.visible = false;
MA.instance('Boat').then(({ obj }) => { boat.clear(); obj.scale.setScalar(2.7); obj.rotation.y = Math.PI; obj.position.y = -0.3; boat.add(nofc(obj)); }).catch(() => { });
const addW = (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); world.add(o); return nofc(o); };

function buildWorld() {
  if (world) { scene.remove(world); disposeGeo(world); }
  world = new THREE.Group(); scene.add(world);
  decor = { tree: null, pumpkins: [] }; trees = []; rocks = []; pickups = []; digSpots = []; furnObjs = []; plantObjs = []; cols = []; flowerPts = []; npcs = []; shadows = []; bugs = []; foam = []; flames = []; homeObj = null; maple = null; F.st = 'idle';
  season = seasonOf(now(), G ? G.hemi || 'N' : pickHemi); setSeasonPalette(season); lastMin = -1;
  setFruit(I.fruit); ITEMS.fruit.col = I.fruit.col;
  applyBuilt(); museumObj = null; hoot = null;
  const isl = buildIsland(I, QUALITY); world.add(isl); isl.traverse(o => { if (o.userData.foam != null) foam.push(o); });
  const xb = I.BR.splice(I.BR0), xr = I.RAMPS.splice(I.RAMPS0);
  populate(); I.BR.push(...xb); I.RAMPS.push(...xr); clearFootprint(xb, xr); nofc(world); refreshCamp();
  const w0 = world;
  for (const [px, pz, pr, py] of I.PONDS) {
    for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, d = Math.random() * (pr - 0.8), g = new THREE.Group(); g.rotation.y = Math.random() * 6.28; addW(g, px + Math.cos(a) * d, py + 0.02, pz + Math.sin(a) * d); MA.fitted(i % 2 ? 'kk/waterlily_A' : 'kk/waterlily_B', { w: 0.55 + Math.random() * 0.25 }).then(m => g.add(nofc(m))).catch(() => { }); }
    for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, g = new THREE.Group(); addW(g, px + Math.cos(a) * (pr + 0.25), py, pz + Math.sin(a) * (pr + 0.25)); MA.fitted(i % 2 ? 'kk/waterplant_A' : 'kk/waterplant_B', { h: 0.45 + Math.random() * 0.25 }).then(m => g.add(nofc(m))).catch(() => { }); }
  }
  MA.load('Dock_Long').then(() => Promise.all([MA.instance('Dock_Long'), MA.instance('Dock_Long')])).then(segs => {
    if (world !== w0) return; const D = I.DOCK, len = (D.z1 - D.z0) / 2; isl.traverse(o => { if (o.userData.dock) o.visible = false; });
    segs.forEach(({ obj }, i) => { obj.scale.set(5, 5, len); obj.position.set(0, D.y - 0.95, D.z0 + len * (i + 0.5)); addW(obj); });
  }).catch(() => { });
}
function populate() {
  const r = mulberry(I.seed * 31 + 7), C = I.CAMP, cd = (x, z) => Math.hypot(x - C.x, z - C.z);
  const okGround = (x, z, m) => {
    if (!I.walkable(x, z) || I.rampQ(x, z) !== null || I.bridgeQ(x, z) !== null || I.onDock(x, z)) return false;
    for (const [dx, dz] of [[m, 0], [-m, 0], [0, m], [0, -m]]) if (I.inBand(x + dx, z + dz) || !I.walkable(x + dx, z + dz)) return false;
    const rv = I.riverQ(x, z); if (rv && rv.d < rv.hw + m) return false; const p = I.pondQ(x, z); if (p && p.d < m) return false;
    if (I.RAMPS.some(q => Math.hypot(q.x - x, q.z - z) < 4.2)) return false; if (I.BR.some(b => Math.hypot(b.x - x, b.z - z) < b.L + 1.5)) return false; return true;
  };
  const clear = (x, z, m) => trees.every(t => Math.hypot(t.x - x, t.z - z) > m) && rocks.every(t => Math.hypot(t.x - x, t.z - z) > m);
  const reserved = (x, z) => cd(x, z) < 7.5 || (Math.abs(x - C.x) < 3.2 && z > C.z - 1);
  populate.okGround = okGround; populate.reserved = reserved;
  // camp
  const fg = new THREE.Group();
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; fg.add(mesh(new THREE.DodecahedronGeometry(0.17, 0), M('#9aa3a8'), Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55)); }
  for (let i = 0; i < 3; i++) { const l = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 6), M('#7a5232'), 0, 0.12, 0); l.rotation.set(Math.PI / 2 - 0.3, i * 2.1, 0); fg.add(l); }
  camp.f1 = mesh(new THREE.ConeGeometry(0.28, 0.7, 6), B('#ff8a3d'), 0, 0.45, 0); camp.f2 = mesh(new THREE.ConeGeometry(0.16, 0.45, 6), B('#ffd34d'), 0, 0.4, 0.02); fg.add(camp.f1, camp.f2);
  camp.light = new THREE.PointLight('#ffae5c', 2, 11, 1.5); camp.light.position.y = 1; fg.add(camp.light);
  addW(fg, C.x, BASE, C.z); cols.push({ x: C.x, z: C.z, r: 0.75 });
  const mt = MD.tentMesh('#e8834f', '#9c4f2a'); mt.scale.setScalar(1.15); mt.rotation.y = 0.5; addW(mt, C.x - 3.4, BASE, C.z - 1.4); cols.push({ x: C.x - 3.4, z: C.z - 1.4, r: 1.3 });
  const lg = mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 8), M('#8a5a34')); lg.rotation.z = Math.PI / 2; lg.rotation.y = 0.6; addW(lg, C.x - 1.4, BASE + 0.21, C.z + 1.6); cols.push({ x: C.x - 1.4, z: C.z + 1.6, r: 0.6 });
  camp.bench = { m: addW(MD.workbenchMesh(), C.x + 3.6, BASE, C.z - 0.8), x: C.x + 3.6, z: C.z - 0.8 }; camp.bench.m.rotation.y = -0.5; cols.push({ x: C.x + 3.6, z: C.z - 0.8, r: 0.8 });
  camp.stall = { m: addW(MD.stallMesh(), C.x - 0.6, BASE, C.z - 4.8), x: C.x - 0.6, z: C.z - 4.8 }; camp.stall.m.rotation.y = 0; cols.push({ x: C.x - 0.6, z: C.z - 4.8, r: 1.2 });
  camp.board = { m: addW(MD.boardMesh(), C.x + 3.6, BASE, C.z + 3.2), x: C.x + 3.6, z: C.z + 3.2 }; camp.board.m.rotation.y = -0.7; cols.push({ x: C.x + 3.6, z: C.z + 3.2, r: 0.7 });
  // trees, palms, rocks
  for (let n = 0, i = 0; n < 175 && i < 40000; i++) {
    const x = (r() * 2 - 1) * 56, z = (r() * 2 - 1) * 56;
    if (I.sd(x, z) < 6 || reserved(x, z) || !clear(x, z, 2.7) || !okGround(x, z, 1.1)) continue;
    const fruit = n % 3 === 0, t = MD.makeTree(fruit ? I.fruit.col : null, 0.9 + r() * 0.35, r, season); addW(t.g, x, I.terrainH(x, z), z);
    trees.push({ ...t, x, z, fruit, palm: false, shake: 0, key: 't' + n }); cols.push({ x, z, r: 0.5 }); treeModel(t, n); n++;
  }
  for (let n = 0, i = 0; n < 48 && i < 20000; i++) {
    const a = r() * 6.2832, d = 1.6 + r() * 1.8, rr = I.Rf(a) - d, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if ((Math.abs(x) < 3.5 && z > 0) || !clear(x, z, 3)) continue; const rv = I.riverQ(x, z); if (rv && rv.d < rv.hw + 1.5) continue;
    const t = MD.makePalm(0.85 + r() * 0.3, r); addW(t.g, x, I.terrainH(x, z), z); trees.push({ ...t, x, z, fruit: false, palm: true, shake: 0, key: 'p' + n }); cols.push({ x, z, r: 0.4 }); n++;
  }
  for (let n = 0, i = 0; n < 32 && i < 20000; i++) {
    const x = (r() * 2 - 1) * 56, z = (r() * 2 - 1) * 56;
    if (I.sd(x, z) < 6 || reserved(x, z) || !clear(x, z, 2.2) || !okGround(x, z, 1.2)) continue;
    const s = 0.45 + r() * 0.3, m = MD.makeRock(s, r); addW(m, x, I.terrainH(x, z) + s * 0.35, z); rocks.push({ m, x, z, s, key: 'r' + n, shake: 0, by: m.position.y }); cols.push({ x, z, r: s + 0.15 }); n++;
  }
  // flowers and grass tufts
  const NF = season === 'winter' ? 160 : 900, NT = 2200, fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshLambertMaterial({ flatShading: true }), NF), tu = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 0.3, 3), M({ winter: '#cfdde3', autumn: '#8a9a44', spring: '#58a650', summer: '#4f9a4c' }[season]), NT);
  bend(fl.material);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), pal = ['#ff8fa3', '#ffd34d', '#ffffff', '#b48cff', '#ff9f5a'].map(c => new THREE.Color(c));
  let a = 0, b = 0, tries = 0;
  while ((a < NF || b < NT) && tries++ < 60000) {
    const x = (r() * 2 - 1) * 56, z = (r() * 2 - 1) * 56; if (I.sd(x, z) < 5 || cd(x, z) < 2.5 || !I.walkable(x, z) || I.rampQ(x, z) !== null || I.inBand(x, z)) continue;
    const p = I.pondQ(x, z); if (p && p.d < 0.8) continue; const rv = I.riverQ(x, z); if (rv && rv.d < rv.hw + 0.6) continue;
    const h = I.terrainH(x, z);
    if (a < NF) { mx.compose(v.set(x, h + 0.05, z), q, sc.set(1, 1, 1)); fl.setMatrixAt(a, mx); fl.setColorAt(a, pal[a % 5]); if (a % 3 === 0) flowerPts.push([x, h, z]); a++; }
    else { const s = 0.7 + r() * 0.7; mx.compose(v.set(x, h + 0.1, z), q, sc.set(s, s, s)); tu.setMatrixAt(b++, mx); }
  }
  fl.count = a; tu.count = b; addW(fl); addW(tu);
}

function spawnPickup(id, x, z, fromY, kind = 'drop') {
  const m = MD.itemMesh(id, ITEMS), gy = I.heightAt(x, z) + 0.04; addW(m, x, fromY ?? gy, z); m.rotation.y = Math.random() * 6.28; upgrade(m, id);
  const p = { id, m, x, z, y: fromY ?? gy, gy, vy: fromY != null ? 0 : null, kind }; pickups.push(p); return p;
}
function removePickup(p) { world.remove(p.m); disposeGeo(p.m); pickups.splice(pickups.indexOf(p), 1); }
function landSpot(minD = 7) {
  for (let i = 0; i < 400; i++) { const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * 50, x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (I.sd(x, z) < minD || populate.reserved(x, z) || !populate.okGround(x, z, 0.8)) continue; if (cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.8)) continue; return [x, z]; }
  return [I.CAMP.x + 6, I.CAMP.z - 6];
}
function beachSpot() {
  for (let i = 0; i < 300; i++) { const a = Math.random() * 6.28, rr = I.Rf(a) - (1 + Math.random() * 2.6), x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (Math.abs(x) < 2.2 && z > 0) continue; const rv = I.riverQ(x, z); if (rv && rv.d < rv.hw + 0.5) continue; if (cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.4)) continue; return [x, z]; }
  return [6, I.SHORE_Z - 2];
}
function spawnDig(x, z, kind) { const m = addW(MD.digSpotMesh(), x, I.heightAt(x, z), z); digSpots.push({ m, x, z, kind }); }
const TS = t => G.trees[t.key] || (G.trees[t.key] = {});
function dailySpawns() {
  const t = dayNum();
  if (G.shellDay !== t) { G.shellDay = t; G.shells = []; for (let i = 0; i < 14; i++) { const [x, z] = beachSpot(); G.shells.push([x, z, Math.random() < 0.06 ? 'conch' : 'shell']); } }
  if (G.leafDay !== t) { G.leafDay = t; G.leaves = []; if (season === 'autumn') for (let i = 0; i < 10 && trees.length; i++) { const tr = pick(trees.filter(q => !q.palm)), a = Math.random() * 6.28, x = tr.x + Math.cos(a) * 1.3, z = tr.z + Math.sin(a) * 1.3; if (I.walkable(x, z)) G.leaves.push([x, z]); }
    if (season === 'summer') for (let i = 0; i < 4; i++) { const [x, z] = beachSpot(); G.shells.push([x, z, 'summershell']); } }
  for (const [x, z] of G.leaves || []) spawnPickup('leaf', x, z, null, 'leaf');
  if (G.wish && G.wish.day < t && !G.wish.done) { G.wish.done = 1; for (let i = 0; i < G.wish.n; i++) { const [x, z] = beachSpot(); G.shells.push([x, z, 'starfrag']); } G.flags.starNews = 1; }
  for (const [x, z, id] of G.shells) spawnPickup(id, x, z, null, 'shell');
  if (G.stoneDay !== t) { G.stoneDay = t; G.stones = []; for (let i = 0; i < 8 && rocks.length; i++) { const rk = pick(rocks), a = Math.random() * 6.28, x = rk.x + Math.cos(a) * (rk.s + 0.8), z = rk.z + Math.sin(a) * (rk.s + 0.8); if (I.walkable(x, z) && !I.inBand(x, z)) G.stones.push([x, z]); } }
  for (const [x, z] of G.stones) spawnPickup('stone', x, z, null, 'stone');
  for (const [id, x, z] of G.drops || []) spawnPickup(id, x, z, null, 'drop');
  if (G.digDay !== t) { G.digDay = t; G.digs = []; for (let i = 0; i < 6; i++) { const [x, z] = landSpot(); const u = Math.random(); G.digs.push([x, z, u < 0.55 ? 'fossil:' + pick(FOSSILS).id : u < 0.72 ? 'clay' : u < 0.84 ? 'moneybag' : u < 0.93 ? 'stone' : 'iron']); } if (ev('bunny')) for (let i = 0; i < 3; i++) { const [x, z] = landSpot(); G.digs.push([x, z, 'egg']); } }
  for (const d of G.digs) spawnDig(...d);
  const today = dayNum();
  for (const tr of trees) { const st = G.trees[tr.key]; tr.fr.forEach(f => f.visible = !(st && st.f === today)); }
}
function restoreWorld() {
  refreshEvents(); dailySpawns();
  if (G.tent) setHome(G.tent[0], G.tent[1], true);
  G.furn.forEach(spawnFurn); G.plants.forEach(spawnPlant);
  dailyNeighbours(false); if (G.villOn) spawnVillagers(); setupMuseum(); spawnPlots(); rebuildPaths();
  refreshCamp(); ensureTasks(); buildDecor();
}
function refreshCamp() { const st = G ? G.state : 0; camp.bench.m.visible = st >= S.CRAFT; camp.stall.m.visible = camp.board.m.visible = st >= S.FREE; }

/* ---------- homes, furniture, plants ---------- */
function setHome(x, z, quiet) {
  if (homeObj) { world.remove(homeObj.m); const ci = cols.indexOf(homeObj.c); if (ci >= 0) cols.splice(ci, 1); }
  const m = G.cabin ? MD.cabinMesh() : MD.tentMesh(); m.rotation.y = Math.atan2(I.CAMP.x - x, I.CAMP.z - z); addW(m, x, I.terrainH(x, z), z);
  const c = { x, z, r: G.cabin ? 1.6 : 1.1 }; cols.push(c); homeObj = { m, x, z, c }; G.tent = [x, z];
  if (!quiet) tween(0.4, k => m.scale.setScalar(0.3 + 0.7 * ease(k)));
}
const FURN_R = { chair: 0.35, table: 0.55, bench: 0.65, fence: 0.45, lantern: 0.25, firepit: 0.5, planter: 0.55 };
const furnR = id => ITEMS[id].r ?? FURN_R[id] ?? 0.4;
// Swap a placeholder group's contents for the item's real model once it loads (no-op in the classic look).
function upgrade(g, id, onDone) {
  const it = ITEMS[id]; if (!it.model) return;
  MA.fitted(it.model, it.fit).then(m => { if (!g.parent) return; g.clear(); g.add(nofc(m)); if (it.glow) g.add(nofc(mesh(new THREE.SphereGeometry(0.55, 10, 8), B('#ffe08a', 0.12), 0, it.glow, 0))); onDone && onDone(m); }).catch(() => { });
}
function spawnFurn(f) {
  const m = MD.furnMesh(f.id); m.rotation.y = f.r || 0; addW(m, f.x, I.heightAt(f.x, f.z), f.z);
  m.traverse(o => { if (o.userData.flame) flames.push(o); }); upgrade(m, f.id);
  const c = { x: f.x, z: f.z, r: furnR(f.id) }; if (c.r > 0) cols.push(c); furnObjs.push({ f, m, c, x: f.x, z: f.z });
}
const plantStage = p => Math.max(0, Math.min(p.t === 'flower' ? 2 : 4, dayNum() - p.day));
function spawnPlant(p) {
  const st = plantStage(p);
  if (p.t === 'sapling' && st >= 4) {
    const t = MD.makeTree(I.fruit.col, 1, Math.random, season); addW(t.g, p.x, I.terrainH(p.x, p.z), p.z);
    trees.push({ ...t, x: p.x, z: p.z, fruit: true, palm: false, shake: 0, key: 'g' + p.id }); cols.push({ x: p.x, z: p.z, r: 0.5 }); treeModel(t, 1000 + p.id);
    const s = G.trees['g' + p.id]; t.fr.forEach(f => f.visible = !(s && s.f === dayNum())); return;
  }
  const m = p.t === 'flower' ? MD.flowerMesh(ITEMS[p.c].col, st) : MD.saplingMesh(st); addW(m, p.x, I.terrainH(p.x, p.z), p.z);
  plantObjs.push({ p, m });
}

/* ---------- NPCs ---------- */
const MAPLE = { id: 'maple', name: 'Maple', tag: '#e8834f', pitch: 1 };
function makeNPC(spec, x, z) {
  const g = spec.id === 'maple' ? MD.makeAnimal('otter', '#9a6340', '#f3dcc0') : MD.makeAnimal(spec.species, spec.col, spec.belly, spec.tag);
  const sh = MD.shadow(); addW(g, x, I.heightAt(x, z), z); addW(sh);
  const n = { spec, id: spec.id, name: spec.name, color: spec.tag, pitch: spec.pitch, g, sh, walk: null, face: 0, home: { x, z }, idle: 2 + Math.random() * 4, wave: 0, talking: false };
  npcs.push(n); return n;
}
const mapleSpot = () => ({ x: I.CAMP.x + 1.5, z: I.CAMP.z + 1.4 });
function findPlot(taken) {
  const C = I.CAMP, others = VILLAGERS.map(v => G.vill[v.id] && G.vill[v.id].spot).filter(Boolean).concat(taken), t0 = I.tierAt(C.x, C.z);
  for (let k = 0; k < 2000; k++) {
    const a = Math.random() * 6.2832, r = 12 + Math.random() * (k < 900 ? 14 : 26), x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r;
    if (k < 1400 && I.tierAt(x, z) !== t0) continue;
    if (!populate.okGround(x, z, 2.2) || cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 2.4)) continue;
    if (G.tent && Math.hypot(G.tent[0] - x, G.tent[1] - z) < 12) continue;
    if (others.some(t => Math.hypot(t[0] - x, t[1] - z) < 10)) continue;
    const a2 = Math.atan2(C.x - x, C.z - z); if (!I.walkable(x + Math.sin(a2) * 2, z + Math.cos(a2) * 2)) continue;
    return [+x.toFixed(2), +z.toFixed(2)];
  }
  return [C.x + 13, C.z - 13];
}
function spawnVillagers() {
  const taken = [];
  for (const v of VILLAGERS.filter(v => residents().includes(v.id))) {
    if (npcs.some(n => n.id === v.id)) continue;
    const st = G.vill[v.id] = G.vill[v.id] || { f: 0 }; if (!st.spot) st.spot = findPlot(taken); taken.push(st.spot);
    const [x, z] = st.spot;
    const t = MD.tentMesh(v.tag, '#4a3b2a'); t.rotation.y = Math.atan2(I.CAMP.x - x, I.CAMP.z - z); addW(t, x, I.terrainH(x, z), z); const tc = { x, z, r: 1.1 }; cols.push(tc);
    const a = Math.atan2(I.CAMP.x - x, I.CAMP.z - z), hx = x + Math.sin(a) * 2, hz = z + Math.cos(a) * 2;
    const n = makeNPC(v, hx, hz); n.home = { x: hx, z: hz }; n.base = { x: hx, z: hz }; n.tent = { m: t, c: tc };
    if (v.model && MA.look.models) MA.character(v.model, {}, 1.15).then(c => { if (!n.g.parent) return; n.g.userData.rig.visible = false; n.g.add(nofc(c.obj)); n.pm = c; c.play('idle', 0); }).catch(() => { });
  }
}
function lineWalk(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.5); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (!I.walkable(x, z) || cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.35)) return false; } return true; }
function walkNPC(n, x, z, sp = 2.6) { return new Promise(r => { n.walk = { x, z, r, sp }; }); }
function updNPCs(dt, t) {
  for (const n of npcs) {
    const P = n.g.position; let sp = 0;
    if (n.walk) { const dx = n.walk.x - P.x, dz = n.walk.z - P.z, d = Math.hypot(dx, dz); if (d < 0.08) { const r = n.walk.r; n.walk = null; r && r(); } else { sp = n.walk.sp; const s = Math.min(d, sp * dt); P.x += dx / d * s; P.z += dz / d * s; n.face = Math.atan2(dx, dz); } }
    else if (!n.talking) {
      const dx = player.position.x - P.x, dz = player.position.z - P.z, dd = Math.hypot(dx, dz);
      if (dd < 4.5) n.face = Math.atan2(dx, dz);
      else if (n.id !== 'maple' && !n.hosting) { n.idle -= dt; if (n.idle <= 0) { n.idle = 3 + Math.random() * 6; const a = Math.random() * 6.28, rr = 1 + Math.random() * 6, x = n.home.x + Math.cos(a) * rr, z = n.home.z + Math.sin(a) * rr; if (lineWalk(P.x, P.z, x, z)) n.walk = { x, z, sp: 1.3 }; } }
      else n.face = Math.atan2(I.CAMP.x - P.x, I.CAMP.z - P.z);
    }
    n.g.rotation.y = lerpAng(n.g.rotation.y, n.face, 1 - Math.exp(-8 * dt));
    P.y += (I.heightAt(P.x, P.z) - P.y) * Math.min(1, dt * 12);
    MD.animChar(n.g, sp, dt, t); if (n.pm) { n.pm.mixer && n.pm.mixer.update(dt); n.pm.play(sp > 0.1 ? 'walk' : 'idle', 0.2); }
    if (n.wave > 0) { n.wave -= dt; n.g.userData.arms[1].rotation.z = 2.4 + Math.sin(t * 10) * 0.4; } else n.g.userData.arms[1].rotation.z *= 0.85;
    n.sh.position.set(P.x, I.heightAt(P.x, P.z) + 0.03, P.z);
  }
}

/* ======================= state helpers ======================= */
const count = id => G.inv.filter(s => s.id === id).reduce((a, s) => a + s.n, 0);
const countKind = k => G.inv.filter(s => ITEMS[s.id].kind === k).reduce((a, s) => a + s.n, 0);
const freeSlots = () => G.slots - G.inv.length;
function canAdd(id, n = 1) { const st = ITEMS[id].stack; let room = 0; for (const s of G.inv) if (s.id === id) room += st - s.n; room += freeSlots() * st; return room >= n; }
function addItem(id, n = 1) {
  if (!canAdd(id, n)) return false; const it = ITEMS[id];
  for (let k = 0; k < n; k++) { const s = G.inv.find(s => s.id === id && s.n < it.stack); if (s) s.n++; else G.inv.push(it.dur ? { id, n: 1, d: it.dur } : { id, n: 1 }); }
  learnFrom(id); updateNote(); return true;
}
function learnFrom(id) { for (const r of RECIPES) if (r.from === id && !G.recipes.includes(r.id)) { G.recipes.push(r.id); setTimeout(() => toast(`Inspired! You can now make: ${ITEMS[r.id].name.toLowerCase()}`), 900); } }
function removeItem(id, n = 1) { for (let i = G.inv.length - 1; i >= 0 && n > 0; i--) { const s = G.inv[i]; if (s.id !== id) continue; const t = Math.min(n, s.n); s.n -= t; n -= t; if (!s.n) G.inv.splice(i, 1); } if (G.tool && !count(G.tool)) setTool(null); updateNote(); }
function removeKind(k, n) { for (let i = G.inv.length - 1; i >= 0 && n > 0; i--) { const s = G.inv[i]; if (ITEMS[s.id].kind !== k) continue; const t = Math.min(n, s.n); s.n -= t; n -= t; if (!s.n) G.inv.splice(i, 1); } }
function setMoney(v) { G.money = v; $('mval').textContent = v.toLocaleString(); }
function logIt(id) { const first = !G.log[id]; G.log[id] = (G.log[id] || 0) + 1; return first; }
function save() {
  if (!G || !I) return;
  const op = inside ? inside.out : player.position; G.px = op.x; G.pz = op.z;
  G.shells = pickups.filter(p => p.kind === 'shell').map(p => [+p.x.toFixed(2), +p.z.toFixed(2), p.id]);
  G.leaves = pickups.filter(p => p.kind === 'leaf').map(p => [+p.x.toFixed(2), +p.z.toFixed(2)]);
  G.stones = pickups.filter(p => p.kind === 'stone').map(p => [+p.x.toFixed(2), +p.z.toFixed(2)]);
  G.drops = pickups.filter(p => p.kind === 'drop' && p.vy === null).map(p => [p.id, +p.x.toFixed(2), +p.z.toFixed(2)]);
  G.digs = digSpots.map(s => [+s.x.toFixed(2), +s.z.toFixed(2), s.kind]);
  try { store && store.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { }
}

/* ---------- tasks ---------- */
function ensureTasks() {
  if (G.state < S.FREE) return; const t = dayNum(); if (G.tasksDay === t && G.tasks.length) return;
  G.tasksDay = t; const r = mulberry(hash(G.seed, t, 'task')); const pool = TASKS.filter(k => G.villOn || !['gift', 'chat'].includes(k.k)); G.tasks = [];
  while (G.tasks.length < 3 && pool.length) { const k = pool.splice((r() * pool.length) | 0, 1)[0]; let n = k.n[0] + Math.round(r() * (k.n[1] - k.n[0])); if (k.round) n = Math.round(n / k.round) * k.round; G.tasks.push({ k: k.k, n, p: 0, rw: k.rw + Math.round(r() * 3) * 50, t: k.t(n), done: false }); }
}
function track(k, n = 1) {
  if (!G || G.state < S.FREE) return; ensureTasks();
  for (const tk of G.tasks) if (tk.k === k && !tk.done) { tk.p = Math.min(tk.n, tk.p + n); if (tk.p >= tk.n) { tk.done = true; setMoney(G.money + tk.rw); sfx.fanfare(); setTimeout(() => toast(`Task done: ${tk.t} · +${tk.rw}`), 400); } }
}

/* ---------- note (diegetic objectives) ---------- */
function updateNote() {
  const n = $('note'); let s = '', who = 'Maple asked…';
  const b = count('branch'), sh = count('shell');
  switch (G && G.state) {
    case S.FOLLOW: s = 'Follow Maple up to the campfire.'; break;
    case S.BRANCH: s = b >= 3 ? 'Take the 3 branches back to Maple.' : `Shake trees to find branches (${b}/3).`; break;
    case S.TENT: s = 'Open your bag and pitch your tent somewhere cosy.'; break;
    case S.SHELL: s = sh >= 2 ? 'Show Maple your seashells.' : `Find seashells on the beach (${sh}/2).`; break;
    case S.REST: s = 'Rest in your new tent.'; break;
    case S.CRAFT: s = !G.flags.craftTalk ? 'See what Maple built at camp.' : `Make a fishing rod at the workbench (branches ${Math.min(b, 5)}/5).`; break;
    case S.FISH: s = G.flags.fishDone ? 'Show Maple your catch.' : toolKind() === 'rod' ? 'Face the water and cast. Wait for the big splash!' : 'Hold your new rod with the tool button, then fish.'; break;
    case S.BUG: s = G.flags.bugDone ? 'Show Maple your bug.' : !hasKind('net') ? `Make a bug net at the workbench (branches ${Math.min(b, 5)}/5).` : toolKind() === 'net' ? 'Tiptoe up to a bug and swing!' : 'Hold your net, then sneak up on a bug.'; break;
  }
  n.hidden = !s || !playing; $('ntext').textContent = s; n.querySelector('small').textContent = who;
}

/* ======================= tools ======================= */
function curTool() { return G && G.tool && count(G.tool) ? G.tool : null; }
const toolKind = () => { const t = curTool(); return t ? ITEMS[t].tool : null; };
const hasKind = k => G.inv.some(s => ITEMS[s.id].tool === k);
const firstOfKind = k => { const s = G.inv.find(s => ITEMS[s.id].tool === k); return s ? s.id : null; };
function toolSlot() { return G.inv.find(s => s.id === G.tool); }
let handMesh = null;
function setTool(id) {
  G.tool = id; if (handMesh) { player.userData.hand.remove(handMesh); handMesh = null; }
  if (id) {
    handMesh = nofc(MD.toolMesh(ITEMS[id].tool)); player.userData.hand.add(handMesh); const hm = handMesh, model = ITEMS[id].model;
    if (model) MA.instance(model).then(({ obj }) => { if (handMesh !== hm) return; hm.clear(); obj.scale.setScalar(1.55); obj.rotation.x = Math.PI / 2 - 0.55; obj.position.set(0, -0.05, 0.02); hm.add(obj); }).catch(() => { });
  }
  $('toolIco').innerHTML = id ? `<svg viewBox="0 0 40 40">${ITEMS[id].icon}</svg>` : '<svg viewBox="0 0 40 40"><path d="M14 30c-3-6-4-12 0-14 2-1 3 1 3 3v-9c0-2 4-2 4 0v8-10c0-2 4-2 4 0v10-8c0-2 4-2 4 0v12c0 6-3 9-8 9-3 0-5-1-7-1z" fill="#f5c9a0" stroke="#d8a77c" stroke-width="1.5"/></svg>';
  $('toolLbl').textContent = id ? ITEMS[id].name : 'Hands'; updateNote();
}
function useTool() {
  const s = toolSlot(); if (!s || s.d == null) return;
  s.d--; if (s.d <= 0) { const name = ITEMS[s.id].name; G.inv.splice(G.inv.indexOf(s), 1); sfx.clink(); toast(`Oh no, your ${name.toLowerCase()} broke!`); if (!count(G.tool)) setTool(null); }
}
function toolsOwned() { const seen = new Set(); return G.inv.filter(s => ITEMS[s.id].kind === 'tool' && ITEMS[s.id].tool !== 'ladder' && !seen.has(s.id) && seen.add(s.id)).map(s => s.id); }
function cycleTool() { const t = [null, ...toolsOwned()]; const i = t.indexOf(curTool()); setTool(t[(i + 1) % t.length]); sfx.tick(); }
function openToolPick() {
  const p = $('toolPick'); if (!p.hidden) { p.hidden = true; return; }
  const t = [null, ...toolsOwned()];
  p.innerHTML = t.map(id => `<button data-t="${id || ''}" class="${curTool() === id ? 'on' : ''}" aria-label="${id ? esc(ITEMS[id].name) : 'Hands'}">${id ? `<svg viewBox="0 0 40 40">${ITEMS[id].icon}</svg>` : 'Hands'}</button>`).join('');
  p.hidden = false;
}
$('toolPick').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setTool(b.dataset.t || null); $('toolPick').hidden = true; sfx.tick(); });
function swingArm() { if (PM) { PM.busy = 1; PM.play('punch', 0.08, true); setTimeout(() => { if (PM) PM.busy = 0; }, 450); } const a = player.userData.arms[1]; player.userData.pose = 1; tween(0.28, k => { a.rotation.x = -2.2 * Math.sin(k * Math.PI); }).then(() => { player.userData.pose = 0; }); }

/* ======================= fishing ======================= */
const F = { st: 'idle', bob: null, sh: null, t: 0, nib: 0, w: null };
function castSpot() {
  const P = player.position, f = player.rotation.y; if (I.waterAt(P.x, P.z)) return null;
  for (const d of [2.6, 2.0, 3.2, 1.5]) { const x = P.x + Math.sin(f) * d, z = P.z + Math.cos(f) * d, w = I.waterAt(x, z); if (w) return { x, z, ...w }; }
  return null;
}
function cast(w) {
  F.st = 'wait'; F.t = 0; F.w = w; F.sh = null; swingArm(); sfx.swish();
  F.bob = addW(MD.bobberMesh(), player.position.x, player.position.y + 1.2, player.position.z);
  const a = F.bob.position.clone(); tween(0.45, k => { F.bob.position.set(a.x + (w.x - a.x) * k, a.y + (w.y - a.y) * k + Math.sin(k * Math.PI) * 1.2, a.z + (w.z - a.z) * k); }).then(() => { if (F.bob) { sfx.plop(); F.bob.position.y = w.y; } });
}
function endFish(msg) { if (F.bob) { world.remove(F.bob); F.bob = null; } if (F.sh) { F.sh.hook = false; F.sh.flee = msg ? 0.01 : 0; } F.st = 'idle'; F.sh = null; if (msg) toast(msg); }
const HOLD = [0.38, 0.5, 0.65, 0.85, 1.25];
let held = null;
async function holdUp(f) {
  const P = player.position, u = player.userData; let obj, mixer = null;
  try { if (!f.model) throw 0; const m = await MA.instance(f.model); obj = m.obj; mixer = m.mixer; m.play('flop'); } catch (e) { obj = MD.simpleFish(f.col); }
  obj.scale.multiplyScalar(HOLD[f.size] * 1.3); obj.position.set(P.x, P.y + 1.5 + HOLD[f.size] * 0.45, P.z + 0.55); obj.rotation.y = mixer ? Math.PI / 2 : 0; addW(obj);
  u.pose = 1; u.arms[0].rotation.x = u.arms[1].rotation.x = -2.9; u.arms[0].rotation.z = -0.25; u.arms[1].rotation.z = 0.25;
  player.userData.face = 0; if (handMesh) handMesh.visible = false;
  held = { obj, mixer, t: 0, simple: !mixer };
}
function dropHeld() {
  if (!held) return; world.remove(held.obj); held = null; const u = player.userData; u.pose = 0; u.arms[0].rotation.z = u.arms[1].rotation.z = 0; if (handMesh) handMesh.visible = true;
}
function updHeld(dt) { if (!held) return; held.t += dt; if (held.mixer) held.mixer.update(dt); else held.obj.rotation.z = Math.sin(held.t * 14) * 0.35; }
async function hookFish() {
  const sh = F.sh; endFish(); if (!sh) return;
  removeShadow(sh); const f = sh.fish, id = 'fish:' + f.id;
  busy = true; sfx.splash(); await holdUp(f);
  if (!addItem(id)) { await say(G.name, `I caught a ${f.name}! …but my pockets are full, so back it goes.`, null, { color: '#3fb8d0' }); dropHeld(); busy = false; return; }
  const first = logIt(id); useTool(); track('fish'); conScore('fishcon', 100 + f.size * 80 + (f.price >= 1000 ? 300 : 0));
  if (first) sfx.fanfare(); else sfx.chime();
  await say(G.name, `I caught a ${f.name}! ${f.q}`, null, { color: '#3fb8d0' });
  dropHeld();
  if (first) toast(`New in your critter log: ${f.name}`);
  if (G.state === S.FISH && !G.flags.fishDone) { G.flags.fishDone = 1; bubble(maple, 'Ooh, was that a fish? Bring it here!'); }
  busy = false; updateNote(); save();
}
function updFishing(dt) {
  if (F.st === 'idle' || !F.bob) return;
  F.t += dt; const b = F.bob.position;
  if (F.st === 'wait') {
    if (!F.sh && F.t > 0.6) { let bd = 6; for (const s of shadows) { if (s.type !== F.w.type || s.flee) continue; const d = Math.hypot(s.x - b.x, s.z - b.z); if (d < bd) { bd = d; F.sh = s; } } if (F.sh) F.sh.hook = true; }
    if (F.sh) { const s = F.sh, dx = b.x - s.x, dz = b.z - s.z, d = Math.hypot(dx, dz); if (d > 0.35) { const v = Math.min(d, dt * 0.8); s.x += dx / d * v; s.z += dz / d * v; s.m.rotation.z = Math.atan2(dx, dz); } else { F.st = 'nibble'; F.nib = 1 + ((Math.random() * 3) | 0); F.t = 0; F.next = R2(0.8, 1.5); } }
  } else if (F.st === 'nibble') {
    if (F.t > F.next) { F.t = 0; if (F.nib > 0) { F.nib--; F.next = R2(0.7, 1.6); sfx.tick(); tween(0.2, k => { if (F.bob) F.bob.position.y = F.w.y - Math.sin(k * Math.PI) * 0.06; }); } else { F.st = 'bite'; F.t = 0; sfx.splash(); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { } } }
  } else if (F.st === 'bite') {
    b.y = F.w.y - 0.18; if (F.t > (isTouch ? 0.8 : 0.65) + ((curTool() && ITEMS[curTool()].bite) || 0)) endFish('It got away…');
  }
}

/* ---------- fish shadows ---------- */
let weather = 'sun';
function pickWeighted(list, wf) { let tot = 0; for (const x of list) tot += wf(x); let r = Math.random() * tot; for (const x of list) { r -= wf(x); if (r <= 0) return x; } return list[0]; }
function spawnShadow() {
  const P = player.position;
  for (let k = 0; k < 12; k++) {
    const a = Math.random() * 6.28, d = 6 + Math.random() * 20, x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d, w = I.waterAt(x, z);
    if (!w || (w.type === 'sea' && I.sd(x, z) < -9)) continue;
    const h = hourNow(), far = I.sd(x, z) < -4.5;
    const list = FISH.filter(f => f.where === w.type && (!f.h || inHours(h, f.h)) && (!f.s || f.s.includes(season)) && (!f.high || w.high) && (!f.far || far)); if (!list.length) continue;
    const luck = (curTool() && ITEMS[curTool()].luck) || 1, f = pickWeighted(list, f => f.w * (weather === 'rain' && f.size >= 2 ? 1.5 : 1) * (f.price >= 1000 ? luck : 1));
    if (f.model) MA.load(f.model).catch(() => { });
    const m = addW(MD.fishShadowMesh(f.size), x, w.y - 0.03, z);
    shadows.push({ m, x, z, y: w.y - 0.03, type: w.type, fish: f, ang: Math.random() * 6.28, t: 0, hook: false, flee: 0 }); return;
  }
}
function removeShadow(s) { world.remove(s.m); disposeGeo(s.m); shadows.splice(shadows.indexOf(s), 1); }
function updShadows(dt) {
  const P = player.position;
  for (let i = shadows.length - 1; i >= 0; i--) {
    const s = shadows[i];
    if (s.flee) { s.flee += dt; if (!s.fm) { s.fm = s.m.material.clone(); s.m.material = s.fm; } s.fm.opacity = Math.max(0, 0.45 - s.flee * 0.4); const nx = s.x + Math.sin(s.ang) * dt * 3, nz = s.z + Math.cos(s.ang) * dt * 3; s.x = nx; s.z = nz; if (s.flee > 1.1) { removeShadow(s); continue; } }
    else if (!s.hook) { s.t -= dt; if (s.t <= 0) { s.t = R2(1, 3); s.ang += R2(-1.5, 1.5); } const nx = s.x + Math.sin(s.ang) * dt * 0.5, nz = s.z + Math.cos(s.ang) * dt * 0.5, w = I.waterAt(nx, nz); if (w && w.type === s.type) { s.x = nx; s.z = nz; } else s.ang += Math.PI; s.m.rotation.z = -s.ang; }
    s.m.position.set(s.x, s.y, s.z);
    if (Math.hypot(s.x - P.x, s.z - P.z) > 34 && !s.hook) removeShadow(s);
  }
}

/* ---------- bugs ---------- */
function spawnBug() {
  const h = hourNow(), list = BUGS.filter(b => inHours(h, b.h) && (!b.s || b.s.includes(season))); if (!list.length) return;
  const b = pickWeighted(list, x => x.w), P = player.position; let pos = null, tree = null;
  for (let k = 0; k < 14 && !pos; k++) {
    if (b.type === 'tree') { const near = trees.filter(t => !t.palm && Math.hypot(t.x - P.x, t.z - P.z) < 24 && Math.hypot(t.x - P.x, t.z - P.z) > 5); if (!near.length) return; tree = pick(near); const a = Math.atan2(P.x - tree.x, P.z - tree.z) + R2(-1, 1); pos = [tree.x + Math.sin(a) * 0.22, I.terrainH(tree.x, tree.z) + 0.75, tree.z + Math.cos(a) * 0.22, a]; break; }
    let x, z;
    if (b.near === 'flower' && flowerPts.length) { const f = pick(flowerPts); x = f[0]; z = f[2]; if (Math.hypot(x - P.x, z - P.z) > 26) continue; }
    else { const a = Math.random() * 6.28, d = 6 + Math.random() * 18; x = P.x + Math.cos(a) * d; z = P.z + Math.sin(a) * d; }
    if (!I.walkable(x, z) || I.inBand(x, z)) continue; const sd = I.sd(x, z);
    if (b.near === 'beach' && (sd < 0.8 || sd > 3.8)) continue;
    if (b.near === 'water') { const rv = I.riverQ(x, z), p = I.pondQ(x, z); if (!((rv && rv.d < rv.hw + 3) || (p && p.d < 3) || sd < 2)) continue; }
    if (b.near !== 'beach' && sd < 4.6 && b.type === 'ground') continue;
    pos = [x, I.heightAt(x, z), z, Math.random() * 6.28];
  }
  if (!pos) return;
  const m = addW(MD.bugMesh(b), pos[0], pos[1], pos[2]);
  if (b.type === 'tree') { m.rotation.y = pos[3]; m.rotation.x = -Math.PI / 2; }
  bugs.push({ b, m, ax: pos[0], ay: pos[1], az: pos[2], x: pos[0], y: pos[1], z: pos[2], ph: Math.random() * 6.28, t: Math.random() * 10, flee: 0, hop: 0, tree });
}
function removeBug(g) { world.remove(g.m); disposeGeo(g.m); bugs.splice(bugs.indexOf(g), 1); }
function scareBug(g) { if (!g.flee) { g.flee = 0.01; g.fa = Math.atan2(g.x - player.position.x, g.z - player.position.z); } }
function updBugs(dt, t, pSpeed) {
  const P = player.position;
  for (let i = bugs.length - 1; i >= 0; i--) {
    const g = bugs[i], b = g.b; g.t += dt; const d = Math.hypot(g.x - P.x, g.z - P.z);
    if (!g.flee && pSpeed > 4.6 && d < 2.6) scareBug(g);
    if (g.startle > 0) { g.startle -= dt; }
    if (g.flee) { g.flee += dt; g.x += Math.sin(g.fa) * dt * 5; g.z += Math.cos(g.fa) * dt * 5; g.y += dt * 3; if (g.flee > 2) { removeBug(g); continue; } }
    else if (b.type === 'fly') { const sp = g.startle > 0 ? 2.2 : 1; g.t += dt * (sp - 1); g.x = g.ax + Math.cos(g.t * 0.5 + g.ph) * 1.0; g.z = g.az + Math.sin(g.t * 0.7 + g.ph) * 1.0; g.y = g.ay + 0.8 + Math.sin(g.t * 1.8) * 0.2; g.m.rotation.y = g.t * 0.9 + g.ph; }
    else if (b.type === 'ground') { g.hop -= dt; if (g.hop <= 0) { g.hop = R2(1.5, 4); const a = Math.random() * 6.28, nx = g.x + Math.cos(a) * 0.6, nz = g.z + Math.sin(a) * 0.6; if (I.walkable(nx, nz)) { g.x = nx; g.z = nz; g.m.rotation.y = a; } } g.y = I.heightAt(g.x, g.z) + 0.04 + Math.max(0, Math.sin(g.hop * 8)) * (b.shape === 'hopper' && g.hop > 3.5 ? 0.15 : 0); }
    const w = g.m.userData.wings; if (w) { const f = Math.sin(t * (b.shape === 'dfly' ? 40 : 14)) * 0.9; w[0].rotation.z = f; w[1].rotation.z = -f; }
    if (b.shape === 'glow') g.m.children[1].scale.setScalar(0.7 + Math.sin(t * 3 + g.ph) * 0.3);
    g.m.position.set(g.x, g.y, g.z);
    if (d > 32) removeBug(g);
  }
}
async function swingNet(target) {
  swingArm(); sfx.swish();
  const P = player.position, f = player.rotation.y; let g = null, bd = 2.7;
  for (const b of bugs) { if (b.flee) continue; const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz); if (d < bd && (dx * Math.sin(f) + dz * Math.cos(f)) / (d || 1) > -0.15) { bd = d; g = b; } }
  if (target && !target.flee && Math.hypot(target.x - P.x, target.z - P.z) < 2.7) g = target;
  if (!g) { for (const b of bugs) { if (b.flee || Math.hypot(b.x - P.x, b.z - P.z) > 3.5) continue; b.miss = (b.miss || 0) + 1; if (b.miss >= 2) scareBug(b); else { b.startle = 1.2; toast('Missed! It looks nervous… one more try'); } } return; }
  if (g.b.collect) { removeBug(g); if (!addItem(g.b.collect)) { toast('Your pockets are full!'); return; } useTool(); sfx.chime(); toast(`Caught a ${g.b.name.toLowerCase()}!`); save(); return; }
  removeBug(g); const id = 'bug:' + g.b.id; busy = true; await wait(0.25);
  if (!addItem(id)) { await say(G.name, `I caught a ${g.b.name}! …no room though. Off you go!`, null, { color: '#3fb8d0' }); busy = false; return; }
  const first = logIt(id); useTool(); track('bug'); conScore('bugcon', 100 + (g.b.price >= 1000 ? 400 : g.b.price >= 300 ? 150 : 0)); if (first) sfx.fanfare(); else sfx.chime();
  await say(G.name, `I caught a ${g.b.name}! ${bugLine(g.b)}`, null, { color: '#3fb8d0' });
  if (first) toast(`New in your critter log: ${g.b.name}`);
  if (G.state === S.BUG && !G.flags.bugDone) { G.flags.bugDone = 1; bubble(maple, 'Was that a bug? Let me see!'); }
  busy = false; updateNote(); save();
}
const bugLine = b => ({ bfly: 'So delicate, so flappy!', dfly: 'Zoom zoom, caught you!', glow: 'It’s like holding a tiny star.', beetle: 'Tough little shell on this one.', hopper: 'Boing! Got it mid-hop.', crab: 'It brought its own house!', stick: 'I almost mistook it for a twig.' }[b.shape] || 'Gotcha!');

/* ======================= interactions ======================= */
let playing = false, busy = false, cardOn = false, target = null, moved = 0, idleT = 0, inBoat = false, jumping = false, pSpeed = 0;
let panel = null, PL = null;
const locked = () => !playing || busy || D.on || cardOn || !!panel;
function cliffCheck() {
  const P = player.position, f = player.rotation.y, fx = Math.sin(f), fz = Math.cos(f); let d0 = 0;
  for (let d = 0.15; d <= 1.0; d += 0.12) if (I.inBand(P.x + fx * d, P.z + fz * d)) { d0 = d; break; }
  if (!d0) return null;
  for (let d = d0 + 0.15; d <= d0 + 2.2; d += 0.12) { const x = P.x + fx * d, z = P.z + fz * d; if (I.inBand(x, z)) continue; const e = d + 0.35, ex = P.x + fx * e, ez = P.z + fz * e; if (!I.walkable(ex, ez) || I.inBand(ex, ez)) return null; const dh = I.heightAt(ex, ez) - P.y; if (dh > 0.6) return count('ladder') ? { kind: 'climb', x: ex, z: ez } : null; if (dh < -0.6) return { kind: 'hop', x: ex, z: ez }; return null; }
  return null;
}
function findTarget() {
  if (F.st !== 'idle') return { kind: F.st === 'bite' ? 'hook' : 'reel' };
  if (star && !star.wished && !inside) return { kind: 'wish' };
  if (PATHMODE) return { kind: G.paths[pathKey()] ? 'unpath' : 'path' };
  if (inside) return insideTarget();
  const P = player.position, f = player.rotation.y, fx = Math.sin(f), fz = Math.cos(f), tool = toolKind(); let best = null, bd = 1e9;
  const C = (o, x, z, max, kind, bonus = 0) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > max) return; const sc = d - ((dx * fx + dz * fz) / (d || 1)) * 0.5 - bonus; if (sc < bd) { bd = sc; best = { o, kind }; } };
  for (const n of npcs) if (!(n.walk && n.id === 'maple')) C(n, n.g.position.x, n.g.position.z, 1.9, 'talk', 0.6);
  for (const p of pickups) if (p.vy === null) C(p, p.x, p.z, 1.15, 'pick', 0.3);
  if (tool === 'shovel') for (const s of digSpots) C(s, s.x, s.z, 1.5, 'dig', 0.6);
  if (tool === 'shovel' || tool === 'axe') for (const r of rocks) C(r, r.x, r.z, r.s + 1.25, 'hit');
  if (tool === 'net') for (const b of bugs) if (!b.flee) C(b, b.x, b.z, 2.7, 'swing', 1.6);
  if (tool !== 'net' && tool !== 'rod') for (const t of trees) C(t, t.x, t.z, 1.6, tool === 'axe' ? 'chop' : 'shake');
  if (G.state >= S.CRAFT) C(camp.bench, camp.bench.x, camp.bench.z, 1.9, 'craft');
  if (G.state >= S.FREE) { C(camp.stall, camp.stall.x, camp.stall.z, 2.2, 'shop'); C(camp.board, camp.board.x, camp.board.z, 1.7, 'tasks'); }
  if (homeObj) C(homeObj, homeObj.x, homeObj.z, G.cabin ? 2.5 : 2.1, G.state >= S.FREE ? 'enter' : 'rest');
  if (museumObj) C(museumObj, museumObj.x, museumObj.z, 2.3, 'museum');
  if (!tool) for (const o of furnObjs) C(o, o.x, o.z, 1.3, 'furn');
  const cl = cliffCheck(); if (cl && (!best || (bd > 0.75 && best.kind !== 'talk'))) return cl;
  if (best) return best;
  if (tool === 'rod') { const w = castSpot(); if (w) return { kind: 'cast', w }; }
  if (tool === 'net') return { kind: 'swing' };
  return null;
}
const LABEL = { pick: 'Pick up', talk: 'Talk', shake: 'Shake', chop: 'Chop', hit: 'Hit', dig: 'Dig', craft: 'Craft', shop: 'Shop', tasks: 'Tasks', rest: 'Rest', furn: 'Pick up', cast: 'Cast', reel: 'Reel in', hook: 'Pull!', swing: 'Swing', climb: 'Climb', hop: 'Hop down', wish: 'Make a wish', enter: 'Go inside', museum: 'Visit museum', exit: 'Go outside', mirror: 'Mirror', hoot: 'Talk', tank: 'Look', exhibit: 'Look', furnIn: 'Pick up', path: 'Lay path', unpath: 'Remove path' };
const keyHint = k => isTouch ? '' : ' · ' + k;
function updAct() {
  const b = $('actBtn'); $('bagBtn').style.visibility = $('toolBtn').style.visibility = $('phoneBtn').style.visibility = (D.on || busy || PL) ? 'hidden' : '';
  b.classList.remove('hot');
  if (D.on) { b.textContent = 'Next'; b.classList.remove('off'); return; }
  if (PL) { b.textContent = (PL.ok ? 'Place here' : PL.why && PL.why.startsWith('That') ? 'Town centre' : 'No room') + keyHint('E'); b.classList.toggle('off', !PL.ok); return; }
  target = locked() ? null : findTarget();
  if (target) { b.textContent = LABEL[target.kind] + keyHint('E'); b.classList.remove('off'); if (target.kind === 'hook') b.classList.add('hot'); }
  else { b.textContent = isTouch ? '…' : 'E'; b.classList.add('off'); }
}
async function act() {
  initAudio();
  if (D.on) { advance(); return; }
  if (locked()) return;
  if (PL) { confirmPlace(); return; }
  const t = target; if (!t) return;
  switch (t.kind) {
    case 'pick': return pickUp(t.o);
    case 'talk': return t.o.id === 'maple' ? talkMaple() : t.o.id === 'hoot' ? talkHoot(t.o) : talkVillager(t.o);
    case 'enter': return enterInterior('home');
    case 'museum': return enterInterior('museum');
    case 'exit': return exitInterior();
    case 'mirror': return openPanel('wardrobe');
    case 'hoot': return talkHoot(inside.npcs[0]);
    case 'tank': case 'exhibit': return exhibitTalk(t.o);
    case 'furnIn': return pickFurnIn(t.o);
    case 'path': case 'unpath': return layPath(t.kind);
    case 'shake': return shakeTree(t.o);
    case 'chop': return chopTree(t.o);
    case 'hit': return hitRock(t.o);
    case 'dig': return dig(t.o);
    case 'craft': return openPanel('craft');
    case 'shop': return openPanel('shop');
    case 'tasks': return openPanel('phone', { tab: 'tasks' });
    case 'rest': return rest();
    case 'furn': return pickFurn(t.o);
    case 'cast': return cast(t.w);
    case 'reel': return endFish(F.st === 'nibble' ? 'Too early! It swam off.' : null);
    case 'hook': return hookFish();
    case 'swing': return swingNet(t.o);
    case 'wish': { star.wished = true; const d = dayNum(); if (!G.wish || G.wish.day !== d) G.wish = { day: d, n: 0 }; G.wish.n = Math.min(5, G.wish.n + 1); sfx.chime(); toast('You made a wish on a shooting star!'); save(); return; }
    case 'climb': case 'hop': return cliffMove(t);
  }
}
async function cliffMove(t) {
  busy = true; const a = player.position.clone(), b = new THREE.Vector3(t.x, I.heightAt(t.x, t.z), t.z); jumping = true;
  let lad = null; if (t.kind === 'climb') { lad = addW(MD.toolMesh('ladder'), (a.x + b.x) / 2, Math.min(a.y, b.y), (a.z + b.z) / 2); lad.scale.set(2, 2.2, 2); lad.rotation.y = player.rotation.y; lad.rotation.x = -0.25; }
  sfx.hop();
  await tween(t.kind === 'climb' ? 0.9 : 0.5, k => { player.position.lerpVectors(a, b, t.kind === 'climb' ? ease(k) : k); player.position.y = a.y + (b.y - a.y) * (t.kind === 'climb' ? Math.min(1, k * 1.4) : k * k) + Math.sin(k * Math.PI) * 0.5; });
  if (lad) { await wait(0.1); world.remove(lad); }
  jumping = false; busy = false;
}
function pickUp(p) {
  if (!addItem(p.id)) { toast('Your pockets are full!'); return; }
  removePickup(p); sfx.chime(); toast(`Got ${/^[aeiou]/i.test(ITEMS[p.id].name) ? 'an' : 'a'} ${ITEMS[p.id].name.toLowerCase()}!`);
  if (p.id === 'shell' || p.id === 'conch') track('shell');
  if (!G.flags.firstPick && G.state <= S.BRANCH) { G.flags.firstPick = 1; $('bagBtn').classList.add('ping'); bubble(maple, isTouch ? 'That’s one! It’s in your pockets now. Tap the bag to peek.' : 'That’s one! It’s in your pockets. Press I to peek.'); }
  if (G.state === S.BRANCH && count('branch') >= 3) bubble(maple, 'Three! Bring them over here!');
  if (G.state === S.SHELL && count('shell') >= 2) bubble(maple, 'Ooh, I can see those shells from here!');
  save();
}
function dropNear(t, id, h = 2.3) { const P = player.position, a = Math.atan2(P.x - t.x, P.z - t.z) + R2(-0.9, 0.9), x = t.x + Math.sin(a) * 1.05, z = t.z + Math.cos(a) * 1.05; spawnPickup(id, I.walkable(x, z) ? x : P.x, I.walkable(x, z) ? z : P.z, I.terrainH(t.x, t.z) + h); }
function shakeTree(t) {
  if (t.shake > 0) return; t.shake = 0.7; sfx.rustle(); track('shake');
  const st = TS(t), today = dayNum(), br = count('branch') + pickups.filter(p => p.id === 'branch').length;
  const need = (G.state === S.BRANCH && br < 3) || (G.state === S.CRAFT && !hasKind('rod') && br < 5) || (G.state === S.BUG && !hasKind('net') && br < 5);
  if (need && !t.palm) { setTimeout(() => dropNear(t, 'branch'), 250); return; }
  if ((t.fruit || t.palm) && st.f !== today) { st.f = today; setTimeout(() => { t.fr.forEach(f => f.visible = false); for (let i = 0; i < t.fr.length; i++) dropNear(t, t.palm ? 'coconut' : 'fruit', t.palm ? 3 : 2.3); }, 250); save(); return; }
  if (ev('bunny') && st.e !== today && Math.random() < 0.4) { st.e = today; setTimeout(() => dropNear(t, 'egg'), 250); return; }
  if (!t.palm && st.b !== today && Math.random() < 0.6) { st.b = today; setTimeout(() => dropNear(t, 'branch'), 250); return; }
  if (Math.random() < 0.04) setTimeout(() => { setMoney(G.money + 100); sfx.coin(); toast('A bag of 100 sand dollars fell out!'); }, 300);
}
function chopTree(t) {
  swingArm(); sfx.chop(); t.shake = 0.35; const st = TS(t), today = dayNum(); if (st.wd !== today) { st.wd = today; st.wn = 0; }
  if (st.wn >= 3) return; st.wn++; useTool(); track('chop'); setTimeout(() => dropNear(t, 'wood', 0.6), 200);
}
function hitRock(rk) {
  swingArm(); sfx.clink(); rk.shake = 0.3; const today = dayNum(), st = G.rocks[rk.key] || (G.rocks[rk.key] = {}); if (st.d !== today) { st.d = today; st.n = 0; }
  const lucky = rocks.indexOf(rk) === hash(G.seed, today, 'rock') % rocks.length, max = lucky ? 8 : 3; if (st.n >= max) return;
  st.n++; useTool(); track('rock');
  if (lucky) { const v = 100 * st.n; setTimeout(() => { setMoney(G.money + v); sfx.coin(); toast(`+${v} sand dollars! This rock is magic!`); }, 150); }
  else { const u = Math.random(); setTimeout(() => dropNear(rk, u < 0.62 ? 'stone' : u < 0.88 ? 'iron' : 'clay', 0.8), 150); }
  save();
}
async function dig(s) {
  busy = true; swingArm(); sfx.dig(); world.remove(s.m); digSpots.splice(digSpots.indexOf(s), 1); useTool(); track('dig'); await wait(0.4);
  if (s.kind === 'moneybag') { const v = 300 + ((Math.random() * 10) | 0) * 100; setMoney(G.money + v); sfx.coin(); await say(G.name, `I dug up a bag of ${v} sand dollars! Who buries money?!`, null, { color: '#3fb8d0' }); }
  else if (!addItem(s.kind)) { await say(G.name, 'There’s something here, but my pockets are full.', null, { color: '#3fb8d0' }); spawnDig(s.x, s.z, s.kind); }
  else if (s.kind.startsWith('fossil:')) { const first = logIt(s.kind); if (first) sfx.fanfare(); await say(G.name, `I dug up a fossil! It’s ${ITEMS[s.kind].name.toLowerCase().startsWith('a') ? 'an' : 'a'} ${ITEMS[s.kind].name.toLowerCase()}!`, null, { color: '#3fb8d0' }); if (first) toast(`New in your critter log: ${ITEMS[s.kind].name}`); }
  else { sfx.chime(); toast(`Dug up ${ITEMS[s.kind].name.toLowerCase()}!`); }
  busy = false; save();
}
function pickFurn(o) {
  if (!addItem(o.f.id)) { toast('Your pockets are full!'); return; }
  world.remove(o.m); if (cols.includes(o.c)) cols.splice(cols.indexOf(o.c), 1); furnObjs.splice(furnObjs.indexOf(o), 1); G.furn.splice(G.furn.indexOf(o.f), 1); sfx.tick(); save();
}

/* ---------- placement ---------- */
const GOOD = B('#7fe07a', 0.5), BAD = B('#ff6b6b', 0.5);
function startPlacing(id, opts = {}) {
  closePanel(); stopPlacing(); const it = ITEMS[id], kind = opts.move ? 'move' : it.place;
  if (inside && (kind !== 'furn' || inside.kind !== 'home')) { toast(kind === 'flower' || kind === 'sapling' ? 'Plants need to go outside' : inside.kind === 'home' ? 'Take that outside first' : 'Furniture goes in your home'); return; }
  if (kind === 'bridge' || kind === 'incline') { PL = { id, kind, g: new THREE.Group(), r: 0, rot: 0, d: 0, ok: false, key: '' }; addW(PL.g); $('placeBar').hidden = false; $('turnBtn').hidden = true; toast(kind === 'bridge' ? 'Face the river where you want a bridge' : 'Face a cliff edge where you want a slope'); return; }
  const home = id === 'tentkit' || kind === 'move';
  const g = home ? (kind === 'move' && G.cabin ? MD.cabinMesh() : MD.tentMesh()) : kind === 'plot' ? MD.plotMesh() : kind === 'flower' ? MD.flowerMesh(it.col, 2) : kind === 'sapling' ? MD.saplingMesh(1) : MD.furnMesh(id);
  g.traverse(o => { if (o.isMesh) o.material = GOOD; }); (inside ? inside.scene : world).add(nofc(g)); if (kind === 'furn') upgrade(g, id);
  PL = { id, kind, g, home, r: home ? (G.cabin ? 1.65 : 1.15) : kind === 'plot' ? 1.35 : kind === 'furn' ? Math.max(0.35, furnR(id) + 0.15) : 0.35, rot: 0, d: home || kind === 'plot' ? 2.6 : 1.4, ok: false };
  $('placeBar').hidden = false; $('turnBtn').hidden = kind !== 'furn'; toast(kind === 'furn' ? 'Walk to a spot · Turn to rotate' : kind === 'move' ? 'Walk to where you want your home' : 'Walk to a spot you like');
}
function stopPlacing() { if (PATHMODE) { PATHMODE = null; $('placeBar').hidden = true; save(); } if (!PL) return; if (PL.g.parent) PL.g.parent.remove(PL.g); PL = null; $('placeBar').hidden = true; }
function placeSpot() {
  if (PL.kind === 'bridge' || PL.kind === 'incline') { const q = PL.kind === 'bridge' ? bridgeSpot() : inclineSpot(), o = q && (q.br || q.rp); return { feat: o || null, ok: !!(q && !q.bad && o), why: q ? q.bad : PL.kind === 'bridge' ? 'Face the river' : 'Face a cliff edge' }; }
  const f = player.rotation.y, P = player.position, x = Math.round((P.x + Math.sin(f) * PL.d) * 2) / 2, z = Math.round((P.z + Math.cos(f) * PL.d) * 2) / 2;
  const it = ITEMS[PL.id], rot = PL.kind === 'furn' ? Math.round(f / (Math.PI / 2)) * (Math.PI / 2) + Math.PI + PL.rot : 0;
  if (inside) {
    const r = PL.r, W2 = inside.w / 2, D2 = inside.d / 2;
    let ok = Math.abs(x) + r < W2 - 0.05 && z - r > -D2 + 0.05 && z + r < D2 - 0.7 && !inside.cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + r) && Math.hypot(x - P.x, z - P.z) > 0.6 && inside.targets.every(t => t.kind === 'exit' || Math.hypot(t.x - x, t.z - z) > 0.7);
    if (inside.furn.length >= 40) ok = false; return { x, z, ok, why: ok ? '' : 'Not quite enough room here', rot };
  }
  const tentish = PL.home || PL.kind === 'plot', own = PL.kind === 'move' && homeObj ? homeObj.c : null;
  let ok = I.walkable(x, z) && !I.inBand(x, z) && !I.waterAt(x, z) && I.rampQ(x, z) === null && I.bridgeQ(x, z) === null && !I.onDock(x, z) && I.sd(x, z) > (tentish ? 5.4 : 4.7);
  if (ok) for (const [dx, dz] of [[PL.r, 0], [-PL.r, 0], [0, PL.r], [0, -PL.r]]) if (!I.walkable(x + dx, z + dz) || I.inBand(x + dx, z + dz)) ok = false;
  if (ok) { const rv = I.riverQ(x, z); if (rv && rv.d < rv.hw + PL.r + 0.3) ok = false; const p = I.pondQ(x, z); if (p && p.d < PL.r + 0.4) ok = false; }
  if (ok) ok = !cols.some(c => c !== own && Math.hypot(c.x - x, c.z - z) < c.r + PL.r) && !plantObjs.some(o => Math.hypot(o.p.x - x, o.p.z - z) < 0.8) && Math.hypot(x - P.x, z - P.z) > 0.9 && !npcs.some(n => Math.hypot(n.g.position.x - x, n.g.position.z - z) < PL.r + 0.5);
  if (ok && PL.kind === 'path') ok = false;
  let why = ok ? '' : 'Not quite enough room here';
  if (ok && Math.hypot(x - I.CAMP.x, z - I.CAMP.z) < 9.5) { ok = false; why = 'That’s the town centre. Let’s keep it clear!'; }
  if (ok && tentish && G.villOn && (VILLAGERS.some(v => G.vill[v.id] && G.vill[v.id].spot && Math.hypot(G.vill[v.id].spot[0] - x, G.vill[v.id].spot[1] - z) < 9) || G.plots.some(p => Math.hypot(p.x - x, p.z - z) < 9))) { ok = false; why = 'Too close to a neighbour’s home'; }
  if (ok && PL.kind === 'plot' && G.tent && Math.hypot(G.tent[0] - x, G.tent[1] - z) < 10) { ok = false; why = 'Too close to your own home'; }
  if (ok && tentish && G.museum.spot && Math.hypot(G.museum.spot[0] - x, G.museum.spot[1] - z) < 8) { ok = false; why = 'Too close to the museum'; }
  return { x, z, ok, why, rot };
}
function updPlacing() {
  if (!PL) return; const s = placeSpot(); PL.ok = s.ok; PL.why = s.why;
  if (s.feat !== undefined) { const key = s.feat ? s.feat.x.toFixed(1) + ',' + s.feat.z.toFixed(1) : ''; if (key !== PL.key) { PL.key = key; PL.g.clear(); if (s.feat) PL.g.add(nofc(PL.kind === 'bridge' ? bridgeMesh(s.feat) : rampMesh(s.feat))); } }
  else { PL.g.position.set(s.x, ENV().heightAt(s.x, s.z), s.z); PL.g.rotation.y = s.rot; }
  const m = s.ok ? GOOD : BAD; PL.g.traverse(o => { if (o.isMesh) o.material = m; });
}
async function confirmPlace() {
  const s = placeSpot(); if (!s.ok) { toast(s.why || 'Not quite enough room here'); return; }
  const id = PL.id, it = ITEMS[id], kind = PL.kind;
  if (kind === 'bridge' || kind === 'incline') { removeItem(id, 1); stopPlacing(); sfx.fanfare(); G.built[kind === 'bridge' ? 'br' : 'rp'].push(JSON.parse(JSON.stringify(s.feat))); busy = true; await fadeTo(1); rebuildAll(); await fadeTo(0); busy = false; toast(kind === 'bridge' ? 'Your new bridge is ready!' : 'Your new slope is ready!'); save(); return; }
  if (kind === 'move') { stopPlacing(); sfx.chime(); setHome(s.x, s.z); toast('Home moved!'); save(); return; }
  removeItem(id, 1); sfx.chime();
  if (kind === 'plot') { stopPlacing(); G.plots.push({ x: s.x, z: s.z, day: dayNum() }); spawnPlots(); bubble(maple, 'A new plot! Someone should move in by tomorrow. How exciting!', 5000); save(); return; }
  if (id === 'tentkit') {
    stopPlacing(); setHome(s.x, s.z);
    if (G.state === S.TENT) { busy = true; G.state = S.SHELL; ensureShells(); save(); await wait(0.6);
      await sayM('Ooh! What a spot, {name}. You’ll hear the waves from there.');
      await sayM('Oh, one more thing. The tide left seashells all over the beach this morning.');
      await sayM('Bring me two and I’ll trade you sand dollars for them. Everyone needs a little pocket money!');
      busy = false; updateNote(); }
    save(); return;
  }
  if (kind === 'furn') { const f = { id, x: s.x, z: s.z, r: s.rot }; if (inside) { G.home.furn.push(f); spawnIndoor(f); } else { G.furn.push(f); spawnFurn(f); } }
  else { const p = { t: it.place, c: id, x: s.x, z: s.z, day: dayNum(), id: G.plantSeq++ }; G.plants.push(p); spawnPlant(p); track('plant'); }
  if (!count(id)) stopPlacing(); save();
}
function ensureShells() { let need = 2 - count('shell') - pickups.filter(p => p.id === 'shell').length; while (need-- > 0) { const [x, z] = beachSpot(); spawnPickup('shell', x, z, null, 'shell'); } }

/* ======================= dialogue & story ======================= */
const sayM = (t, c) => say('Maple', t, c, { color: '#e8834f', pitch: 1 });
function faceEach(n) { const dx = player.position.x - n.g.position.x, dz = player.position.z - n.g.position.z; n.face = Math.atan2(dx, dz); player.userData.face = Math.atan2(-dx, -dz); }
const CHAT = ['Trees only drop fruit once a day. Our {fruit} sell for a fair price!', 'Fresh shells wash up every morning. I check the beach with my tea.', 'See those star-shaped cracks in the ground? Something’s buried there. You’ll want a shovel.', 'One rock on the island coughs up sand dollars each day. Give them all a whack!', 'If you shake a tree and nothing falls out, try a different one.', 'The cliffs have slopes here and there. Or, with a ladder, you can go straight up!', 'Rare fish like quiet hours. And some only live way up the river.'];
async function talkMaple() {
  busy = true; maple.talking = true; faceEach(maple);
  const b = count('branch'), sh = count('shell');
  switch (G.state) {
    case S.BRANCH:
      if (b >= 3) { await sayM('Three perfect branches! You’ve got a real eye for sticks, {name}.'); removeItem('branch', 3);
        await sayM('There, that’s my spare tent, all pegged and folded. It’s in your pockets now.'); addItem('tentkit'); sfx.chime(); toast('Got a tent kit!');
        await sayM('Open your bag, pick the tent kit, and find a cosy spot. Anywhere on the grass you like!'); G.state = S.TENT; $('bagBtn').classList.add('ping'); }
      else await sayM(`Just ${3 - b} more! Any tree should do. Give it a proper shake.`); break;
    case S.TENT: await sayM('Take your time picking a spot. Open your bag and choose the tent kit when you’re ready.'); break;
    case S.SHELL:
      if (sh >= 2) { await sayM('Two lovely shells! I’ll give you 40 sand dollars for those.'); removeItem('shell', 2); setMoney(G.money + 40); sfx.coin();
        await sayM('And here’s a little extra. It’s your first day, after all.'); setMoney(G.money + 200); sfx.coin(); toast('+200 sand dollars');
        await sayM('Phew, what a day! Why don’t you rest in your tent? Everything will be right where you left it.'); G.state = S.REST; }
      else await sayM(`Shells sparkle in the sand all around the island. I need ${2 - sh} more!`); break;
    case S.REST: await sayM('Your tent’s waiting! Go and get some rest, {name}.'); break;
    case S.CRAFT:
      if (!G.flags.craftTalk) { G.flags.craftTalk = 1; await sayM('Morning, {name}! Ta-da! I built us a workbench. You can make all sorts on it.');
        await sayM('Let’s start with a fishing rod. You’ll need five branches. The trees are full of them!'); G.recipes = ['rod']; toast('Learned to make a fishing rod'); }
      else await sayM(hasKind('rod') ? 'You made it! Now go and catch something.' : `A rod takes five branches. You’ve got ${b}. Then use the workbench!`); break;
    case S.FISH:
      if (G.flags.fishDone) { await sayM('Look at that catch! You’re a natural, {name}. I’ll buy fish too, by the way.');
        await sayM('Next, a bug net! Also five branches. Bugs are skittish, so tiptoe. Don’t run at them.'); G.recipes.push('net'); toast('Learned to make a bug net'); G.state = S.BUG; }
      else await sayM(toolKind() === 'rod' ? 'Face the water and cast. When the bobber goes under with a big splash, pull!' : 'Hold your rod first. Tap the tool button and pick it.'); break;
    case S.BUG:
      if (G.flags.bugDone) { await sayM('Wonderful! You really are an islander now.');
        await sayM('Here are my notes on making things: axes, shovels, ladders, furniture… All yours now.'); G.recipes = [...new Set([...G.recipes, ...RECIPES.filter(r => !r.from).map(r => r.id)])]; toast(`Learned ${RECIPES.filter(r => !r.from).length - 2} new recipes!`);
        await sayM('I’ve also opened my little stall next to the fire. I sell seeds, saplings, tools… and I’ll buy anything you find.');
        await sayM('Oh! And some travellers came in on the morning boat. They loved the island so much they’re staying. Go say hello!');
        G.state = S.FREE; G.villOn = true; spawnVillagers(); setupMuseum(); refreshCamp(); ensureTasks(); sfx.fanfare();
        await sayM('The notice board has little tasks each day, too. Happy island life, {name}!'); }
      else await sayM(hasKind('net') ? 'Sneak up on a bug. Walk, don’t run, then swing!' : `A net takes five branches. You’ve got ${b}.`); break;
    default: {
      const yr = now().getFullYear();
      if (ev('toyday') && !G.flags['toy' + yr]) { await sayM('Happy Toy Day, {name}! I wrapped something just for you.');
        if (addItem('present')) { G.flags['toy' + yr] = 1; sfx.fanfare(); toast('Got a wrapped present! Open it from your pockets'); } else await sayM('Oh! Your pockets are full. Come back when you have room.');
        break; }
      if (ev('bunny') && count('egg') >= 6 && !G.flags['bunny' + yr]) { G.flags['bunny' + yr] = 1; removeItem('egg', 6); await sayM('Six bunny eggs! You found them all. Happy Bunny Day!'); setMoney(G.money + 3000); sfx.fanfare(); await sayM('Here’s 3,000 sand dollars and a blossom lamp to celebrate.'); addItem('blossomlamp'); break; }
      const h = now().getHours(), gr = h < 12 ? 'Morning, {name}! What can I do for you?' : h < 18 ? 'Afternoon, {name}! Found anything good?' : 'Evening, {name}. The fire’s nice and warm.';
      const c = await sayM(gr, ['Shop', 'Sell', 'Chat', 'Bye']);
      maple.talking = false; busy = false;
      if (c === 0) return openPanel('shop'); if (c === 1) return openPanel('bag', { mode: 'sell' });
      busy = true; maple.talking = true;
      if (c === 2) await sayM(pick(CHAT)); else await sayM('See you around!');
    }
  }
  maple.talking = false; busy = false; updateNote(); refreshCamp(); save();
}
const hearts = f => { const h = Math.min(5, Math.floor(f / 3)); return '♥'.repeat(h) + '♡'.repeat(5 - h); };
function villReq(v) {
  const st = G.vill[v.id], t = dayNum();
  if (st.reqDay !== t) { st.reqDay = t; const r = mulberry(hash(G.seed, t, v.id)); st.req = r() < 0.65 ? { ...pick([{ k: 'fish', n: 1, txt: 'a fish. Any fish!' }, { k: 'bug', n: 1, txt: 'a bug for my collection' }, { k: 'fruit', n: 2, txt: 'two pieces of fruit' }, { k: 'wood', n: 3, txt: 'three pieces of wood' }, { k: 'shell', n: 3, txt: 'three seashells' }, { k: 'fossil', n: 1, txt: 'a fossil. Any fossil!' }], r) } : null; if (st.req) st.req.rw = 300 + ((r() * 8) | 0) * 100; }
  return st.req && !st.req.done ? st.req : null;
}
const reqHave = q => ['fish', 'bug', 'fossil'].includes(q.k) ? countKind(q.k) >= q.n : count(q.k) >= q.n;
async function talkVillager(n) {
  busy = true; n.talking = true; faceEach(n); const v = n.spec, st = G.vill[v.id], today = dayNum();
  const sv = (t, c) => say(`${v.name}  ${hearts(st.f)}`, t, c, { color: v.tag, pitch: v.pitch });
  const hk = hostFor(n); if (hk) { await contestTalk(hk, sv); n.talking = false; busy = false; save(); return; }
  const q = villReq(v), opts = st.leaving != null ? ['Please stay!', 'Chat', 'Give a gift'] : ['Chat', 'Give a gift']; if (q) opts.push(reqHave(q) ? 'Here’s what you asked for' : 'Need anything?'); opts.push('Bye');
  const c = await sv(st.leaving != null ? 'I’ve been thinking… maybe it’s time I moved somewhere new.' : pick(v.hi), opts), o = opts[c];
  if (o === 'Chat') { await sv(pick(v.chat).replace('{name}', G.name)); if (st.chat !== today) { st.chat = today; st.f++; track('chat'); } }
  else if (o === 'Give a gift') {
    n.talking = false; busy = false; const i = await openPanel('bag', { mode: 'gift', who: v.name }); busy = true; n.talking = true; faceEach(n);
    if (i == null || !G.inv[i]) await sv('Oh, never mind then!');
    else { const s = G.inv[i], it = ITEMS[s.id], liked = s.id === 'candy' || v.likes.includes(it.kind) || v.likes.includes(s.id) || (s.id.startsWith('seed') && v.likes.includes('seed')); removeItem(s.id, 1); track('gift');
      if (st.gift === today) await sv(`Another ${it.name.toLowerCase()}? You spoil me!`); else { st.gift = today; st.f += liked ? 3 : 1; sfx.chime(); await sv(liked ? `A ${it.name.toLowerCase()}! I LOVE these. Thank you, ${G.name}!` : `A ${it.name.toLowerCase()}! How thoughtful. Thank you!`); }
      if (st.f >= 9 && !st.thanks) { st.thanks = 1; const gift = pick(['chair', 'planter', 'lantern', 'bench']); if (addItem(gift)) { sfx.fanfare(); await sv(`We’re real friends now, aren’t we? I made you this ${ITEMS[gift].name.toLowerCase()}!`); } } }
  }
  else if (o === 'Please stay!') { if (st.f >= 3 || Math.random() < 0.6) { st.leaving = null; st.since = today; st.f += 2; sfx.chime(); await sv(`You really want me to stay? …Okay! ${G.island} is my home.`); } else await sv('I’ve made up my mind, I’m afraid. I’ll miss you, though!'); }
  else if (o === 'Need anything?') await sv(`Actually… I’d love ${q.txt} I’d pay you ${q.rw} sand dollars for it!`);
  else if (o === 'Here’s what you asked for') { if (['fish', 'bug', 'fossil'].includes(q.k)) removeKind(q.k, q.n); else removeItem(q.k, q.n); q.done = true; st.f += 2; setMoney(G.money + q.rw); sfx.coin(); await sv(`You got it! Here’s ${q.rw} sand dollars, as promised. You’re the best!`); }
  else await sv('See you later!');
  n.talking = false; busy = false; save();
}
async function rest() {
  busy = true;
  const c = await say(G.name, G.state === S.REST ? 'Crawl in and rest for the night?' : 'Rest for a bit and save your day?', ['Rest', 'Not yet'], { color: '#3fb8d0' });
  if (c !== 0) { busy = false; return; }
  await fadeTo(1);
  if (G.state === S.REST) {
    G.state = S.CRAFT; save(); cardOn = true; $('cardH').textContent = 'Day 1 complete'; $('cardP').textContent = `${G.name}’s island life on ${G.island} begins.`; $('card').hidden = false; sfx.fanfare(); await wait(3.2); $('card').hidden = true; cardOn = false;
    refreshCamp(); await fadeTo(0); busy = false; updateNote(); setTimeout(() => bubble(maple, 'Morning, sleepyhead! Come and see what I made!'), 500); return;
  }
  afterRest(); save(); await wait(0.6); await fadeTo(0); toast('Your day is saved'); busy = false;
}
function fadeTo(o) { $('fade').style.opacity = o; return wait(0.85); }

let bubbleT = 0, bubbleNPC = null;
function bubble(n, text, ms = 4500) { if (!n) return; bubbleNPC = n; const e = $('bubble'); e.innerHTML = `<b>${esc(n.name)}:</b> ${esc(text)}`; e.hidden = false; clearTimeout(bubbleT); bubbleT = setTimeout(() => e.hidden = true, ms); }
const tmpV = new THREE.Vector3();
function updBubble() {
  const e = $('bubble'); if (e.hidden || !bubbleNPC) return; const p = bubbleNPC.g.position;
  tmpV.set(p.x, p.y + 1.55, p.z).applyMatrix4(camera.matrixWorldInverse); tmpV.y -= tmpV.z * tmpV.z * U.curve.value; tmpV.applyMatrix4(camera.projectionMatrix);
  let x = (tmpV.x * 0.5 + 0.5) * innerWidth, y = (-tmpV.y * 0.5 + 0.5) * innerHeight; const off = tmpV.z > 1 || x < 20 || x > innerWidth - 20 || y < 60 || y > innerHeight - 60;
  e.classList.toggle('far', off); if (off) { x = innerWidth / 2; y = Math.min(190, innerHeight * 0.32); } else { x = clamp(x, 125, innerWidth - 125); y = Math.max(110, y); }
  e.style.left = x + 'px'; e.style.top = y + 'px';
}

/* ---------- intro ---------- */
const cam = { pos: new THREE.Vector3(30, 22, 30), look: new THREE.Vector3(), mode: 'title', goalPos: new THREE.Vector3(), goalLook: new THREE.Vector3() };
async function intro() {
  busy = true; cam.mode = 'intro'; const Dk = I.DOCK;
  maple.g.position.set(0.3, Dk.y, Dk.z0 + 1.4); maple.face = 0;
  boat.visible = true; boat.position.set(0, -0.05, Dk.z1 + 30); inBoat = true;
  tween(2.5, k => U.curve.value = 0.0006 + (0.0035 - 0.0006) * ease(k));
  const z0 = boat.position.z, z1 = Dk.z1 + 1.6; await tween(5.5, k => { boat.position.z = z0 + (z1 - z0) * (1 - (1 - k) ** 3); });
  maple.wave = 2.5;
  await sayM('Oh! Oh my, a boat! Hello down there!');
  await sayM('Careful hopping off. Those planks have a bit of a wobble.');
  const a = player.position.clone(), b = new THREE.Vector3(0, Dk.y, Dk.z1 - 0.8); player.userData.face = Math.PI; inBoat = false; jumping = true; sfx.hop();
  await tween(0.6, k => { player.position.lerpVectors(a, b, k); player.position.y += Math.sin(k * Math.PI) * 0.9; }); jumping = false;
  await sayM('Welcome to {island}! It’s mostly sand, trees, cliffs… and me.');
  await sayM('I’m Maple. Come on up to the campfire and we’ll get you settled in.');
  G.state = S.FOLLOW; cam.mode = 'follow'; busy = false; updateNote(); save();
  const ms = mapleSpot(); G.flags.mapleWalking = 1;
  walkNPC(maple, 0.6, I.SHORE_Z - 5).then(() => walkNPC(maple, ms.x, ms.z)).then(() => { G.flags.mapleWalking = 0; });
  tween(3, k => { boat.position.z = z1 + k * k * 30; boat.position.x = k * k * -8; }).then(() => boat.visible = false);
}
async function atCampfire() {
  busy = true; maple.talking = true; faceEach(maple);
  await sayM('There you are! Warm yourself up by the fire. Now… what should I call you?');
  G.name = await sayM('Go on, tell me your name!', 'name'); D.vars.name = G.name;
  await sayM('{name}! Oh, that has a lovely ring to it. Let me get a proper look at you…');
  { const mp = maple.g.position; player.userData.face = Math.atan2(player.position.x - mp.x, player.position.z - mp.z); }
  await openPanel('wardrobe', { first: true });
  await sayM('Lovely! You look like a real islander already.');
  await sayM('I’ve got a spare tent you can have, but the wind ran off with all the pegs last night.');
  await sayM('Could you find me three sturdy branches? Walk up to any tree and give it a good shake. Things fall out of trees here all the time!');
  G.state = S.BRANCH; maple.talking = false; busy = false; updateNote(); save();
}

/* ======================= interiors (home and museum) ======================= */
let inside = null;
const ENV = () => inside ? inside.env : OUTDOOR;
const OUTDOOR = { walkable: (x, z) => I.walkable(x, z), heightAt: (x, z) => I.heightAt(x, z) };
const texCache2 = {};
function patternTex(def, key, rx, ry) {
  const k = key + rx + 'x' + ry; if (texCache2[k]) return texCache2[k];
  const [a, b] = def.cols, c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b; x.strokeStyle = b;
  switch (def.pat) {
    case 'stripes': for (let i = 0; i < 4; i++) x.fillRect(i * 32 + 10, 0, 12, 128); break;
    case 'dots': for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 32 + 8 + (j % 2) * 16, j * 32 + 16, 5, 0, 7); x.fill(); } break;
    case 'stars': for (let i = 0; i < 11; i++) { x.beginPath(); x.arc((i * 47) % 128, (i * 83 + 11) % 128, 1.5 + (i % 3), 0, 7); x.fill(); } break;
    case 'planks': x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); x.beginPath(); x.moveTo((i * 53) % 96 + 16, i * 32); x.lineTo((i * 53) % 96 + 16, i * 32 + 32); x.stroke(); } break;
    case 'bricks': x.lineWidth = 4; for (let j = 0; j < 8; j++) { x.beginPath(); x.moveTo(0, j * 16); x.lineTo(128, j * 16); x.stroke(); for (let i = 0; i < 4; i++) { const px = i * 32 + (j % 2) * 16; x.beginPath(); x.moveTo(px, j * 16); x.lineTo(px, j * 16 + 16); x.stroke(); } } break;
    case 'checks': for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 32, j * 32, 32, 32); break;
    default: x.globalAlpha = 0.12; for (let i = 0; i < 70; i++) x.fillRect((i * 37) % 128, (i * 61) % 128, 5, 5); x.globalAlpha = 1;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  return texCache2[k] = t;
}
const MUSEUM_WALL = { cols: ['#ece4d2', '#e2d8c2'], pat: 'plain' }, MUSEUM_FLOOR = { cols: ['#efe8d8', '#d6c9ae'], pat: 'checks' };
function makeRoom(w, d, wall, floor) {
  const g = new THREE.Group(), h = 3, L = o => new THREE.MeshLambertMaterial(o);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), L({ map: patternTex(floor, floor.key, w / 2, d / 2) })); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), L({ map: patternTex(wall, wall.key, w / 2, h / 2) })); back.position.set(0, h / 2, -d / 2); g.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(d, h), L({ map: patternTex(wall, wall.key, d / 2, h / 2) })); sw.position.set(s * w / 2, h / 2, 0); sw.rotation.y = -s * Math.PI / 2; g.add(sw); }
  const trim = L({ color: '#8a5a34' });
  g.add(mesh(new THREE.BoxGeometry(w, 0.16, 0.06), trim, 0, 0.08, -d / 2 + 0.03));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.16, d), trim, s * (w / 2 - 0.03), 0.08, 0));
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(w / 2 - 0.8, 0.3, 0.12), trim, s * (w / 4 + 0.4), 0.15, d / 2));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.02, 0.7), L({ color: '#c0505a' }), 0, 0.01, d / 2 - 0.45));
  return g;
}
function interiorScene() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#2a2430');
  sc.add(new THREE.HemisphereLight('#fff6e8', '#8a7a6a', 1.9)); const pl = new THREE.PointLight('#ffe2b0', 8, 22, 1.1); pl.position.set(0, 2.7, 0.5); sc.add(pl);
  const dl = new THREE.DirectionalLight('#ffffff', 0.8); dl.position.set(2, 6, 6); sc.add(dl); return sc;
}
async function enterInterior(kind) {
  busy = true; stopPlacing(); await fadeTo(1);
  const sc = interiorScene();
  inside = { kind, scene: sc, cols: [], npcs: [], targets: [], furn: [], swimmers: [], out: { x: player.position.x, z: player.position.z, face: player.rotation.y }, w: 6, d: 5 };
  inside.env = { walkable: (x, z) => Math.abs(x) < inside.w / 2 - 0.4 && z > -inside.d / 2 + 0.4 && z < inside.d / 2 - 0.25, heightAt: () => 0 };
  if (kind === 'home') buildHomeInterior(); else buildMuseumInterior();
  sc.add(player, pShadow); player.position.set(0, 0, inside.d / 2 - 1); player.rotation.y = Math.PI; player.userData.face = Math.PI;
  U.curve.value = 0; cam.mode = 'inside'; snapCam();
  await fadeTo(0); busy = false;
  if (kind === 'home') { const r = homeRating(); toast(`Home rating: ${'★'.repeat(r)}${'☆'.repeat(5 - r)}`); }
}
async function exitInterior() {
  busy = true; stopPlacing(); await fadeTo(1);
  const o = inside.out; inside.scene.remove(player, pShadow); disposeGeo(inside.scene); inside = null;
  scene.add(player, pShadow); player.position.set(o.x, I.heightAt(o.x, o.z), o.z); player.rotation.y = o.face + Math.PI; player.userData.face = o.face + Math.PI;
  U.curve.value = 0.0035; cam.mode = 'follow'; snapCam(); await fadeTo(0); busy = false; save();
}
function snapCam() { updCamera(1, 0); cam.pos.copy(cam.goalPos); cam.look.copy(cam.goalLook); }
const homeSize = () => G.cabin ? [9, 7] : [6, 5];
function buildHomeInterior() {
  const [w, d] = homeSize(); inside.w = w; inside.d = d; const H = G.home;
  const wall = ITEMS[H.wall] || ITEMS.wall_cream, floor = ITEMS[H.floor] || ITEMS.floor_wood;
  inside.room = makeRoom(w, d, { ...wall, key: wall.id }, { ...floor, key: floor.id }); inside.scene.add(inside.room);
  const bx = -w / 2 + 0.9, bz = -d / 2 + 1.2, bed = nofc(MD.bedroll()); bed.position.set(bx, 0, bz); inside.scene.add(bed);
  inside.cols.push({ x: bx, z: bz, r: 0.55 }); inside.targets.push({ x: bx, z: bz + 0.4, r: 1.5, kind: 'rest' });
  const mx = w / 2 - 1.1, mi = nofc(MD.mirror()); mi.position.set(mx, 0, -d / 2 + 0.06); inside.scene.add(mi);
  inside.targets.push({ x: mx, z: -d / 2 + 0.7, r: 1.3, kind: 'mirror' }); inside.targets.push({ x: 0, z: d / 2 - 0.5, r: 1.0, kind: 'exit' });
  H.furn.forEach(spawnIndoor);
}
function spawnIndoor(f) {
  const m = nofc(MD.furnMesh(f.id)); m.rotation.y = f.r || 0; m.position.set(f.x, 0, f.z); inside.scene.add(m); upgrade(m, f.id);
  const c = { x: f.x, z: f.z, r: furnR(f.id) }; if (c.r > 0) inside.cols.push(c); inside.furn.push({ f, m, c, x: f.x, z: f.z });
}
function homeRating() {
  const f = G.home.furn, val = f.reduce((a, x) => a + (ITEMS[x.id].cost || ITEMS[x.id].price * 4 || 300), 0), kinds = new Set(f.map(x => x.id)).size, lamps = f.filter(x => ITEMS[x.id].glow).length;
  const pts = val / 1000 + kinds * 1.3 + Math.min(2, lamps) * 1.5 + (G.home.wall !== 'wall_cream') * 2 + (G.home.floor !== 'floor_wood') * 2 + (G.cabin ? 2 : 0);
  return Math.max(1, Math.min(5, Math.floor(pts / 5) + 1));
}
function applyDecor(id) {
  const it = ITEMS[id], slot = it.kind === 'wall' ? 'wall' : 'floor', old = G.home[slot];
  if (old === id) { toast('That’s already up!'); return; }
  removeItem(id, 1); if (old && !['wall_cream', 'floor_wood'].includes(old)) addItem(old); G.home[slot] = id; sfx.chime();
  if (inside && inside.kind === 'home') { inside.scene.remove(inside.room); const wall = ITEMS[G.home.wall], floor = ITEMS[G.home.floor]; inside.room = makeRoom(inside.w, inside.d, { ...wall, key: wall.id }, { ...floor, key: floor.id }); inside.scene.add(inside.room); }
  toast(`${it.name} is up!`); save();
}

/* ---------- museum ---------- */
const HOOT = { id: 'hoot', name: 'Hoot', species: 'owl', col: '#8a6a4a', belly: '#e8d8b8', tag: '#6a8a4a', pitch: 0.8 };
let hoot = null, museumObj = null;
const sayH = (t, c) => say('Hoot', t, c, { color: '#6a8a4a', pitch: 0.8 });
const donatable = id => ['fish', 'bug', 'fossil'].includes(ITEMS[id].kind) && !G.museum.d[id];
function setupMuseum() {
  const Mu = G.museum; if (G.state < S.FREE) return;
  if (!Mu.spot) Mu.spot = findPlot([], 3.6);
  if (Mu.buildDay && dayNum() >= Mu.buildDay) Mu.built = true;
  const [x, z] = Mu.spot, a = Math.atan2(I.CAMP.x - x, I.CAMP.z - z);
  if (Mu.built) {
    const m = MD.museumMesh(); m.rotation.y = a; addW(m, x, I.terrainH(x, z), z); cols.push({ x, z, r: 3.1 }, { x: x - Math.cos(a) * 2.2, z: z + Math.sin(a) * 2.2, r: 1.6 }, { x: x + Math.cos(a) * 2.2, z: z - Math.sin(a) * 2.2, r: 1.6 });
    museumObj = { m, x: x + Math.sin(a) * 3.4, z: z + Math.cos(a) * 3.4 };
  } else {
    const t = MD.tentMesh('#6a8a4a', '#3a5a2a'); t.scale.setScalar(1.25); t.rotation.y = a; addW(t, x, I.terrainH(x, z), z); cols.push({ x, z, r: 1.4 });
    hoot = makeNPC(HOOT, x + Math.sin(a) * 2.2, z + Math.cos(a) * 2.2); hoot.stay = 1; hoot.name = 'Hoot'; hoot.color = HOOT.tag;
  }
}
async function talkHoot(n) {
  busy = true; n.talking = true; faceEach(n); const Mu = G.museum;
  if (!Mu.met) { Mu.met = 1; await sayH('Hoo! A visitor! I’m Hoot, naturalist and collector of curiosities.'); await sayH('I dream of opening a museum on this island. Fish, bugs, fossils… every specimen tells a story!'); await sayH('If you bring me five things I haven’t seen yet, I’ll build us a proper museum. Hoo hoo!'); }
  const c = await sayH(Mu.built ? 'Welcome to the museum! Any new specimens for me today?' : `So far we have ${Mu.n} of the 5 specimens I need. Got something for me?`, ['Donate', 'How’s the collection?', 'Bye']);
  n.talking = false; busy = false;
  if (c === 0) { const i = await openPanel('bag', { mode: 'donate' }); if (i != null) await donate(i, n); }
  else if (c === 1) { busy = true; const t = k => G.inv && Object.keys(Mu.d).filter(id => id.startsWith(k)).length; await sayH(`We have ${t('fish:')} of ${FISH.length} fish, ${t('bug:')} of ${LOGBUGS().length} bugs and ${t('fossil:')} of ${FOSSILS.length} fossils. Hoo!`); busy = false; }
  else if (c === 2) { busy = true; await sayH('Hoo! Come back soon.'); busy = false; }
  save();
}
const DONATE_LINE = { fish: ['A fine fish! It will look splendid in the aquarium.', 'Look at those fins! The tank awaits.'], bug: ['A bug! I… am quite brave about bugs. Hoo.', 'Into the terrarium you go. Carefully!'], fossil: ['A fossil! Millions of years old, and now ours to admire.', 'Oh, my feathers! What a fossil!'] };
async function donate(i, n) {
  const s = G.inv[i]; if (!s || !donatable(s.id)) return; const it = ITEMS[s.id], Mu = G.museum;
  busy = true; removeItem(s.id, 1); Mu.d[s.id] = dayNum(); Mu.n++; sfx.fanfare(); track('donate');
  await sayH(`The ${it.name.toLowerCase()}! ${pick(DONATE_LINE[it.kind])}`);
  if (!Mu.built && !Mu.buildDay && Mu.n >= 5) { Mu.buildDay = dayNum() + 1; await sayH('Five specimens! That’s enough to open a museum. The builders start tonight. It’ll be ready tomorrow, or after you’ve had a good rest!'); }
  for (const [k, rw, msg] of [[10, 'bookshelf', 'Ten donations! Take this bookshelf. Every collector needs one.'], [20, 'trophy', 'Twenty! Here’s a golden trophy, for a golden helper.'], [40, 'rod3', 'Forty donations! Please, take my old pro rod.']])
    if (Mu.n >= k && !Mu.rw[k]) { Mu.rw[k] = 1; if (addItem(rw)) await sayH(msg); else Mu.rw[k] = 0; }
  busy = false; save();
}
function buildMuseumInterior() {
  const W2 = 22, D2 = 16; inside.w = W2; inside.d = D2;
  inside.scene.add(makeRoom(W2, D2, { ...MUSEUM_WALL, key: 'mw' }, { ...MUSEUM_FLOOR, key: 'mf' }));
  const glass = new THREE.MeshLambertMaterial({ color: '#bfe8f5', transparent: true, opacity: 0.22, depthWrite: false }), water = new THREE.MeshLambertMaterial({ color: '#3fb8d0', transparent: true, opacity: 0.42, depthWrite: false });
  const L = c => new THREE.MeshLambertMaterial({ color: c }), add = o => { inside.scene.add(nofc(o)); return o; };
  // Hoot behind his desk
  add(mesh(new THREE.BoxGeometry(2.2, 0.9, 0.8), L('#8a5a34'), 5.5, 0.45, 5.2)); inside.cols.push({ x: 5.5, z: 5.2, r: 1.1 });
  const owl = nofc(MD.makeAnimal('owl', HOOT.col, HOOT.belly, HOOT.tag)); owl.position.set(5.5, 0, 4.4); add(owl);
  inside.npcs.push({ id: 'hoot', g: owl }); inside.targets.push({ x: 5.5, z: 4.0, r: 1.8, kind: 'hoot' });
  // three aquariums along the back wall
  const tanks = [['sea', -10, -1.2], ['river', -0.2, 4.6], ['pond', 5.6, 10]];
  for (const [type, x0, x1] of tanks) {
    const cx = (x0 + x1) / 2, w = x1 - x0, z = -6.4;
    add(mesh(new THREE.BoxGeometry(w, 0.7, 2.2), L('#5a4a3a'), cx, 0.35, z)); add(mesh(new THREE.BoxGeometry(w - 0.1, 0.12, 2.1), L('#f0dca8'), cx, 0.76, z));
    add(mesh(new THREE.BoxGeometry(w - 0.15, 1.7, 2.05), water, cx, 1.6, z)); add(mesh(new THREE.BoxGeometry(w, 1.85, 2.2), glass, cx, 1.62, z));
    for (let k = 0; k < Math.floor(w); k++) add(mesh(new THREE.ConeGeometry(0.12, 0.5 + (k % 3) * 0.2, 4), L('#4f9a6a'), x0 + 0.5 + k, 1.05, z - 0.6 + (k % 2) * 0.9));
    inside.cols.push({ x: cx, z, r: 0 }); inside.targets.push({ x: cx, z: z + 1.8, r: Math.max(2.4, w / 2), kind: 'tank', type });
    const fish = FISH.filter(f => f.where === type && G.museum.d['fish:' + f.id]);
    fish.forEach((f, i) => {
      const sw = { cx, cz: z, rx: w / 2 - 0.7, rz: 0.6, y: 1.2 + (i % 4) * 0.3, ph: i * 1.7, sp: 0.25 + (i % 3) * 0.08, size: f.size };
      const place = (obj, mixer) => { obj.scale.multiplyScalar([0.32, 0.42, 0.55, 0.7, 0.95][f.size]); add(obj); sw.obj = obj; sw.mixer = mixer; inside.swimmers.push(sw); };
      if (f.model) MA.instance(f.model).then(m => { if (!inside || inside.kind !== 'museum') return; m.play('swim'); place(m.obj, m.mixer); }).catch(() => place(MD.simpleFish(f.col), null));
      else place(MD.simpleFish(f.col), null);
    });
  }
  // tank walls block walking
  inside.env.walkable = (x, z) => Math.abs(x) < W2 / 2 - 0.4 && z > -D2 / 2 + 0.4 && z < D2 / 2 - 0.25 && !(z < -5 && x > -10.2 && x < 10.2);
  // bug terrariums on the left, fossils on the right
  LOGBUGS().forEach((b, i) => {
    const x = -9.4 + (i % 2) * 1.5, z = -3.2 + Math.floor(i / 2) * 1.35;
    add(mesh(new THREE.BoxGeometry(1, 0.8, 1), L('#8a5a34'), x, 0.4, z)); add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), glass, x, 1.15, z));
    inside.cols.push({ x, z, r: 0.6 });
    if (G.museum.d['bug:' + b.id]) { const m = nofc(MD.bugMesh(b)); m.position.set(x, b.type === 'fly' ? 1.25 : 0.86, z); m.scale.setScalar(1.6); add(m); inside.swimmers.push({ bug: m, ph: i, fly: b.type === 'fly' }); inside.targets.push({ x: x + 0.9, z, r: 0.9, kind: 'exhibit', id: 'bug:' + b.id }); }
  });
  FOSSILS.forEach((f, i) => {
    const x = 7.8 + (i % 2) * 1.9, z = -2.6 + Math.floor(i / 2) * 2.4;
    add(mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.8, 8), L('#d8ccb4'), x, 0.4, z)); inside.cols.push({ x, z, r: 0.6 });
    if (G.museum.d['fossil:' + f.id]) { const m = nofc(MD.fossilMesh(f.id, f.col)); m.position.set(x, 0.8, z); m.scale.setScalar(1.5); add(m); inside.targets.push({ x: x - 0.9, z, r: 1.0, kind: 'exhibit', id: 'fossil:' + f.id }); }
  });
  // signs
  for (const [t, x, z] of [['Aquarium', 0, -5.05], ['Bugs', -8.6, -4.4], ['Fossils', 8.7, -4.0]]) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#3a6a8a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#fff8e7'; g.font = '600 36px Fredoka,sans-serif'; g.textAlign = 'center'; g.fillText(t, 128, 44); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: tx })); s.position.set(x, 2.7, z); add(s); }
  inside.targets.push({ x: 0, z: D2 / 2 - 0.5, r: 1.0, kind: 'exit' });
}
function updInside(dt, t) {
  if (!inside) return;
  for (const s of inside.swimmers) {
    if (s.bug) { s.bug.rotation.y += dt * 0.6; if (s.fly) s.bug.position.y = 1.25 + Math.sin(t * 2 + s.ph) * 0.08; continue; }
    if (!s.obj) continue; s.ph += dt * s.sp; const x = s.cx + Math.cos(s.ph) * s.rx, z = s.cz + Math.sin(s.ph * 2) * s.rz;
    s.obj.position.set(x, s.y + Math.sin(s.ph * 3) * 0.08, z); s.obj.rotation.y = Math.atan2(-Math.sin(s.ph) * s.rx, Math.cos(s.ph * 2) * 2 * s.rz) + (s.mixer ? 0 : Math.PI / 2);
    if (s.mixer) s.mixer.update(dt); else s.obj.rotation.z = Math.sin(t * 6 + s.ph) * 0.15;
  }
}
const FACTS = { fish: ['Fish breathe through their gills, you know. Hoo!', 'Did you know some fish change colour as they grow?'], bug: ['Bugs have six legs. I counted. Twice.', 'Insects make up most of the animals on earth. Hoo!'], fossil: ['Fossils form when bones slowly turn to stone over millions of years.', 'This one is older than the island itself!'] };
async function exhibitTalk(tg) {
  busy = true;
  if (tg.kind === 'tank') { const all = FISH.filter(f => f.where === tg.type), got = all.filter(f => G.museum.d['fish:' + f.id]); await say(G.name, `The ${tg.type} tank. ${got.length} of ${all.length} ${tg.type} fish so far${got.length ? ': ' + got.slice(0, 6).map(f => f.name).join(', ') + (got.length > 6 ? '…' : '') : ''}.`, null, { color: '#3fb8d0' }); }
  else { const it = ITEMS[tg.id]; await say(G.name, `${it.name}. Donated by ${G.name}. ${pick(FACTS[it.kind])}`, null, { color: '#3fb8d0' }); }
  busy = false;
}

/* ---------- wardrobe and character ---------- */
let PM = null, lookTok = 0;
async function applyLook() {
  const L = G.look, u = player.userData, tok = ++lookTok, face = u.face;
  const nh = MD.makeHuman(L); player.remove(u.rig); player.add(nofc(nh.userData.rig)); player.userData = { ...nh.userData, face };
  if (PM) { player.remove(PM.obj); PM = null; }
  if (MA.look.models) {
    try { const c = await MA.character('ch/' + L.outfit, { skin: L.skin, hair: L.hair, shirt: L.shirt, pants: L.pants }); if (tok !== lookTok) return; PM = c; player.add(nofc(c.obj)); rigVis(false); c.play('idle', 0); }
    catch (e) { PM = null; }
  }
  setTool(curTool());
}
const OUTFIT_NAME = id => (OUTFITS.find(o => o[0] === id) || [id, id])[1];
function renderWardrobe() {
  const p = panel, L = G.look; $('pTitle').textContent = p.first ? 'Create your islander' : 'Wardrobe';
  const sw = (key, list) => `<div class="tabs sw" data-k="${key}">` + list.map(c => `<button data-v="${c || ''}" class="${(L[key] || '') === (c || '') ? 'on' : ''}" aria-label="${c || 'Original colour'}" style="background:${c || 'repeating-linear-gradient(45deg,#f3e8cc 0 6px,#fff 6px 12px)'}"></button>`).join('') + '</div>';
  const outfits = OUTFITS.filter(o => G.wardrobe.includes(o[0]));
  $('pBody').innerHTML = `<div class="log">${MA.look.models ? `<h3>Outfit</h3><div class="tabs" id="outfits">${outfits.map(o => `<button data-o="${o[0]}" class="${L.outfit === o[0] ? 'on' : ''}">${esc(o[1])}</button>`).join('')}</div>` : '<p class="sub">Outfits show with the 3D models look (Phone, then Settings). Colours work in both looks.</p>'}
    <h3>Skin</h3>${sw('skin', SKINS)}<h3>Hair colour</h3>${sw('hair', HAIRS)}<h3>Top colour</h3>${sw('shirt', CLOTHES)}<h3>Trousers colour</h3>${sw('pants', CLOTHES)}</div>
    <button class="btn main" id="wDone" style="width:100%;margin-top:14px">${p.first ? 'Start my island life' : 'Done'}</button>`;
  $('pBody').onclick = e => {
    const o = e.target.closest('[data-o]'), v = e.target.closest('[data-v]'), done = e.target.closest('#wDone');
    if (o) { L.outfit = o.dataset.o; applyLook(); renderWardrobe(); }
    if (v) { const k = v.closest('.sw').dataset.k; L[k] = v.dataset.v || null; if (k === 'skin' || k === 'hair') L[k] = L[k] || (k === 'skin' ? SKINS[1] : HAIRS[1]); applyLook(); renderWardrobe(); }
    if (done) closePanel(); };
}
function clothesStock() { const r = mulberry(hash(G.seed, dayNum(), 'clothes')), pool = OUTFITS.filter(o => o[2] && !G.wardrobe.includes(o[0])), out = []; while (out.length < 4 && pool.length) out.push(pool.splice((r() * pool.length) | 0, 1)[0]); return out; }

/* ---------- neighbours moving in and out ---------- */
const residents = () => G.residents || (G.residents = G.villOn ? [...STARTERS] : []);
let plotObjs = [];
function spawnPlots() { plotObjs.forEach(p => world.remove(p.m)); plotObjs = []; for (const p of G.plots) { const m = MD.plotMesh(); m.rotation.y = Math.atan2(I.CAMP.x - p.x, I.CAMP.z - p.z); addW(m, p.x, I.terrainH(p.x, p.z), p.z); const c = { x: p.x, z: p.z, r: 1.2 }; cols.push(c); plotObjs.push({ p, m, c }); } }
function dailyNeighbours(rested) {
  if (G.state < S.FREE || !G.villOn) return; const t = dayNum();
  for (const p of [...G.plots]) {
    if (!(p.day < t || rested) || residents().length >= 10) continue;
    const pool = VILLAGERS.filter(v => !residents().includes(v.id) && !(G.formers || []).includes(v.id)), v = pool.length ? pick(pool) : null; if (!v) continue;
    G.plots.splice(G.plots.indexOf(p), 1); const po = plotObjs.find(o => o.p === p); if (po) { world.remove(po.m); cols.splice(cols.indexOf(po.c), 1); plotObjs.splice(plotObjs.indexOf(po), 1); }
    residents().push(v.id); G.vill[v.id] = { f: 0, spot: [p.x, p.z], since: t }; spawnVillagers(); setTimeout(() => toast(`${v.name} the ${v.species} moved in!`), 1500);
  }
  if (G.moveDay === t) return; G.moveDay = t;
  for (const id of [...residents()]) {
    const st = G.vill[id]; if (!st) continue;
    if (st.leaving != null && t - st.leaving >= 2) { moveOut(id); continue; }
    if (st.leaving == null && !['pip', 'clove'].includes(id) && (st.since ?? 0) <= t - 7 && st.f < 6 && residents().length > 3 && Math.random() < 0.1) { st.leaving = t; const v = VILLAGERS.find(x => x.id === id); setTimeout(() => bubble(maple, `Have you spoken to ${v.name} lately? They seemed a bit thoughtful…`, 6000), 9000); }
  }
}
function moveOut(id) {
  const n = npcs.find(x => x.id === id), v = VILLAGERS.find(x => x.id === id);
  G.residents = residents().filter(x => x !== id); (G.formers = G.formers || []).push(id); delete G.vill[id];
  if (n) { world.remove(n.g, n.sh); if (n.tent) { world.remove(n.tent.m); cols.splice(cols.indexOf(n.tent.c), 1); } npcs.splice(npcs.indexOf(n), 1); }
  toast(`${v.name} has moved away. Their plot is free again.`);
}

/* ---------- island planner: paths, bridges, inclines, moving home ---------- */
const PATHS = [['dirt', 'Dirt path', '#c9a874'], ['stone', 'Stone path', '#b9b6ac'], ['brick', 'Brick path', '#c4644a'], ['sand', 'Sand path', '#efdcab']];
let pathMeshes = [], PATHMODE = null;
function rebuildPaths() {
  pathMeshes.forEach(m => world.remove(m)); pathMeshes = [];
  const by = {}; for (const k in G.paths) (by[G.paths[k]] = by[G.paths[k]] || []).push(k);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (const [type, keys] of Object.entries(by)) {
    const def = PATHS.find(p => p[0] === type), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M(def[2]), keys.length);
    keys.forEach((k, i) => { const [a, b] = k.split(',').map(Number), x = a + 0.5, z = b + 0.5, s = type === 'stone' ? 0.86 : 1; mx.compose(v.set(x, I.terrainH(x, z) + 0.03, z), q, sc.set(s, s, 1)); im.setMatrixAt(i, mx); });
    addW(im); pathMeshes.push(im);
  }
}
const pathKey = () => { const P = player.position, f = player.rotation.y; return Math.floor(P.x + Math.sin(f) * 0.9) + ',' + Math.floor(P.z + Math.cos(f) * 0.9); };
function pathOk(k) { const [a, b] = k.split(',').map(Number), x = a + 0.5, z = b + 0.5; return I.walkable(x, z) && !I.inBand(x, z) && I.rampQ(x, z) === null && I.bridgeQ(x, z) === null && !I.waterAt(x, z) && !I.onDock(x, z) && I.sd(x, z) > 0.5; }
function startPaths(type) { closePanel(); stopPlacing(); PATHMODE = { type }; $('placeBar').hidden = false; $('turnBtn').hidden = true; toast(`Laying ${PATHS.find(p => p[0] === type)[1].toLowerCase()}: face a spot and press the action button`); }
function layPath(kind) {
  const k = pathKey();
  if (kind === 'unpath') delete G.paths[k];
  else { if (!pathOk(k)) { toast('A path can’t go there'); return; } if (Object.keys(G.paths).length >= 4000) { toast('That’s a lot of path! Remove some first'); return; } G.paths[k] = PATHMODE.type; }
  sfx.tick(); rebuildPaths();
}
// User-built bridges and slopes live in G.built and are merged into the island before its meshes are made.
function applyBuilt() {
  if (I.BR0 == null) { I.BR0 = I.BR.length; I.RAMPS0 = I.RAMPS.length; }
  I.BR.length = I.BR0; I.RAMPS.length = I.RAMPS0;
  if (G && G.built) { I.BR.push(...G.built.br); I.RAMPS.push(...G.built.rp); }
  I._map = null;
}
function clearFootprint(xb, xr) {
  const hit = (x, z) => xr.some(q => Math.hypot(q.x - x, q.z - z) < 4.2) || xb.some(b => Math.hypot(b.x - x, b.z - z) < b.L + 1.5);
  for (const arr of [trees, rocks]) for (let i = arr.length - 1; i >= 0; i--) { const o = arr[i]; if (!hit(o.x, o.z)) continue; world.remove(o.g || o.m); const ci = cols.findIndex(c => c.x === o.x && c.z === o.z); if (ci >= 0) cols.splice(ci, 1); arr.splice(i, 1); }
}
function rebuildAll() { buildWorld(); maple = makeNPC(MAPLE, mapleSpot().x, mapleSpot().z); maple.name = 'Maple'; maple.color = '#e8834f'; restoreWorld(); }
function afterRest() {
  if (G.state < S.FREE) return;
  if (G.museum.buildDay && !G.museum.built) { G.museum.built = true; rebuildAll(); setTimeout(() => toast('Hoot’s museum is open! Go and take a look'), 1800); }
  dailyNeighbours(true);
}
// Swap a procedural tree's look for a real tree model, keeping its fruit and shake.
function treeModel(t, n) {
  if (!MA.look.models) return; const v = 1 + (hash(I.seed, n, 'tv') % 8), alt = hash(I.seed, n, 'ta') % 3 === 0;
  MA.tree(v, season, alt, 2.75).then(m => {
    if (!t.g.parent) return; t.g.children.forEach(c => { if (c !== t.can) c.visible = false; }); t.can.children.forEach(c => { if (!t.fr.includes(c)) c.visible = false; });
    m.position.y = -t.can.position.y; t.can.add(nofc(m));
    t.fr.forEach((f, i) => { const a = i * 2.1 + 0.4; f.position.set(Math.cos(a) * 0.95, 0.85 + (i % 2) * 0.25, Math.sin(a) * 0.95); f.scale.setScalar(1.25); });
  }).catch(() => { });
}
function insideTarget() {
  const P = player.position, f = player.rotation.y, fx = Math.sin(f), fz = Math.cos(f); let best = null, bd = 1e9;
  for (const tg of inside.targets) { const dx = tg.x - P.x, dz = tg.z - P.z, d = Math.hypot(dx, dz); if (d > tg.r) continue; const sc = d - ((dx * fx + dz * fz) / (d || 1)) * 0.5; if (sc < bd) { bd = sc; best = { o: tg, kind: tg.kind }; } }
  if (!toolKind() && inside.kind === 'home') for (const o of inside.furn) { const d = Math.hypot(o.x - P.x, o.z - P.z); if (d < 1.3 && d - 0.3 < bd) { bd = d - 0.3; best = { o, kind: 'furnIn' }; } }
  return best;
}
function pickFurnIn(o) {
  if (!addItem(o.f.id)) { toast('Your pockets are full!'); return; }
  inside.scene.remove(o.m); const ci = inside.cols.indexOf(o.c); if (ci >= 0) inside.cols.splice(ci, 1); inside.furn.splice(inside.furn.indexOf(o), 1); G.home.furn.splice(G.home.furn.indexOf(o.f), 1); sfx.tick(); save();
}
function rigVis(on) { const u = player.userData; u.rig.traverse(o => { if (!o.isMesh) return; let q = o; while (q && q !== u.hand) q = q.parent; if (!q) o.visible = on; }); }
function bridgeSpot() {
  const P = player.position, f = player.rotation.y; if (!I.RIV) return null;
  for (const d of [2.2, 1.6, 2.8]) {
    const x = P.x + Math.sin(f) * d, z = P.z + Math.cos(f) * d, rv = I.riverQ(x, z); if (!rv || rv.d > rv.hw || I.sd(x, z) < 6) continue;
    const R = I.RIV, i = Math.round(rv.i); if (i < 3 || i > R.pts.length - 4) return null;
    if (Math.abs(R.ys[i - 2] - R.ys[i + 2]) > 0.05) return { bad: 'Too close to a waterfall' };
    const [cx, cz] = R.pts[i], tx = R.pts[i + 1][0] - R.pts[i - 1][0], tz = R.pts[i + 1][1] - R.pts[i - 1][1], tl = Math.hypot(tx, tz), ux = tx / tl, uz = tz / tl, nx = -uz, nz = ux, hw = R.hw[i];
    const br = { i, x: cx, z: cz, nx, nz, ux, uz, hw, y: R.ys[i] + 0.45, L: hw + 1.7 };
    for (const s of [-1, 1]) { const ex = cx + nx * (hw + 1.4) * s, ez = cz + nz * (hw + 1.4) * s; if (!I.walkable(ex, ez) || I.inBand(ex, ez)) return { bad: 'The banks need to be flat here', br }; }
    if (I.BR.some(b => Math.hypot(b.x - cx, b.z - cz) < 8)) return { bad: 'There’s already a bridge close by', br };
    return { br };
  }
  return null;
}
function inclineSpot() {
  const P = player.position, f = player.rotation.y, fx = Math.sin(f), fz = Math.cos(f); let c = null;
  for (let d = 0.2; d <= 1.6; d += 0.1) if (I.inBand(P.x + fx * d, P.z + fz * d)) { c = [P.x + fx * (d + 0.2), P.z + fz * (d + 0.2)]; break; }
  if (!c) return null;
  const q = I.lv(c[0], c[1]), w = q[1] > 0.03 && q[1] < 0.97 ? 2 : 1, gL = (x, z) => I.lv(x, z)[w - 1], e = 0.4;
  let gx = gL(c[0] + e, c[1]) - gL(c[0] - e, c[1]), gz = gL(c[0], c[1] + e) - gL(c[0], c[1] - e); const gl = Math.hypot(gx, gz); if (gl < 1e-4) { gx = fx; gz = fz; } else { gx /= gl; gz /= gl; }
  const rp = { x: c[0], z: c[1], dx: gx, dz: gz, w, h0: I.baseH(c[0] - gx * 2.9, c[1] - gz * 2.9), h1: I.baseH(c[0] + gx * 2.9, c[1] + gz * 2.9) };
  for (const o of [-1.3, 0, 1.3]) { const sx = c[0] - gz * o, sz = c[1] + gx * o, lo = I.lv(sx - gx * 3, sz - gz * 3), hi = I.lv(sx + gx * 3, sz + gz * 3); if (I.band(lo) || I.band(hi) || I.tierOf(lo) !== w - 1 || I.tierOf(hi) !== w) return { bad: 'This cliff edge is too bumpy for a slope', rp }; }
  if (I.RAMPS.some(r => Math.hypot(r.x - c[0], r.z - c[1]) < 5)) return { bad: 'There’s already a slope here', rp };
  if (cols.some(k => Math.hypot(k.x - c[0], k.z - c[1]) < k.r + 1.6)) return { bad: 'Something is in the way', rp };
  return { rp };
}
function renderPlanner() {
  $('pTitle').textContent = 'Island planner';
  $('pBody').innerHTML = `<div class="log"><h3>Paths</h3><p class="sub">Pick a path, then face the ground and press the action button. Press again on a path to remove it.</p>
    <div class="tabs" id="pathOpts">${PATHS.map(p => `<button data-p="${p[0]}"><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${p[2]};margin-right:6px;vertical-align:-1px"></i>${p[1]}</button>`).join('')}</div>
    <h3>Your home</h3><div class="tabs"><button id="moveHome" ${G.tent ? '' : 'disabled'}>Move my home</button></div>
    <h3>Bridges and slopes</h3><p class="sub">Buy a bridge kit or incline kit from Maple, then use it from your pockets while facing the river or a cliff.</p></div>`;
  $('pathOpts').onclick = e => { const b = e.target.closest('[data-p]'); if (b) startPaths(b.dataset.p); };
  $('moveHome').onclick = () => { closePanel(); startPlacing('tentkit', { move: true }); };
}

function renderClothes() {
  const cs = clothesStock(), dec = DECOR.filter(d => d[2]);
  const shirt = '<svg viewBox="0 0 40 40"><path d="M14 7 5 13l4 6 4-2v16h14V17l4 2 4-6-9-6c-1 3-3 4-6 4s-5-1-6-4z" fill="#5aa0d8" stroke="#3a7ab0" stroke-width="1.5"/></svg>';
  $('pBody').innerHTML = `<p class="sub">You have ${G.money.toLocaleString()} sand dollars. Change outfits at the mirror at home, or from your phone.</p><div class="log"><h3>Today’s outfits <small>new every day</small></h3></div>` +
    (cs.length ? cs.map(o => `<div class="rc">${shirt}<div><b>${esc(o[1])}</b><small>${MA.look.models ? 'An outfit for your wardrobe' : 'Shows with the 3D models look'}</small></div><span class="cost">${o[2].toLocaleString()}</span><button data-o="${o[0]}" ${G.money < o[2] ? 'disabled' : ''}>Buy</button></div>`).join('') : '<p class="sub">You’ve bought every outfit!</p>') +
    `<div class="log"><h3>Wallpaper and flooring</h3></div>` + dec.map(d => `<div class="rc">${ico(d[0])}<div><b>${esc(d[1])}</b><small>${d[3] === 'wall' ? 'Wallpaper' : 'Flooring'} for your home</small></div><span class="cost">${d[2].toLocaleString()}</span><button data-d="${d[0]}" ${G.money < d[2] ? 'disabled' : ''}>Buy</button></div>`).join('');
  $('pBody').onclick = e => {
    const o = e.target.closest('button[data-o]'), d = e.target.closest('button[data-d]');
    if (o) { const x = OUTFITS.find(q => q[0] === o.dataset.o); if (G.money < x[2]) return; G.wardrobe.push(x[0]); setMoney(G.money - x[2]); sfx.coin(); toast(`${x[1]} is in your wardrobe!`); }
    else if (d) { const x = DECOR.find(q => q[0] === d.dataset.d); if (G.money < x[2]) return; if (!addItem(x[0])) { toast('Your pockets are full!'); return; } setMoney(G.money - x[2]); sfx.coin(); toast(`Bought ${x[1].toLowerCase()}!`); }
    else return; renderShop(); save(); };
}

/* ======================= panels ======================= */
function openPanel(type, opts = {}) {
  if (PL) stopPlacing(); $('toolPick').hidden = true;
  return new Promise(res => { panel = { type, mode: 'normal', sel: -1, tab: null, ...opts, res }; $('panel').hidden = false; renderPanel(); });
}
function wardClass() { $('panel').classList.toggle('ward', !!panel && (panel.type === 'wardrobe' || (panel.type === 'phone' && panel.tab === 'wardrobe')));
}
function closePanel(v = null) { if (!panel) return; const p = panel; panel = null; $('panel').hidden = true; wardClass(); p.res && p.res(v); if (p.type === 'bag' && p.mode === 'sell') bubble(maple, 'Pleasure doing business!', 2500); }
$('pClose').onclick = () => closePanel(); $('panel').addEventListener('click', e => { if (e.target.id === 'panel') closePanel(); });
function renderPanel() { const p = panel; if (!p) return; wardClass(); $('pTabs').innerHTML = ''; ({ bag: renderBag, craft: renderCraft, shop: renderShop, phone: renderPhone, wardrobe: renderWardrobe, planner: renderPlanner })[p.type](); }
const ico = id => `<svg viewBox="0 0 40 40" aria-hidden="true">${ITEMS[id].icon}</svg>`;
function tabs(list, cur, on) { const t = $('pTabs'); t.innerHTML = list.map(([k, n]) => `<button data-k="${k}" class="${k === cur ? 'on' : ''}">${n}</button>`).join(''); t.onclick = e => { const b = e.target.closest('button'); if (b) on(b.dataset.k); }; }
function renderBag() {
  const p = panel; $('pTitle').textContent = p.mode === 'sell' ? 'Sell to Maple' : p.mode === 'gift' ? `Gift for ${p.who}` : p.mode === 'donate' ? 'Donate to Hoot' : 'Pockets';
  let h = `<p class="sub">${p.mode === 'sell' ? 'Tap something to see what Maple will pay.' : p.mode === 'gift' ? 'Pick something to give.' : p.mode === 'donate' ? 'Pick a fish, bug or fossil the museum doesn’t have yet.' : `${G.inv.length}/${G.slots} slots used. Tap an item to use it.`}</p><div class="slots">`;
  for (let i = 0; i < G.slots; i++) { const s = G.inv[i]; if (!s) { h += `<button class="slot" data-i="${i}" aria-label="Empty slot"></button>`; continue; } const it = ITEMS[s.id];
    h += `<button class="slot${i === p.sel ? ' sel' : ''}${s.id === curTool() && toolSlot() === s ? ' held' : ''}" data-i="${i}" aria-label="${esc(it.name)}">${ico(s.id)}${s.n > 1 ? `<b>${s.n}</b>` : ''}${it.dur ? `<u><i style="width:${Math.round(s.d / it.dur * 100)}%"></i></u>` : ''}</button>`; }
  $('pBody').innerHTML = h + '</div><div class="acts" id="acts"></div>';
  $('pBody').querySelector('.slots').onclick = e => { const b = e.target.closest('.slot'); if (!b) return; p.sel = +b.dataset.i; renderBag(); };
  const s = G.inv[p.sel], a = $('acts'); if (!s) return;
  const it = ITEMS[s.id], btn = (t, f, main) => { const b = document.createElement('button'); b.textContent = t; if (main) b.className = 'main'; b.onclick = f; a.appendChild(b); };
  const sp = document.createElement('span'); sp.innerHTML = `${esc(it.name)}${s.n > 1 ? ' ×' + s.n : ''} ${it.price ? `<small>· worth ${it.price.toLocaleString()}</small>` : ''}${it.dur ? `<small> · ${s.d} uses left</small>` : ''}`; a.appendChild(sp);
  const after = () => { if (!G.inv[p.sel] || G.inv[p.sel].id !== s.id) p.sel = -1; renderBag(); };
  if (p.mode === 'sell') { if (!it.price || s.id === 'tentkit') { sp.innerHTML += ' <small>· Maple can’t buy this</small>'; return; } btn(`Sell 1 for ${it.price.toLocaleString()}`, () => { sell(s.id, 1); after(); }, 1); if (s.n > 1) btn(`Sell all for ${(it.price * s.n).toLocaleString()}`, () => { sell(s.id, s.n); after(); }); return; }
  if (p.mode === 'gift') { if (s.id === 'tentkit') return; btn('Give this', () => closePanel(p.sel), 1); return; }
  if (p.mode === 'donate') { if (!donatable(s.id)) { sp.innerHTML += ` <small>· ${G.museum.d[s.id] ? 'already in the museum' : 'Hoot collects fish, bugs and fossils'}</small>`; return; } btn('Donate this', () => closePanel(p.sel), 1); return; }
  if (it.kind === 'wall' || it.kind === 'floor') btn('Put it up', () => { if (!inside || inside.kind !== 'home') { toast('Go inside your home to put this up'); return; } applyDecor(s.id); after(); }, 1);
  if (it.kind === 'tool') { if (it.tool === 'ladder') sp.innerHTML += ' <small>· face a cliff to climb it</small>'; else btn(curTool() === s.id ? 'Put away' : 'Hold', () => { setTool(curTool() === s.id ? null : s.id); closePanel(); }, 1); }
  if (it.place) btn(it.place === 'tent' ? 'Pitch it' : it.place === 'plot' ? 'Mark a plot' : it.place === 'bridge' || it.place === 'incline' ? 'Build it' : it.kind === 'seed' ? 'Plant' : 'Place', () => startPlacing(s.id), 1);
  if (it.eat) btn('Eat', () => { removeItem(s.id, 1); sfx.chime(); toast('Mmm, sweet and juicy!'); after(); }, 1);
  if (it.use === 'open') btn('Open it', () => { removeItem('present', 1); const g = pick(['chair', 'table', 'lantern', 'planter', 'bench', 'snowman', 'icelamp', 'shelllamp']); addItem(g); sfx.fanfare(); toast(`It’s ${/^[aeiou]/i.test(ITEMS[g].name) ? 'an' : 'a'} ${ITEMS[g].name.toLowerCase()}!`); after(); save(); }, 1);
  if (it.use === 'bait') btn('Throw in the water', () => { const w = castSpot(); if (!w) { toast('Face the water first'); return; } removeItem('bait', 1); closePanel(); sfx.plop(); const list = FISH.filter(f => f.where === w.type && (!f.high || w.high) && (!f.s || f.s.includes(season)) && !f.far); const f = pickWeighted(list, f => f.w); const m = addW(MD.fishShadowMesh(f.size), w.x, w.y - 0.03, w.z); shadows.push({ m, x: w.x, z: w.z, y: w.y - 0.03, type: w.type, fish: f, ang: 0, t: 2, hook: false, flee: 0 }); toast('A fish is coming to check it out!'); }, 1);
  if (['fish', 'bug'].includes(it.kind)) btn('Let it go', () => { removeItem(s.id, 1); sfx.swish(); after(); });
  else if (s.id !== 'tentkit') btn('Drop', () => { removeItem(s.id, 1); const f = player.rotation.y; spawnPickup(s.id, player.position.x + Math.sin(f) * 0.8, player.position.z + Math.cos(f) * 0.8); after(); save(); });
}
function sell(id, n) { const v = ITEMS[id].price * n; removeItem(id, n); setMoney(G.money + v); sfx.coin(); toast(`+${v.toLocaleString()} sand dollars`); track('sell', v); save(); }
const canCraft = r => Object.entries(r.needs).every(([k, n]) => count(k) >= n);
function renderCraft() {
  $('pTitle').textContent = 'Workbench';
  const list = RECIPES.filter(r => G.recipes.includes(r.id));
  $('pBody').innerHTML = `<p class="sub">Make things from what’s in your pockets.</p>` + list.map(r => { const it = ITEMS[r.id], ok = canCraft(r);
    return `<div class="rc">${ico(r.id)}<div><b>${esc(it.name)}${r.makes ? ' ×' + r.makes : ''}</b><small>${Object.entries(r.needs).map(([k, n]) => `<span class="${count(k) >= n ? 'ok' : 'no'}">${esc(ITEMS[k].name)} ${count(k)}/${n}</span>`).join(' · ')}</small></div><button data-c="${r.id}" ${ok ? '' : 'disabled'}>Craft</button></div>`; }).join('');
  $('pBody').onclick = e => { const b = e.target.closest('button[data-c]'); if (!b) return; const r = RECIPES.find(x => x.id === b.dataset.c); if (!canCraft(r)) return;
    const n = r.makes || 1; for (const [k, c] of Object.entries(r.needs)) removeItem(k, c); if (!addItem(r.id, n)) { for (const [k, c] of Object.entries(r.needs)) addItem(k, c); toast('Make some room in your pockets first'); return; }
    sfx.fanfare(); toast(`Made ${ITEMS[r.id].name.toLowerCase()}${n > 1 ? ' ×' + n : ''}!`); track('craft');
    if (G.state === S.CRAFT && r.id === 'rod') { G.state = S.FISH; closePanel(); setTool('rod'); $('toolBtn').classList.add('ping'); bubble(maple, 'A rod! I’ve put it in your hands. Now face the water and cast!'); save(); return; }
    if (G.state === S.BUG && r.id === 'net') { closePanel(); setTool('net'); $('toolBtn').classList.add('ping'); bubble(maple, 'Net in hand! Now find a bug and tiptoe…'); save(); return; }
    renderCraft(); save(); };
}
function furnStock() {
  const r = mulberry(hash(G.seed, dayNum(), 'stock')), all = Object.values(ITEMS).filter(it => it.cat && (!it.season || it.season === season) && (!it.event || ev(it.event)));
  const special = all.filter(it => it.event || it.season), pool = all.filter(it => !it.event && !it.season), out = special.slice(0, 2);
  while (out.length < 6 && pool.length) out.push(pool.splice((r() * pool.length) | 0, 1)[0]);
  return out.map(it => ({ id: it.id, cost: it.cost, today: 1 }));
}
const shopList = () => [...(G.state >= S.FREE ? furnStock() : []), ...SHOP, ...(ev('halloween') ? [{ id: 'candy', cost: 120 }] : [])];
function renderShop() {
  $('pTitle').textContent = 'Maple’s stall'; const sh = G.state >= S.FREE;
  tabs([['buy', 'Buy'], ...(sh ? [['clothes', 'Clothes & decor']] : []), ['sell', 'Sell']], panel.tab || 'buy', k => { if (k === 'sell') { panel.type = 'bag'; panel.mode = 'sell'; renderPanel(); } else { panel.tab = k; renderShop(); } });
  if (panel.tab === 'clothes') return renderClothes();
  const list = shopList().filter(x => !(x.once && G.bought[x.id]) && !(x.id === 'up:cabin' && (!G.tent || G.cabin)));
  const row = x => { const it = ITEMS[x.id] || {}; const name = x.name || it.name;
    const icon = x.id.startsWith('up:') ? `<svg viewBox="0 0 40 40">${x.id === 'up:cabin' ? '<path d="M6 20 20 8l14 12v14H6z" fill="#e8d2a8"/><path d="M4 21 20 7l16 14" stroke="#d9634a" stroke-width="4" fill="none"/><rect x="17" y="24" width="6" height="10" fill="#8a5a34"/>' : '<path d="M8 15h24l-2 19H10z" fill="#e8834f"/><path d="M14 15c0-8 12-8 12 0" fill="none" stroke="#e8834f" stroke-width="3"/><path d="M20 19v10M15 24h10" stroke="#fff" stroke-width="3"/>'}</svg>` : ico(x.id);
    return `<div class="rc">${icon}<div><b>${esc(name)}</b><small>${esc(x.desc || (it.kind === 'tool' ? `${it.dur || '∞'} uses` : it.kind === 'seed' ? 'Plant on grass. Grows over a few days.' : it.kind === 'special' ? 'Makes fish come to you' : it.kind === 'furn' ? 'Furniture to place anywhere outside' : ''))}</small></div><span class="cost">${x.cost.toLocaleString()}</span><button data-b="${x.id}" ${G.money >= x.cost ? '' : 'disabled'}>Buy</button></div>`; };
  const tod = list.filter(x => x.today), rest = list.filter(x => !x.today);
  $('pBody').innerHTML = `<p class="sub">You have ${G.money.toLocaleString()} sand dollars.</p>` + (tod.length ? `<div class="log"><h3>Today’s furniture <small>new stock every day</small></h3></div>` + tod.map(row).join('') + `<div class="log"><h3>Always in stock</h3></div>` : '') + rest.map(row).join('');
  $('pBody').onclick = e => { const b = e.target.closest('button[data-b]'); if (!b) return; const x = shopList().find(s => s.id === b.dataset.b); if (G.money < x.cost) return;
    if (x.id === 'up:pockets') { G.slots += 10; G.bought[x.id] = 1; }
    else if (x.id === 'up:cabin') { G.cabin = true; G.bought[x.id] = 1; setHome(G.tent[0], G.tent[1]); }
    else if (!addItem(x.id)) { toast('Your pockets are full!'); return; }
    setMoney(G.money - x.cost); sfx.coin(); toast(`Bought ${(x.name || ITEMS[x.id].name).toLowerCase()}!`); renderShop(); save(); };
}
function renderPhone() {
  const p = panel; p.tab = p.tab || 'map'; wardClass(); $('pTitle').textContent = G.island || 'Island phone';
  tabs([['map', 'Map'], ['log', 'Critters'], ['tasks', 'Today'], ['wardrobe', 'Wardrobe'], ...(G.state >= S.FREE ? [['plan', 'Planner']] : []), ['settings', 'Settings']], p.tab, k => { p.tab = k; renderPhone(); });
  if (p.tab === 'wardrobe') { wardClass(); return renderWardrobe(); }
  if (p.tab === 'plan') return renderPlanner();
  if (p.tab === 'map') {
    $('pBody').innerHTML = '<canvas id="phoneMap" width="640" height="640" aria-label="Island map"></canvas><div class="legend"><span><i style="background:#e8834f"></i>Camp</span><span><i style="background:#5aa0d8"></i>Home</span><span><i style="background:#b48cff"></i>Neighbours</span><span><i style="background:#d9bd8c"></i>Slopes</span><span><i style="background:#8f6e48"></i>Cliffs</span></div>';
    const marks = [{ x: I.CAMP.x, z: I.CAMP.z, col: '#e8834f', label: 'Camp' }];
    if (G.tent) marks.push({ x: G.tent[0], z: G.tent[1], col: '#5aa0d8', label: 'Home' });
    if (G.museum.spot && G.state >= S.FREE) marks.push({ x: G.museum.spot[0], z: G.museum.spot[1], col: '#6a8a4a', label: G.museum.built ? 'Museum' : 'Hoot' });
    for (const q of G.plots) marks.push({ x: q.x, z: q.z, dot: '#f2c94c', r: 7 });
    for (const n of npcs) if (n.id !== 'maple' && n.id !== 'hoot') marks.push({ x: n.home.x, z: n.home.z, dot: '#b48cff', r: 9 });
    marks.push({ x: player.position.x, z: player.position.z, arrow: player.rotation.y });
    drawMap($('phoneMap'), I, marks);
  } else if (p.tab === 'settings') {
    $('pBody').innerHTML = `<div class="log"><h3>Look</h3><p class="sub">Switch between the real 3D models and the original simple shapes. The island reloads to apply it; your save is kept.</p>
      <div class="tabs" id="lookOpts"><button data-l="models" class="${MA.look.models ? 'on' : ''}">3D models</button><button data-l="classic" class="${MA.look.models ? '' : 'on'}">Classic shapes</button></div>
      <h3>Sound</h3><div class="tabs" id="sndOpts"><button data-s="1" class="${snd.on ? 'on' : ''}">On</button><button data-s="0" class="${snd.on ? '' : 'on'}">Off</button></div></div>`;
    $('lookOpts').onclick = e => { const b = e.target.closest('button'); if (!b || (b.dataset.l === 'models') === MA.look.models) return; MA.setLook(b.dataset.l === 'models'); save(); const u = new URL(location.href); u.searchParams.delete('look'); location.href = u.href; };
    $('sndOpts').onclick = e => { const b = e.target.closest('button'); if (!b) return; setSound(b.dataset.s === '1'); G.sound = snd.on; $('sndBtn').textContent = snd.on ? 'Sound on' : 'Sound off'; save(); renderPhone(); };
  } else if (p.tab === 'log') {
    const sec = (title, arr, pre) => { const got = arr.filter(x => G.log[pre + x.id]).length;
      return `<h3>${title} <small>${got}/${arr.length}</small></h3><div class="lg">` + arr.map(x => { const id = pre + x.id, k = G.log[id]; return `<div class="${k ? '' : 'unk'}">${ico(id)}${k ? `${esc(x.name)}${G.museum.d[id] ? ' ✓' : ''}<br><small>${x.price.toLocaleString()}</small>` : `???<br><small>${pre === 'fish:' ? x.where + (x.high ? ', high up' : '') : pre === 'bug:' ? (x.h[1] - x.h[0] === 24 ? 'any time' : x.h[0] > x.h[1] ? 'night' : 'day') : 'buried'}${x.s ? '<br>' + x.s.join(', ') : ''}</small>`}</div>`; }).join('') + '</div>'; };
    $('pBody').innerHTML = '<div class="log">' + (G.museum.met ? '<p class="sub">✓ means it’s on show in Hoot’s museum.</p>' : '') + sec('Fish', FISH, 'fish:') + sec('Bugs', LOGBUGS(), 'bug:') + sec('Fossils', FOSSILS, 'fossil:') + '</div>';
  } else {
    ensureTasks();
    const evs = EV.map(e => `<div class="task"><b><span>${esc(e.name)}</span></b><small>${esc(e.desc)}</small></div>`).join('') || '<p class="sub">No special events today.</p>';
    const tk = G.state < S.FREE ? '<p class="sub">Maple will put up a notice board once you’ve settled in.</p>' : G.tasks.map(t => `<div class="task${t.done ? ' done' : ''}"><b><span>${esc(t.t)}</span><span>${t.done ? 'Done!' : '+' + t.rw}</span></b><div class="bar"><i style="width:${t.p / t.n * 100}%"></i></div><small>${t.k === 'sell' ? t.p.toLocaleString() : t.p} / ${t.k === 'sell' ? t.n.toLocaleString() : t.n}</small></div>`).join('');
    const hm = G.tent && G.state >= S.FREE ? `<h3>Home and museum</h3><p class="sub">Home rating: ${'★'.repeat(homeRating())}${'☆'.repeat(5 - homeRating())}${G.museum.met ? ` · Museum donations: ${G.museum.n}` : ''}</p>` : '';
    $('pBody').innerHTML = `<div class="log"><h3>${SEASON_NAME(season)} on ${esc(G.island)}</h3>${evs}<h3>Daily tasks</h3>${tk}${hm}</div>`;
  }
}

/* ======================= input ======================= */
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; keys[e.code] = true;
  if (['Space', 'Enter', 'KeyE'].includes(e.code)) { if (D.on && D.choice) return; if (panel) return; e.preventDefault(); act(); }
  if (e.code === 'Escape') { if (panel) closePanel(); else if (PL) stopPlacing(); $('toolPick').hidden = true; }
  if (!playing || D.on || busy) return;
  if (e.code === 'KeyI' || e.code === 'KeyB') panel && panel.type === 'bag' ? closePanel() : !panel && openPanel('bag');
  if (e.code === 'KeyM') panel && panel.type === 'phone' ? closePanel() : !panel && openPanel('phone', { tab: 'map' });
  if (e.code === 'KeyL' && !panel) openPanel('phone', { tab: 'log' });
  if (e.code === 'KeyQ' && !panel && !PL) cycleTool();
  if (e.code === 'KeyR' && PL) PL.rot += Math.PI / 2;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const cv = $('c');
cv.addEventListener('pointerdown', e => { $('toolPick').hidden = true; if (D.on) { advance(); return; } if (joy.id !== null || e.clientX > innerWidth * 0.62) return;
  joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; const s = $('stick'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.hidden = false; $('knob').style.transform = ''; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (e.pointerId !== joy.id) return; let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const l = Math.hypot(dx, dy), mx = 50; if (l > mx) { dx *= mx / l; dy *= mx / l; } joy.x = dx / mx; joy.y = dy / mx; joy.mag = Math.min(1, l / mx); $('knob').style.transform = `translate(${dx}px,${dy}px)`; });
const endJoy = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = joy.mag = 0; $('stick').hidden = true; };
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
$('actBtn').addEventListener('pointerdown', e => { e.preventDefault(); act(); });
$('actBtn').addEventListener('click', e => { if (e.detail === 0) act(); });
$('bagBtn').onclick = () => { if (!locked() && !PL) { $('bagBtn').classList.remove('ping'); openPanel('bag'); } };
$('toolBtn').onclick = () => { if (!locked() && !PL) { $('toolBtn').classList.remove('ping'); openToolPick(); } };
$('phoneBtn').onclick = () => { if (!locked() && !PL) openPanel('phone'); };
$('cancelBtn').onclick = () => stopPlacing(); $('turnBtn').onclick = () => { if (PL) PL.rot += Math.PI / 2; };
$('sndBtn').onclick = () => { setSound(!snd.on); if (G) G.sound = snd.on; $('sndBtn').textContent = snd.on ? 'Sound on' : 'Sound off'; save(); };

/* ======================= sky, weather ======================= */
const SKY = [[0, '#1d2b52', 0.25, 0.55], [5, '#2c3b6e', 0.3, 0.6], [6.5, '#f7b38f', 1.2, 1], [8, '#8fd3f4', 2.2, 1.3], [17, '#8fd3f4', 2.2, 1.3], [18.6, '#f4a36c', 1.3, 1.05], [20, '#3d4580', 0.45, 0.7], [22, '#1d2b52', 0.25, 0.55], [24, '#1d2b52', 0.25, 0.55]];
const cA = new THREE.Color(), cB = new THREE.Color(), GREY = new THREE.Color('#8794a8'); let night = 0, lastMin = -1;
const WX = { sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ffc93c"/><g stroke="#ffc93c" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></g></svg>', moon: '<svg viewBox="0 0 24 24"><path d="M15 3a9 9 0 1 0 6 13A7 7 0 0 1 15 3z" fill="#9aa8d8"/></svg>', cloud: '<svg viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11 1 3.5 3.5 0 0 0 1 7z" fill="#b7c3d1"/></svg>', snow: '<svg viewBox="0 0 24 24"><path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11 1 3.5 3.5 0 0 0 1 7z" fill="#b7c3d1"/><g fill="#ffffff" stroke="#9fb2c4" stroke-width=".8"><circle cx="8" cy="19" r="1.6"/><circle cx="12" cy="21" r="1.6"/><circle cx="16" cy="19" r="1.6"/></g></svg>', rain: '<svg viewBox="0 0 24 24"><path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11 1 3.5 3.5 0 0 0 1 7z" fill="#8f9db0"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3" stroke="#3fb8d0" stroke-width="2" stroke-linecap="round"/></svg>' };
const SEASON_NAME = x => x[0].toUpperCase() + x.slice(1);
const weatherFor = d => { const h = hash(G ? G.seed : 1, d, 'wx') % 100; return h < 62 ? 'sun' : h < 85 ? 'cloud' : 'rain'; };
const RAIN_N = 450, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RAIN_N * 6); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#d6e6f5', transparent: true, opacity: 0.55, fog: false })); rain.frustumCulled = false; scene.add(rain); rain.visible = false;
const rainSeed = new Float32Array(RAIN_N * 3); for (let i = 0; i < RAIN_N; i++) { rainSeed[i * 3] = Math.random(); rainSeed[i * 3 + 1] = Math.random(); rainSeed[i * 3 + 2] = Math.random(); }
const SNOW_N = 450, snowGeo = new THREE.BufferGeometry(), snowPos = new Float32Array(SNOW_N * 3); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 3, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, depthWrite: false })); snow.frustumCulled = false; scene.add(snow); snow.visible = false;
const starGeo = new THREE.BufferGeometry(), starPos = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, e = 0.25 + Math.random() * 1.2; starPos.push(Math.cos(a) * Math.cos(e) * 140, Math.sin(e) * 140, Math.sin(a) * Math.cos(e) * 140); }
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); stars.frustumCulled = false; scene.add(stars);
function updSky(t) {
  const d = now(), h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; let i = 0; while (SKY[i + 1][0] <= h) i++;
  const a = SKY[i], b = SKY[i + 1], k = (h - a[0]) / (b[0] - a[0]);
  weather = playing ? weatherFor(dayNum()) : 'sun'; if (weather === 'rain' && season === 'winter') weather = 'snow'; const wk = weather === 'rain' ? 0.5 : weather === 'cloud' || weather === 'snow' ? 0.28 : 0;
  cA.set(a[1]); cB.set(b[1]); scene.background.copy(cA).lerp(cB, k).lerp(GREY.clone().multiplyScalar(0.4 + 0.6 * (a[2] + (b[2] - a[2]) * k) / 2.2), wk); scene.fog.color.copy(scene.background);
  scene.fog.near = weather === 'rain' ? 22 : 34; scene.fog.far = weather === 'rain' ? 62 : 82;
  const si = a[2] + (b[2] - a[2]) * k; sun.intensity = si * (1 - wk * 0.6); hemi.intensity = (a[3] + (b[3] - a[3]) * k) * (1 - wk * 0.25); night = 1 - Math.min(1, (si - 0.25) / 1.6);
  sun.color.set(night > 0.6 ? '#a9b8ff' : '#fff1d6'); hemi.groundColor.set(night > 0.6 ? '#3a4a6a' : '#7a9a5a');
  stars.material.opacity = Math.max(0, night - 0.4) * 1.4 * (weather === 'rain' ? 0 : weather === 'cloud' ? 0.4 : 1); stars.position.set(camera.position.x, 0, camera.position.z);
  rain.visible = weather === 'rain' && playing; setRain(rain.visible ? 1 : 0); snow.visible = weather === 'snow' && playing;
  if (snow.visible) { const c = cam.look; for (let j = 0; j < SNOW_N; j++) { const s0 = rainSeed[j * 3], s1 = rainSeed[j * 3 + 1], s2 = rainSeed[j * 3 + 2]; snowPos[j * 3] = c.x + (s0 - 0.5) * 34 + Math.sin(t * 0.8 + s2 * 9) * 0.6; snowPos[j * 3 + 1] = 13 - ((t * 1.8 + s2 * 13) % 13); snowPos[j * 3 + 2] = c.z + (s1 - 0.5) * 30 + 4; } snowGeo.attributes.position.needsUpdate = true; }
  if (rain.visible) { const c = cam.look; for (let j = 0; j < RAIN_N; j++) { const x = c.x + (rainSeed[j * 3] - 0.5) * 34, z = c.z + (rainSeed[j * 3 + 1] - 0.5) * 30 + 4, y = 14 - ((t * 16 + rainSeed[j * 3 + 2] * 14) % 14); rainPos.set([x, y, z, x + 0.06, y - 0.7, z], j * 6); } rainGeo.attributes.position.needsUpdate = true; }
  const m = d.getMinutes(); if (m !== lastMin) { lastMin = m; $('ctime').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); $('cdate').textContent = d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + SEASON_NAME(season); if (G) refreshEvents(); $('wx').innerHTML = weather === 'sun' && night > 0.6 ? WX.moon : WX[weather]; }
}

/* ======================= seasons & events ======================= */
let decor = { tree: null, pumpkins: [] }, CON = null, star = null, starT = 4, fwT = 0; const FW = [];
scene.add(camera); // fireworks and shooting stars ride along with the camera so they always sit in the visible sky band
function refreshEvents() { EV = G ? eventsOn(now(), G.seed) : []; }
function buildDecor() {
  const C = I.CAMP;
  if (ev('festive')) { const t = MD.festiveTree(); addW(t, C.x - 4.8, BASE, C.z + 4.3); cols.push({ x: C.x - 4.8, z: C.z + 4.3, r: 1.4 }); decor.tree = t; }
  if (ev('halloween')) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2, x = C.x + Math.cos(a) * 6.6, z = C.z + Math.sin(a) * 6.6; if (cols.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.5)) continue; const p = MD.pumpkin(); p.rotation.y = Math.atan2(C.x - x, C.z - z); addW(p, x, I.heightAt(x, z), z); upgrade(p, 'jackolantern'); cols.push({ x, z, r: 0.35 }); decor.pumpkins.push(p); }
}
const CONTEST = { fishcon: { host: 'pip', name: 'Fishing tourney', what: 'fish', tool: 'rod', spot: () => [1.6, I.DOCK.z0 - 1.6] }, bugcon: { host: 'clove', name: 'Bug-off', what: 'bugs', tool: 'net', spot: () => [I.CAMP.x + 6.2, I.CAMP.z + 5.4] } };
const conOpen = k => playing && G && G.villOn && ev(k) && hourNow() >= 9 && hourNow() < 18;
function hostFor(n) { for (const k in CONTEST) if (CONTEST[k].host === n.id && (conOpen(k) || (CON && CON.k === k))) return k; return null; }
function conScore(k, pts) { if (!CON || CON.k !== k || CON.t <= 0) return; CON.score += pts; CON.n++; setTimeout(() => toast(`+${pts} points`), 300); }
async function contestTalk(k, sv) {
  const c = CONTEST[k];
  if (CON && CON.k === k && CON.t > 0) { await sv(`Keep going! ${Math.ceil(CON.t)} seconds left, and ${CON.score} points so far!`); return; }
  if (CON && CON.k === k) {
    const prize = Math.round(CON.score * 1.2 / 10) * 10; await sv(`Time’s up! You caught ${CON.n} ${c.what} for ${CON.score} points!`);
    setMoney(G.money + prize); sfx.coin(); await sv(`Here’s ${prize.toLocaleString()} sand dollars as your prize!`);
    if (CON.score > (G.flags[k + 'Best'] || 0)) G.flags[k + 'Best'] = CON.score;
    if (CON.score >= 1200 && !G.flags[k + 'Trophy'] && addItem('trophy')) { G.flags[k + 'Trophy'] = 1; sfx.fanfare(); await sv('That’s champion stuff! This golden trophy is yours!'); }
    CON = null; $('con').hidden = true; return;
  }
  const ch = await sv(`Welcome to the ${c.name}! You get three minutes to catch as many ${c.what} as you can. Bigger and rarer ones score more!${G.flags[k + 'Best'] ? ` Your best is ${G.flags[k + 'Best']} points.` : ''}`, ['Let’s go!', 'Maybe later']);
  if (ch !== 0) return;
  if (!hasKind(c.tool)) { await sv(`You’ll need ${c.tool === 'rod' ? 'a fishing rod' : 'a bug net'} first!`); return; }
  if (toolKind() !== c.tool) setTool(firstOfKind(c.tool)); CON = { k, t: 180, score: 0, n: 0 }; $('con').hidden = false; sfx.fanfare(); await sv('Ready… set… GO!');
}
function updContest(dt) {
  if (!CON) return; const c = CONTEST[CON.k];
  if (CON.t > 0) { CON.t -= dt; if (CON.t <= 0) { CON.t = 0; sfx.fanfare(); const h = npcs.find(n => n.id === c.host); bubble(h, 'Time’s up! Come and see me for your score!'); } }
  const m = Math.floor(CON.t / 60), sec = Math.floor(CON.t % 60);
  $('con').textContent = CON.t > 0 ? `${c.name} · ${m}:${String(sec).padStart(2, '0')} · ${CON.score} pts` : `${c.name} · finished! See ${c.host === 'pip' ? 'Pip' : 'Clove'}`;
}
function launchFW() {
  const n = 90, pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), x = R2(-14, 14), y0 = -2, z = -R2(38, 46);
  for (let i = 0; i < n; i++) pos.set([x, y0, z], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: new THREE.Color().setHSL(Math.random(), 0.85, 0.62), size: 3, sizeAttenuation: false, transparent: true, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; camera.add(p); FW.push({ p, g, pos, vel, n, y: y0, top: R2(9, 12.5), t: 0, boom: false }); sfx.whistle();
}
function updFW(dt) {
  const h = hourNow(), on = playing && ((ev('newyear') && (h >= 18 || h < 3)) || (ev('fireworks') && h >= 19));
  if (on) { fwT -= dt; if (fwT <= 0) { fwT = R2(0.8, 2); launchFW(); } }
  for (let i = FW.length - 1; i >= 0; i--) {
    const f = FW[i]; f.t += dt;
    if (!f.boom) { f.y += dt * 9; for (let k = 0; k < f.n; k++) f.pos[k * 3 + 1] = f.y; if (f.y >= f.top) { f.boom = true; f.t = 0; f.p.material.size = 4.5; for (let k = 0; k < f.n; k++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), sp = R2(2.4, 3.4); f.vel.set([Math.cos(a) * r * sp, u * sp, Math.sin(a) * r * sp * 0.4], k * 3); } sfx.boom(); } }
    else { for (let k = 0; k < f.n; k++) { f.vel[k * 3 + 1] -= 1.6 * dt; f.pos[k * 3] += f.vel[k * 3] * dt; f.pos[k * 3 + 1] += f.vel[k * 3 + 1] * dt; f.pos[k * 3 + 2] += f.vel[k * 3 + 2] * dt; } f.p.material.opacity = Math.max(0, 1 - f.t / 2.4);
      if (f.t > 2.5) { camera.remove(f.p); f.g.dispose(); f.p.material.dispose(); FW.splice(i, 1); continue; } }
    f.g.attributes.position.needsUpdate = true;
  }
}
function updStar(dt) {
  const h = hourNow(), on = playing && ev('meteor') && (h >= 19 || h < 4) && weather !== 'rain' && weather !== 'snow';
  if (star) {
    star.t += dt; const k = star.t / 1.3, hx = star.x + star.dx * k * 34, hy = star.y - k * 7, tx = hx - star.dx * 6, ty = hy + 1.3;
    star.l.geometry.attributes.position.array.set([hx, hy, -80, tx, ty, -80]); star.l.geometry.attributes.position.needsUpdate = true; star.l.material.opacity = Math.min(1, Math.sin(Math.min(1, k) * Math.PI) * 1.6);
    if (k >= 1) { camera.remove(star.l); star.l.geometry.dispose(); star = null; starT = R2(4, 10); }
    return;
  }
  if (!on) return; starT -= dt; if (starT > 0) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -80, 0, 0, -80], 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#fff6c8', transparent: true, fog: false, depthTest: false })); l.frustumCulled = false; l.renderOrder = 5; camera.add(l);
  const dx = Math.random() < 0.5 ? 1 : -1; star = { l, x: -dx * R2(6, 22), y: R2(22, 26), dx, t: 0, wished: false };
  if (!G.flags.wishHint) { G.flags.wishHint = 1; bubble(maple, 'A shooting star! Quick, make a wish!'); }
}
function updEvents(dt, t) {
  if (decor.tree) for (const l of decor.tree.userData.lights) l.visible = ((Math.floor(t * 2) + l.userData.blink) % 3) !== 0;
  updFW(dt); updStar(dt); updContest(dt);
}
function updHosts() {
  for (const n of npcs) {
    const k = hostFor(n); if (!k) { if (n.base) n.home = n.base; n.hosting = false; continue; }
    const [hx, hz] = CONTEST[k].spot(); n.home = { x: hx, z: hz }; n.hosting = true; const P = n.g.position, far = Math.hypot(P.x - hx, P.z - hz);
    if (far > 1.5 && !n.talking && !n.walk) { if (Math.hypot(player.position.x - hx, player.position.z - hz) > 22 && Math.hypot(player.position.x - P.x, player.position.z - P.z) > 22) P.set(hx, I.heightAt(hx, hz), hz); else n.walk = { x: hx, z: hz, sp: 2.4 }; }
  }
}

/* ======================= per-frame ======================= */
function resolve(x, z) {
  if (inside) { for (const c of inside.cols) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + 0.28; if (c.r > 0 && d < m && d > 0.0001) { x = c.x + dx / d * m; z = c.z + dz / d * m; } } return [x, z]; }
  for (const c of cols) { if (Math.abs(x - c.x) > 3 || Math.abs(z - c.z) > 3) continue; const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + 0.28; if (d < m && d > 0.0001) { x = c.x + dx / d * m; z = c.z + dz / d * m; } }
  for (const n of npcs) { const p = n.g.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.7 && d > 0.0001) { x = p.x + dx / d * 0.7; z = p.z + dz / d * 0.7; } }
  return [x, z];
}
function updPlayer(dt, t) {
  const P = player.position, E = ENV(); let mx = 0, mz = 0;
  if (!locked()) { if (keys.KeyW || keys.ArrowUp) mz -= 1; if (keys.KeyS || keys.ArrowDown) mz += 1; if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1; mx += joy.x; mz += joy.y; }
  let len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; len = 1; }
  const run = keys.ShiftLeft || keys.ShiftRight || joy.mag > 0.95, sp = (run ? 6.2 : 3.4) * len; pSpeed = 0;
  if (len > 0.08) {
    if (F.st !== 'idle') endFish(F.st === 'bite' || F.st === 'nibble' ? 'It got away…' : null);
    const ox = P.x, oz = P.z, nx = P.x + mx * sp * dt, nz = P.z + mz * sp * dt; const [x, z] = resolve(nx, nz);
    if (E.walkable(x, z)) { P.x = x; P.z = z; } else if (E.walkable(nx, P.z)) P.x = nx; else if (E.walkable(P.x, nz)) P.z = nz;
    pSpeed = Math.hypot(P.x - ox, P.z - oz) / dt; player.userData.face = Math.atan2(mx, mz); moved += sp * dt;
  }
  if (player.userData.face != null) player.rotation.y = lerpAng(player.rotation.y, player.userData.face, 1 - Math.exp(-14 * dt));
  if (inBoat) { P.copy(boat.position); P.y += 0.32; P.z += 0.5; } else if (!jumping) P.y += (E.heightAt(P.x, P.z) - P.y) * Math.min(1, dt * 14);
  MD.animChar(player, len > 0.08 ? sp : 0, dt, t); pShadow.position.set(P.x, E.heightAt(P.x, P.z) + 0.03, P.z);
  if (PM && PM.mixer) { PM.mixer.update(dt); if (!PM.busy) PM.play(len > 0.08 && !jumping ? 'walk' : 'idle', 0.15); if (PM.acts.walk) PM.acts.walk.timeScale = run ? 1.7 : 1; } pShadow.visible = !inBoat && player.visible;
}
function updWorld(dt, t) {
  const P = player.position, C = cam.look, CR = cam.mode === 'title' ? 56 : 44, near = (x, z) => Math.abs(x - C.x) < CR && Math.abs(z - C.z) < CR;
  for (const r of rocks) { r.m.visible = near(r.x, r.z); if (r.shake > 0) { r.shake -= dt; r.m.position.x = r.x + Math.sin(t * 60) * 0.05 * (r.shake / 0.3); } }
  for (const p of pickups) { p.m.visible = near(p.x, p.z); if (p.vy !== null) { p.vy -= 20 * dt; p.y += p.vy * dt; if (p.y <= p.gy) { p.y = p.gy; if (p.vy < -3) p.vy *= -0.3; else p.vy = null; } p.m.position.y = p.y; p.m.rotation.y += dt * 6; } }
  for (const o of furnObjs) o.m.visible = near(o.x, o.z);
  for (const tr of trees) {
    tr.g.visible = near(tr.x, tr.z); if (!tr.g.visible) continue;
    const dz = tr.z - P.z, dx = Math.abs(tr.x - P.x), occ = playing && dz > 0.3 && dz < 6.5 && dx < 1.5 + dz * 0.12 && tr.g.position.y >= P.y - 0.5;
    if (occ !== !!tr.faded) { tr.faded = occ; tr.g.traverse(o => { if (!o.isMesh) return; if (occ) { o.userData.m0 = o.material; o.material = MT(o.material); } else if (o.userData.m0) o.material = o.userData.m0; }); }
    if (tr.shake > 0) { tr.shake = Math.max(0, tr.shake - dt); tr.can.rotation.z = Math.sin(t * 46) * 0.09 * (tr.shake / 0.7); tr.can.rotation.x = Math.cos(t * 39) * 0.05 * (tr.shake / 0.7); }
  }
  if (camp.f1) { camp.f1.scale.set(1, 0.85 + Math.sin(t * 13) * 0.12 + Math.sin(t * 7.3) * 0.08, 1); camp.f2.scale.y = 0.9 + Math.sin(t * 17) * 0.15; camp.light.intensity = (0.6 + night * 5) * (0.9 + Math.sin(t * 11) * 0.1); }
  for (const f of flames) f.scale.y = 0.85 + Math.sin(t * 13 + f.id) * 0.15;
  for (const f of foam) { f.scale.setScalar(0.9 + Math.sin(t * 4 + f.userData.foam * 2) * 0.15); }
  boat.rotation.z = Math.sin(t * 1.4) * 0.04; boat.position.y = -0.05 + Math.sin(t * 1.8) * 0.04;
}
let spawnT = 0;
function updSpawns(dt) {
  if (!playing || G.state < S.FISH) return; spawnT -= dt; if (spawnT > 0) return; spawnT = 0.8;
  const P = player.position, ns = shadows.filter(s => Math.hypot(s.x - P.x, s.z - P.z) < 30).length, nb = bugs.length;
  if (ns < (weather === 'rain' ? 12 : 9)) spawnShadow();
  if (G.state >= S.BUG || G.state === S.FISH) if (nb < (weather === 'rain' ? 3 : 7)) spawnBug();
}
function updCamera(dt, t) {
  const portrait = innerWidth / innerHeight < 0.85 ? 1.3 : 1;
  if (panel && (panel.type === 'wardrobe' || (panel.type === 'phone' && panel.tab === 'wardrobe')) && playing) { const P = player.position, f = player.userData.face ?? player.rotation.y; cam.goalPos.set(P.x + Math.sin(f) * 4.6, P.y + 1.2, P.z + Math.cos(f) * 4.6); cam.goalLook.set(P.x, P.y + 0.05, P.z); }
  else if (cam.mode === 'inside') { const P = player.position, z = portrait; if (inside.kind === 'home') { cam.goalPos.set(P.x * 0.55, 5.6 * z + inside.d * 0.25, inside.d / 2 + 3.6 * z); cam.goalLook.set(P.x * 0.7, 0.6, P.z * 0.55 - 0.6); } else { cam.goalPos.set(P.x, 7.2 * z, P.z + 7.4 * z); cam.goalLook.set(P.x, 0.8, P.z - 3); } }
  else if (cam.mode === 'title') { const a = t * 0.05, cx = I ? I.CAMP.x : 0, cz = I ? I.CAMP.z - 16 : 0; cam.goalPos.set(cx + Math.sin(a) * 52, 30, cz + Math.cos(a) * 52); cam.goalLook.set(cx, 0, cz); cam.pos.copy(cam.goalPos); cam.look.copy(cam.goalLook); }
  else if (cam.mode === 'intro') { const f = inBoat ? boat.position : player.position, mp = maple.g.position; cam.goalPos.set(f.x + 5, f.y + 5.5, f.z + 9); cam.goalLook.set((f.x + mp.x) / 2, 0.6, (f.z + mp.z) / 2 + (inBoat ? 2 : 0)); }
  else { const P = player.position, z = (D.on ? 0.78 : 1) * portrait; cam.goalPos.set(P.x, P.y + 8.2 * z, P.z + 10.5 * z); cam.goalLook.set(P.x, P.y + 0.6, P.z - 1.2); }
  const k = cam.mode === 'title' ? 1 : 1 - Math.exp(-4 * dt); cam.pos.lerp(cam.goalPos, k); cam.look.lerp(cam.goalLook, k); camera.position.copy(cam.pos); camera.lookAt(cam.look);
}
function updHint(dt) {
  const h = $('hint');
  if (playing && G.state === S.FOLLOW && !busy && moved < 2) { idleT += dt; if (idleT > 2.5 && h.hidden) { h.textContent = isTouch ? 'Drag on the left side of the screen to walk' : 'Walk with WASD or the arrow keys · Shift to run'; h.hidden = false; } }
  else if (playing && G.state === S.FISH && !G.flags.toolHint && !curTool() && !busy && !D.on) { h.textContent = isTouch ? 'Tap the tool button (next to your bag) to hold your rod' : 'Press Q to hold your rod'; h.hidden = false; }
  else if (!h.hidden) h.hidden = true;
  if (curTool()) G && (G.flags.toolHint = 1);
  if (playing && G.state === S.FOLLOW && !busy && !G.flags.mapleWalking && Math.hypot(player.position.x - I.CAMP.x, player.position.z - I.CAMP.z) < 3.9) atCampfire();
}

/* ======================= picker / start ======================= */
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
function useIsland(seed) { I = genIsland(seed); buildWorld(); maple = makeNPC(MAPLE, mapleSpot().x, mapleSpot().z); maple.name = 'Maple'; maple.color = '#e8834f'; }
document.querySelectorAll('#hemi button').forEach(b => b.onclick = () => { if (pickHemi === b.dataset.h) return; pickHemi = b.dataset.h; document.querySelectorAll('#hemi button').forEach(x => x.classList.toggle('on', x === b)); useIsland(I.seed); showPick(); });
function showPick() {
  $('title').hidden = true; $('pick').hidden = false;
  const s = I.stats, ch = [`Native fruit: ${I.fruit.name}`, `${s.falls || 'No'} waterfall${s.falls === 1 ? '' : 's'}`, `${s.ponds} pond${s.ponds === 1 ? '' : 's'}`, `${s.bridges} bridge${s.bridges === 1 ? '' : 's'}`, s.high ? 'Three cliff levels' : 'Two cliff levels', `${s.ramps} slopes`, `${SEASON_NAME(season)} right now`];
  $('pickStats').innerHTML = ch.map(c => `<span>${esc(c)}</span>`).join(''); $('pickName').value = I.name;
  drawMap($('pickMap'), I, [{ x: I.CAMP.x, z: I.CAMP.z, col: '#e8834f', label: 'Camp' }]);
}
$('rerollBtn').onclick = () => { $('rerollBtn').disabled = true; $('rerollBtn').textContent = 'Shaping…'; setTimeout(() => { useIsland((Math.random() * 2 ** 31) >>> 0); showPick(); $('rerollBtn').disabled = false; $('rerollBtn').textContent = 'Another island'; }, 30); };
$('liveBtn').onclick = () => {
  initAudio(); G = fresh(I.seed); G.hemi = pickHemi; G.island = ($('pickName').value.trim() || I.name).replace(/[<>{}]/g, '').slice(0, 18); G.sound = snd.on; D.vars.island = G.island; D.vars.fruit = I.fruit.name.toLowerCase();
  world.userData.used = 1; $('pick').hidden = true; G.px = 0; G.pz = I.DOCK.z1 - 1; restoreWorld(); begin(); intro();
};
function begin() { applyLook(); player.visible = true; $('title').hidden = true; $('hud').hidden = false; playing = true; setMoney(G.money); setTool(curTool()); $('sndBtn').textContent = snd.on ? 'Sound on' : 'Sound off'; updateNote(); }
musicState.get = () => ({ hour: hourNow(), day: dayNum(), season, weather, indoor: !!inside, on: snd.on });
let saved = loadSave();
$('lookBtn').textContent = MA.look.models ? 'Look: 3D models' : 'Look: classic shapes';
$('lookBtn').onclick = () => { MA.setLook(!MA.look.models); const u = new URL(location.href); u.searchParams.delete('look'); location.href = u.href; };
$('newBtn').onclick = () => {
  if (saved && !$('newBtn').dataset.sure) { $('newBtn').dataset.sure = 1; $('newBtn').textContent = 'Start over? Tap again'; return; }
  initAudio(); showPick();
};
$('contBtn').onclick = () => {
  initAudio(); G = Object.assign(fresh(saved.seed), saved); setSound(G.sound !== false);
  if (!I || I.seed !== G.seed || world.userData.used || G.built.br.length || G.built.rp.length) useIsland(G.seed); world.userData.used = 1; D.vars.name = G.name; D.vars.island = G.island; D.vars.fruit = I.fruit.name.toLowerCase();
  if (G.state < S.FOLLOW) { G.state = S.FOLLOW; }
  let x = G.px, z = G.pz; if (!I.walkable(x, z)) { x = mapleSpot().x; z = mapleSpot().z + 2.5; }
  player.position.set(x, I.heightAt(x, z), z); restoreWorld();
  U.curve.value = 0.0035; cam.mode = 'follow'; begin();
  setTimeout(() => bubble(maple, G.name ? `Welcome back, ${G.name}!` : 'Welcome back!'), 900);
  setTimeout(() => { if (G.flags.starNews) { G.flags.starNews = 0; bubble(maple, 'Star fragments washed up on the beach after last night’s wishes!', 6000); } else if (EV.length && G.state >= S.FREE) bubble(maple, `${EV[0].name}! ${EV[0].desc}`, 6500); }, 5600);
};
setInterval(() => { if (playing && !busy) save(); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) save(); });

/* ======================= boot ======================= */
setTimeout(() => {
  useIsland(saved ? saved.seed : (Math.random() * 2 ** 31) >>> 0);
  $('newBtn').disabled = false; $('newBtn').textContent = saved ? 'New island' : 'Start your island life';
  if (saved) { $('contBtn').hidden = false; $('contBtn').textContent = `Continue on ${saved.island || 'your island'}`; }
}, 30);
let last = performance.now(), T = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min(0.05 * TEST.speed, (now - last) / 1000 * TEST.speed); last = now; T += dt; U.time.value = T;
  updTweens(dt); updSky(T);
  if (I && inside) { updPlayer(dt, T); updInside(dt, T); updPlacing(); updCamera(dt, T); updAct(); updHint(dt); }
  else if (I) { updPlayer(dt, T); updNPCs(dt, T); updWorld(dt, T); updFishing(dt); updHeld(dt); updShadows(dt); updBugs(dt, T, pSpeed); updSpawns(dt); updEvents(dt, T); updHosts(); updPlacing(); updCamera(dt, T); updAct(); updBubble(); updHint(dt); }
  updDlg(dt); renderer.render(inside ? inside.scene : scene, camera);
});
window.__game = { MA, get held() { return held; }, get EV() { return EV; }, get CON() { return CON; }, set CON(v) { CON = v; }, get star() { return star; }, get season() { return season; }, TEST, startPlacing, placeSpot, confirmPlace, talkMaple, swingNet, cast, castSpot, useIsland, get G() { return G; }, get I() { return I; }, player, get maple() { return maple; }, trees: () => trees, rocks: () => rocks, pickups: () => pickups, bugs: () => bugs, shadows: () => shadows, digSpots: () => digSpots, npcs: () => npcs, S, act, openPanel, closePanel, setTool, addItem, setPos: (x, z) => player.position.set(x, I.heightAt(x, z), z), get F() { return F; }, cliffCheck, findTarget, get panel() { return panel; } };

Object.defineProperties(window.__game, Object.getOwnPropertyDescriptors({ get inside() { return inside; }, enterInterior, exitInterior, rebuildAll, donate, applyLook, get PM() { return PM; }, startPaths, layPath, bridgeSpot, inclineSpot, dailyNeighbours, afterRest, moveOut, setupMuseum, openPanel, closePanel, residents, get museumObj() { return museumObj; }, get hoot() { return hoot; }, homeRating, applyDecor, npcs: () => npcs, cols: () => cols, act, findTarget, get panel() { return panel; } }));
