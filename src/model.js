/* Procedural dinosaur models: a bone rig + tapered capsules -> smooth skin (surface nets),
   skinned to the bones so the animal can walk, breathe, roar and swim. All shapes are our own. */
import * as THREE from 'three';

/* ---------- small maths ---------- */
const add = (a, x, y = 0, z = 0) => [a[0] + x, a[1] + y, a[2] + z];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
  const m = (a, b, t) => a + (b - a) * t;
  return m(m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    m(m(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), m(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}
let seed = 7;
export const reseed = () => { seed = 7; };
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- the rig: bones, capsules and hard parts ---------- */
export class Rig {
  constructor() { this.bones = []; this.bi = {}; this.caps = []; this.parts = []; this.hots = {}; this.anim = {type: 'biped', legs: [], tail: [], neck: [], arms: [], wings: [], flippers: []}; }
  bone(name, pos, parent) { this.bi[name] = this.bones.length; this.bones.push({name, pos, parent}); return name; }
  pos(name) { return this.bones[this.bi[name]].pos; }
  /* tapered capsule from a to b. o.g: 'body' | a limb name | 'head' | 'jaw'; o.sy/o.sz squash the cross-section */
  cap(a, b, ra, rb, bone, o = {}) { this.caps.push({a, b, ra, rb, bone, g: o.g || 'body', sy: o.sy || 1, sz: o.sz || 1, col: o.col, sub: o.sub, k: o.k, kind: o.kind}); }
  /* a chain of joints [x,y,z,r]; returns the bone names */
  chain(prefix, pts, parent, o = {}) {
    const names = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const name = prefix + i;
      this.bone(name, pts[i].slice(0, 3), i ? names[i - 1] : parent);
      names.push(name);
      this.cap(pts[i].slice(0, 3), pts[i + 1].slice(0, 3), pts[i][3], pts[i + 1][3], name, o);
    }
    return names;
  }
  part(p) { this.parts.push(p); }
  hot(key, pos, bone) { this.hots[key] = {pos, bone}; }
}

/* ---------- signed distance ---------- */
function prep(c) {
  const ax = c.a[0], ay = c.a[1], az = c.a[2];
  const bx = c.b[0] - ax, by = (c.b[1] - ay) / c.sy, bz = (c.b[2] - az) / c.sz;
  const l2 = bx * bx + by * by + bz * bz || 1e-9, rr = c.ra - c.rb, a2 = l2 - rr * rr;
  const len = Math.hypot(c.b[0] - ax, c.b[1] - ay, c.b[2] - az);
  return {c, ax, ay, az, bx, by, bz, l2, rr, a2, il2: 1 / l2, sphere: a2 <= l2 * 0.02, s: Math.min(1, c.sy, c.sz), iy: 1 / c.sy, iz: 1 / c.sz,
    mx: ax + (c.b[0] - ax) / 2, my: ay + (c.b[1] - ay) / 2, mz: az + (c.b[2] - az) / 2, br: len / 2 + Math.max(c.ra, c.rb) * Math.max(1, c.sy, c.sz)};
}
function dist(q, x, y, z) {
  const px = x - q.ax, py = (y - q.ay) * q.iy, pz = (z - q.az) * q.iz;
  const {bx, by, bz, l2, rr, a2, il2, c} = q;
  if (q.sphere) {
    const big = c.ra >= c.rb, ox = big ? 0 : bx, oy = big ? 0 : by, oz = big ? 0 : bz;
    return (Math.hypot(px - ox, py - oy, pz - oz) - Math.max(c.ra, c.rb)) * q.s;
  }
  const yy = px * bx + py * by + pz * bz, zz = yy - l2;
  const xx = px * l2 - bx * yy, xy = py * l2 - by * yy, xz = pz * l2 - bz * yy;
  const x2 = xx * xx + xy * xy + xz * xz, y2 = yy * yy * l2, z2 = zz * zz * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  let d;
  if (Math.sign(zz) * a2 * z2 > k) d = Math.sqrt(x2 + z2) * il2 - c.rb;
  else if (Math.sign(yy) * a2 * y2 < k) d = Math.sqrt(x2 + y2) * il2 - c.ra;
  else d = (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - c.ra;
  return d * q.s;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

function field(qs) {
  const groups = new Map(), subs = [];
  for (const q of qs) {
    if (q.c.sub) { subs.push(q); continue; }
    const g = q.c.g === 'head' || q.c.g === 'jaw' ? 'body' : q.c.g;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(q);
  }
  const body = groups.get('body') || [];
  groups.delete('body');
  const limbs = [...groups.values()];
  const run = (list, x, y, z, d) => {
    for (const q of list) {
      const k = q.c.k;
      const dx = x - q.mx, dy = y - q.my, dz = z - q.mz, far = q.br + d + k;
      if (far > 0 && dx * dx + dy * dy + dz * dz > far * far) continue;
      d = smin(d, dist(q, x, y, z), k);
    }
    return d;
  };
  return (x, y, z) => {
    const b = run(body, x, y, z, 1e6);
    let out = b;
    for (const l of limbs) {
      const d = run(l, x, y, z, 1e6);
      if (d < 1e5) out = Math.min(out, smin(b, d, l[0].c.k * 3.2));
    }
    for (const q of subs) out = Math.max(out, -dist(q, x, y, z));
    return out;
  };
}

/* ---------- surface nets ---------- */
function mesh(caps, h0) {
  let h = h0;
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const c of caps) if (!c.sub) for (const p of [[c.a, c.ra], [c.b, c.rb]]) {
    const m = [p[1], p[1] * c.sy, p[1] * c.sz];
    for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[0][i] - m[i]); hi[i] = Math.max(hi[i], p[0][i] + m[i]); }
  }
  const cells = (hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2]) / (h * h * h);
  if (cells > 2.6e6) h *= Math.cbrt(cells / 2.6e6);
  lo = lo.map(v => v - h * 3); hi = hi.map(v => v + h * 3);
  const qs = caps.map(c => prep({...c, ra: Math.max(c.ra, h * (c.sub ? 0 : 1.05)), rb: Math.max(c.rb, h * (c.sub ? 0 : 1.05)), k: c.k || Math.max(h * 1.1, Math.min(c.ra, c.rb) * 0.18 + Math.max(c.ra, c.rb) * 0.03)}));
  const f = field(qs);
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const g = new Float32Array(nx * ny * nz), B = 6, skip = Math.sqrt(3) * B * h * 0.75;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const c = f(lo[0] + (i0 + (B - 1) / 2) * h, lo[1] + (j0 + (B - 1) / 2) * h, lo[2] + (k0 + (B - 1) / 2) * h);
    const far = Math.abs(c) > skip;
    for (let k = k0; k < Math.min(nz, k0 + B); k++) for (let j = j0; j < Math.min(ny, j0 + B); j++) for (let i = i0; i < Math.min(nx, i0 + B); i++)
      g[i + nx * (j + ny * k)] = far ? c : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  }
  const cx = nx - 1, cy = ny - 1, cz = nz - 1, vid = new Int32Array(cx * cy * cz).fill(-1), pos = [], idx = [];
  const corner = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float64Array(8);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    const base = i + nx * (j + ny * k);
    let mask = 0;
    for (let c = 0; c < 8; c++) { v[c] = g[base + corner[c]]; if (v[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
    }
    vid[i + cx * (j + cy * k)] = pos.length / 3;
    pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const cell = (i, j, k) => vid[i + cx * (j + cy * k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const p = i + nx * (j + ny * k), in0 = g[p] < 0;
    if (i < cx && j > 0 && k > 0 && j < cy && k < cz && in0 !== (g[p + 1] < 0)) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !in0);
    if (j < cy && i > 0 && k > 0 && i < cx && k < cz && in0 !== (g[p + nx] < 0)) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !in0);
    if (k < cz && i > 0 && j > 0 && i < cx && j < cy && in0 !== (g[p + nx * ny] < 0)) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !in0);
  }
  /* Taubin smoothing: removes the voxel stair-steps without shrinking */
  const n = pos.length / 3, sum = new Float32Array(n * 3), cnt = new Float32Array(n);
  for (const lambda of [0.55, -0.57, 0.55, -0.57]) {
    sum.fill(0); cnt.fill(0);
    for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) {
      const a = idx[t + e], b = idx[t + (e + 1) % 3];
      for (let d = 0; d < 3; d++) { sum[a * 3 + d] += pos[b * 3 + d]; sum[b * 3 + d] += pos[a * 3 + d]; }
      cnt[a]++; cnt[b]++;
    }
    for (let i = 0; i < n; i++) if (cnt[i]) for (let d = 0; d < 3; d++) pos[i * 3 + d] += lambda * (sum[i * 3 + d] / cnt[i] - pos[i * 3 + d]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return {geo, qs};
}

