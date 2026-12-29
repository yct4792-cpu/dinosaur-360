/* Body plans. Units are metres; x = forward, y = up, z = sideways. */
import * as THREE from 'three';
import {Rig, hornGeo, plateGeo, prep, dist, lerp, rand} from './model.js';

const BEAK = '#4a4035', IVORY = '#efe7d2', CLAW = '#2f2a24', MOUTH = '#8e3f42';
const D2R = Math.PI / 180;

/* ---------- heads ----------  u: 0 back of skull .. 1 snout tip; v: fraction of head height; r: radius in head heights; w: half-width fraction */
const HEADS = {
  rex:  {up: [[.04,.12,.34,.13,.40,.38,1],[.28,.05,.86,.02,.32,.23,.64],[.1,-.05,.44,-.08,.3,.24,.86]], jaw: [[.1,-.3,.5,-.42,.19,.15,.78],[.5,-.42,.86,-.37,.15,.09,.46]], eye: [.31,.25], teeth: [.42,.9,13,.17,-.2,-.28], brow: [.24,.43,.4,.4,.1], nose: [.87,.19]},
  allo: {up: [[.04,.1,.34,.12,.38,.36,.95],[.28,.05,.9,0,.3,.21,.6]], jaw: [[.1,-.3,.5,-.38,.17,.13,.7],[.5,-.38,.88,-.32,.13,.08,.45]], eye: [.3,.22], teeth: [.44,.9,13,.15,-.19,-.25], brow: [.26,.46,.42,.4,.09], nose: [.88,.15]},
  croc: {up: [[.02,.08,.28,.1,.42,.36,1],[.27,0,.8,-.1,.22,.13,.5],[.8,-.1,.97,-.09,.13,.15,.55]], jaw: [[.1,-.3,.76,-.36,.17,.09,.5],[.76,-.36,.95,-.33,.09,.12,.48]], eye: [.27,.26], teeth: [.4,.95,16,.15,-.14,-.26], nose: [.62,.14]},
  raptor:{up: [[.04,.1,.34,.12,.40,.36,1],[.3,.02,.93,-.05,.24,.14,.6]], jaw: [[.1,-.29,.55,-.32,.16,.12,.68],[.55,-.32,.89,-.29,.12,.08,.45]], eye: [.33,.2], teeth: [.46,.9,12,.13,-.16,-.21], nose: [.9,.05]},
  beak: {up: [[.05,.08,.42,.12,.44,.36,1],[.4,.04,.74,-.02,.24,.14,.6]], beakU: [[.72,-.02,.99,-.16,.15,.02,.5]], jaw: [[.14,-.28,.7,-.32,.14,.1,.62]], beakL: [[.68,-.32,.9,-.25,.1,.03,.45]], eye: [.34,.2], nose: [.8,.06]},
  leaf: {up: [[.05,.1,.4,.16,.42,.38,1],[.35,0,.88,-.08,.27,.2,.74]], jaw: [[.1,-.28,.84,-.31,.16,.11,.7]], eye: [.34,.24], teeth: [.55,.88,8,.09,-.16,-.22], nose: [.72,.22]},
  duck: {up: [[.05,.14,.4,.14,.36,.34,.92],[.36,.05,.74,-.1,.24,.14,.55]], beakU: [[.72,-.1,.94,-.2,.13,.09,1.15]], jaw: [[.14,-.24,.72,-.36,.15,.09,.55]], beakL: [[.72,-.36,.91,-.33,.08,.06,.95]], eye: [.3,.2], nose: [.76,.02]},
  dome: {up: [[.05,.04,.44,.04,.36,.34,1],[.4,-.06,.9,-.2,.25,.12,.62],[.14,.28,.36,.3,.34,.3,.78]], jaw: [[.12,-.3,.82,-.34,.14,.08,.62]], eye: [.4,.1], teeth: [.6,.86,6,.07,-.22,-.26], nose: [.9,-.12]},
  cerat:{up: [[.04,.04,.42,.04,.44,.40,1],[.36,-.02,.74,-.1,.36,.24,.66],[.12,-.14,.46,-.2,.3,.2,1.05]], beakU: [[.72,-.08,.94,-.34,.23,.02,.44]], jaw: [[.14,-.28,.64,-.36,.2,.14,.6]], beakL: [[.6,-.37,.82,-.33,.12,.02,.34]], eye: [.4,.16], nose: [.76,.1]},
  stego:{up: [[.05,.06,.4,.1,.42,.36,1],[.36,0,.8,-.08,.27,.19,.66]], beakU: [[.78,-.08,.96,-.2,.17,.04,.5]], jaw: [[.12,-.28,.76,-.32,.17,.11,.68]], eye: [.34,.2], nose: [.82,.06]},
  anky: {up: [[.05,.06,.4,.1,.42,.38,1],[.36,0,.82,-.08,.31,.22,.82]], beakU: [[.8,-.08,.96,-.16,.19,.07,.7]], jaw: [[.12,-.3,.8,-.34,.17,.11,.72]], eye: [.36,.16], nose: [.86,.1]},
  plesio:{up: [[.05,.08,.42,.1,.38,.34,1],[.36,0,.92,-.06,.24,.13,.6]], jaw: [[.12,-.27,.88,-.28,.15,.08,.6]], eye: [.34,.2], teeth: [.5,.92,12,.2,-.15,-.2], nose: [.7,.14]},
  ptero:{up: [[.04,.1,.24,.1,.42,.34,1]], beakU: [[.2,.06,1,0,.24,.015,.5]], jaw: [], beakL: [[.14,-.22,.98,-.06,.12,.012,.42]], eye: [.19,.2], nose: [.4,.2]},
};

function surfZ(qs, x, y, w) { for (let z = w * 1.6; z > 0; z -= w / 60) if (qs.some(q => dist(q, x, y, z) < 0)) return z; return w * 0.4; }

