// Island Life — loads the real 3D models (GLB, converted from Quaternius' CC0 Ultimate Fish pack) on demand
import { THREE, bend } from './core.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader(), cache = {};
// Look switch: "models" (default) or "classic" placeholder shapes. ?look=classic in the URL overrides the saved choice.
const LOOK_KEY = 'islandlife.look';
export const look = { models: (() => { const q = new URLSearchParams(location.search).get('look'); if (q) return q !== 'classic'; try { return localStorage.getItem(LOOK_KEY) !== 'classic'; } catch (e) { return true; } })() };
export function setLook(models) { try { localStorage.setItem(LOOK_KEY, models ? 'models' : 'classic'); } catch (e) { } }
const BASE_URL = new URL('../assets/models/', import.meta.url).href;

// Load once, swap the materials for curved-world Lambert ones (same colours), then hand out clones.
export function load(name) {
  if (!look.models) return Promise.reject(new Error('classic look'));
  if (!cache[name]) cache[name] = new Promise((res, rej) => loader.load(BASE_URL + name + '.glb', g => {
    const mats = new Map();
    g.scene.traverse(o => {
      if (!o.isMesh) return; o.frustumCulled = false;
      const conv = m => { if (!mats.has(m)) { const nm = bend(new THREE.MeshLambertMaterial({ color: m.color.clone(), map: m.map || null, flatShading: !m.map })); nm.name = m.name; nm.userData.n = m.name; mats.set(m, nm); } return mats.get(m); };
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    });
    // Drop bone translation so the fish wiggles in place (the pack's clips bounce it around).
    g.animations = g.animations.map(c => { const k = c.clone(); k.tracks = k.tracks.filter(t => !t.name.endsWith('.position')); return k; });
    res(g);
  }, undefined, rej));
  return cache[name];
}
export async function instance(name, raw = false) {
  const g = await load(name), inner = SkeletonUtils.clone(g.scene); inner.traverse(o => o.frustumCulled = false);
  let obj = inner;
  if (g.animations.length && !raw) {
    // Skinned fish: measure the real (skinned) shape, then centre it and scale it to 1 unit long inside a wrapper.
    obj = new THREE.Group(); obj.add(inner); obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(inner, true), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const holder = new THREE.Group(); holder.scale.setScalar(1 / Math.max(sz.x, sz.y, sz.z)); inner.position.sub(c); holder.add(inner); obj = holder;
  }
  let mixer = null; if (g.animations.length) mixer = new THREE.AnimationMixer(inner);
  const play = clip => { if (!mixer) return; const a = g.animations.find(x => x.name === clip); if (a) { mixer.stopAllAction(); mixer.clipAction(a).play(); } };
  const wrap = new THREE.Group(); wrap.add(obj);
  return { obj: wrap, mixer, play };
}
export const preload = names => names.forEach(n => load(n).catch(() => { }));

// A static model scaled to a target height (h) or footprint width (w), sitting on y = 0. userData.fp = footprint radius.
const fitCache = {};
export async function fitted(name, fit = { h: 1 }) {
  const { obj } = await instance(name);
  if (!fitCache[name]) { const b = new THREE.Box3().setFromObject(obj); fitCache[name] = { min: b.min.clone(), size: b.getSize(new THREE.Vector3()), c: b.getCenter(new THREE.Vector3()) }; }
  const { min, size, c } = fitCache[name], k = fit.h ? fit.h / size.y : fit.w / Math.max(size.x, size.z);
  obj.scale.setScalar(k); obj.position.set(-c.x * k, -min.y * k, -c.z * k);
  const g = new THREE.Group(); g.add(obj); g.userData.fp = Math.max(size.x, size.z) * k / 2; return g;
}

/* ---------- textures, trees and characters ---------- */
const TEX_URL = new URL('../assets/textures/', import.meta.url).href, texCache = {}, texLoader = new THREE.TextureLoader();
export function tex(name) { if (!texCache[name]) { const t = texLoader.load(TEX_URL + name); t.colorSpace = THREE.SRGBColorSpace; texCache[name] = t; } return texCache[name]; }
const LEAF = { spring: 'leaves_pink.png', summer: 'leaves_green.png', autumn: 'leaves_orange.png', winter: 'leaves_light.png' };
const leafMats = {}, barkMat = {};
function leafMat(season, alt) {
  const k = season + (alt ? 'b' : '');
  if (!leafMats[k]) {
    const file = season === 'autumn' && alt ? 'leaves_red.png' : season === 'spring' && alt ? 'leaves_green.png' : LEAF[season];
    leafMats[k] = bend(new THREE.MeshLambertMaterial({ map: tex(file), alphaTest: 0.45, side: THREE.DoubleSide, color: season === 'winter' ? '#eef6fa' : '#ffffff' }));
  }
  return leafMats[k];
}
// Textured tree in the season's leaves (autumn mixes orange and red; spring mixes blossom and green).
export async function tree(variant, season, alt, height = 3.1) {
  const g = await fitted('tree/Tree_' + variant, { h: height });
  g.traverse(o => { if (!o.isMesh) return; const conv = m => /Leaves/i.test(m.name || '') ? leafMat(season, alt) : (barkMat.b || (barkMat.b = bend(new THREE.MeshLambertMaterial({ map: tex('tree_bark.jpg') })))); o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
  return g;
}
// Character: an outfit model scaled to `height`, with skin / hair / shirt / pants recoloured, and an animation helper.
export async function character(name, colours = {}, height = 1.35) {
  const g = await load(name);
  const inst = await instance(name, true); const obj = inst.obj;
  obj.traverse(o => { if (!o.isMesh) return; const conv = m => { const c = bend(m.clone()); const n = (m.userData.n || '').toLowerCase(); if (colours[n]) c.color.set(colours[n]); return c; }; o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
  obj.updateMatrixWorld(true); obj.traverse(o => { if (o.isSkinnedMesh) o.skeleton.update(); });
  const box = new THREE.Box3().setFromObject(obj, true), h = box.max.y - box.min.y; obj.scale.setScalar(height / h); obj.position.y = -box.min.y * height / h;
  const g2 = new THREE.Group(); g2.add(obj);
  let hand = null; obj.traverse(o => { if (o.isBone && /FistR$/.test(o.name)) hand = o; });
  const acts = {}; if (inst.mixer) for (const c of g.animations) acts[c.name] = inst.mixer.clipAction(c);
  let cur = null;
  const play = (n, fade = 0.2, once = false) => { const a = acts[n]; if (!a || a === cur) return a; a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once; a.enabled = true; if (cur) a.crossFadeFrom(cur, fade, false); a.play(); cur = a; return a; };
  return { obj: g2, mixer: inst.mixer, hand, play, acts };
}
