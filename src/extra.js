/* The see-through skeleton view and the person used for scale. */
import * as THREE from 'three';
import {Rig, build, hornGeo, shape} from './model.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const BONE = '#eee4c8', DARK = '#cfc09b';
const V = p => new THREE.Vector3(...p);

/* a simple long bone: thin shaft with knobbed ends */
function longBone(a, b, r) {
  const list = [hornGeo(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b, r, r * .9, 8, 8)];
  for (const [p, k] of [[a, 1.55], [b, 1.35]]) { const s = new THREE.SphereGeometry(r * k, 10, 8); s.deleteAttribute('uv'); s.translate(...p); list.push(s); }
  return mergeGeometries(list);
}

/* stylised, not a scientific reconstruction: vertebrae, ribs, limb bones and a skull built on the same rig */
export function skeleton(model, sp) {
  const {rig, bones} = model, L = sp.len, out = [];
  const bag = new Map();
  const put = (bone, g) => { if (!bag.has(bone)) bag.set(bone, []); bag.get(bone).push(g); };
  const spineCaps = rig.caps.filter(c => c.g === 'body' && !c.col && /^(back0|chest|neck\d|tail\d)$/.test(c.bone));
  for (const c of spineCaps) {
    const a = V(c.a), b = V(c.b), len = a.distanceTo(b), isTail = c.bone.startsWith('tail'), isNeck = c.bone.startsWith('neck');
    const n = Math.max(1, Math.min(14, Math.round(len / (L * (isTail ? .02 : .025)))));
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, p = a.clone().lerp(b, t), r = c.ra + (c.rb - c.ra) * t;
      const up = r * c.sy * (isNeck ? .25 : .45), rv = Math.max(L * .0035, Math.min(r * .24, L * .014));
      const dir = b.clone().sub(a).normalize();
      const disc = new THREE.CylinderGeometry(rv, rv, len / n * .72, 10); disc.deleteAttribute('uv');
      disc.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
      disc.translate(p.x, p.y + up, p.z); put(c.bone, disc);
      put(c.bone, hornGeo([p.x, p.y + up, p.z], [p.x - rv * .5, p.y + up + r * .28, p.z], [p.x - rv, p.y + up + r * (isNeck ? .3 : .44), p.z], rv * .55, rv * .2, 5, 6, .5));
      if (isTail && r > L * .012) put(c.bone, hornGeo([p.x, p.y + up, p.z], [p.x - rv, p.y - r * .1, p.z], [p.x - rv * 2.4, p.y - r * .45, p.z], rv * .35, rv * .12, 5, 5));
      if (isNeck) for (const s of [-1, 1]) put(c.bone, hornGeo([p.x, p.y + up, p.z + s * rv], [p.x - rv, p.y + up - r * .35, p.z + s * r * .45], [p.x - len / n * 1.1, p.y + up - r * .5, p.z + s * r * .45], rv * .3, rv * .08, 6, 5));
      const flyer = sp.m.plan === 'ptero';
      if ((c.bone === 'chest' || (c.bone === 'back0' && t > .42)) && !flyer) for (const s of [-1, 1]) {
        const w = r * c.sz * .84, h = r * c.sy * .86;
        put(c.bone, hornGeo([p.x, p.y + up, p.z + s * rv], [p.x - rv, p.y + up * .7, p.z + s * w * 1.22], [p.x - len / n * .7, p.y - h * (c.bone === 'chest' ? .72 : .52), p.z + s * w * .5], rv * .5, rv * .2, 14, 6));
      }
    }
  }
  for (const c of rig.caps) {
    if (!/^(leg|arm|fin)/.test(c.g)) continue;
    const bone = c.bone, len = V(c.a).distanceTo(V(c.b));
    if (/^shin/.test(bone) && c.ra > c.rb * 1.5 && c.sz < 1 && sp.m.plan === 'biped') continue; // calf muscle
    const r = Math.max(L * .0022, Math.min((c.ra + c.rb) * .5 * .3, len * .13));
    if (c.g.startsWith('fin')) { // finger rows inside a flipper
      for (let k = -2; k <= 2; k++) { const off = k * c.ra * .42; put(bone, longBone([c.a[0] + off, c.a[1], c.a[2]], [c.b[0] + off * .6, c.b[1], c.b[2]], L * .0026)); }
      continue;
    }
    put(bone, longBone(c.a, c.b, r));
  }
  /* shoulder blades and pelvis */
  const t = rig.torso;
  if (t) for (const s of [-1, 1]) {
    const R = t.R, z = s * R * (t.sz || .75) * .62, hy = rig.pos('hips')[1];
    put('hips', hornGeo([R * .75, hy + R * .5, z * .6], [0, hy + R * .72, z], [-R * .8, hy + R * .35, z * .7], R * .1, R * .06, 10, 8, 2.2));
    put('hips', hornGeo([0, hy + R * .2, z * .75], [R * .28, hy - R * .25, z * .5], [R * .5, hy - R * .72, z * .12], R * .09, R * .05, 10, 8));
    put('hips', hornGeo([0, hy + R * .1, z * .75], [-R * .3, hy - R * .3, z * .5], [-R * .7, hy - R * .55, z * .1], R * .08, R * .04, 10, 8));
    const c = rig.pos('neck0') || [t.x1, hy, 0];
    put('chest', hornGeo([c[0] - R * .75, c[1] + R * .28, z * .95], [c[0] - R * .2, c[1] - R * .15, z * 1.12], [c[0] - R * .02, c[1] - R * .5, z * .8], R * .05, R * .1, 10, 8, 2));
  }
  const mat = new THREE.MeshStandardMaterial({color: BONE, roughness: .6});
  const make = (g, bone) => {
    for (const x of g) { if (x.attributes.uv) x.deleteAttribute('uv'); }
    const m = new THREE.Mesh(mergeGeometries(g), mat), p = rig.pos(bone);
    m.position.set(-p[0], -p[1], -p[2]); m.castShadow = true; bones[bone].add(m); out.push(m);
  };
  for (const [bone, g] of bag) make(g, bone);
  /* skull: the head shape, slimmed, with eye socket and openings cut through */
  const caps = rig.caps.filter(c => c.g === 'head');
  if (caps.length) {
    const x0 = Math.min(...caps.map(c => c.a[0])), x1 = Math.max(...caps.map(c => c.b[0])), hl = x1 - x0;
    const skull = caps.map(c => ({...c, ra: c.ra * .8, rb: c.rb * .8, sz: c.sz * .95}));
    const eye = rig.hots.eye.pos, er = Math.max(...caps.map(c => c.ra)) * .34;
    const hole = (x, y, r) => skull.push({a: [x, y, -hl], b: [x, y, hl], ra: r, rb: r, bone: 'head', g: 'head', sy: 1, sz: 1, sub: true});
    hole(eye[0], eye[1], er);
    if (sp.m.plan === 'biped' || sp.m.plan === 'ptero') { hole(eye[0] + er * 2.2, eye[1] - er * .55, er * .72); hole(eye[0] - er * 1.9, eye[1] - er * .25, er * .62); }
    const jaw = rig.caps.filter(c => c.g === 'jaw' && c.col !== '#8e3f42').map(c => ({...c, ra: c.ra * .72, rb: c.rb * .72, sz: c.sz * .9}));
    for (const [list, bone, color] of [[skull, 'head', BONE], [jaw, 'jaw', DARK]]) {
      if (!list.length) continue;
      const g = shape(list, hl / 80), p = rig.pos(bone);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color, roughness: .6}));
      m.position.set(-p[0], -p[1], -p[2]); m.castShadow = true; bones[bone].add(m); out.push(m);
    }
  }
  return out;
}