/* o = [x,y] of the back of the skull */
function head(rig, o, hl, hh, hw, type, sp) {
  const H = HEADS[type], X = u => o[0] + u * hl, Y = v => o[1] + v * hh, beakCol = sp.beakCol || BEAK;
  rig.bone('head', [o[0], o[1], 0], rig.lastNeck);
  rig.bone('jaw', [X(.12), Y(-.14), 0], 'head');
  const put = (list, g, bone, col) => list.forEach(([u0, v0, u1, v1, r0, r1, w]) => {
    const r = Math.max(r0, r1) * hh, sz = Math.min(2.4, Math.max(0.3, w * hw / 2 / r));
    rig.cap([X(u0), Y(v0), 0], [X(u1), Y(v1), 0], r0 * hh, r1 * hh, bone, {g, sz, col});
  });
  put(H.up, 'head', 'head'); put(H.jaw, 'jaw', 'jaw');
  if (H.beakU) put(H.beakU, 'head', 'head', beakCol);
  if (H.beakL) put(H.beakL, 'jaw', 'jaw', beakCol);
  if (H.jaw.length) rig.cap([X(.2), Y(-.27), 0], [X(.7), Y(-.31), 0], .075 * hh, .045 * hh, 'jaw', {g: 'jaw', col: MOUTH, sz: Math.min(2, hw / hh * 2)});
  const upQ = () => rig.caps.filter(c => c.g === 'head').map(c => prep({...c, k: 1}));
  if (H.brow) for (const s of [-1, 1]) {
    const [u0, v0, u1, v1, r] = H.brow;
    rig.cap([X(u0), Y(v0), s * hw * .34], [X(u1), Y(v1), s * hw * .3], r * hh, r * hh * .7, 'head', {g: 'head'});
  }
  /* eye sockets, eyes, nostrils */
  const qs = upQ(), [eu, ev] = H.eye, er = hh * (sp.bigEye ? .105 : .07);
  const ez = surfZ(qs, X(eu), Y(ev), hw / 2);
  for (const s of [-1, 1]) {
    const c = [X(eu), Y(ev), s * (ez - er * .25)];
    const ball = new THREE.SphereGeometry(er, 20, 14); ball.translate(...c);
    rig.part({geo: ball, color: sp.eyeCol || '#d9981f', rough: .15, bone: 'head', eye: true, keep: false});
    const pupil = new THREE.SphereGeometry(er * .55, 14, 10); pupil.scale(type === 'croc' || type === 'rex' ? .6 : 1, 1, .5); pupil.translate(c[0] + er * .12, c[1], c[2] + s * er * .78);
    rig.part({geo: pupil, color: '#120c06', rough: .1, bone: 'head', eye: true, keep: false});
    const glint = new THREE.SphereGeometry(er * .16, 8, 6); glint.translate(c[0] + er * .4, c[1] + er * .35, c[2] + s * er * 1.02);
    rig.part({geo: glint, color: '#ffffff', rough: .1, bone: 'head', eye: true, keep: false});
    rig.part({geo: hornGeo([X(eu) - er * 1.5, Y(ev) + er * .8, s * ez * .96], [X(eu), Y(ev) + er * 2, s * ez * 1.05], [X(eu) + er * 1.5, Y(ev) + er * .7, s * ez * .96], er * .42, er * .3), color: sp.colors[1], bone: 'head', rough: .8, keep: false});
    const [nu, nv] = H.nose, nz = surfZ(qs, X(nu), Y(nv), hw / 2);
    const nos = new THREE.SphereGeometry(er * .38, 10, 8); nos.scale(1.5, .8, .5); nos.translate(X(nu), Y(nv), s * nz * .98);
    rig.part({geo: nos, color: '#1c1512', bone: 'head', keep: false});
  }
  /* teeth */
  if (H.teeth) {
    const [u0, u1, n, len, vu, vl] = H.teeth;
    const jq = rig.caps.filter(c => c.g === 'jaw' && !c.col).map(c => prep({...c, k: 1}));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), u = u0 + (u1 - u0) * t, l = len * hh * (0.6 + 0.55 * Math.sin(Math.PI * (t * .8 + .15)) + rand() * .2) * (sp.tooth || 1);
      const zu = surfZ(qs, X(u), Y(vu + .06), hw / 2) * .86 * s;
      rig.part({geo: hornGeo([X(u), Y(vu + .03), zu], [X(u + .008), Y(vu) - l * .55, zu * 1.02], [X(u - .012), Y(vu) - l, zu * .98], l * .2, 0, 5, 6), color: IVORY, rough: .35, bone: 'head'});
      if (i < n - 1) {
        const ul = u + (u1 - u0) / (n - 1) / 2, zl = surfZ(jq, X(ul), Y(vl - .07), hw / 2) * .84 * s;
        rig.part({geo: hornGeo([X(ul), Y(vl - .04), zl], [X(ul + .006), Y(vl) + l * .4, zl], [X(ul - .01), Y(vl) + l * .72, zl * .97], l * .16, 0, 5, 6), color: IVORY, rough: .35, bone: 'jaw'});
      }
    }
  }
  rig.hot('head', [X(.3), Y(.6), 0], 'head');
  rig.hot('teeth', [X(.68), Y(-.22), hw * .36], 'head');
  rig.hot('eye', [X(eu), Y(ev), ez + er], 'head');
  return {X, Y, hl, hh, hw, er, ez};
}

/* ---------- shared pieces ---------- */
const toeClaw = (rig, base, len, bone, z = 0) => rig.part({geo: hornGeo(base, [base[0] + len * .6, base[1] + len * .18, base[2] + z * .5], [base[0] + len, base[1] - len * .42, base[2] + z], len * .24, 0, 6, 7), color: CLAW, bone});

function bipedLegs(rig, H, hipZ, R, o = {}) {
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'L' : 'R', g = 'leg' + S, z = s * hipZ;
    const hip = [0, H * .97, z * .82], knee = [H * (o.knee ?? .22), H * .56, z * 1.04], ankle = [-H * .12, H * .22, z], ball = [H * .02, H * .05, z];
    rig.bone('thigh' + S, hip, 'hips'); rig.bone('shin' + S, knee, 'thigh' + S); rig.bone('meta' + S, ankle, 'shin' + S); rig.bone('toe' + S, ball, 'meta' + S);
    rig.cap(hip, knee, R, R * .5, 'thigh' + S, {g, sz: .72});
    rig.cap(knee, ankle, R * .5, R * .2, 'shin' + S, {g});
    rig.cap(lerp(knee, ankle, .18), lerp(knee, ankle, .45), R * .46, R * .26, 'shin' + S, {g, sz: .8});
    rig.cap(ankle, ball, R * .2, R * .17, 'meta' + S, {g});
    for (const t of [-1, 0, 1]) {
      const tip = [ball[0] + H * (t ? .13 : .17), H * .03, z + t * H * .075];
      rig.cap(ball, tip, R * .17, R * .09, 'toe' + S, {g});
      toeClaw(rig, [tip[0], tip[1] + H * .005, tip[2]], H * .075 * (o.claw || 1), 'toe' + S, t * H * .015);
    }
    if (o.sickle) {
      const b = [ball[0] + H * .07, H * .1, z - s * H * .075], l = H * .17 * o.sickle;
      rig.part({geo: hornGeo(b, [b[0] + l * .9, b[1] + l * .75, b[2]], [b[0] + l * 1.05, b[1] - l * .25, b[2]], l * .17, 0, 12, 8), color: CLAW, bone: 'toe' + S});
      rig.hot('claw', [b[0] + l * .7, b[1] + l * .5, b[2]], 'toe' + S);
    }
    rig.anim.legs.push({hip: 'thigh' + S, knee: 'shin' + S, ankle: 'meta' + S, phase: s < 0 ? 0 : Math.PI, kind: 'biped'});
    if (s > 0) { rig.hot('leg', [knee[0], knee[1] + R * .3, knee[2] + R * .5], 'thigh' + S); rig.hot('foot', [ball[0], ball[1] + R * .3, z + R * .2], 'toe' + S); }
  }
}

