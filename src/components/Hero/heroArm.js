// hero-arm.js: a robot arm that stands on the page itself and puts the dot back on the "i" of your name.
//
// createArmHero({
//   stage,   // the hero <section> (position: relative)
//   letter,  // <span>i</span> inside the headline. Omit it to have the arm just move the ball along the floor
//   floor,   // the element whose top edge the arm stands on (your stats row)
//   labels,  // the three elements: AI, Computer Vision, Physical AI
//   theme,   // 'dark' | 'light'
// }) -> { setTheme, replay, destroy }
//
// The canvas uses an off-axis camera: 1 world unit is 1 CSS pixel on the page plane, so the 3D arm
// lines up with real HTML at any viewing angle. Joint angles come from inverse kinematics.
//
// Joints: base yaw (turntable), shoulder, elbow, wrist pitch, wrist roll, plus the gripper. After the
// intro the tip follows the mouse; when the mouse crosses to the right of the base, the turntable swings
// the arm round (tucking in while it turns) so it can reach that side too. Hold the button to grip.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const C = {
  dark: { link: '#e9e7e2', joint: '#2f3137', ball: '#e9a53a', ink: '#f2f1ee', dim: '#9a9ba1', k: ['#e9a53a', '#4fc08d', '#7d9bff'], env: 0.4, key: 2.5, shadow: 0.5 },
  light: { link: '#fbfaf7', joint: '#3a3d45', ball: '#d98a12', ink: '#17181a', dim: '#63656c', k: ['#9a6206', '#0c7a4c', '#3557cf'], env: 0.8, key: 2.0, shadow: 0.16 },
};
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
const lerp = (a, b, k) => a + (b - a) * k;
const APPROACH = -Math.PI * 1.05;   // the gripper reaches the letter from the right, slightly below
const REACH = 620;                  // the arm stands at most this far right of the letter, so it stays this size on wide screens
const MONO = '"DM Mono",ui-monospace,Menlo,Consolas,monospace';

