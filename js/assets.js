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
      const conv = m => { if (!mats.has(m)) mats.set(m, bend(new THREE.MeshLambertMaterial({ color: m.color.clone(), map: m.map || null, flatShading: !m.map }))); return mats.get(m); };
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    });
    // Drop bone translation so the fish wiggles in place (the pack's clips bounce it around).
    g.animations = g.animations.map(c => { const k = c.clone(); k.tracks = k.tracks.filter(t => !t.name.endsWith('.position')); return k; });
    res(g);
  }, undefined, rej));
  return cache[name];
}
export async function instance(name) {
  const g = await load(name), inner = SkeletonUtils.clone(g.scene); inner.traverse(o => o.frustumCulled = false);
  let obj = inner;
  if (g.animations.length) {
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