function arms(rig, sh, len, r, o = {}) {
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'L' : 'R', g = 'arm' + S, a = [sh[0], sh[1], s * sh[2]];
    const elbow = [a[0] - len * .1, a[1] - len * .42, a[2] + s * len * .09], wrist = [elbow[0] + len * .33, elbow[1] - len * .14, elbow[2]];
    rig.bone('uarm' + S, a, rig.chest); rig.bone('farm' + S, elbow, 'uarm' + S); rig.bone('hand' + S, wrist, 'farm' + S);
    rig.cap(a, elbow, r, r * .65, 'uarm' + S, {g}); rig.cap(elbow, wrist, r * .65, r * .45, 'farm' + S, {g});
    const fingers = o.fingers || 3;
    for (let f = 0; f < fingers; f++) {
      const t = f - (fingers - 1) / 2, tip = [wrist[0] + len * .2, wrist[1] - len * .12, wrist[2] + t * len * .09];
      rig.cap(wrist, tip, r * .4, r * .24, 'hand' + S, {g});
      const cl = len * (o.claw || .14);
      rig.part({geo: hornGeo(tip, [tip[0] + cl * .7, tip[1] - cl * .05, tip[2]], [tip[0] + cl * .9, tip[1] - cl * (o.claw > .5 ? .35 : .65), tip[2]], Math.max(r * .2, cl * .08), 0, 8, 6, .6), color: o.clawCol || CLAW, bone: 'hand' + S});
    }
    if (o.thumb) rig.part({geo: hornGeo([wrist[0], wrist[1], wrist[2] - s * r * .4], [wrist[0] + len * .1, wrist[1] + len * .06, wrist[2] - s * len * .12], [wrist[0] + len * .2, wrist[1] + len * .12, wrist[2] - s * len * .16], r * .42, 0, 8, 8), color: IVORY, bone: 'hand' + S});
    rig.anim.arms.push({a: 'uarm' + S, b: 'farm' + S, phase: s < 0 ? 0 : Math.PI});
    if (s > 0) { rig.hot('arm', [elbow[0], elbow[1], elbow[2] + r * 1.4], 'farm' + S); if (!rig.hots.claw) rig.hot('claw', [wrist[0] + len * .3, wrist[1] - len * .15, wrist[2]], 'hand' + S); }
  }
}

/* long flight-style feathers along a limb segment */
function featherRow(rig, a, b, bone, n, len, color, o = {}) {
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, p = lerp(a, b, t), l = len * (o.taper ? .55 + .45 * t : .85 + .3 * Math.sin(Math.PI * t));
    const q = [p[0] - l * .85, p[1] - l * (o.drop ?? .45), p[2] + (o.out || 0) * l];
    const g = hornGeo(p, lerp(p, q, .5).map((v, k) => v + (k === 1 ? l * .07 : 0)), q, l * .09, l * .012, 7, 6, .14);
    rig.part({geo: g, color: i % 2 ? color : o.color2 || color, bone, rough: o.gloss ? .3 : .8, keep: false});
  }
}
function tailFan(rig, x, y, bone, len, color, color2) {
  for (let i = -4; i <= 4; i++) {
    const a = i * .13, q = [x - len * Math.cos(a), y - len * .04 * Math.abs(i), len * Math.sin(a) * .9];
    rig.part({geo: hornGeo([x + len * .18, y, 0], [(x + q[0]) / 2, y + len * .02, q[2] / 2], q, len * .075, len * .012, 8, 6, .12), color: i % 2 ? color : color2, bone, keep: false});
  }
}

/* shapes standing on the back: plates, spines, sails. spine = [{x,y,r,bone}] */
function spineAt(spine, x) {
  let k = 0; while (k < spine.length - 2 && spine[k + 1].x < x) k++;
  const a = spine[k], b = spine[k + 1], t = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x || 1)));
  return {y: a.y + (b.y - a.y) * t, r: a.r + (b.r - a.r) * t, bone: t > .5 ? b.bone : a.bone};
}

/* ---------- two-legged plan: theropods, ornithopods, early sauropod relatives ---------- */
export function biped(sp) {
  const m = sp.m, L = sp.len, rig = new Rig(), H = m.H * L, R = m.R * L, NR = (m.nr || m.R * .55) * L;
  const body = m.body * L, neck = m.neck * L, tail = m.tail * L, rise = m.rise * L, hl = m.hl * L, hh = hl * m.hh, hw = hl * m.hw;
  const hips = rig.bone('hips', [0, H, 0]);
  const lift = (m.lift || 0) * L;
  const mid = [body * .5, H - R * .12 + lift * .45, 0], chest = [body, H + R * .12 + lift, 0];
  const nm = [body + neck * .5, H + lift + rise * .62, 0], hb = [body + neck, H + lift + rise, 0];
  rig.bone('back0', [body * .12, H, 0], hips); rig.cap([-R * .2, H, 0], mid, R * .9, R * 1.06, 'back0', {sz: .78});
  rig.bone('chest', mid, 'back0'); rig.cap(mid, chest, R * 1.06, R * .82, 'chest', {sz: .78}); rig.chest = 'chest';
  rig.bone('neck0', chest, 'chest'); rig.cap(chest, nm, Math.min(R * .66, NR * 1.6), NR, 'neck0', {sz: .82});
  rig.bone('neck1', nm, 'neck0'); rig.cap(nm, hb, NR, NR * .9, 'neck1', {sz: .85});
  rig.lastNeck = 'neck1';
  rig.cap(hb, [hb[0] + hl * .18, hb[1] + hh * .02, 0], NR * .9, Math.min(NR * .8, hh * .36), 'neck1', {sz: .85});
  const droop = (m.droop || 0) * L;
  const tpts = [[0, H, 0, R * .86], [-tail * .22, H + R * .06, 0, R * .55], [-tail * .46, H - droop * .3, 0, R * .34], [-tail * .72, H - droop * .65, 0, R * .19], [-tail, H - droop + L * .012, 0, R * .035]];
  rig.anim.tail = rig.chain('tail', tpts, hips, {sz: m.tailSz || .72, sy: m.tailSy || 1});
  rig.anim.neck = ['neck0', 'neck1', 'head'];
  const hd = head(rig, [hb[0] + hl * .04, hb[1] + hh * .04], hl, hh, hw, m.head, sp);
  bipedLegs(rig, H, R * .68, R * (m.leg || .55), {sickle: m.sickle, claw: m.toeClaw, knee: m.knee});
  if (m.arm) arms(rig, [body * .9, H - R * .3 + lift * .8, R * .62], m.arm * L, R * (m.armR || .2), {claw: m.claw, thumb: m.thumb, fingers: m.fingers, clawCol: m.clawCol});
  rig.spine = [...tpts.slice(1).reverse().map((p, i) => ({x: p[0], y: p[1], r: p[3], bone: 'tail' + (3 - i)})), {x: 0, y: H, r: R * .9, bone: 'back0'}, {x: mid[0], y: mid[1], r: R * 1.06, bone: 'chest'}, {x: chest[0], y: chest[1], r: R * .82, bone: 'neck0'}, {x: nm[0], y: nm[1], r: NR, bone: 'neck1'}, {x: hb[0], y: hb[1], r: NR * .9, bone: 'neck1'}];
  rig.torso = {x0: -R * .2, x1: chest[0], R};
  rig.hot('back', [mid[0], mid[1] + R * 1.2, 0], 'chest');
  rig.hot('belly', [mid[0], mid[1] - R * .75, R * .7], 'chest');
  rig.hot('neck', [nm[0], nm[1] + NR * 1.15, 0], 'neck1');
  rig.hot('tail', [tpts[2][0], tpts[2][1] + R * .45, 0], 'tail2');
  rig.hot('tailtip', [tpts[4][0], tpts[4][1] + R * .25, 0], 'tail3');
  rig.hot('skin', [mid[0] - body * .15, mid[1] + R * .15, R * .84], 'back0');
  const F = sp.colors[1], F2 = sp.colors[3];
  if (m.wings) {
    const w = m.wings * L;
    for (const S of ['L', 'R']) {
      const s = S === 'L' ? -1 : 1;
      featherRow(rig, rig.pos('farm' + S), rig.pos('hand' + S), 'farm' + S, 9, w, F, {color2: F2, out: s * .08, gloss: sp.gloss});
      featherRow(rig, rig.pos('uarm' + S), rig.pos('farm' + S), 'uarm' + S, 5, w * .75, F, {color2: F2, out: s * .06, gloss: sp.gloss});
      featherRow(rig, rig.pos('hand' + S), lerp(rig.pos('hand' + S), [rig.pos('hand' + S)[0] + w * .5, rig.pos('hand' + S)[1] - w * .25, rig.pos('hand' + S)[2]], 1), 'hand' + S, 6, w * 1.15, F2, {color2: F, out: s * .15, taper: true, gloss: sp.gloss});
      if (m.legWings) featherRow(rig, rig.pos('shin' + S), rig.pos('meta' + S), 'shin' + S, 8, w * .8, F, {color2: F2, out: s * .12, gloss: sp.gloss});
    }
    rig.hot('feather', [rig.pos('farmR')[0] - w * .5, rig.pos('farmR')[1] - w * .2, rig.pos('farmR')[2] + w * .2], 'farmR');
  }
  if (m.fan) tailFan(rig, tpts[4][0] + L * .05, tpts[4][1], 'tail3', m.fan * L, F, F2);
  extras(rig, sp, hd, H, R, L);
  return rig;
}

