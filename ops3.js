import * as THREE from './three.module.min.js';

// Operations section: a 3x3 puzzle cube that starts in pieces and scrambled,
// then clicks one side into place per step as you scroll. Spins and can be dragged.
const sec = document.getElementById('ops');
const stage = document.getElementById('stage3');
const cv = document.getElementById('brain3');
const labelsEl = document.getElementById('labels3');
const hint = stage.querySelector('.hint3');
const items = [...document.querySelectorAll('#steps2 li')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAMES = items.map(li => li.dataset.short || li.querySelector('b').textContent);
const now3 = document.getElementById('now3'), now3b = now3.querySelector('b');

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
catch (e) { stage.style.display = 'none'; }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 11);
  scene.add(new THREE.HemisphereLight(0xf3efe8, 0x1c1916, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(4, 6, 7); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb9c8e0, 1.4); rim.position.set(-5, 2, -5); scene.add(rim);

  // faces = steps. axis, sign, and the view that shows that side
  const FACES = [
    { ax: 'y', s: -1, yaw: 0.7, pitch: -0.95 }, // 0 your tools (the base)
    { ax: 'x', s: -1, yaw: 1.2, pitch: 0.35 },  // 1 meetings
    { ax: 'z', s: -1, yaw: 2.75, pitch: 0.35 }, // 2 email + receipts
    { ax: 'x', s: 1, yaw: -1.2, pitch: 0.35 },  // 3 SOPs
    { ax: 'z', s: 1, yaw: -0.4, pitch: 0.35 },  // 4 a person approves
    { ax: 'y', s: 1, yaw: 0.6, pitch: 0.95 },   // 5 next steps (the top)
  ];
  const css = () => getComputedStyle(document.documentElement);
  const v = n => new THREE.Color(css().getPropertyValue(n).trim());
  let faceCols = [];
  // each side wears an element: earth, air, wood, metal, fire, water
  const readCols = () => { faceCols = [new THREE.Color('#c8b38f'), v('--blue-l'), new THREE.Color('#8a6f50'), v('--silver'), v('--ember'), v('--blue')]; };
  readCols();

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const cube = new THREE.Group(); scene.add(cube);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x16130f, roughness: 0.55, metalness: 0.2 });
  const bodyGeo = new THREE.BoxGeometry(0.96, 0.96, 0.96);
  const stickGeo = new THREE.PlaneGeometry(0.84, 0.84);
  const cubies = [], stickers = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(bodyGeo, bodyMat));
    const grp = FACES.findIndex(f => ({ x, y, z })[f.ax] === f.s);
    const c = { g, grp, jit: rnd(), base: new THREE.Vector3(x, y, z), scat: new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), rq: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)) };
    FACES.forEach((f, fi) => {
      const val = { x, y, z }[f.ax];
      if (val !== f.s) return;
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.15 });
      const m = new THREE.Mesh(stickGeo, mat);
      const n = new THREE.Vector3(f.ax === 'x' ? f.s : 0, f.ax === 'y' ? f.s : 0, f.ax === 'z' ? f.s : 0);
      m.position.copy(n).multiplyScalar(0.485);
      m.lookAt(n.clone().multiplyScalar(2));
      g.add(m);
      const st = { m, mat, face: fi, scr: Math.floor(rnd() * 6) };
      if (st.scr === fi) st.scr = (fi + 1 + Math.floor(rnd() * 5)) % 6;
      stickers.push(st);
    });
    cube.add(g); cubies.push(c);
  }

  const lb = document.createElement('div'); lb.className = 'lb3 on'; labelsEl.append(lb);

  // ---- interaction ----
  let yaw = 0.7, pitch = 0.45, vy = 0, dragging = false, lx = 0, ly = 0, idle = 99;
  stage.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; stage.setPointerCapture(e.pointerId); hint.style.opacity = 0; });
  stage.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    vy = dx * 0.009; yaw += vy; pitch = Math.max(-1.3, Math.min(1.3, pitch + dy * 0.006)); idle = 0;
  });
  const end = () => { dragging = false; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  addEventListener('palette', readCols);

  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.z = innerWidth < 861 ? 15 : 18;
    camera.updateProjectionMatrix();
  }
  size(); addEventListener('resize', size);
  let run = false; new IntersectionObserver(([e]) => run = e.isIntersecting).observe(sec);

  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  const ease = t => 1 - Math.pow(1 - t, 3);
  let picked = -1, playStart = -1, lastStep = -2, twistStart = -1e9, twistFace = -1, last = performance.now();
  const qa = new THREE.Quaternion(), axis = new THREE.Vector3(), tmp = new THREE.Vector3(), colTmp = new THREE.Color(), black = new THREE.Color(0);

  items.forEach((li, i) => { li.tabIndex = 0; const pick = () => { picked = picked === i ? -1 : i; }; li.addEventListener('click', pick); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }); });
  function frame(now) {
    requestAnimationFrame(frame);
    if (!run) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const r = sec.getBoundingClientRect();
    // plays on its own once the cube is fully in frame (section pinned); resets when scrolled back above
    if (r.top <= 4 && playStart < 0) playStart = now;
    if (r.top > innerHeight * 0.4) { playStart = -1; picked = -1; }
    const p = playStart < 0 ? 0 : Math.min(0.7, (now - playStart) / 1000 / 4.2 * 0.7);
    const assemble = reduced ? 1 : sm(0.0, 0.08, p);
    const step = Math.max(-1, Math.min(5, Math.floor((p - 0.02) / 0.09)));
    const finale = p > 0.6;
    // the list is separate from the build: items light only when clicked
    items.forEach((li, i) => { li.classList.toggle('on', i === picked); });
    if (step !== lastStep) { if (step > lastStep && step >= 0) { twistFace = step; twistStart = now; } lastStep = step; }

    // the cube keeps spinning; drag to turn it yourself
    idle += dt;
    if (!dragging && picked >= 0 && finale) {
      // turn to the clicked item's side and hold there
      const F = FACES[picked]; vy = 0;
      yaw += angDiff(yaw, F.yaw) * Math.min(1, dt * 6); pitch += (F.pitch - pitch) * Math.min(1, dt * 6);
    } else if (!dragging) {
      vy *= 0.93; yaw += vy + (reduced ? 0 : dt * 0.42);
      if (idle > 2.5) pitch += ((0.4 + 0.5 * Math.sin(now / 2600)) - pitch) * 0.02;
    }
    cube.rotation.set(pitch, yaw, 0, 'XYZ');

    // pieces fly in, one side's worth per step
    cubies.forEach(c => {
      const s0 = 0.02 + c.grp * 0.09 + c.jit * 0.02;
      const a = reduced ? (c.grp <= step || finale ? 1 : 0) : sm(s0 - 0.03, s0 + 0.06, p);
      const far = 1 - a;
      c.g.position.copy(c.base).multiplyScalar(1 + far * 2.2).addScaledVector(c.scat, far * 3.2);
      if (far > 0 && !reduced) c.g.position.y += Math.sin(now / 900 + c.jit * 6) * 0.25 * far;
      c.g.quaternion.identity().slerp(c.rq, far);
      c.g.scale.setScalar(0.55 + 0.45 * a);
    });

    // a side takes its color once its step arrives
    stickers.forEach(st => {
      const solved = finale || st.face <= step;
      colTmp.copy(faceCols[solved ? st.face : st.scr]);
      if (!solved) colTmp.multiplyScalar(0.72);
      st.mat.color.lerp(colTmp, 0.12);
      const on = finale ? (picked >= 0 && st.face === picked) : st.face === step;
      st.mat.emissive.copy(on ? faceCols[st.face] : black);
      st.mat.emissiveIntensity = on ? 0.22 + 0.1 * Math.sin(now / 260) : 0;
    });

    if (step >= 0) { const t = finale ? (picked >= 0 ? NAMES[picked] : 'All six, together.') : NAMES[step]; if (now3b.textContent !== t) now3b.textContent = t; now3.classList.add('on'); }
    else now3.classList.remove('on');
    lb.style.opacity = 0;

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