/* a plain mannequin, 1.7 m tall */
let person = null;
export function human() {
  if (!person) {
    const rig = new Rig(); rig.bone('hips', [0, .95, 0]);
    const cap = (a, b, ra, rb, sz = 1) => rig.cap(a, b, ra, rb, 'hips', {sz, k: .03});
    cap([0, .95, 0], [0, 1.18, 0], .12, .11, 1.25); cap([0, 1.18, 0], [0, 1.38, 0], .12, .14, 1.35); cap([0, 1.38, 0], [0, 1.5, 0], .06, .05);
    cap([0, 1.56, 0], [.01, 1.6, 0], .1, .1); 
    for (const s of [-1, 1]) {
      cap([0, .93, s * .1], [.01, .52, s * .11], .085, .055); cap([.01, .52, s * .11], [0, .08, s * .12], .055, .038); cap([0, .05, s * .12], [.14, .04, s * .12], .045, .04);
      cap([0, 1.4, s * .2], [0, 1.1, s * .27], .05, .037); cap([0, 1.1, s * .27], [.03, .82, s * .3], .037, .027); cap([.03, .82, s * .3], [.04, .74, s * .3], .033, .025);
    }
    person = build(rig, {len: 1.7, spread: 2.2, colors: ['#3f7fc4', '#3f7fc4', '#3f7fc4', '#3f7fc4'], pattern: 'plain', m: {}}, .7);
  }
  return person.root;
}
