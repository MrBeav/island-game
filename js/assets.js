// Island Life — loads the real 3D models (GLB, converted from Quaternius' CC0 Ultimate Fish pack) on demand
import { THREE, bend } from './core.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const loader = new GLTFLoader(), cache = {};
const BASE_URL = new URL('../assets/models/', import.meta.url).href;

// Load once, swap the materials for curved-world Lambert ones (same colours), then hand out clones.
export function load(name) {
  if (!cache[name]) cache[name] = new Promise((res, rej) => loader.load(BASE_URL + name + '.glb', g => {
    const mats = new Map();
    g.scene.traverse(o => {
      if (!o.isMesh) return; o.frustumCulled = false;
      const conv = m => { if (!mats.has(m)) mats.set(m, bend(new THREE.MeshLambertMaterial({ color: m.color.clone(), flatShading: true }))); return mats.get(m); };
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
