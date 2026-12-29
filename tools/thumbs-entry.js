/* runs in a headless browser: renders one picture per animal, and the app icon */
import {Viewer, makeModel} from '../src/viewer.js';
import S from '../data/species.js';
let v;
function setup(w, h) { if (v) { v.detach(); v.renderer.dispose(); } const host = document.getElementById('h'); host.style.width = w + 'px'; host.style.height = h + 'px'; v = new Viewer({thumb: true}); v.attach(host); v.stop(); }
window.ids = S.map(s => s.id);
window.thumb = id => {
  if (!v) setup(400, 300);
  const sp = S.find(s => s.id === id), model = makeModel(sp);
  v.homeYaw = .55; v.homePitch = sp.m.plan === 'ptero' ? .5 : .1;
  v.show([{sp, model}]); v.ground.visible = false;
  v.t = 1; v.cam.dist *= .97;
  v.frame(.001);
  const url = v.canvas.toDataURL('image/webp', .82); model.dispose(); return url;
};
window.icon = () => {
  setup(512, 512);
  const sp = S[0], model = makeModel(sp);
  v.homeYaw = .42; v.homePitch = .04; v.show([{sp, model}]); v.ground.visible = false; v.roarT = 1.1; v.t = 1;
  model.root.updateMatrixWorld(true);
  const p = model.hots.head.position.clone(); model.hots.head.getWorldPosition(p);
  v.cam.target.copy(p); v.cam.target.y -= .5; v.cam.target.x += .1; v.cam.dist = 6.4; v.cam.yaw = .5; v.goal = null;
  v.frame(.001);
  return v.canvas.toDataURL('image/png');
};