export function createArmHero({ stage, letter, floor, labels = [], theme: name = 'dark', manual = false }) {
  let th = C[name] || C.dark;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = () => {
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
    stage.append(c); return c;
  };
  const gl = mk(), hud = mk(), ctx = hud.getContext('2d');
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = true;
  const key = new THREE.DirectionalLight('#fff3e2', 2.4); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; scene.add(key, key.target);

  const mat = (r, m = 0) => new THREE.MeshStandardMaterial({ roughness: r, metalness: m });
  const M = { link: mat(0.36), joint: mat(0.42, 0.4), ball: mat(0.35), led: new THREE.MeshBasicMaterial({ toneMapped: false }) };
  const catcher = new THREE.ShadowMaterial({ opacity: 0.2 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), catcher), ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), catcher);
  wall.receiveShadow = ground.receiveShadow = true; ground.rotation.x = -Math.PI / 2; scene.add(wall, ground);

  // Arm, built for a 390 px link and then scaled.
  const L = 390, TOOL = 112, SH = 128;
  const arm = new THREE.Group(); scene.add(arm);
  const add = (geo, m, p, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
  };
  const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 48);
  const drum = (p, r, w, z = 0) => {
    add(cyl(r, r, w), M.joint, p, 0, 0, z).rotation.x = Math.PI / 2;
    add(cyl(r * 0.82, r * 0.82, w + 8), M.link, p, 0, 0, z).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(r * 0.83, 1.7, 8, 60), M.led, p, 0, 0, z + w / 2 + 1);
  };
  const tube = (p, a, b, len, z) => { const o = add(cyl(b, a, len), M.link, p, len / 2, 0, z); o.rotation.z = -Math.PI / 2; };
  add(cyl(66, 72, 18), M.joint, arm, 0, 9, 0);
  const j0 = new THREE.Group(); arm.add(j0);                                      // base yaw
  add(cyl(58, 60, 10), M.link, j0, 0, 22, 0);
  add(new THREE.TorusGeometry(59, 1.6, 8, 72, Math.PI * 0.6), M.led, j0, 0, 22, 0).rotation.x = Math.PI / 2;
  add(cyl(40, 54, 96), M.link, j0, 0, 64, 0);
  const j1 = new THREE.Group(); j1.position.y = SH; j0.add(j1); drum(j1, 46, 100, 4);
  tube(j1, 31, 25, L, -22);
  const j2 = new THREE.Group(); j2.position.x = L; j1.add(j2); drum(j2, 36, 88, -4);
  tube(j2, 25, 19, L, 4);
  const j3 = new THREE.Group(); j3.position.x = L; j2.add(j3); drum(j3, 26, 64);
  add(cyl(16, 18, 34), M.link, j3, 38, 0, 0).rotation.z = Math.PI / 2;
  const j4 = new THREE.Group(); j3.add(j4);                                       // wrist roll, about the tool axis
  add(cyl(19, 19, 8), M.joint, j4, 50, 0, 0).rotation.z = Math.PI / 2;
  add(new RoundedBoxGeometry(18, 62, 34, 4, 6), M.joint, j4, 60);
  add(new RoundedBoxGeometry(26, 18, 26, 4, 5), M.joint, j4, 44, 25, 0);       // wrist camera
  add(cyl(7, 7, 5), M.led, j4, 58, 25, 0).rotation.z = Math.PI / 2;
  const fingers = [-1, 1].map((s) => { const g = new THREE.Group(); g.userData.s = s; j4.add(g); add(new RoundedBoxGeometry(52, 7, 18, 3, 3), M.link, g, 92); return g; });
  const ball = add(new THREE.SphereGeometry(1, 48, 32), M.ball, scene);

  // Layout, measured from the real page.
  let W = 0, H = 0, dpr = 1, G = null;
  function measure() {
    const s = stage.getBoundingClientRect(); W = s.width; H = s.height;
    const f = floor.getBoundingClientRect(), fy = -(f.top - s.top), right = f.right - s.left, left = f.left - s.left, wide = f.width > 820 && !!letter;
    let sx = wide ? right - Math.min(200, f.width * 0.17) : left + f.width * 0.74;
    let spot = null, dotR = 7;
    if (letter) {
      const cs = getComputedStyle(letter), fs = parseFloat(cs.fontSize);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const a = ctx.measureText('i'), stem = ctx.measureText('ı'); ctx.restore();
      const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0';
      letter.before(probe); const p = probe.getBoundingClientRect(); probe.remove();
      dotR = Math.max(4, (a.actualBoundingBoxRight + a.actualBoundingBoxLeft) * 0.6);
      const r = letter.getBoundingClientRect();
      spot = { x: r.left - s.left + (stem.actualBoundingBoxRight - stem.actualBoundingBoxLeft) / 2, y: -(p.bottom - s.top - a.actualBoundingBoxAscent + dotR * 0.95) };
      if (wide) sx = Math.min(sx, spot.x + REACH);
    }
    let k;
    if (wide) {   // smallest arm that can still reach the letter
      const far = (q) => Math.hypot(spot.x - Math.cos(APPROACH) * TOOL * q - sx, spot.y - Math.sin(APPROACH) * TOOL * q - fy - SH * q);
      k = 0.5; while (k < 1.4 && far(k) > 1.92 * L * k) k += 0.01;
    }
    else k = Math.min(0.46, f.width / 860);
    const br = Math.max(dotR, 12 * k);
    G = { wide, fy, sx, k, spot, dotR, br, shoulder: { x: sx, y: fy + SH * k }, pick: { x: sx - 270 * k, y: fy + br }, alt: { x: sx - 440 * k, y: fy + br },
      minX: wide ? spot.x + 130 : left, home: { x: sx - 335 * k, y: fy + 270 * k, a: -1.25, g: 1 } };
    arm.position.set(sx, fy, 0); arm.scale.setScalar(k);
    wall.position.set(W / 2, fy + H, -110 * k); wall.scale.set(W * 2, H * 2, 1);
    ground.position.set(W / 2, fy, -55 * k); ground.scale.set(W * 2, 110 * k, 1);
    key.target.position.set(sx - 200 * k, fy + 200 * k, 0); key.position.set(sx - 620 * k, fy + 1000 * k, 900 * k);
    Object.assign(key.shadow.camera, { left: -900 * k, right: 1300 * k, top: 800 * k, bottom: -700 * k, near: 10, far: 3200 * k });
    key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -0.0008; key.shadow.normalBias = 1.2;
    dpr = Math.min(devicePixelRatio || 1, W > 1500 ? 1.5 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); hud.width = W * dpr; hud.height = H * dpr;
  }

  // Tip pose {x, y, a: tool angle, g: grip opening} -> joint angles.
  function ik(p) {
    const k = G.k, l = L * k, S = G.shoulder;
    const wx = p.x - Math.cos(p.a) * TOOL * k - S.x, wy = p.y - Math.sin(p.a) * TOOL * k - S.y;
    const d = Math.min(Math.hypot(wx, wy), 2 * l - 0.5), dir = Math.atan2(wy, wx);
    const q1 = dir - Math.acos(d / (2 * l)), q2 = Math.PI - 2 * Math.asin(d / (2 * l));
    return [q1, q2, p.a - q1 - q2];
  }
  const near = (a) => { while (a > Math.PI * 0.5) a -= 2 * Math.PI; while (a < -Math.PI * 1.5) a += 2 * Math.PI; return a; };

  // phases: intro -> (wobble ->) fall -> see -> act -> idle. In idle the dot sits on the i; after
  // IDLE_DROP seconds it shakes loose on its own and the cycle repeats. A click on the dot does the
  // same at once; either way the timer restarts when the arm is back in idle.
  const IDLE_DROP = 15, GRAV = 2500;
  let phase = 'intro', t = 0, total = 0, plan = null, seated = true, idleT = 0;
  const pose = {}, eye = { x: 0, y: 0 }, ptr = { x: 0, y: 0, on: false, down: false, vx: 0, t: 0 };
  const b = { x: 0, y: 0, vx: 0, vy: 0, x0: 0, y0: 0, r: 0, mix: 0, dir: 1 };
  // yaw: turntable angle (0 = facing left, PI = facing right). side: which way the follow target lies.
  const J = { yaw: 0, yawT: 0, roll: 0, rollT: 0, side: 1 };

  function setLetter(dotless) { if (letter && G.wide) letter.textContent = dotless ? 'ı' : 'i'; }
  function seat() { const q = G.wide ? G.spot : G.pick; b.x = q.x; b.y = q.y; b.r = G.wide ? G.dotR : G.br; }
  // Knock the dot off. `shake` first wobbles it on the i (the automatic drop); a click skips that.
  function drop(shake = false) {
    if (phase !== 'idle' && phase !== 'intro') return;
    t = 0; idleT = 0; seated = false; b.x0 = b.x; b.y0 = b.y;
    if (!G.wide) { phase = 'see'; return; }
    b.dir = Math.random() < 0.65 ? 1 : -1;   // mostly tips toward the arm
    if (shake) { phase = 'wobble'; return; }
    launch();
  }
  function launch() {
    phase = 'fall'; t = 0; setLetter(true);
    b.vx = b.dir * (170 + Math.random() * 150); b.vy = 260 + Math.random() * 140;
  }
  // Ball physics after it leaves the i: gravity, bounces that lose energy, rolling friction, and
  // walls at the left end of the floor and at the robot's base. Returns true once it has settled.
  function physics(dt) {
    const k = G.k, lo = Math.max(G.spot.x + 20, G.shoulder.x - 470 * k), hi = G.shoulder.x - 165 * k;
    b.r = lerp(G.dotR, G.br, ease(t / 0.45));
    const floorY = G.fy + b.r;
    b.vy -= GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y <= floorY) {
      b.y = floorY;
      if (b.vy < -70) { b.vy = -b.vy * 0.56; b.vx *= 0.9; } else b.vy = 0;
    }
    const grounded = b.y <= floorY + 0.5 && b.vy === 0;
    if (grounded) b.vx *= Math.exp(-dt * 1.7);
    // walls only matter at floor height (in the air the ball is still over the headline)
    if (b.y < floorY + 140 * k) {
      if (b.x < lo + b.r && b.vx < 0) { b.x = lo + b.r; b.vx = -b.vx * 0.6; }
      if (b.x > hi - b.r && b.vx > 0) { b.x = hi - b.r; b.vx = -b.vx * 0.6; }
    }
    return grounded && Math.abs(b.vx) < 6 && t > 0.8;
  }
  function makePlan() {
    const P = { x: b.x, y: b.y }, k = G.k, D = -Math.PI / 2;
    const goal = G.wide ? G.spot : (Math.abs(b.x - G.pick.x) < 5 ? G.alt : G.pick), A = G.wide ? APPROACH : D;
    const c = Math.max(0.02, (G.br / k - 2) / 26), c2 = Math.max(0.02, ((G.wide ? G.dotR : G.br) / k - 2) / 26);
    const back = (n) => ({ x: goal.x - Math.cos(A) * n * k, y: goal.y - Math.sin(A) * n * k });
    const K = [
      [0, { ...pose }], [0.95, { ...P, y: P.y + 110 * k, a: D, g: 1 }], [1.45, { ...P, a: D, g: 1 }], [1.75, { ...P, a: D, g: c }],
      [2.5, { x: lerp(P.x, goal.x, 0.12), y: P.y + (G.wide ? 210 : 120) * k, a: lerp(D, A, 0.35), g: c }],
      [3.6, { ...back(70), a: A, g: c }], [4.15, { ...goal, a: A, g: c2 }], [4.45, { ...goal, a: A, g: 0.8 }], [5.0, { ...back(90), a: A, g: 1 }], [6.0, { ...G.home }],
    ];
    return { grab: 1.75, drop: 4.2, dur: 6, goal, f(s) {
      let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++;
      const e = ease((s - K[i][0]) / (K[i + 1][0] - K[i][0])), u = K[i][1], v = K[i + 1][1];
      return { x: lerp(u.x, v.x, e), y: lerp(u.y, v.y, e), a: lerp(u.a, v.a, e), g: lerp(u.g, v.g, e) };
    } };
  }
  function idlePose() {
    const h = { ...G.home };
    h.y += Math.sin(total * 1.1) * 5 * G.k;
    if (phase === 'wobble' || phase === 'fall' || phase === 'see') { h.a = near(Math.atan2(b.y - h.y, b.x - h.x)); h.x = lerp(h.x, b.x + 60 * G.k, 0.35); }
    else if (ptr.on && phase === 'idle') {
      // Follow the mouse. Work in the arm's own (left-facing) frame: fold the target about the base and
      // let the turntable face whichever side it is on.
      const k = G.k, S = G.shoulder;
      const tx = Math.max(G.minX, Math.min(W - 30, ptr.x)), ty = Math.min(-24, Math.max(G.fy + 70 * k, ptr.y));
      if (tx > S.x + 30) J.side = -1; else if (tx < S.x - 30) J.side = 1;
      let u = Math.abs(tx - S.x), v = ty - S.y, d = Math.hypot(u, v);
      const dMin = (TOOL + 0.55 * L) * k;
      if (d < dMin) { if (d < 1) { u = 0; v = 1; d = 1; } u *= dMin / d; v *= dMin / d; }
      // tuck in while the base is turning, so the arm swings round close to its column
      const c = Math.cos(J.yaw) ** 2; u = lerp(Math.min(u, 0.4 * L * k), u, c);
      const th2 = Math.max(-1.2, Math.min(1.5, Math.atan2(v, u)));
      h.x = S.x - u; h.y = S.y + v; h.a = -Math.PI - th2; h.g = ptr.down ? 0.06 : 0.85;
      J.yawT = J.side < 0 ? Math.PI : 0;
      J.rollT = Math.max(-1, Math.min(1, ptr.vx * 0.0022));
      return h;
    }
    J.yawT = 0; J.rollT = phase === 'idle' && !ptr.on ? 0.3 * Math.sin(total * 0.7) : 0;
    return h;
  }

  function step(dt) {
    if (!G) return;
    t += dt; total += dt;
    if (phase === 'intro' && t > 1.1) drop();
    if (phase === 'idle' && seated) {
      idleT += dt;
      // don't pull the ball away while someone is steering the arm
      const busy = ptr.down || (ptr.on && performance.now() - ptr.t < 1500);
      if (idleT > IDLE_DROP && !busy) drop(true);
    }
    if (phase === 'wobble') {   // rocks on the i, a little more each time, then tips off
      const w = Math.min(1, t / 1.1);
      b.x = b.x0 + Math.sin(t * 26) * G.dotR * 0.35 * w + b.dir * G.dotR * 0.5 * w * w;
      b.y = b.y0 + Math.abs(Math.sin(t * 13)) * G.dotR * 0.25 * w;
      if (t > 1.1) launch();
    }
    if (phase === 'fall' && physics(dt)) { b.vx = b.vy = 0; b.y = G.fy + b.r; phase = 'see'; t = 0; }
    if (phase !== 'intro') b.mix = Math.min(1, b.mix + dt * 3);
    if (phase === 'see' && t > 2.5) { phase = 'act'; t = 0; plan = makePlan(); }
    if (phase === 'act') {
      Object.assign(pose, plan.f(t));
      if (t >= plan.grab && !seated) {
        if (t < plan.drop) { b.x = pose.x; b.y = pose.y; if (G.wide) b.r = lerp(G.br, G.dotR, ease((t - 3.5) / 0.6)); }
        else { b.x = plan.goal.x; b.y = plan.goal.y; seated = true; }
      }
      if (t > plan.dur) { phase = 'idle'; t = 0; idleT = 0; }
      J.yawT = 0; J.rollT = 0;
    } else {
      const h = idlePose(), k = 1 - Math.exp(-dt * (ptr.on && phase === 'idle' ? 6 : 4.5));
      for (const n in h) pose[n] = lerp(pose[n], h[n], k);
    }
    if (stage.dataset.phase !== phase) stage.dataset.phase = phase;   // for tests and debugging
    J.yaw = lerp(J.yaw, J.yawT, 1 - Math.exp(-dt * 3.2));
    J.roll = lerp(J.roll, J.rollT, 1 - Math.exp(-dt * 5));
    ptr.vx *= Math.exp(-dt * 6);
    const ex = ptr.on ? (ptr.x / W - 0.5) * 520 : 0, ey = ptr.on ? (ptr.y / H + 0.5) * 260 : 0, q = 1 - Math.exp(-dt * 3);
    eye.x = lerp(eye.x, ex, q); eye.y = lerp(eye.y, ey, q);
  }

  function brackets(x, y, r, col, a) {
    const s = r * 0.7; ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.moveTo(x + i * r, y + j * (r - s)); ctx.lineTo(x + i * r, y + j * r); ctx.lineTo(x + i * (r - s), y + j * r); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  const v = new THREE.Vector3();
  function render() {
    if (!G || !W) return;
    const [a, c, d] = ik(pose); j1.rotation.z = a; j2.rotation.z = c; j3.rotation.z = d;
    j0.rotation.y = J.yaw; j4.rotation.x = J.roll;
    for (const f of fingers) f.position.y = f.userData.s * (5.5 + 26 * pose.g);
    ball.position.set(b.x, b.y, 0); ball.scale.setScalar(b.r);
    ball.visible = !G.wide || phase !== 'intro';
    ball.castShadow = !(G.wide && seated);
    M.ball.color.set(th.ink).lerp(new THREE.Color(th.ball), b.mix);

    const D = 1500, n = 100, fr = 4000, X = W / 2 + eye.x - W * 0.34, Y = -H / 2 + eye.y + H * 0.42;
    cam.position.set(X, Y, D); cam.updateMatrixWorld();
    cam.projectionMatrix.makePerspective(-X * n / D, (W - X) * n / D, -Y * n / D, (-H - Y) * n / D, n, fr);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const stageNo = phase === 'see' ? (t < 1.3 ? 0 : 1) : phase === 'act' && t < plan.drop + 0.4 ? 2 : -1;
    M.led.color.set(stageNo < 0 ? th.dim : th.k[stageNo]);
    renderer.render(scene, cam);

    labels.forEach((l, i) => { l.style.transition = 'opacity .3s'; l.style.opacity = stageNo < 0 || stageNo === i ? 1 : 0.35; });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const fs = G.wide ? 15 : 12; ctx.font = `500 ${fs}px ${MONO}`; ctx.textBaseline = 'alphabetic';
    if (phase === 'see' || (phase === 'act' && t < plan.grab)) {
      const say = G.wide ? 'put the dot back on the i' : 'move the ball', k2 = phase === 'see' ? Math.min(1, t / 1.0) : 1;
      const x = b.x - G.br - 22, y = -G.fy - 12;
      ctx.globalAlpha = phase === 'act' ? Math.max(0, 1 - t / 0.5) : 1;
      ctx.textAlign = 'right'; ctx.fillStyle = th.ink; ctx.fillText(say.slice(0, Math.floor(k2 * say.length)), x, y); ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }
    const seen = phase === 'see' ? ease((t - 1.3) / 0.35) : phase === 'act' ? 1 - ease((t - plan.drop) / 0.4) : 0;
    if (seen > 0) {
      const sz = G.wide ? G.spot : null;
      brackets(b.x, -b.y, b.r + 7, th.k[1], seen);
      if (phase === 'see') {   // what the wrist camera is looking at
        v.set(60, 25, 0).applyMatrix4(j3.matrixWorld).project(cam);
        const cx = (v.x * 0.5 + 0.5) * W, cy = (0.5 - v.y * 0.5) * H, g = b.r + 7;
        const an = Math.atan2(-b.y - cy, b.x - cx) + Math.PI / 2, ox = Math.cos(an) * g, oy = Math.sin(an) * g;
        ctx.globalAlpha = seen * 0.16; ctx.fillStyle = th.k[1]; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(b.x + ox, -b.y + oy); ctx.lineTo(b.x - ox, -b.y - oy); ctx.fill(); ctx.globalAlpha = 1;
      }
      if (sz) {
        const s2 = phase === 'see' ? ease((t - 1.8) / 0.35) : seen; brackets(sz.x, -sz.y, G.dotR + 7, th.k[1], s2);
        const p2 = phase === 'see' ? ease((t - 2.0) / 0.5) : seen, from = { x: b.x, y: b.y };
        ctx.fillStyle = th.k[2]; ctx.globalAlpha = p2;
        const m = { x: lerp(from.x, sz.x, 0.3), y: lerp(from.y, sz.y, 0.95) };
        for (let i = 1; i < 26; i++) {
          const u = i / 26; if (u > p2) break;
          const x = (1 - u) ** 2 * from.x + 2 * u * (1 - u) * m.x + u * u * sz.x, y = (1 - u) ** 2 * from.y + 2 * u * (1 - u) * m.y + u * u * sz.y;
          ctx.beginPath(); ctx.arc(x, -y, 1.8, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  const local = (e) => { const s = stage.getBoundingClientRect(); return [e.clientX - s.left, -(e.clientY - s.top)]; };
  const overBall = (x, y) => seated && phase === 'idle' && Math.hypot(x - b.x, y - b.y) < b.r + 18;
  const onMove = (e) => {
    const [x, y] = local(e), now = performance.now(), dt = Math.max(8, now - ptr.t);
    if (ptr.on) ptr.vx = lerp(ptr.vx, ((x - ptr.x) / dt) * 1000, 0.3);
    ptr.x = x; ptr.y = y; ptr.t = now; ptr.on = e.pointerType !== 'touch';
    stage.style.cursor = overBall(ptr.x, ptr.y) ? 'pointer' : '';
  };
  const onLeave = () => { ptr.on = false; ptr.down = false; };
  const onDown = (e) => { if (e.pointerType !== 'touch' && !e.target.closest?.('a,button,input,textarea')) ptr.down = true; };
  const onUp = () => { ptr.down = false; };
  const onClick = (e) => { if (!reduced && overBall(...local(e))) drop(); };   // drop() also restarts the idle timer
  stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave); stage.addEventListener('click', onClick);
  stage.addEventListener('pointerdown', onDown); window.addEventListener('pointerup', onUp);

  let raf = 0, last = 0, vis = true;
  const loop = (n) => { raf = requestAnimationFrame(loop); const dt = Math.min(0.04, (n - last) / 1000 || 0); last = n; step(dt); render(); };
  const run = () => {
    const go = vis && !document.hidden && !reduced && !manual && G;
    if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; run(); }); io.observe(stage);
  document.addEventListener('visibilitychange', run);
  function relayout() { measure(); Object.assign(pose, G.home); J.yaw = J.yawT = 0; J.side = 1; if (phase !== 'intro') { phase = 'idle'; seated = true; idleT = 0; setLetter(true); } seat(); render(); }
  const ro = new ResizeObserver(() => { const s = stage.getBoundingClientRect(); if (Math.abs(s.width - W) > 1 || Math.abs(s.height - H) > 1) relayout(); });

  function setTheme(nm) {
    th = C[nm] || C.dark; M.link.color.set(th.link); M.joint.color.set(th.joint); catcher.opacity = th.shadow;
    scene.environmentIntensity = th.env; key.intensity = th.key; render();
  }
  const ready = (document.fonts?.ready || Promise.resolve()).then(() => { relayout(); setTheme(name); ro.observe(stage); run(); });
  return {
    ready, setTheme, step, render, replay: () => drop(),
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', run);
      stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); stage.removeEventListener('click', onClick);
      stage.removeEventListener('pointerdown', onDown); window.removeEventListener('pointerup', onUp);
      if (letter) letter.textContent = 'i'; labels.forEach((l) => { l.style.opacity = ''; }); stage.style.cursor = '';
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); pm.dispose(); renderer.dispose(); gl.remove(); hud.remove();
    },
  };
}
