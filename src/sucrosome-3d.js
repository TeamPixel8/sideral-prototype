/*
  3D sucrosome for the "Science: layers" section.

  What it does
  - Draws one sucrosome as a ball with a corner cut out, so all four layers show.
  - The ball turns slowly. People can drag it to turn it.
  - Picking a layer (in the list, or by clicking the ball) fades the layers outside it
    and shows a label that points at it.

  How it is loaded
  - theme.js loads this file only when the section comes near the screen.
  - This file is the source. The file the theme uses is theme/assets/sucrosome-3d.js.
    After a change here, run: npm run build:3d

  Layer order: 0 = outer shell ... 3 = iron core. It must match the order of the
  layer blocks in the section.
*/
import {
  CanvasTexture, Color, DirectionalLight, DoubleSide, Group, HemisphereLight,
  InstancedMesh, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PerspectiveCamera,
  PMREMGenerator, Raycaster, RingGeometry, Scene, SphereGeometry, SRGBColorSpace, Vector2, Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const PI = Math.PI;

/* Radius of each layer (the ball is 1 unit), its colour and how shiny it is */
const LAYERS = [
  { inner: 0.86, outer: 1.0, color: 0xe2700f, cut: 0xf09a32, roughness: 0.32, clearcoat: 0.8 },
  { inner: 0.7, outer: 0.86, color: 0xeeb422, cut: 0xf4c53a, roughness: 0.55, clearcoat: 0.1, beads: true },
  { inner: 0.5, outer: 0.7, color: 0xe9d9bd, cut: 0xefe2ca, roughness: 0.9, clearcoat: 0 },
  { inner: 0, outer: 0.5, color: 0x8c0a16, cut: 0x8c0a16, roughness: 0.38, clearcoat: 0.5 },
];

const GHOST = 0.05; // how visible a faded layer stays
const VIEW = { yaw: -PI / 4 + 0.2, pitch: 0.42 }; // resting angle: the cut corner faces the viewer

/* The cut face of the phospholipid layer: two rows of "heads and tails", drawn once on a canvas */
function lipidTexture(inner, outer) {
  const size = 1024, c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'), mid = size / 2, k = mid / outer;
  g.fillStyle = '#f4c53a';
  g.fillRect(0, 0, size, size);
  g.strokeStyle = g.fillStyle = '#9c5206';
  g.lineWidth = 5;
  g.lineCap = 'round';
  const band = outer - inner, count = 56;
  for (let i = 0; i < count; i++) {
    const a = (i + 0.5) / count * PI * 2, cos = Math.cos(a), sin = Math.sin(a);
    const rows = [[outer - band * 0.16, outer - band * 0.47], [inner + band * 0.16, inner + band * 0.47]];
    rows.forEach(([head, tail]) => {
      g.beginPath();
      g.moveTo(mid + cos * head * k, mid + sin * head * k);
      g.lineTo(mid + cos * tail * k, mid + sin * tail * k);
      g.stroke();
      g.beginPath();
      g.arc(mid + cos * head * k, mid + sin * head * k, band * 0.1 * k, 0, PI * 2);
      g.fill();
    });
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* One layer: the round outside with one corner (an eighth of the ball) left out, plus the three flat cut faces */
function buildLayer(def, index) {
  const group = new Group();
  const skin = new MeshPhysicalMaterial({
    color: def.color, roughness: def.roughness, metalness: 0, clearcoat: def.clearcoat, clearcoatRoughness: 0.25,
    transparent: true, envMapIntensity: 0.55,
  });
  const materials = [skin]; // the round outside: stays faintly visible when the layer is faded
  const details = []; // cut faces and beads: hidden completely when the layer is faded
  const add = (geometry, material) => {
    const mesh = new Mesh(geometry, material);
    mesh.userData.layer = index;
    mesh.renderOrder = LAYERS.length - index; // inner layers first, so faded outer layers blend over them
    group.add(mesh);
    return mesh;
  };

  if (def.inner === 0) {
    add(new SphereGeometry(def.outer, 64, 48), skin); // the core is a whole ball
    skin.emissive = new Color(0x2a0306);
  } else {
    add(new SphereGeometry(def.outer, 72, 28, 0, PI * 2, PI / 2, PI / 2), skin); // bottom half
    add(new SphereGeometry(def.outer, 56, 28, PI, PI * 1.5, 0, PI / 2), skin); // top half, minus a quarter
    const face = new MeshStandardMaterial({
      color: def.beads ? 0xffffff : def.cut, roughness: 0.8, metalness: 0, side: DoubleSide, transparent: true, envMapIntensity: 0.5,
      map: def.beads ? lipidTexture(def.inner, def.outer) : null,
    });
    details.push(face);
    const ring = new RingGeometry(def.inner, def.outer, 40, 1, 0, PI / 2);
    add(ring, face); // back face of the cut
    add(ring, face).rotation.x = PI / 2; // floor of the cut
    add(ring, face).rotation.y = -PI / 2; // side face of the cut
  }

  if (def.beads) {
    /* Small beads over the surface: the "heads" of the phospholipid layer */
    const total = 620, spots = [], dummy = new Object3D(), margin = 0.045;
    for (let i = 0; i < total; i++) {
      const y = 1 - (i + 0.5) / total * 2, r = Math.sqrt(1 - y * y), a = i * PI * (3 - Math.sqrt(5));
      const p = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(def.outer);
      if (!(p.x > -margin && p.y > -margin && p.z > -margin)) spots.push(p); // none in the cut corner
    }
    const beadMaterial = new MeshStandardMaterial({ color: 0xffdf8a, roughness: 0.45, transparent: true, envMapIntensity: 0.6 });
    const beads = new InstancedMesh(new SphereGeometry(0.03, 12, 10), beadMaterial, spots.length);
    spots.forEach((p, i) => { dummy.position.copy(p); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix); });
    beads.userData.layer = index;
    beads.renderOrder = LAYERS.length - index;
    group.add(beads);
    details.push(beadMaterial);
  }

  /* Where the label points: the middle of this layer, high on the back face of the cut (the core: its surface) */
  const mid = (def.inner + def.outer) / 2, lift = 1.08;
  const anchor = def.inner === 0
    ? new Vector3(0.45, 0.8, 0.4).normalize().multiplyScalar(def.outer)
    : new Vector3(mid * Math.cos(lift), mid * Math.sin(lift), 0);

  return { group, materials, details, anchor, opacity: 1, scale: 1 };
}

export default function init(root) {
  const stage = root.querySelector('[data-sucrosome-stage]');
  const buttons = Array.from(root.querySelectorAll('[data-layer]'));
  if (!stage || !buttons.length) return;

  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (error) {
    root.classList.remove('is-loading'); // no WebGL: the flat drawing stays
    return;
  }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping; // keeps the brand colours from washing out
  renderer.toneMappingExposure = 0.9;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  stage.insertBefore(canvas, stage.querySelector('[data-sucrosome-pointer]')); // under the label and its line

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // soft studio reflections
  const key = new DirectionalLight(0xffffff, 1.7);
  key.position.set(-2.5, 4, 5);
  const rim = new DirectionalLight(0xffc98a, 1.1);
  rim.position.set(4, 1.5, -3);
  scene.add(key, rim, new HemisphereLight(0xffffff, 0x3b0a12, 0.35));

  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 5.3);

  const ball = new Group();
  ball.rotation.order = 'XYZ';
  scene.add(ball);
  const layers = LAYERS.map(buildLayer);
  layers.forEach((layer, index) => {
    ball.add(layer.group);
    if (!still) { layer.opacity = 0; layer.scale = 1 + 0.14 * (LAYERS.length - index); } // start apart, then close in
  });

  /* Label and its pointer line, drawn in HTML over the canvas */
  const label = stage.querySelector('[data-sucrosome-label]');
  const labelNumber = label.querySelector('[data-number]');
  const labelName = label.querySelector('[data-name]');
  const lines = stage.querySelectorAll('[data-sucrosome-line]');
  const dot = stage.querySelector('[data-sucrosome-dot]');

  let selected = Math.max(0, buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
  let size = 0, visible = false, frame = 0, started = performance.now(), last = started;
  const drag = { active: false, moved: 0, x: 0, y: 0, yaw: 0, pitch: 0, idleAt: 0 };
  const pointer = new Vector2(), raycaster = new Raycaster(), point = new Vector3();

  function setLabel() {
    labelNumber.textContent = String(selected + 1).padStart(2, '0');
    labelName.textContent = (buttons[selected].querySelector('[data-layer-name]') || buttons[selected]).textContent.trim();
  }

  function select(index) {
    selected = index;
    if (!still) layers[index].scale *= 1.04; // a small pop on the picked layer
    setLabel();
    label.classList.remove('is-in');
    void label.offsetWidth; // restart the label's fade-in
    label.classList.add('is-in');
    wake();
  }

  function resize() {
    const next = Math.round(stage.clientWidth);
    if (!next || next === size) return;
    size = next;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    wake();
  }

  /* Which layer is under the pointer? Faded layers are skipped, so a click goes through them. */
  function layerAt(event) {
    const box = canvas.getBoundingClientRect();
    pointer.set((event.clientX - box.left) / box.width * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(ball, true).find((h) => layers[h.object.userData.layer].opacity > 0.5);
    return hit ? hit.object.userData.layer : -1;
  }

  canvas.addEventListener('pointerdown', (event) => {
    drag.active = true;
    drag.moved = 0;
    drag.x = event.clientX;
    drag.y = event.clientY;
    canvas.setPointerCapture(event.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (drag.active) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.yaw = Math.max(-1.1, Math.min(1.1, drag.yaw + dx * 0.008));
      drag.pitch = Math.max(-0.5, Math.min(0.5, drag.pitch + dy * 0.006));
      wake();
    } else if (event.pointerType === 'mouse') {
      canvas.style.cursor = layerAt(event) >= 0 ? 'pointer' : 'grab';
    }
  });
  const release = (event) => {
    if (!drag.active) return;
    drag.active = false;
    drag.idleAt = performance.now();
    if (drag.moved < 6 && event.type === 'pointerup') {
      const index = layerAt(event);
      if (index >= 0 && buttons[index]) buttons[index].click(); // the list button keeps the state
    }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  root.addEventListener('sucrosome:select', (event) => select(event.detail.index));

  function placeLabel(layer) {
    point.copy(layer.anchor).applyMatrix4(ball.matrixWorld).project(camera);
    const x = (point.x + 1) / 2 * size, y = (1 - point.y) / 2 * size;
    const stageBox = stage.getBoundingClientRect(), box = label.getBoundingClientRect();
    const endX = box.left - stageBox.left, endY = box.top - stageBox.top + box.height / 2;
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    /* Label to the right of the point: a line with one bend. Label above the point (narrow screens): a straight line. */
    const points = x < endX - 30
      ? `${x},${y} ${endX - 18},${endY} ${endX},${endY}`
      : `${x},${y} ${Math.min(Math.max(x, endX + 22), endX + box.width - 22)},${endY + box.height / 2}`;
    lines.forEach((line) => line.setAttribute('points', points));
  }

  function render(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000), t = (now - started) / 1000;
    last = now;
    const ease = still ? 1 : 1 - Math.exp(-dt * 7);
    let settling = false;

    layers.forEach((layer, index) => {
      const wantOpacity = index < selected ? GHOST : 1;
      const wantScale = index < selected ? 1 + 0.045 * (selected - index) : 1;
      layer.opacity += (wantOpacity - layer.opacity) * ease;
      layer.scale += (wantScale - layer.scale) * ease;
      if (Math.abs(wantOpacity - layer.opacity) > 0.002) settling = true;
      layer.group.scale.setScalar(layer.scale);
      const solid = layer.opacity > 0.9, detail = Math.max(0, (layer.opacity - GHOST) / (1 - GHOST));
      layer.materials.forEach((m) => { m.opacity = layer.opacity; m.depthWrite = solid; });
      layer.details.forEach((m) => { m.opacity = detail; m.depthWrite = solid; m.visible = detail > 0.01; });
    });

    /* After a drag, the ball drifts back to its resting angle */
    if (!drag.active && now - drag.idleAt > 1800) {
      const back = still ? 1 : 1 - Math.exp(-dt * 1.4);
      drag.yaw -= drag.yaw * back;
      drag.pitch -= drag.pitch * back;
      if (Math.abs(drag.yaw) + Math.abs(drag.pitch) > 0.002) settling = true;
    }
    const sway = still ? 0 : 1;
    ball.rotation.y = VIEW.yaw + drag.yaw + Math.sin(t * 0.45) * 0.2 * sway;
    ball.rotation.x = VIEW.pitch + drag.pitch + Math.sin(t * 0.33) * 0.05 * sway;
    ball.position.y = Math.sin(t * 0.8) * 0.03 * sway;
    ball.updateMatrixWorld();

    renderer.render(scene, camera);
    placeLabel(layers[selected]);

    if (!root.classList.contains('is-3d')) {
      root.classList.remove('is-loading');
      root.classList.add('is-3d');
      label.classList.add('is-in');
    }
    if (visible && (!still || drag.active || settling)) wake();
  }

  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(render);
  }

  setLabel();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting; // nothing is drawn while the section is off screen
    last = performance.now();
    wake();
  }).observe(stage);
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); root.classList.remove('is-3d'); });
  canvas.addEventListener('webglcontextrestored', wake);
  resize();
}
