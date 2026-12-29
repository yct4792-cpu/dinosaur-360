/* Imagined calls made on the spot with WebAudio. Nobody knows what dinosaurs really sounded like. */
let ctx = null;
export function roar(sp) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume && ctx.resume();
  } catch (e) { return; }
  const t = ctx.currentTime + .02, out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
  const env = (node, a, d, peak, start = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t + start); g.gain.exponentialRampToValueAtTime(peak, t + start + a); g.gain.exponentialRampToValueAtTime(.0001, t + start + a + d); node.connect(g); g.connect(out); };
  const osc = (type, f0, f1, dur, start = 0, wob = 0, depth = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t + start); o.frequency.exponentialRampToValueAtTime(f1, t + start + dur); if (wob) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = wob; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency); l.start(t + start); l.stop(t + start + dur + .1); } o.start(t + start); o.stop(t + start + dur + .1); return o; };
  const noise = (dur, type, f, q, start = 0) => { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * (dur + .1)), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); s.start(t + start); return fl; };
  const low = (n, f) => { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f; n.connect(fl); return fl; };
  const size = Math.max(.4, Math.min(3, Math.sqrt(sp.len / 6)));
  const crest = sp.m.crest === 'tube' || sp.m.crest === 'helmet';
  if (sp.group === 'pterosaur' || sp.len < 2.2) { // chirps and squawks
    const f = sp.group === 'pterosaur' ? 520 : 900 / Math.sqrt(sp.len);
    for (let i = 0; i < 3; i++) { env(osc('sawtooth', f * (1.2 - i * .08), f * .65, .16, i * .2, 38, f * .12), .02, .15, .14, i * .2); env(noise(.16, 'bandpass', f * 2, 3, i * .2), .02, .13, .08, i * .2); }
  } else if (crest) { // hollow horn
    for (const [m, v] of [[1, .32], [2.01, .12], [3, .05]]) env(osc('triangle', 130 * m, 108 * m, 1.7, 0, 5, 3 * m), .25, 1.45, v);
  } else if (sp.group === 'sauropod' || sp.group === 'sauropodomorph') { // deep moan
    env(osc('sine', 68 / size * 1.4, 40, 2.1, 0, 4, 4), .5, 1.6, .5); env(low(osc('sawtooth', 102 / size * 1.3, 70, 2.1, 0, 6, 5), 260), .5, 1.55, .18); env(noise(2, 'lowpass', 180, 1), .6, 1.3, .12);
  } else if (sp.group === 'marine') {
    env(osc('sine', 90, 45, 1.6, 0, 9, 14), .15, 1.4, .45); env(noise(1.6, 'lowpass', 420, 6), .2, 1.3, .2);
  } else if (sp.group === 'theropod') { // growl then roar
    const f = 115 / size;
    env(low(osc('sawtooth', f * 1.1, f * .55, 1.9, 0, 27, f * .22), 900 / size), .18, 1.65, .34); env(low(osc('square', f * .52, f * .34, 1.9, 0, 19, f * .1), 340), .25, 1.55, .2); env(noise(1.8, 'bandpass', 520 / size, .9), .14, 1.55, .3);
  } else { // grunts and bellows
    const f = 130 / size;
    for (const [s, d] of [[0, .45], [.55, .95]]) { env(low(osc('sawtooth', f, f * .7, d, s, 22, f * .15), 620), .08, d - .1, .3, s); env(noise(d, 'lowpass', 500, 1, s), .06, d - .1, .16, s); }
  }
}
