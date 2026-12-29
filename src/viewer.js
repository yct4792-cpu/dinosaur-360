/* One shared WebGL view: camera you can drag and pinch, idle / walk / roar animation, body-part markers,
   see-through skeleton, a 1.7 m person for scale. */
import * as THREE from 'three';
import {build, reseed, hornGeo} from './model.js';
import {PLANS} from './plans.js';
import {skeleton, human} from './extra.js';

export function makeModel(sp, quality = 1) {
  reseed();
  const rig = PLANS[sp.m.plan](sp);
  return build(rig, sp, quality);
}

const clamp = THREE.MathUtils.clamp;

export class Viewer {
  constructor({thumb = false} = {}) {
    this.renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: thumb});
    this.renderer.setPixelRatio(thumb ? 1 : Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.canvas = this.renderer.domElement; this.canvas.className = 'gl';
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, .05, 2000);
    this.scene.add(new THREE.HemisphereLight('#fdfbff', '#8d7a62', 1.55));
    const sun = this.sun = new THREE.DirectionalLight('#fff3df', 2.1);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
    this.scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight('#cfe0ff', .6); fill.position.set(-4, 2, -5); this.scene.add(fill);
    this.ground = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({color: '#d9cdb0', roughness: 1}));
    this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.scene.add(this.ground);
    this.deco = new THREE.Group(); this.scene.add(this.deco);
    this.models = []; this.cam = {yaw: .55, pitch: .12, dist: 10, target: new THREE.Vector3()}; this.goal = null;
    this.walk = 0; this.walking = false; this.roarT = -1; this.t = 0; this.spin = false; this.onPick = null; this.onFrame = null;
    this.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.clock = new THREE.Clock(); this.running = false;
    this.bind();
    if ('ResizeObserver' in window) this.ro = new ResizeObserver(() => this.resize());
  }

  attach(el, touch = 'none') {
    this.canvas.style.touchAction = touch;
    if (this.host !== el) { this.host = el; el.prepend(this.canvas); if (this.ro) { this.ro.disconnect(); this.ro.observe(el); } }
    this.resize(); this.start();
  }
  detach() { this.stop(); this.canvas.remove(); this.host = null; if (this.ro) this.ro.disconnect(); }
  resize() {
    if (!this.host) return;
    const w = this.host.clientWidth || 300, h = this.host.clientHeight || 300;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.dirty = true;
  }

  /* list = [{sp, model, x, z}] */
  show(list) {
    this.clearGlobe();
    for (const m of this.models) this.scene.remove(m.model.root);
    this.models = list; this.walking = false; this.roarT = -1; this.hum = null; this.spin = false;
    this.deco.clear();
    const box = new THREE.Box3();
    for (const it of list) {
      const b = it.model.box, size = b.getSize(new THREE.Vector3());
      const air = it.sp.m.plan === 'ptero' || it.sp.m.plan === 'marine';
      const lift = air ? (it.sp.m.plan === 'ptero' ? Math.max(0, size.y * .1) - b.min.y + it.sp.len * .08 : -b.min.y + it.sp.len * .05) : -b.min.y;
      it.model.root.position.set((it.x || 0) - (b.min.x + b.max.x) / 2, lift, it.z || 0);
      it.base = it.model.root.position.clone();
      this.scene.add(it.model.root);
      box.union(b.clone().translate(it.model.root.position));
    }
    this.box = box;
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const water = list.length === 1 && list[0].sp.m.plan === 'marine';
    this.ground.material.color.set(water ? '#cbb98d' : '#d9cdb0');
    const rad = Math.max(size.x, size.z, size.y) * .5;
    this.ground.scale.setScalar(rad * 2.4); this.ground.position.set(c.x, -.002 * rad, c.z);
    const s = this.sun.shadow.camera, r = rad * 1.5;
    s.left = -r; s.right = r; s.top = r; s.bottom = -r; s.near = .1; s.far = rad * 10; s.updateProjectionMatrix();
    this.sun.position.set(c.x + rad * 1.4, c.y + rad * 3, c.z + rad * 1.9); this.sun.target.position.copy(c);
    this.sun.shadow.normalBias = rad * .004;
    this.radius = size.length() / 2;
    this.reset(true);
  }

  /* a globe with a pin for every fossil site */
  showGlobe(img, sites) {
    for (const m of this.models) this.scene.remove(m.model.root);
    this.models = []; this.deco.clear(); this.ground.visible = false; this.spin = false; this.onFrame = null;
    this.clearGlobe();
    if (!this.globeBall) {
      const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; tex.anisotropy = 4;
      this.globeBall = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), new THREE.MeshStandardMaterial({map: tex, roughness: 1}));
    }
    const g = this.globe = new THREE.Group(); g.add(this.globeBall);
    const head = new THREE.SphereGeometry(.022, 12, 10), stem = new THREE.CylinderGeometry(.004, .004, .05, 6);
    this.pins = sites.map((s, i) => {
      const p = this.dirOf(s.lat, s.lon), pin = new THREE.Group(), mat = new THREE.MeshBasicMaterial({color: s.color || '#d4492a'});
      const h = new THREE.Mesh(head, mat); h.position.y = .055; const st = new THREE.Mesh(stem, mat); st.position.y = .025;
      pin.add(h, st); pin.position.copy(p); pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p); pin.userData.i = i; g.add(pin); return pin;
    });
    this.scene.add(g);
    this.box = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1)); this.radius = 1.7;
  }
  clearGlobe() { if (!this.globe) return; this.scene.remove(this.globe); this.globe = null; this.ground.visible = true; this.sun.castShadow = true; }
  dirOf(lat, lon) {
    const phi = (lon + 180) * Math.PI / 180, th = (90 - lat) * Math.PI / 180;
    return new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
  }
  lookAtPlace(lat, lon, now) {
    const h = this.home(); h.yaw = (lon + 90) * Math.PI / 180; h.pitch = Math.max(-1.2, Math.min(1.2, lat * Math.PI / 180));
    if (now) { this.cam = {...h, target: h.target.clone()}; this.goal = null; } else this.goal = h;
  }
  highlight(i) { if (this.pins) this.pins.forEach((p, k) => p.scale.setScalar(k === i ? 1.9 : 1)); }

  home() {
    if (this.globe) {
      const tan = Math.tan(this.camera.fov * Math.PI / 360), asp = this.camera.aspect || 1;
      return {yaw: (103 + 90) * Math.PI / 180, pitch: .3, dist: 1.14 / (tan * Math.min(1, asp)), target: new THREE.Vector3()};
    }
    const tan = Math.tan(this.camera.fov * Math.PI / 360), asp = this.camera.aspect || 1;
    const one = this.models.length === 1 ? this.models[0].sp.m.plan : null;
    /* on a narrow phone, turn the animal more towards you so it fills the window */
    const yaw = one === 'ptero' ? 1.12 : one && asp < 1.15 ? Math.max(this.homeYaw ?? .62, .78) : this.homeYaw ?? .62;
    const pitch = one === 'ptero' ? .55 : this.homePitch ?? .13;
    /* fit real points of the models (not their loose box) inside the window */
    const dir = new THREE.Vector3(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), up = new THREE.Vector3().crossVectors(dir, right);
    const pts = this.outline(), target = this.box.getCenter(new THREE.Vector3()), v = new THREE.Vector3();
    let dist = this.radius * 3;
    for (let pass = 0; pass < 4; pass++) {
      let lo = 0, hi = this.radius * 40;
      for (let i = 0; i < 26; i++) {
        const d = (lo + hi) / 2;
        const fits = pts.every(p => { v.copy(p).sub(target); const z = d - v.dot(dir); return z > 0 && Math.abs(v.dot(right)) <= .88 * z * tan * asp && Math.abs(v.dot(up)) <= .84 * z * tan; });
        if (fits) hi = d; else lo = d;
      }
      dist = hi;
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) { v.copy(p).sub(target); const z = dist - v.dot(dir), x = v.dot(right) / (z * tan * asp), y = v.dot(up) / (z * tan); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      target.addScaledVector(right, (x0 + x1) / 2 * dist * tan * asp).addScaledVector(up, (y0 + y1) / 2 * dist * tan);
    }
    return {yaw, pitch, dist, target};
  }
  /* a few hundred points that cover every model on screen */
  outline() {
    const pts = [], box = new THREE.Box3();
    for (const {model} of this.models) {
      model.root.updateMatrixWorld(true);
      const P = model.skin.geometry.attributes.position, at = model.root.position;
      for (let i = 0; i < P.count; i += Math.max(1, Math.floor(P.count / 500))) pts.push(new THREE.Vector3().fromBufferAttribute(P, i).add(at));
      for (const o of [...model.heads, ...model.hard]) { box.setFromObject(o); pts.push(box.min.clone(), box.max.clone()); }
      for (const o of model.sails) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).translate(at); const c = box.getCenter(new THREE.Vector3()); pts.push(new THREE.Vector3(c.x, box.max.y, c.z), new THREE.Vector3(c.x, c.y, box.max.z), new THREE.Vector3(c.x, c.y, box.min.z), new THREE.Vector3(box.min.x, c.y, c.z), new THREE.Vector3(box.max.x, c.y, c.z)); }
    }
    return pts.length ? pts : [this.box.min.clone(), this.box.max.clone()];
  }
  reset(now) { const h = this.home(); if (now) { this.cam = {...h, target: h.target.clone()}; this.goal = null; } else this.goal = h; }
  minDist() { return this.globe ? 1.35 : this.radius * .12; }
  zoom(f) { const c = this.goal || this.cam; this.goal = {yaw: c.yaw, pitch: c.pitch, target: c.target.clone(), dist: clamp(c.dist * f, this.minDist(), this.radius * 9)}; }
  focus(key) {
    const m = this.models[0]; const o = m && m.model.hots[key]; if (!o) return;
    m.model.root.updateMatrixWorld(true);
    const p = o.getWorldPosition(new THREE.Vector3()), c = this.box.getCenter(new THREE.Vector3());
    const side = p.z >= c.z - .01 ? 1 : -1;
    const local = o.getWorldPosition(new THREE.Vector3()).sub(c);
    const yaw = side > 0 ? clamp(local.x / (this.radius || 1) * .9, -.9, .9) + .12 : Math.PI - .4;
    this.goal = {yaw, pitch: key === 'back' || key === 'plate' || key === 'sail' ? .35 : .12, target: p, dist: 1 / Math.min(1, this.camera.aspect * 1.05) * Math.max(this.radius * .7, m.sp.len * (key === 'teeth' || key === 'eye' ? .26 : key === 'head' || key === 'frill' || key === 'horn' ? .48 : .34))};
  }

  roar() { this.roarT = 0; }
  setWalk(v) { this.walking = v; }
  setSkeleton(v) {
    for (const {model, sp} of this.models) {
      model.skeletonOn = v;
      if (v && !model.extra) model.extra = skeleton(model, sp);
      if (model.extra) for (const o of model.extra) o.visible = v;
      const mat = model.mat; mat.transparent = v; mat.opacity = v ? .1 : 1; mat.depthWrite = !v; mat.needsUpdate = true;
      model.skin.castShadow = !v;
      for (const h of model.heads) h.visible = !v;
      for (const h of model.hard) if (h.userData.keep === false) h.visible = !v;
      for (const s of model.sails) { s.material.transparent = v; s.material.opacity = v ? .12 : 1; s.material.depthWrite = !v; s.material.needsUpdate = true; }
      if (model.fuzz) model.fuzz.visible = !v;
    }
  }
  setHuman(v) {
    if (this.globe || !this.models.length) return;
    if (this.hum && this.hum.parent) this.deco.remove(this.hum);
    this.hum = null;
    if (v) {
      this.hum = human();
      const b = this.box, sp = this.models[0].sp;
      this.hum.position.set(b.max.x + .5 + sp.len * .03, 0, 0);
      this.deco.add(this.hum);
      const person = {model: {root: this.hum, skin: this.hum.children.find(o => o.isSkinnedMesh), heads: [], hard: [], sails: []}, sp: {m: {plan: 'person'}}};
      const keep = this.models, box = this.box.clone(), rad = this.radius;
      this.models = [...keep, person]; this.box.expandByPoint(new THREE.Vector3(this.hum.position.x + .5, 1.8, 0)); this.radius = this.box.getSize(new THREE.Vector3()).length() / 2; this.homeYaw = .25;
      const h = this.home(); this.models = keep; this.box = box; this.radius = rad; this.homeYaw = .62;
      this.goal = h;
    } else this.reset();
  }

  bind() {
    const el = this.canvas, pts = new Map();
    let moved = 0, last = 0, pinch = 0, mid = null;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); this.spin = false; this.goal = null; if (pts.size === 1) moved = 0; else { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; moved = 99; } });
    el.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      const c = this.cam;
      if (pts.size === 1) {
        if (e.buttons & 2 || e.shiftKey) this.pan(dx, dy);
        else { c.yaw -= dx * .008; c.pitch = clamp(c.pitch + dy * .006, this.globe ? -1.45 : -.25, 1.45); }
      } else {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (pinch) c.dist = clamp(c.dist * pinch / Math.max(20, d), this.minDist(), this.radius * 9);
        this.pan(m[0] - mid[0], m[1] - mid[1]); pinch = d; mid = m;
      }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId); pinch = 0;
      if (pts.size === 0 && moved < 9 && e.type === 'pointerup') {
        const now = performance.now(), hit = this.pick(e.clientX, e.clientY);
        if (hit && !this.globe && now - last < 350) { this.goal = {yaw: this.cam.yaw, pitch: this.cam.pitch, target: hit.point.clone(), dist: this.cam.dist * .45}; last = 0; }
        else { last = now; if (this.onPick) this.onPick(hit, e); }
      }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { e.preventDefault(); this.goal = null; this.cam.dist = clamp(this.cam.dist * Math.exp(e.deltaY * .0012), this.minDist(), this.radius * 9); }, {passive: false});
  }
  pan(dx, dy) {
    if (this.globe) return;
    const c = this.cam, k = c.dist * Math.tan(this.camera.fov * Math.PI / 360) * 2 / (this.canvas.clientHeight || 400);
    const right = new THREE.Vector3(Math.cos(c.yaw), 0, -Math.sin(c.yaw));
    c.target.addScaledVector(right, -dx * k); c.target.y = clamp(c.target.y + dy * k, this.box.min.y - 1, this.box.max.y + 1);
  }
  pick(x, y) {
    const r = this.canvas.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), this.camera);
    if (this.globe) {
      const hit = ray.intersectObject(this.globeBall)[0]; if (!hit) return null;
      let best = -1, bd = .11;
      this.pins.forEach((p, i) => { const d = p.position.distanceTo(hit.point); if (d < bd) { bd = d; best = i; } });
      return {point: hit.point, pin: best};
    }
    for (const it of this.models) {
      it.model.root.updateMatrixWorld(true);
      it.model.skin.computeBoundingSphere();
      const hits = ray.intersectObjects([it.model.skin, ...it.model.heads, ...it.model.sails], false);
      if (hits.length) {
        let best = null, bd = 1e9; const v = new THREE.Vector3();
        for (const [k, o] of Object.entries(it.model.hots)) { const d = o.getWorldPosition(v).distanceTo(hits[0].point); if (d < bd) { bd = d; best = k; } }
        return {point: hits[0].point, part: best, sp: it.sp, item: it};
      }
    }
    return null;
  }
  screen(key) {
    const m = this.models[0], o = m && m.model.hots[key]; if (!o) return null;
    const v = o.getWorldPosition(new THREE.Vector3()).project(this.camera);
    if (v.z > 1) return null;
    return [(v.x + 1) / 2 * this.canvas.clientWidth, (1 - v.y) / 2 * this.canvas.clientHeight];
  }

  pose(dt) {
    this.t += dt;
    const still = this.reduced;
    this.walk += ((this.walking ? 1 : 0) - this.walk) * Math.min(1, dt * 4);
    if (this.roarT >= 0) { this.roarT += dt; if (this.roarT > 2.2) this.roarT = -1; }
    const roar = this.roarT < 0 ? 0 : Math.sin(Math.PI * clamp(this.roarT / 2.2, 0, 1)) ** .5;
    for (const it of this.models) {
      const {model, sp} = it, {bones: B, home, anim: A} = model, T = still ? 0 : this.t, w = this.walk;
      const big = Math.sqrt(Math.max(.6, sp.len) / 6), f = 5.2 / big, ph = this.t * f;
      for (const n in B) { B[n].rotation.set(0, 0, 0); B[n].position.copy(home[n].p); }
      const R = (n, x, y, z) => { const b = B[n]; if (b) { b.rotation.x += x; b.rotation.y += y; b.rotation.z += z; } };
      const br = Math.sin(T * 1.7 / big);
      if (B.chest) B.chest.scale.setScalar(1 + br * .006);
      it.model.root.position.copy(it.base);
      A.tail.forEach((n, i) => R(n, 0, (Math.sin(T * 1.1 / big - i * .7) * .045 + Math.sin(ph - i * .8) * .09 * w) * (1 + roar), (Math.sin(T * .9 / big - i * .6) * .012)));
      const nk = A.neck.length || 1;
      A.neck.forEach((n, i) => R(n, 0, Math.sin(T * .55 / big + i * .35) * .2 / nk * (1 - w), Math.sin(T * .8 / big) * .06 / nk + roar * (i === A.neck.length - 1 ? .05 : .38 / nk) - (i === A.neck.length - 1 ? roar * .06 : 0) + Math.sin(ph * 2) * .02 * w / nk));
      R('head', 0, 0, -(A.tilt || 0));
      R('jaw', 0, 0, -(roar * .55 + Math.max(0, Math.sin(T * .6)) ** 12 * .06));
      if (roar) { R('head', 0, Math.sin(this.t * 31) * .03 * roar, roar * .1); R('chest', Math.sin(this.t * 37) * .008 * roar, 0, roar * .03); }
      for (const l of A.legs) {
        const p = ph + l.phase, s = Math.sin(p), lift = Math.max(0, Math.cos(p));
        if (l.kind === 'biped') { R(l.hip, 0, 0, (s * .42 + lift * .12) * w); R(l.knee, 0, 0, -lift * .55 * w); R(l.ankle, 0, 0, (lift * .6 - s * .05) * w); R(l.hip.replace('thigh', 'toe'), 0, 0, (-s * .37 - lift * .2) * w); }
        else { const fr = l.kind === 'front' ? -1 : 1; R(l.hip, 0, 0, (s * .24 + lift * .08 * fr) * w); R(l.knee, 0, 0, -lift * .4 * fr * w); R(l.ankle, 0, 0, (lift * .15 * fr - s * .2) * w); }
      }
      if (B.hips && A.legs.length) B.hips.position.y += (A.legs[0].kind === 'biped' ? (Math.abs(Math.cos(ph)) - .5) * .03 : Math.abs(Math.cos(ph * 2)) * .006) * w * (sp.ht || 1) * .9;
      for (const a of A.arms) { R(a.a, 0, 0, Math.sin(ph + a.phase) * .18 * w + br * .03 + roar * .45); R(a.b, 0, 0, br * .02 + roar * .2); }
      for (const g of A.wings) {
        const fp = this.t * 2.6 / Math.sqrt(sp.wing / 6), amp = still ? 0 : .14 + .3 * w + .2 * roar;
        g.bones.forEach((n, i) => R(n, g.s * (-Math.sin(fp - i * .65) * amp * (i ? .55 : 1)), 0, 0));
      }
      if (A.type === 'fly' && !still) it.model.root.position.y += Math.sin(this.t * 2.6 / Math.sqrt(sp.wing / 6) + 1.2) * sp.wing * .012 * (1 + w);
      if (A.type === 'swim' && !still) {
        const sf = this.t * (1.6 + 2.2 * w);
        it.model.root.position.y += Math.sin(this.t * .9) * sp.len * .008;
        for (const fl of A.flippers) { const q = sf + fl.phase; R(fl.a, fl.s * Math.sin(q) * (.22 + .2 * w), 0, Math.cos(q) * .16); R(fl.b, fl.s * Math.sin(q - .8) * (.2 + .2 * w), 0, 0); }
        A.tail.forEach((n, i) => R(n, 0, Math.sin(sf * 1.3 - i * .9) * .12 * w, 0));
      }
      if (model.hard) { const blink = !still && (this.t % 4.7) < .13; for (const h of model.hard) if (h.userData.eye && !model.skeletonOn) h.visible = !blink; }
    }
    return roar;
  }

  frame(dt) {
    if (!this.models.length && !this.globe) return;
    if (!this.globe) this.pose(dt);
    const c = this.cam, g = this.goal;
    if (g) {
      const k = 1 - Math.exp(-dt * 7);
      let dy = g.yaw - c.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      c.yaw += dy * k; c.pitch += (g.pitch - c.pitch) * k; c.dist += (g.dist - c.dist) * k; c.target.lerp(g.target, k);
      if (Math.abs(dy) < .003 && Math.abs(g.dist - c.dist) < c.dist * .004) this.goal = null;
    } else if (this.spin && !this.reduced) c.yaw += dt * .25;
    this.camera.position.set(c.target.x + c.dist * Math.cos(c.pitch) * Math.sin(c.yaw), c.target.y + c.dist * Math.sin(c.pitch), c.target.z + c.dist * Math.cos(c.pitch) * Math.cos(c.yaw));
    if (this.globe) { this.sun.position.copy(this.camera.position); this.sun.target.position.set(0, 0, 0); this.sun.castShadow = false; }
    else if (this.camera.position.y < .03) this.camera.position.y = .03;
    this.camera.near = Math.max(.01, c.dist * .02); this.camera.far = c.dist * 8 + this.radius * 12; this.camera.updateProjectionMatrix();
    this.camera.lookAt(c.target);
    this.renderer.render(this.scene, this.camera);
    if (this.onFrame) this.onFrame();
  }
  start() {
    if (this.running) return; this.running = true; this.clock.getDelta();
    const loop = () => { if (!this.running) return; const dt = Math.min(.05, this.clock.getDelta()); if (!document.hidden) this.frame(dt); this.raf = requestAnimationFrame(loop); };
    loop();
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
}