/* ---------- four-legged plan ---------- */
export function quad(sp) {
  const m = sp.m, L = sp.len, rig = new Rig(), Hh = m.H * L, Hs = m.Hs * L, R = m.R * L, body = m.body * L, sz = m.sz || .9;
  const tail = m.tail * L, neck = m.neck * L, hl = m.hl * L, hh = hl * m.hh, hw = hl * m.hw, NR = m.nr * L;
  const hy = Hh - R * .55, sy_ = Hs - R * .55;
  rig.bone('hips', [0, hy, 0]);
  const mid = [body * .5, (hy + sy_) / 2 + (m.arch || 0) * L, 0], sh = [body, sy_, 0];
  rig.bone('back0', [body * .12, hy, 0], 'hips'); rig.cap([-R * .15, hy, 0], mid, R * (m.rear || .92), R * 1.04, 'back0', {sz});
  rig.bone('chest', mid, 'back0'); rig.cap(mid, sh, R * 1.04, R * (m.front || .86), 'chest', {sz}); rig.chest = 'chest';
  /* neck: a gentle S rising at m.ang degrees */
  const n = m.nj || 2, pts = [[...sh, Math.min(R * .72, NR * (m.neckBase || 1.7))]];
  let p = sh.slice();
  for (let i = 1; i <= n; i++) {
    const t = i / n, a = (m.ang + (m.bend || 0) * Math.sin(Math.PI * (i - .5) / n) - (m.headDrop || 0) * t * t) * D2R;
    p = [p[0] + Math.cos(a) * neck / n, p[1] + Math.sin(a) * neck / n, 0];
    pts.push([...p, NR * (1 + (1 - t) * .5 * (n > 3 ? 1 : .2))]);
  }
  rig.anim.neck = rig.chain('neck', pts, 'chest', {sz: .85});
  rig.lastNeck = 'neck' + (n - 1);
  const hb = p;
  rig.cap(hb, [hb[0] + hl * .16, hb[1], 0], NR, Math.min(NR * .9, hh * .36), rig.lastNeck, {sz: .9});
  rig.anim.neck.push('head');
  rig.anim.tilt = m.tilt || 0;
  const droop = (m.droop ?? .1) * L, ty = f => hy + R * .15 - droop * f * f;
  const tn = m.tn || 4, tp = [[0, hy + R * .1, 0, R * (m.rear || .92) * .9]];
  for (let i = 1; i <= tn; i++) { const f = i / tn; tp.push([-tail * f, Math.max(R * .25, ty(f)), 0, R * Math.max(m.tailTip || .05, .85 * Math.pow(1 - f, m.tailPow || 1.15))]); }
  rig.anim.tail = rig.chain('tail', tp, 'hips', {sz: m.tailSz || .85});
  const hd = head(rig, [hb[0] + hl * .02, hb[1] + hh * .02], hl, hh, hw, m.head, sp);
  const lr = m.leg * L;
  for (const [front, x, top] of [[false, 0, hy], [true, body, sy_]]) for (const s of [-1, 1]) {
    const S = (front ? 'F' : 'H') + (s < 0 ? 'L' : 'R'), g = 'leg' + S, z = s * R * sz * (m.stance || .72), r = lr * (front ? (m.frontR || .85) : 1);
    const H = top, a = [x, H, z * .8], k = [x + (front ? -H * .06 : H * .1), H * .55, z * 1.02], an = [x + (front ? H * .01 : -H * .04), H * .17, z * 1.04], ft = [an[0] + r * .15, r * .62, z * 1.04];
    rig.bone('thigh' + S, a, front ? 'chest' : 'hips'); rig.bone('shin' + S, k, 'thigh' + S); rig.bone('meta' + S, an, 'shin' + S);
    rig.cap(a, k, r * 1.55, r * .9, 'thigh' + S, {g, sz: .78});
    rig.cap(k, an, r * .9, r * .62, 'shin' + S, {g});
    rig.cap(an, ft, r * .62, r * .78, 'meta' + S, {g});
    for (const t of [-1, 0, 1]) { const b = [ft[0] + r * .62 * Math.cos(t * .62), r * .24, ft[2] + r * .62 * Math.sin(t * .62)]; const nail = new THREE.SphereGeometry(r * .22, 10, 8); nail.scale(1, 1.15, 1); nail.translate(...b); rig.part({geo: nail, color: sp.nailCol || '#5a5047', bone: 'meta' + S}); }
    const phase = front ? (s < 0 ? Math.PI * .5 : Math.PI * 1.5) : (s < 0 ? 0 : Math.PI);
    rig.anim.legs.push({hip: 'thigh' + S, knee: 'shin' + S, ankle: 'meta' + S, phase, kind: front ? 'front' : 'hind'});
    if (s > 0) rig.hot(front ? 'arm' : 'leg', [k[0], k[1] + r, k[2] + r * .8], 'thigh' + S);
    if (s > 0 && front) rig.hot('foot', [ft[0] + r, ft[1], ft[2] + r * .5], 'meta' + S);
  }
  const spine = [...tp.slice(1).reverse().map((q, i) => ({x: q[0], y: q[1], r: q[3], bone: 'tail' + (tn - 1 - i)})), {x: 0, y: hy, r: R * (m.rear || .92), bone: 'back0'}, {x: mid[0], y: mid[1], r: R * 1.04, bone: 'chest'}, {x: body, y: sy_, r: R * (m.front || .86), bone: 'neck0'}];
  for (let i = 1; i <= n; i++) if (pts[i][0] > spine[spine.length - 1].x) spine.push({x: pts[i][0], y: pts[i][1], r: pts[i][3], bone: 'neck' + (i - 1)});
  rig.spine = spine; rig.torso = {x0: -R * .15, x1: body, R, sz};
  rig.hot('back', [mid[0], mid[1] + R * 1.12, 0], 'chest');
  rig.hot('belly', [mid[0], mid[1] - R * .7, R * sz * .75], 'chest');
  rig.hot('neck', [pts[Math.ceil(n / 2)][0], pts[Math.ceil(n / 2)][1] + NR * 1.3, 0], 'neck' + Math.min(n - 1, Math.ceil(n / 2)));
  rig.hot('tail', [tp[Math.ceil(tn / 2)][0], tp[Math.ceil(tn / 2)][1] + R * .4, 0], 'tail' + Math.min(tn - 1, Math.ceil(tn / 2)));
  rig.hot('tailtip', [tp[tn][0], tp[tn][1] + R * .2, 0], 'tail' + (tn - 1));
  rig.hot('skin', [mid[0], mid[1] + R * .1, R * sz * 1.04], 'chest');
  extras(rig, sp, hd, Hh, R, L);
  return rig;
}