export const shape = (caps, h) => mesh(caps, h).geo;

/* ---------- colour and bone weights ---------- */
const col = c => new THREE.Color(c);
function paint(rig, geo, qs, sp, withSkin) {
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count;
  const colors = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const [base, back, belly, mark] = sp.colors.map(col), c = new THREE.Color(), L = sp.len;
  const solid = qs.filter(q => !q.c.sub), ds = new Float64Array(solid.length), limbs = new Set(solid.map(q => q.c.g).filter(g => g !== 'body' && g !== 'head' && g !== 'jaw'));
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ny = N.getY(i);
    let best = 0, lb = -1;
    for (let j = 0; j < solid.length; j++) {
      ds[j] = dist(solid[j], x, y, z);
      if (ds[j] < ds[best]) best = j;
      if (limbs.has(solid[j].c.g) && (lb < 0 || ds[j] < ds[lb])) lb = j;
    }
    const q = solid[best], cc = q.c;
    /* height relative to the nearest body axis, for dark back and pale belly */
    const t = Math.max(0, Math.min(1, ((x - q.ax) * q.bx + (y - q.ay) * q.by) / (q.bx * q.bx + q.by * q.by + 1e-9)));
    const axisY = cc.a[1] + (cc.b[1] - cc.a[1]) * t, r = cc.ra + (cc.rb - cc.ra) * t;
    const rel = (y - axisY) / (r * cc.sy + 1e-9);
    const limb = limbs.has(cc.g);
    c.copy(base);
    const top = THREE.MathUtils.smoothstep(ny * 0.6 + rel * 0.6, 0.15, 0.85), under = THREE.MathUtils.smoothstep(-(ny * 0.6 + rel * 0.6), 0.2, 0.8);
    c.lerp(back, top * (limb ? 0.35 : 1));
    c.lerp(belly, under * (limb ? 0.4 : 1));
    const u = x / L, wob = noise(x / L * 22, y / L * 22, z / L * 22);
    if (sp.pattern === 'stripes' && !under) { const s = Math.sin(u * 105 + wob * 4 + y / L * 14); c.lerp(mark, THREE.MathUtils.smoothstep(s, 0.45, 0.85) * (0.25 + top * 0.65) * (limb ? 0.6 : 1)); }
    else if (sp.pattern === 'spots') { c.lerp(mark, THREE.MathUtils.smoothstep(noise(x / L * 55, y / L * 55, z / L * 55), 0.62, 0.72) * (1 - under) * 0.85); }
    else if (sp.pattern === 'bands' && cc.g === 'body') { const s = Math.sin(u * 62 + wob * 1.5); c.lerp(mark, THREE.MathUtils.smoothstep(s, 0.2, 0.6) * (1 - under * 0.8)); }
    else if (sp.pattern === 'mottle') { c.lerp(mark, THREE.MathUtils.smoothstep(noise(x / L * 30, y / L * 30, z / L * 30), 0.5, 0.75) * (1 - under) * 0.7); }
    if (limb) c.lerp(back, THREE.MathUtils.smoothstep(-rel, 0.2, 1) * 0.0);
    const grain = 0.9 + 0.2 * noise(x / L * 140, y / L * 140, z / L * 140) * 1.0;
    c.multiplyScalar(grain);
    if (cc.col) { c.set(cc.col).multiplyScalar(0.93 + 0.14 * wob); }
    colors.set([c.r, c.g, c.b], i * 3);

    if (!withSkin) continue;
    const near = limb ? cc.g : (lb >= 0 ? solid[lb].c.g : null);
    const s = Math.max(L * 0.006, r * 0.3), w = {};
    for (let j = 0; j < solid.length; j++) {
      const g = solid[j].c.g;
      if (limbs.has(g) && g !== near) continue;
      const e = (ds[j] - ds[best]) / s;
      if (e > 6) continue;
      const bi = rig.bi[solid[j].c.bone];
      w[bi] = Math.max(w[bi] || 0, Math.exp(-e * e * 0.5 - e));
    }
    const top4 = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top4.reduce((a, b) => a + b[1], 0) || 1;
    top4.forEach(([b, v], k) => { si[i * 4 + k] = +b; sw[i * 4 + k] = v / tot; });
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  if (withSkin) { geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
}

/* ---------- skin material: scales (or down) you can see when you zoom in ---------- */
export function skinMaterial(sp, extra = {}) {
  const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: sp.wet ? 0.45 : 0.82, metalness: 0.02, ...extra});
  const size = sp.len * (sp.fuzz ? 0.006 : 0.0065);
  m.onBeforeCompile = sh => {
    sh.uniforms.uScale = {value: 1 / size};
    sh.uniforms.uFuzz = {value: sp.fuzz ? 1 : 0};
    sh.uniforms.uSmooth = {value: sp.wet ? 0.35 : 1};
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBP; uniform float uScale, uFuzz, uSmooth;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z);vec3 r=g+h3(i+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h3(i+g+7.).x;}else if(d<b){b=d;}}
return vec2(sqrt(b)-sqrt(a),id);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 sp3 = vBP * uScale * mix(vec3(1.), vec3(.3,1.5,1.5), uFuzz);
float fade = (1. - smoothstep(.18, .55, length(fwidth(sp3)))) * uSmooth;
float hgt = .5;
if (fade > .001) { vec2 cl = cells(sp3); hgt = smoothstep(0., .28, cl.x) * (.7 + .3 * cl.y);
  diffuseColor.rgb *= mix(1., .72 + .3 * hgt + .1 * cl.y, fade * .8); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1); vec2 dh = vec2(dFdx(hgt), dFdy(hgt)) * (fade * .35 / uScale);
  vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2); normal = normalize(abs(det) * normal - grad); }`);
  };
  m.customProgramCacheKey = () => 'skin';
  return m;
}

/* ---------- hard parts ---------- */
const V3 = p => new THREE.Vector3(p[0], p[1], p[2]);
/* a curved tapering spike: teeth, claws, horns, crests */
export function hornGeo(p0, p1, p2, r0, r1 = 0, seg = 10, rad = 8, flat = 1) {
  const curve = new THREE.QuadraticBezierCurve3(V3(p0), V3(p1), V3(p2));
  const fr = curve.computeFrenetFrames(seg, false), pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPointAt(t), r = r0 + (r1 - r0) * t;
    for (let j = 0; j < rad; j++) {
      const a = j / rad * Math.PI * 2;
      const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a) * flat);
      pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad;
    idx.push(a, b, c, b, d, c);
  }
  const s = V3(p0), e = V3(p2), is = pos.length / 3; pos.push(s.x, s.y, s.z, e.x, e.y, e.z);
  for (let j = 0; j < rad; j++) { idx.push(is, (j + 1) % rad, j); idx.push(is + 1, seg * rad + j, seg * rad + (j + 1) % rad); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/* a flat plate / fin: outline points [x,y] in the side plane, thickness along z, optionally tilted */
export function plateGeo(outline, z, thick) {
  const s = new THREE.Shape(outline.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, {depth: thick, bevelEnabled: true, bevelThickness: thick * 0.45, bevelSize: thick * 0.4, bevelSegments: 2, curveSegments: 10});
  g.translate(0, 0, z - thick / 2);
  return g;
}

/* skin any loose geometry (sails, feathers) to a chain of bones by its x position */
export function skinByX(rig, geo, chain) {
  const P = geo.attributes.position, n = P.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const list = chain.map(name => ({i: rig.bi[name], x: rig.pos(name)[0]})).sort((a, b) => a.x - b.x);
  for (let v = 0; v < n; v++) {
    const x = P.getX(v);
    let k = 0; while (k < list.length - 1 && list[k + 1].x < x) k++;
    const a = list[k], b = list[Math.min(k + 1, list.length - 1)];
    const t = b.x > a.x ? Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x))) : 0;
    si.set([a.i, b.i, 0, 0], v * 4); sw.set([1 - t, t, 0, 0], v * 4);
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return geo;
}

/* ---------- body feathers: little leaf shapes that follow the skin ---------- */
function fuzzGeo(geo, sp, density) {
  const P = geo.attributes.position, N = geo.attributes.normal, C = geo.attributes.color, SI = geo.attributes.skinIndex, SW = geo.attributes.skinWeight;
  const pos = [], cols = [], si = [], sw = [], idx = [];
  seed = 11;
  const step = Math.max(1, Math.floor(P.count / density)), len = sp.len * (sp.fuzzLen || 0.028);
  const p = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i < P.count; i += step) {
    p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i);
    d.set(-1, -0.25, 0).addScaledVector(n, n.x + 0.25 * n.y).normalize().addScaledVector(n, 0.28).normalize();
    side.crossVectors(d, n).normalize();
    const l = len * (0.6 + rand() * 0.8), w = l * 0.16, k = 0.82 + rand() * 0.36, o = pos.length / 3;
    const pts = [p, p.clone().addScaledVector(d, l * 0.5).addScaledVector(side, w), p.clone().addScaledVector(d, l), p.clone().addScaledVector(d, l * 0.5).addScaledVector(side, -w)];
    for (const q of pts) {
      pos.push(q.x, q.y, q.z); cols.push(C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k);
      si.push(SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)); sw.push(SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i));
    }
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------- assemble ---------- */
export function build(rig, sp, quality = 1) {
  const root = new THREE.Group(), bones = {};
  const list = rig.bones.map(b => { const o = new THREE.Bone(); o.name = b.name; bones[b.name] = o; return o; });
  rig.bones.forEach((b, i) => {
    const p = b.parent ? rig.pos(b.parent) : [0, 0, 0];
    list[i].position.set(b.pos[0] - p[0], b.pos[1] - p[1], b.pos[2] - p[2]);
    (b.parent ? bones[b.parent] : root).add(list[i]);
  });
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list), L = sp.len;

  const bodyCaps = rig.caps.filter(c => c.g !== 'head' && c.g !== 'jaw');
  const span = bodyCaps.reduce((a, c) => [Math.min(a[0], c.a[0], c.b[0]), Math.max(a[1], c.a[0], c.b[0])], [1e9, -1e9]);
  const h = Math.max(span[1] - span[0], sp.spread || 0) / (210 * quality);
  const body = mesh(bodyCaps, h);
  paint(rig, body.geo, body.qs, sp, true);
  const mat = skinMaterial(sp);
  const skin = new THREE.SkinnedMesh(body.geo, mat);
  skin.castShadow = true; skin.frustumCulled = false;
  root.add(skin); skin.bind(skeleton, new THREE.Matrix4());

  const hard = [], heads = [];
  const attach = (obj, bone) => { const p = rig.pos(bone); obj.position.set(-p[0], -p[1], -p[2]); obj.castShadow = true; bones[bone].add(obj); return obj; };
  for (const g of ['head', 'jaw']) {
    const caps = rig.caps.filter(c => c.g === g);
    if (!caps.length) continue;
    const ext = caps.filter(c => !c.sub).reduce((a, c) => [Math.min(a[0], c.a[0] - c.ra, c.b[0] - c.rb), Math.max(a[1], c.a[0] + c.ra, c.b[0] + c.rb)], [1e9, -1e9]);
    const m = mesh(caps, (ext[1] - ext[0]) / (84 * quality));
    paint(rig, m.geo, m.qs, sp, false);
    const o = attach(new THREE.Mesh(m.geo, mat), g);
    heads.push(o);
  }

  const mats = {};
  const flat = (color, rough = 0.55, o) => mats[color + rough + (o ? JSON.stringify(o) : '')] ||= new THREE.MeshStandardMaterial({color, roughness: rough, side: THREE.DoubleSide, ...o});
  const sails = [];
  for (const p of rig.parts) {
    if (p.skinChain) {
      skinByX(rig, p.geo, p.skinChain);
      const m = new THREE.SkinnedMesh(p.geo, flat(p.color, 0.8)); m.frustumCulled = false; m.castShadow = true;
      root.add(m); m.bind(skeleton, new THREE.Matrix4()); sails.push(m); continue;
    }
    if (p.skinned) {
      const m = new THREE.SkinnedMesh(p.geo, flat(p.color, 0.75, p.opts)); m.frustumCulled = false; m.castShadow = true;
      root.add(m); m.bind(skeleton, new THREE.Matrix4()); sails.push(m); continue;
    }
    const m = attach(new THREE.Mesh(p.geo, flat(p.color, p.rough ?? 0.45, p.vcol ? {vertexColors: true} : undefined)), p.bone);
    if (p.keep !== undefined) m.userData.keep = p.keep;
    if (p.eye) m.userData.eye = true;
    hard.push(m);
  }
  let fuzz = null;
  if (sp.fuzz) {
    fuzz = new THREE.SkinnedMesh(fuzzGeo(body.geo, sp, 3600 * sp.fuzz), flat('#ffffff', 0.9, {vertexColors: true}));
    fuzz.frustumCulled = false; fuzz.castShadow = false; root.add(fuzz); fuzz.bind(skeleton, new THREE.Matrix4());
  }

  const hots = {};
  for (const [k, v] of Object.entries(rig.hots)) {
    const o = new THREE.Object3D(), p = rig.pos(v.bone);
    o.position.set(v.pos[0] - p[0], v.pos[1] - p[1], v.pos[2] - p[2]); bones[v.bone].add(o); hots[k] = o;
  }
  const box = new THREE.Box3();
  body.geo.computeBoundingBox(); box.copy(body.geo.boundingBox);
  const tmp = new THREE.Box3();
  root.updateMatrixWorld(true);
  for (const o of [...heads, ...hard]) box.union(tmp.setFromObject(o));
  for (const s of sails) { s.geometry.computeBoundingBox(); box.union(s.geometry.boundingBox); }
  const home = {}; for (const b of list) home[b.name] = {p: b.position.clone()};

  return {root, bones, home, skin, mat, heads, hard, sails, fuzz, hots, anim: rig.anim, box, rig, sp, skeletonOn: false, extra: null,
    dispose() { root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); mat.dispose(); for (const m of Object.values(mats)) m.dispose(); }};
}

export {add, lerp, rand, noise, prep, dist};