/* ---------- features that make each animal itself ---------- */
function extras(rig, sp, hd, H, R, L) {
  const m = sp.m, {X, Y, hl, hh, hw} = hd, S = rig.spine, tl = 'tail' + ((m.tn || 4) - 1), acc = sp.accent || '#c4542f';
  const tailEnd = S[0];
  if (m.horns) for (const s of [-1, 1]) { // brow horns
    const [len, up, fwd] = m.horns, b = [X(.36), Y(.34), s * hw * .3], l = len * hl;
    rig.part({geo: hornGeo(b, [b[0] + l * fwd * .3, b[1] + l * up * .9, b[2] + s * l * .2], [b[0] + l * fwd, b[1] + l * up, b[2] + s * l * .22], l * (m.hornR || .15), 0, 16, 10), color: m.hornCol || IVORY, bone: 'head'});
    rig.hot('horn', [b[0] + l * fwd * .6, b[1] + l * up * .8, b[2] + l * .2], 'head');
  }
  if (m.noseHorn) { const l = m.noseHorn * hl, b = [X(.72), Y(.14), 0];
    rig.part({geo: hornGeo(b, [b[0] + l * .1, b[1] + l * .7, 0], [b[0] + l * .22, b[1] + l, 0], l * .24, 0, 12, 10), color: IVORY, bone: 'head'});
    if (!rig.hots.horn) rig.hot('horn', [b[0] + l * .2, b[1] + l, 0], 'head');
  }
  if (m.frill) frill(rig, sp, hd, m.frill);
  if (m.crest === 'twin') for (const s of [-1, 1]) {
    const g = plateGeo([[X(.22), Y(.34)], [X(.36), Y(.98)], [X(.58), Y(1.02)], [X(.72), Y(.62)], [X(.84), Y(.2)], [X(.55), Y(.3)]], s * hw * .2, hh * .045);
    rig.part({geo: g, color: acc, bone: 'head', rough: .6, keep: false}); rig.hot('crest', [X(.5), Y(1.05), s * hw * .22], 'head');
  }
  if (m.crest === 'ovi') { rig.part({geo: plateGeo([[X(.3), Y(.36)], [X(.42), Y(.92)], [X(.6), Y(1.02)], [X(.76), Y(.72)], [X(.8), Y(.12)], [X(.5), Y(.2)]], 0, hh * .2), color: acc, bone: 'head', keep: false}); rig.hot('crest', [X(.55), Y(1.05), 0], 'head'); }
  if (m.crest === 'tube') { const b = [X(.45), Y(.3), 0];
    rig.part({geo: hornGeo(b, [X(-.25), Y(1.5), 0], [X(-1.25), Y(1.12), 0], hh * .27, hh * .17, 24, 14, .75), color: acc, bone: 'head', rough: .7}); rig.hot('crest', [X(-.55), Y(1.45), 0], 'head'); }
  if (m.crest === 'helmet') { rig.part({geo: plateGeo([[X(.02), Y(.3)], [X(-.02), Y(.85)], [X(.14), Y(1.18)], [X(.36), Y(1.28)], [X(.56), Y(1.08)], [X(.68), Y(.55)], [X(.72), Y(.18)], [X(.4), Y(.2)]], 0, hh * .13), color: acc, bone: 'head', rough: .7}); rig.hot('crest', [X(.3), Y(1.35), 0], 'head'); }
  if (m.crest === 'bump') { rig.part({geo: plateGeo([[X(.25), Y(.4)], [X(.3), Y(.66)], [X(.42), Y(.68)], [X(.58), Y(.34)]], 0, hh * .08), color: acc, bone: 'head', rough: .7}); rig.hot('crest', [X(.35), Y(.75), 0], 'head'); }
  if (m.knobs) for (let i = 0; i < 26; i++) {
    const rear = i < 18, a = rear ? (i % 9) / 8 * Math.PI * 1.3 - Math.PI * .65 : 0, s = i % 2 ? -1 : 1;
    const b = rear ? [X(.08 + (i > 8 ? .08 : 0)), Y((i > 8 ? .42 : .24) * Math.cos(a) + .08), Math.sin(a) * hw * .48] : [X(.64 + (i - 18) * .035), Y(.14 - (i - 18) * .028), s * hw * .12];
    const l = hh * (rear ? .2 : .1) * m.knobs;
    rig.part({geo: hornGeo(b, [b[0] - l * .4, b[1] + l * .5, b[2] * 1.06], [b[0] - l * .8, b[1] + l * .8, b[2] * 1.14], l * .42, 0, 5, 7), color: IVORY, bone: 'head'});
  }
  if (m.plates) { // two staggered rows
    const [from, to, big] = m.plates, x0 = tailEnd.x * to, x1 = rig.torso.x1 + L * from, n = 17;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), x = x1 + (x0 - x1) * t, a = spineAt(S, x), h = big * L * (.3 + .7 * Math.pow(Math.sin(Math.PI * (.12 + t * .8)), 1.6)), w = h * .46, s = i % 2 ? -1 : 1;
      const y = a.y + a.r * .78, g = plateGeo([[x - w * .55, y], [x - w, y + h * .52], [x - w * .12, y + h * 1.04], [x + w * .8, y + h * .56], [x + w * .55, y]], 0, h * .07);
      g.translate(0, -y, 0); g.rotateX(s * .16); g.translate(0, y, s * a.r * .24);
      rig.part({geo: g, color: acc, bone: a.bone, rough: .65});
      if (i === 7) rig.hot('plate', [x, y + h * 1.1, s * a.r * .3], a.bone);
    }
  }
  if (m.spikes) { // thagomizer
    const n = m.spikes;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const x = tailEnd.x * (.99 - i * .11), a = spineAt(S, x), l = L * .085 * (1 - i * .06) * (m.spikeLen || 1), b = [x, a.y + a.r * .4, s * a.r * .5];
      rig.part({geo: hornGeo(b, [b[0] - l * .3, b[1] + l * .45, b[2] + s * l * .4], [b[0] - l * .72, b[1] + l * .68, b[2] + s * l * .66], l * .11, 0, 10, 9), color: IVORY, bone: a.bone});
      if (s > 0 && i === 0) rig.hot('tailtip', [b[0] - l * .5, b[1] + l * .6, b[2] + l * .5], a.bone);
    }
  }
  if (m.shoulderSpike) for (const s of [-1, 1]) {
    const x = rig.torso.x1 * (m.spikeAt ?? .86), a = spineAt(S, x), l = L * m.shoulderSpike, b = [x, a.y + a.r * .2, s * a.r * (rig.torso.sz || .9) * .9];
    rig.part({geo: hornGeo(b, [b[0] - l * .1, b[1] + l * .2, b[2] + s * l * .7], [b[0] - l * .6, b[1] + l * .42, b[2] + s * l], l * .18, 0, 14, 10), color: sp.hornC || m.hornCol || '#c9a98a', bone: a.bone});
    if (s > 0) rig.hot('horn', [b[0] - l * .4, b[1] + l * .45, b[2] + l * .9], a.bone);
  }
  if (m.armor) { // rows of bony studs
    const sz = rig.torso.sz || 1;
    for (let x = tailEnd.x * .6, row = 0; x < rig.torso.x1 + L * .06; x += L * .028, row++) {
      const a = spineAt(S, x), n = Math.max(3, Math.round(9 * a.r / R));
      for (let i = 0; i < n; i++) {
        const th = ((i + (row % 2) * .5) / (n - .5) - .5) * 2.5, p = [x + rand() * L * .006, a.y + Math.cos(th) * a.r * .97, Math.sin(th) * a.r * sz * .97];
        const edge = i === 0 || i === n - 1, l = L * (edge ? .036 : .016) * (.8 + rand() * .4) * Math.min(1, a.r / R + .25);
        const nx = Math.sin(th) * sz, ny = Math.cos(th);
        rig.part({geo: hornGeo([p[0], p[1] - ny * l * .3, p[2] - nx * l * .3], [p[0] - l * .1, p[1] + ny * l * .45, p[2] + nx * l * .45], [p[0] - l * .5, p[1] + ny * l * (edge ? 1.15 : .75), p[2] + nx * l * (edge ? 1.15 : .75)], l * .62, 0, 4, 7), color: m.armorCol || '#8d7f63', bone: a.bone, rough: .6});
      }
    }
    rig.hot('plate', [rig.torso.x1 * .4, spineAt(S, rig.torso.x1 * .4).y + R * 1.3, R * .4], 'chest');
  }
  if (m.club) { const a = tailEnd, x = a.x;
    rig.cap([x + L * .09, a.y, 0], [x, a.y, 0], L * .016, L * .022, tl, {col: '#6d604b'});
    for (const s of [-1, 1]) rig.cap([x + L * .014, a.y, s * L * .012], [x - L * .012, a.y, s * L * .05], L * .026, L * .036, tl, {col: '#7b6c52', sy: .7});
    rig.hot('tailtip', [x, a.y + L * .05, L * .03], tl);
  }
  if (m.spines) for (let i = 0; i < 40; i++) {
    const x = tailEnd.x * .7 + (rig.torso.x1 + L * .12 - tailEnd.x * .7) * i / 39, a = spineAt(S, x), l = L * m.spines * (.6 + .4 * Math.sin(i / 39 * Math.PI));
    rig.part({geo: hornGeo([x, a.y + a.r * .85, 0], [x - l * .3, a.y + a.r + l * .7, 0], [x - l * .8, a.y + a.r + l, 0], l * .32, 0, 5, 6, .35), color: acc, bone: a.bone, keep: false});
  }
  if (m.sail) { // tall spines joined by skin, along the back
    const x0 = -L * .09, x1 = rig.torso.x1 * .98, n = 28, top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, a = spineAt(S, x), h = m.sail * L * Math.pow(Math.sin(Math.PI * (.05 + .9 * t)), .75) * (1 + .05 * Math.sin(i * 2.4));
      bot.push([x, a.y + a.r * .6]); top.push([x, a.y + a.r * .6 + h]);
    }
    rig.part({geo: plateGeo([...bot, ...top.reverse()], 0, L * .006), color: acc, skinChain: ['back0', 'chest', 'tail0', 'neck0']});
    for (let i = 2; i < n - 1; i += 2) { const [x, y] = bot[i], t = top[n - i], a = spineAt(S, x);
      rig.part({geo: hornGeo([x, y, 0], [(x + t[0]) / 2 - L * .004, (y + t[1]) / 2, 0], [t[0] - L * .006, t[1] * .995, 0], L * .0065, L * .0025, 8, 6, 1.5), color: sp.colors[1], bone: a.bone, rough: .7}); }
    rig.hot('sail', [rig.torso.x1 * .45, spineAt(S, rig.torso.x1 * .45).y + R + m.sail * L, 0], 'chest');
  }
  if (m.paddle) { // tall flat swimming tail
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) { const x = tailEnd.x + (-L * .06 - tailEnd.x) * i / 20, a = spineAt(S, x), h = m.paddle * L * Math.sin(Math.PI * Math.min(1, .12 + i / 22));
      top.push([x, a.y + a.r * .5 + h]); bot.push([x, a.y - a.r * .5 - h * .3]); }
    rig.part({geo: plateGeo([...bot, ...top.reverse()], 0, L * .004), color: sp.colors[1], skinChain: ['tail0', 'tail1', 'tail2', 'tail3']});
  }
  if (m.bristles) for (let i = 0; i < 46; i++) {
    const x = tailEnd.x * (.15 + .5 * rand()), a = spineAt(S, x), l = L * .13 * (.6 + rand() * .5), z = (rand() - .5) * L * .03;
    rig.part({geo: hornGeo([x, a.y + a.r * .8, z * .3], [x - l * .25, a.y + a.r + l * .7, z], [x - l * .6, a.y + a.r + l, z * 1.6], L * .0022, 0, 6, 5), color: acc, bone: a.bone, keep: false});
    if (i === 0) rig.hot('feather', [x - l * .4, a.y + a.r + l * .9, 0], a.bone);
  }
}

function frill(rig, sp, hd, f) {
  const {X, Y, hl, hh, hw} = hd, [len, wide, spikes] = f, na = 36, nt = 10, pos = [], cols = [], idx = [];
  const base = new THREE.Color(sp.colors[1]), eye = new THREE.Color(sp.accent || '#c4542f'), dark = new THREE.Color('#33241c'), c = new THREE.Color();
  const pt = (a, t, off) => {
    const th = a * 2.05, sc = 1 + .045 * Math.cos(th * 11) * t * t, r = t * sc;
    return [X(.2) - r * len * hl * (.42 + .42 * Math.cos(th * .5)) - off, Y(.14) + r * len * hl * .9 * Math.cos(th) * (Math.cos(th) > 0 ? 1 : .45) + .1 * hh * (1 - t) - off * .4, r * wide * hw * .5 * Math.sin(th) + (1 - t) * Math.sin(th) * hw * .34];
  };
  const th = hh * .05;
  for (const layer of [0, 1]) for (let i = 0; i <= na; i++) for (let j = 0; j <= nt; j++) {
    const a = i / na * 2 - 1, t = j / nt;
    pos.push(...pt(a, t, layer * th));
    c.copy(base);
    const spot = Math.hypot(Math.abs(a) - .42, (t - .6) * 1.5);
    if (!layer) { if (spot < .2) c.copy(dark); else if (spot < .34) c.lerp(eye, .9); if (t > .86) c.lerp(eye, .45); }
    c.multiplyScalar(.92 + .16 * rand()); cols.push(c.r, c.g, c.b);
  }
  const row = nt + 1, lay = (na + 1) * row;
  for (const layer of [0, 1]) for (let i = 0; i < na; i++) for (let j = 0; j < nt; j++) {
    const a = layer * lay + i * row + j, b = a + row;
    if (layer) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  for (let i = 0; i < na; i++) { const a = i * row + nt, b = a + row; idx.push(a, b, a + lay, b, b + lay, a + lay); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
  rig.part({geo: g, color: '#ffffff', bone: 'head', rough: .75, vcol: true});
  for (let i = 0; i <= 12; i++) {
    const a = i / 6 - 1, b = pt(a, .99, th / 2), o = pt(a, .5, th / 2), d = [b[0] - o[0], b[1] - o[1], b[2] - o[2]], n = Math.hypot(...d);
    const long = spikes && Math.abs(a) < .62, l = hl * (long ? spikes * (1 - Math.abs(a) * .5) : .075);
    const tip = b.map((v, k) => v + d[k] / n * l);
    rig.part({geo: hornGeo(b, [(b[0] + tip[0]) / 2 - l * .1, (b[1] + tip[1]) / 2 + l * .08, (b[2] + tip[2]) / 2], tip, long ? l * .11 : l * .55, 0, 8, 8), color: IVORY, bone: 'head'});
  }
  rig.hot('frill', pt(.35, .9, 0), 'head');
}

/* ---------- flying reptiles ---------- */
export function ptero(sp) {
  const m = sp.m, L = sp.len, W = sp.wing, rig = new Rig(), R = m.R * L, hl = m.hl * L, neck = m.neck * L, body = L * .22, Y0 = W * .42;
  rig.bone('hips', [0, Y0, 0]);
  const chest = [body, Y0 + R * .2, 0], nm = [body + neck * .5, Y0 + neck * .36, 0], hb = [body + neck, Y0 + neck * .52, 0];
  rig.bone('back0', [body * .1, Y0, 0], 'hips'); rig.cap([0, Y0, 0], chest, R * .72, R, 'back0', {sz: .9}); rig.chest = 'back0';
  rig.bone('neck0', chest, 'back0'); rig.cap(chest, nm, R * .55, R * .34, 'neck0');
  rig.bone('neck1', nm, 'neck0'); rig.cap(nm, hb, R * .34, R * .3, 'neck1'); rig.lastNeck = 'neck1';
  rig.anim.neck = ['neck0', 'neck1', 'head'];
  rig.anim.tail = rig.chain('tail', [[0, Y0, 0, R * .5], [-L * .1, Y0, 0, R * .16]], 'hips');
  const hh = hl * m.hh, hd = head(rig, [hb[0], hb[1]], hl, hh, hl * m.hw, 'ptero', sp);
  const acc = sp.accent || '#c4542f';
  if (m.crest === 'blade') rig.part({geo: plateGeo([[hd.X(.02), hd.Y(.3)], [hd.X(-.4), hd.Y(1.9)], [hd.X(-.16), hd.Y(1.9)], [hd.X(.3), hd.Y(.34)]], 0, hh * .08), color: acc, bone: 'head'});
  else rig.part({geo: plateGeo([[hd.X(.06), hd.Y(.34)], [hd.X(.08), hd.Y(.78)], [hd.X(.24), hd.Y(.84)], [hd.X(.5), hd.Y(.2)]], 0, hh * .1), color: acc, bone: 'head'});
  rig.hot('crest', [hd.X(-.1), hd.Y(1.4), 0], 'head');
  const half = W / 2, chord = W * .13;
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'L' : 'R';
    const sh = [body * .72, Y0 + R * .35, s * R * .7], el = [body * .45, Y0 + W * .03, s * half * .24], wr = [body * .95, Y0 + W * .045, s * half * .44], tip = [-body * 1.5, Y0 + W * .01, s * half];
    rig.bone('uarm' + S, sh, 'back0'); rig.bone('farm' + S, el, 'uarm' + S); rig.bone('hand' + S, wr, 'farm' + S); rig.bone('wtip' + S, lerp(wr, tip, .5), 'hand' + S);
    rig.cap(sh, el, R * .34, R * .2, 'uarm' + S, {g: 'arm' + S}); rig.cap(el, wr, R * .2, R * .14, 'farm' + S, {g: 'arm' + S});
    rig.cap(wr, lerp(wr, tip, .5), R * .13, R * .08, 'hand' + S, {g: 'arm' + S}); rig.cap(lerp(wr, tip, .5), tip, R * .08, R * .03, 'wtip' + S, {g: 'arm' + S});
    for (let f = -1; f <= 1; f++) rig.part({geo: hornGeo(wr, [wr[0] + R * .5, wr[1], wr[2] + f * R * .2], [wr[0] + R * .75, wr[1] - R * .35, wr[2] + f * R * .28], R * .08, 0, 8, 6), color: CLAW, bone: 'hand' + S});
    const hip = [0, Y0 - R * .3, s * R * .55], foot = [-L * .24, Y0 - R * .8, s * R * 1.1], knee = [-L * .08, Y0 - R * .65, s * R * 1.0];
    rig.bone('thigh' + S, hip, 'hips'); rig.bone('shin' + S, knee, 'thigh' + S);
    rig.cap(hip, knee, R * .26, R * .12, 'thigh' + S, {g: 'leg' + S}); rig.cap(knee, foot, R * .12, R * .07, 'shin' + S, {g: 'leg' + S});
    for (let f = -1; f <= 1; f++) rig.cap(foot, [foot[0] - R * .55, foot[1] - R * .05, foot[2] + f * R * .18], R * .05, R * .025, 'shin' + S, {g: 'leg' + S});
    /* membrane, weighted between the arm bones and the body */
    const lead = [[0, sh, 'uarm' + S], [.24, el, 'farm' + S], [.44, wr, 'hand' + S], [.72, lerp(wr, tip, .5), 'wtip' + S], [1, tip, 'wtip' + S]];
    const nu = 40, nv = 8, pos = [], cols = [], si = [], sw = [], idx = [];
    const c0 = new THREE.Color(sp.colors[1]), c1 = new THREE.Color(sp.colors[0]), c = new THREE.Color();
    for (let i = 0; i <= nu; i++) {
      const t = i / nu; let k = 0; while (k < lead.length - 2 && lead[k + 1][0] < t) k++;
      const a = lead[k], b = lead[k + 1], u = (t - a[0]) / (b[0] - a[0]), le = lerp(a[1], b[1], u);
      const ctrl = [-chord * .55, Y0 - R * .1, s * half * .34];
      const te = [0, 1, 2].map(d => (1 - t) * (1 - t) * [-L * .1, Y0 - R * .5, s * R * .8][d] + 2 * t * (1 - t) * ctrl[d] + t * t * tip[d]);
      for (let j = 0; j <= nv; j++) {
        const v = j / nv, p = lerp(le, te, v); p[1] += Math.sin(Math.PI * v) * W * .008 * (1 - t);
        pos.push(...p);
        c.copy(c0).lerp(c1, v); if (Math.sin(t * 46 + v * 3) > .86) c.multiplyScalar(.86); if (v < .08) c.multiplyScalar(.75); cols.push(c.r, c.g, c.b);
        const bodyW = v * Math.max(0, 1 - t / .4), bA = rig.bi[a[2]], bB = rig.bi[b[2]];
        si.push(bA, bB, rig.bi.back0, 0); sw.push((1 - u) * (1 - bodyW), u * (1 - bodyW), bodyW, 0);
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; if (s > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
    rig.part({geo: g, color: '#ffffff', skinned: true, opts: {vertexColors: true, transparent: true, opacity: .97}});
    rig.anim.wings.push({bones: ['uarm' + S, 'farm' + S, 'hand' + S, 'wtip' + S], s});
    if (s > 0) { rig.hot('wing', [body * .1, Y0 + W * .05, half * .5], 'hand' + S); rig.hot('claw', [wr[0] + R, wr[1], wr[2]], 'hand' + S); rig.hot('foot', foot, 'shin' + S); }
  }
  rig.hot('neck', [nm[0], nm[1] + R * .6, 0], 'neck1'); rig.hot('skin', [body * .4, Y0, R * 1.05], 'back0');
  rig.anim.type = 'fly';
  return rig;
}

/* ---------- swimming reptiles ---------- */
export function marine(sp) {
  const m = sp.m, L = sp.len, rig = new Rig(), R = m.R * L, body = m.body * L, neck = m.neck * L, tail = m.tail * L, hl = m.hl * L, Y0 = L * .3, NR = m.nr * L;
  rig.bone('hips', [0, Y0, 0]);
  const mid = [body * .5, Y0, 0], sh = [body, Y0, 0];
  rig.bone('back0', [body * .12, Y0, 0], 'hips'); rig.cap([0, Y0, 0], mid, R * .82, R, 'back0', {sz: m.sz});
  rig.bone('chest', mid, 'back0'); rig.cap(mid, sh, R, R * .8, 'chest', {sz: m.sz}); rig.chest = 'chest';
  const n = m.nj, pts = [[...sh, Math.min(R * .75, NR * 2.4)]];
  for (let i = 1; i <= n; i++) { const t = i / n; pts.push([body + neck * t, Y0 + Math.sin(t * Math.PI * .75) * neck * (m.curve || 0), 0, NR * (1 + (1 - t) * .7)]); }
  rig.anim.neck = rig.chain('neck', pts, 'chest', {sz: .9}); rig.lastNeck = 'neck' + (n - 1); rig.anim.neck.push('head');
  const hb = pts[n];
  const tn = m.tn, tp = [[0, Y0, 0, R * .78]];
  for (let i = 1; i <= tn; i++) { const f = i / tn; tp.push([-tail * f, Y0 - (m.kink && f > .72 ? (f - .72) * tail * .55 : 0), 0, R * Math.max(.05, .76 * Math.pow(1 - f, .9))]); }
  rig.anim.tail = rig.chain('tail', tp, 'hips', {sz: m.tailSz || .7});
  const hh = hl * m.hh, hd = head(rig, [hb[0] + hl * .02, hb[1]], hl, hh, hl * m.hw, m.head, sp);
  const fl = m.fl * L;
  for (const [front, x] of [[true, body * .86], [false, body * .08]]) for (const s of [-1, 1]) {
    const S = (front ? 'F' : 'H') + (s < 0 ? 'L' : 'R'), g = 'fin' + S, k = front ? 1 : (m.hind || .9);
    const a = [x, Y0 - R * .45, s * R * m.sz * .72], md = [x - fl * .14 * k, Y0 - R * .62, a[2] + s * fl * .5 * k], tip = [x - fl * .55 * k, Y0 - R * .72, a[2] + s * fl * k];
    rig.bone('fin' + S, a, front ? 'chest' : 'back0'); rig.bone('finb' + S, md, 'fin' + S);
    rig.cap(a, md, fl * .13 * k, fl * .18 * k, 'fin' + S, {g, sy: .28}); rig.cap(md, tip, fl * .18 * k, fl * .03 * k, 'finb' + S, {g, sy: .24});
    rig.anim.flippers.push({a: 'fin' + S, b: 'finb' + S, s, phase: front ? 0 : 1.6});
    if (s > 0 && front) rig.hot('flipper', [md[0], md[1] + fl * .06, md[2]], 'finb' + S);
  }
  if (m.fluke) { const e = tp[tn], x = e[0];
    rig.part({geo: plateGeo([[x + L * .14, e[1] + R * .12], [x + L * .06, e[1] + L * .085], [x + L * .015, e[1] + L * .095], [x + L * .055, e[1] + L * .03], [x - L * .012, e[1] - L * .012], [x + L * .1, e[1] - R * .08]], 0, L * .006), color: sp.colors[1], bone: 'tail' + (tn - 1), rough: .5});
    rig.hot('tailtip', [x + L * .03, e[1] + L * .1, 0], 'tail' + (tn - 1));
  }
  rig.hot('back', [mid[0], Y0 + R * 1.15, 0], 'chest'); rig.hot('neck', [pts[Math.ceil(n / 2)][0], pts[Math.ceil(n / 2)][1] + NR * 1.6, 0], 'neck' + Math.min(n - 1, Math.ceil(n / 2)));
  rig.hot('tail', [tp[Math.ceil(tn / 2)][0], Y0 + R * .5, 0], 'tail' + Math.min(tn - 1, Math.ceil(tn / 2)));
  rig.hot('skin', [mid[0], Y0, R * m.sz * 1.02], 'chest'); rig.hot('belly', [mid[0], Y0 - R, R * .4], 'chest');
  rig.anim.type = 'swim';
  return rig;
}

export const PLANS = {biped, quad, ptero, marine};
