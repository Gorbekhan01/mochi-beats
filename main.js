import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/* ============================================================
   1. 6 Muted Palettes, Weather Particles & Popovers
   ============================================================ */
const PALETTES = [
  { id: "warm-stone", name: "Warm Stone", weather: "notes", defaultProp: 0 },
  { id: "sage-mist", name: "Sage Mist", weather: "stars", defaultProp: 1 },
  { id: "dusty-sky", name: "Dusty Sky", weather: "rain", defaultProp: 0 },
  { id: "soft-sand", name: "Soft Sand", weather: "notes", defaultProp: 1 },
  { id: "muted-lavender", name: "Muted Lavender", weather: "petals", defaultProp: 2 },
  { id: "pale-peach", name: "Pale Peach", weather: "petals", defaultProp: 2 },
];

const FLOOR_PROPS = [
  { id: "matcha", name: "Matcha Cup", key: "propMatcha" },
  { id: "cactus", name: "Mini Cactus", key: "propCactus" },
  { id: "dango", name: "Dango Plate", key: "propDango" },
  { id: "none", name: "None", key: null },
];

let currentPaletteIdx = 0;
let currentPropIdx = 0;
const themeNameEl = document.getElementById("theme-name");
const propNameEl = document.getElementById("prop-name");

function applyFloorProp(idx) {
  currentPropIdx = idx;
  const fp = FLOOR_PROPS[idx];
  if (propNameEl) propNameEl.textContent = fp.name;
  for (const item of FLOOR_PROPS) {
    if (item.key && rig[item.key]) {
      rig[item.key].visible = item.key === fp.key;
    }
  }
}

function stepFloorProp(delta) {
  applyFloorProp((currentPropIdx + delta + FLOOR_PROPS.length) % FLOOR_PROPS.length);
}

function applyPalette(idx) {
  currentPaletteIdx = idx;
  const p = PALETTES[idx];
  document.body.dataset.theme = p.id;
  themeNameEl.textContent = p.name;
  initWeatherParticles(p.weather);
  applyFloorProp(p.defaultProp);
}

function randomizePalette() {
  let next = currentPaletteIdx;
  while (next === currentPaletteIdx) {
    next = Math.floor(Math.random() * PALETTES.length);
  }
  applyPalette(next);
}

function stepPalette(delta) {
  const next = (currentPaletteIdx + delta + PALETTES.length) % PALETTES.length;
  applyPalette(next);
}

// Collapsible Popovers (close cleanly on outside click)
const tracksBtn = document.getElementById("tracks-toggle");
const tracksPop = document.getElementById("tracks-popover");
const customizerBtn = document.getElementById("customizer-toggle");
const customizerPop = document.getElementById("customizer-popover");
const ambientBtn = document.getElementById("ambient-toggle");
const ambientPop = document.getElementById("ambient-popover");

const POPOVERS = [
  { btn: tracksBtn, pop: tracksPop },
  { btn: customizerBtn, pop: customizerPop },
  { btn: ambientBtn, pop: ambientPop },
];

function togglePopover(targetBtn, targetPop) {
  const willOpen = targetPop.hidden;
  for (const { btn, pop } of POPOVERS) {
    pop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }
  if (willOpen) {
    targetPop.hidden = false;
    targetBtn.setAttribute("aria-expanded", "true");
  }
}

for (const { btn, pop } of POPOVERS) {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePopover(btn, pop);
  });
}

document.addEventListener("click", (e) => {
  for (const { btn, pop } of POPOVERS) {
    if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) {
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
  }
});

document.getElementById("theme-prev-btn").addEventListener("click", () => stepPalette(-1));
document.getElementById("theme-next-btn").addEventListener("click", () => stepPalette(1));
document.getElementById("prop-prev-btn").addEventListener("click", () => stepFloorProp(-1));
document.getElementById("prop-next-btn").addEventListener("click", () => stepFloorProp(1));

/* ============================================================
   2. Weather Particle Canvas & Waveform Horizon Canvas
   ============================================================ */
const weatherCanvas = document.getElementById("weather-canvas");
const wCtx = weatherCanvas.getContext("2d");
const waveCanvas = document.getElementById("waveform-canvas");
const waveCtx = waveCanvas.getContext("2d");

let weatherParticles = [];
let currentWeatherType = "notes";

function resize2DCanvases() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (const c of [weatherCanvas, waveCanvas]) {
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
  }
  wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function createWeatherParticle(type, randomY = false) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return {
    type,
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -20,
    size: 4 + Math.random() * 6,
    speedY: type === "rain" ? 240 + Math.random() * 160 : 16 + Math.random() * 24,
    speedX: type === "rain" ? -45 : (Math.random() - 0.5) * 18,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.16 + Math.random() * 0.25,
  };
}

function initWeatherParticles(type) {
  currentWeatherType = type;
  const count = type === "rain" ? 36 : 18;
  weatherParticles = Array.from({ length: count }, () => createWeatherParticle(type, true));
}

function drawWeather(dt, t) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  wCtx.clearRect(0, 0, w, h);
  wCtx.strokeStyle = "#1e1e1c";
  wCtx.lineWidth = 1.25;
  wCtx.lineCap = "round";

  for (const p of weatherParticles) {
    p.x += p.speedX * dt + (p.type !== "rain" ? Math.sin(t + p.phase) * 8 * dt : 0);
    p.y += p.speedY * dt;

    if (p.y > h + 25 || p.x < -30 || p.x > w + 30) {
      Object.assign(p, createWeatherParticle(currentWeatherType, false));
    }

    wCtx.save();
    wCtx.globalAlpha = p.alpha;
    wCtx.translate(p.x, p.y);

    if (p.type === "rain") {
      wCtx.beginPath();
      wCtx.moveTo(0, 0);
      wCtx.lineTo(-3, 14);
      wCtx.stroke();
    } else if (p.type === "petals") {
      wCtx.rotate(Math.sin(t * 1.2 + p.phase) * 0.6);
      wCtx.beginPath();
      wCtx.ellipse(0, 0, p.size * 0.7, p.size * 0.35, 0, 0, Math.PI * 2);
      wCtx.stroke();
    } else if (p.type === "stars") {
      const s = p.size * (0.7 + 0.3 * Math.sin(t * 2.2 + p.phase));
      wCtx.beginPath();
      wCtx.moveTo(-s, 0);
      wCtx.lineTo(s, 0);
      wCtx.moveTo(0, -s);
      wCtx.lineTo(0, s);
      wCtx.stroke();
    } else {
      wCtx.beginPath();
      wCtx.ellipse(0, 4, 3.2, 2.3, -0.3, 0, Math.PI * 2);
      wCtx.moveTo(2.8, 3.5);
      wCtx.lineTo(2.8, -6);
      wCtx.lineTo(6.5, -4);
      wCtx.stroke();
    }
    wCtx.restore();
  }
}

function drawWaveformHorizon(timeData, isPlaying) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const yBase = h * 0.655;

  waveCtx.clearRect(0, 0, w, h);
  waveCtx.strokeStyle = "rgba(30, 30, 28, 0.32)";
  waveCtx.lineWidth = 1.4;
  waveCtx.beginPath();

  const segments = 96;
  const centerStart = w * 0.22;
  const centerEnd = w * 0.78;

  for (let i = 0; i <= segments; i++) {
    const x = (i / segments) * w;
    let offset = 0;
    if (isPlaying && timeData && x > centerStart && x < centerEnd) {
      const normX = (x - centerStart) / (centerEnd - centerStart);
      const envelope = Math.sin(normX * Math.PI);
      const bin = Math.floor(normX * (timeData.length - 1));
      const sample = (timeData[bin] - 128) / 128;
      offset = sample * 26 * envelope;
    }
    const y = yBase + offset;
    if (i === 0) waveCtx.moveTo(x, y);
    else waveCtx.lineTo(x, y);
  }
  waveCtx.stroke();
}

resize2DCanvases();

/* ============================================================
   3. Floating Hand-Drawn Ink FX (Hearts, Notes, Zzz)
   ============================================================ */
const fxLayer = document.getElementById("fx-layer");

const FX_SVGS = {
  heart: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#1e1e1c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20 C12 20 4 14 4 8.5 C4 5.8 6.2 4 8.5 4 C10.2 4 11.4 5 12 6.2 C12.6 5 13.8 4 15.5 4 C17.8 4 20 5.8 20 8.5 C20 14 12 20 12 20 Z"/></svg>`,
  note1: `<svg viewBox="0 0 24 28" width="18" height="21" fill="none" stroke="#1e1e1c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="8" cy="21" rx="4.2" ry="3.2" transform="rotate(-18 8 21)"/><path d="M11.8 20 V5 C15 6.5 18 8.5 19 12"/></svg>`,
  note2: `<svg viewBox="0 0 32 28" width="22" height="19" fill="none" stroke="#1e1e1c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="7" cy="22" rx="3.8" ry="2.8" transform="rotate(-18 7 22)"/><ellipse cx="21" cy="19" rx="3.8" ry="2.8" transform="rotate(-18 21 19)"/><path d="M10.5 21 V6 L24.5 3.5 V18"/></svg>`,
  zzz: `<svg viewBox="0 0 28 24" width="20" height="17" fill="none" stroke="#1e1e1c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6 H12 L4 14 H12"/><path d="M16 11 H22 L16 17 H22"/></svg>`,
  spiral: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#1e1e1c" stroke-width="1.5" stroke-linecap="round"><path d="M12 12 m-1 0 a1 1 0 1 0 2 0 a2.5 2.5 0 1 0 -5 0 a4.5 4.5 0 1 0 9 0 a6.5 6.5 0 1 0 -13 0"/></svg>`,
};

function spawnInkFX(kind, screenX, screenY) {
  const el = document.createElement("div");
  el.className = "fx-item";
  el.style.left = `${screenX}px`;
  el.style.top = `${screenY}px`;
  el.style.setProperty("--dx", `${((Math.random() - 0.5) * 44).toFixed(1)}px`);
  el.style.setProperty("--dy", `${(-70 - Math.random() * 55).toFixed(1)}px`);
  el.style.setProperty("--r0", `${(-14 + Math.random() * 28).toFixed(1)}deg`);
  el.style.setProperty("--r1", `${(-18 + Math.random() * 36).toFixed(1)}deg`);
  el.style.setProperty("--dur", `${(1.8 + Math.random() * 0.9).toFixed(2)}s`);
  el.innerHTML = FX_SVGS[kind];
  fxLayer.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

/* ============================================================
   4. Hooke's Law Spring Physics
   ============================================================ */
class Spring {
  constructor(initial = 0, stiffness = 0.16, damping = 0.78) {
    this.val = initial;
    this.vel = 0;
    this.stiffness = stiffness;
    this.damping = damping;
  }
  impulse(force) {
    this.vel += force;
  }
  step(target, dtScale = 1) {
    const force = (target - this.val) * this.stiffness * dtScale;
    this.vel = (this.vel + force) * Math.pow(this.damping, dtScale);
    this.val += this.vel * dtScale;
    return this.val;
  }
}

const springs = {
  liftX: new Spring(0, 0.16, 0.76),
  liftY: new Spring(0, 0.17, 0.72),
  bodyRotX: new Spring(0, 0.15, 0.78),
  bodyRotZ: new Spring(0, 0.12, 0.78),
  bodyRotY: new Spring(0, 0.12, 0.80),
  squash: new Spring(0, 0.22, 0.70),
  pinch: new Spring(0, 0.18, 0.75),
  cupPulse: new Spring(1, 0.24, 0.72),
};

/* ============================================================
   5. Three.js Cel-Shaded Scene, Customizer & Chopstick Drag
   ============================================================ */
const canvas = document.getElementById("scene-canvas");
const loaderOverlay = document.getElementById("loader-overlay");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 40);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 0.95;
controls.maxDistance = 4.6;
controls.maxPolarAngle = Math.PI * 0.55;

function updateCameraFraming(resetPosition = true) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  camera.aspect = aspect;

  if (aspect < 0.8) {
    // Portrait mobile: pull back & widen FOV slightly so cat + side prop stay framed
    camera.fov = 46;
    const dist = THREE.MathUtils.clamp(1.95 / Math.max(aspect, 0.45), 2.35, 3.65);
    controls.maxDistance = Math.max(4.6, dist + 1.2);
    if (resetPosition) {
      camera.position.set(0.14, 0.52, dist);
      controls.target.set(0.14, 0.24, 0);
    }
  } else if (aspect < 1.1) {
    // Tablet / square aspect
    camera.fov = 44;
    controls.maxDistance = 4.2;
    if (resetPosition) {
      camera.position.set(0.10, 0.48, 2.25);
      controls.target.set(0.10, 0.26, 0);
    }
  } else {
    // Desktop / landscape
    camera.fov = 40;
    controls.maxDistance = 3.6;
    if (resetPosition) {
      camera.position.set(0.06, 0.46, 1.88);
      controls.target.set(0.06, 0.28, 0);
    }
  }

  camera.updateProjectionMatrix();
  controls.update();
}

updateCameraFraming(true);

scene.add(new THREE.AmbientLight(0xffffff, 0.90));
const keyLight = new THREE.DirectionalLight(0xfffcf5, 0.95);
keyLight.position.set(2.2, 3.6, 2.8);
scene.add(keyLight);

// 2-step DataTexture gradient map for soft pastel 2-tone cel shading
const gradData = new Uint8Array([218, 255]);
const toonGradient = new THREE.DataTexture(gradData, 2, 1, THREE.RedFormat);
toonGradient.minFilter = THREE.NearestFilter;
toonGradient.magFilter = THREE.NearestFilter;
toonGradient.generateMipmaps = false;
toonGradient.needsUpdate = true;

// Flat dark-taupe oval floor shadow
const floorShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.29, 48),
  new THREE.MeshBasicMaterial({ color: 0x8d8473, transparent: true, opacity: 0.42, depthWrite: false })
);
floorShadow.rotation.x = -Math.PI / 2;
floorShadow.scale.set(1.05, 0.85, 1.0);
floorShadow.position.y = 0.001;
scene.add(floorShadow);

// Concentric thin-ink soundwave ripples on the floor
const ripples = [];
const rippleGeo = new THREE.RingGeometry(0.29, 0.296, 64);
for (let i = 0; i < 4; i++) {
  const mesh = new THREE.Mesh(
    rippleGeo,
    new THREE.MeshBasicMaterial({ color: 0x1e1e1c, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.002 + i * 0.0002;
  scene.add(mesh);
  ripples.push({ mesh, active: false, age: 0, maxAge: 1.35 });
}
let nextRippleIdx = 0;
let lastRippleAt = 0;

function triggerRipple(t) {
  if (t - lastRippleAt < 0.32) return;
  lastRippleAt = t;
  const r = ripples[nextRippleIdx];
  nextRippleIdx = (nextRippleIdx + 1) % ripples.length;
  r.active = true;
  r.age = 0;
  r.mesh.scale.set(1, 0.85, 1);
  r.mesh.material.opacity = 0.50;
}

const rig = {
  catBody: null,
  eyesOpen: null,
  eyesClosed: null,
  eyesDizzy: null,
  blush: null,
  headphones: null,
  leftEarcup: null,
  rightEarcup: null,
  chopsticks: null,
  propMatcha: null,
  matchaSteam: null,
  propCactus: null,
  propDango: null,
  pinchMeshes: [],
  rest: {},
  materials: {},
};

applyPalette(0);

const FUR_PRESETS = {
  cream: { body: "#D5D3C7", shadow: "#B5AA96" },
  ginger: { body: "#E2A878", shadow: "#C78D65" },
  charcoal: { body: "#4A4945", shadow: "#393834" },
  calico: { body: "#F2EDE2", shadow: "#D4936A" },
};

const BEATS_PRESETS = {
  black: { band: "#2E2E2B", cup: "#EAE8DF", accent: "#9B8D76" },
  red: { band: "#B8423E", cup: "#B8423E", accent: "#D5D3C7" },
  cream: { band: "#EAE8DF", cup: "#EAE8DF", accent: "#9B8D76" },
  sage: { band: "#7D917E", cup: "#DCE4DC", accent: "#556656" },
};

function applyFurPreset(key) {
  const p = FUR_PRESETS[key];
  if (!p) return;
  if (rig.materials.Mat_MochiBody) rig.materials.Mat_MochiBody.color.set(p.body);
  if (rig.materials.Mat_MochiShadow) rig.materials.Mat_MochiShadow.color.set(p.shadow);
}

function applyBeatsPreset(key) {
  const p = BEATS_PRESETS[key];
  if (!p) return;
  if (rig.materials.Mat_BeatsCharcoal) rig.materials.Mat_BeatsCharcoal.color.set(p.band);
  if (rig.materials.Mat_BeatsCream) rig.materials.Mat_BeatsCream.color.set(p.cup);
  if (rig.materials.Mat_BeatsTaupe) rig.materials.Mat_BeatsTaupe.color.set(p.accent);
}

document.getElementById("fur-swatches").addEventListener("click", (e) => {
  const btn = e.target.closest(".swatch-btn");
  if (!btn) return;
  document.querySelectorAll("#fur-swatches .swatch-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  applyFurPreset(btn.dataset.fur);
});

document.getElementById("beats-swatches").addEventListener("click", (e) => {
  const btn = e.target.closest(".swatch-btn");
  if (!btn) return;
  document.querySelectorAll("#beats-swatches .swatch-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  applyBeatsPreset(btn.dataset.beats);
});

const gltfLoader = new GLTFLoader();
gltfLoader.load(
  "models/cat_beats.glb",
  (gltf) => {
    const model = gltf.scene;
    model.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const converted = mats.map((m) => {
        if (!m) return m;
        if (rig.materials[m.name]) return rig.materials[m.name];
        const unlit = m.name === "Mat_InkOutline" || m.name === "Mat_EyeBlack" || m.name === "Mat_EyeRim" || m.name === "Mat_Ink";
        const newMat = unlit
          ? new THREE.MeshBasicMaterial({ color: m.color, side: THREE.FrontSide })
          : new THREE.MeshToonMaterial({ color: m.color, gradientMap: toonGradient });
        newMat.name = m.name;
        rig.materials[m.name] = newMat;
        return newMat;
      });
      obj.material = Array.isArray(obj.material) ? converted : converted[0];
    });

    rig.catBody = model.getObjectByName("CatBody");
    rig.eyesOpen = model.getObjectByName("EyesOpen");
    rig.eyesClosed = model.getObjectByName("EyesClosed");
    rig.eyesDizzy = model.getObjectByName("EyesDizzy");
    rig.blush = model.getObjectByName("Blush");
    rig.headphones = model.getObjectByName("Headphones");
    rig.leftEarcup = model.getObjectByName("LeftEarcup");
    rig.rightEarcup = model.getObjectByName("RightEarcup");
    rig.chopsticks = model.getObjectByName("Chopsticks");
    rig.propMatcha = model.getObjectByName("PropMatcha");
    rig.matchaSteam = model.getObjectByName("MatchaSteam");
    rig.propCactus = model.getObjectByName("PropCactus");
    rig.propDango = model.getObjectByName("PropDango");

    // Collect morph-target meshes on CatBody (for PinchStretch)
    rig.pinchMeshes = [];
    if (rig.catBody) {
      // Direct children of CatBody that hold CatBody's primitives (exclude Eyes/Headphones/etc.)
      for (const child of rig.catBody.children) {
        if (child.isMesh && child.morphTargetInfluences?.length) {
          const idx = child.morphTargetDictionary?.PinchStretch ?? 0;
          rig.pinchMeshes.push({ mesh: child, idx });
        }
      }
      if (rig.catBody.isMesh && rig.catBody.morphTargetInfluences?.length) {
        const idx = rig.catBody.morphTargetDictionary?.PinchStretch ?? 0;
        rig.pinchMeshes.push({ mesh: rig.catBody, idx });
      }
    }

    if (rig.eyesClosed) rig.eyesClosed.visible = false;
    if (rig.eyesDizzy) rig.eyesDizzy.visible = false;
    if (rig.eyesOpen) rig.eyesOpen.visible = true;
    if (rig.blush) rig.blush.visible = false;
    if (rig.chopsticks) rig.chopsticks.visible = false;
    applyFurPreset("cream");
    applyFloorProp(currentPropIdx);

    if (rig.matchaSteam) {
      rig.rest.steamPos = rig.matchaSteam.position.clone();
      rig.rest.steamScale = rig.matchaSteam.scale.clone();
    }

    if (rig.catBody) {
      rig.rest.bodyPos = rig.catBody.position.clone();
      rig.rest.bodyRot = rig.catBody.rotation.clone();
      rig.rest.bodyScale = rig.catBody.scale.clone();
    }
    if (rig.leftEarcup) rig.rest.leftCupScale = rig.leftEarcup.scale.clone();
    if (rig.rightEarcup) rig.rest.rightCupScale = rig.rightEarcup.scale.clone();

    scene.add(model);
    loaderOverlay.classList.add("hidden");
  },
  undefined,
  (err) => {
    console.error("Failed to load cat_beats.glb:", err);
    loaderOverlay.querySelector(".mono").textContent = "Failed to load models/cat_beats.glb";
  }
);

function handleViewportResize() {
  updateCameraFraming(true);
  renderer.setSize(window.innerWidth, window.innerHeight);
  resize2DCanvases();
}

window.addEventListener("resize", handleViewportResize);
window.addEventListener("orientationchange", () => {
  setTimeout(handleViewportResize, 120);
});

/* ============================================================
   6. Chopstick Mode, Drag-to-Lift & Petting
   ============================================================ */
const chopstickBtn = document.getElementById("chopstick-btn");
let chopstickMode = false;
let isDraggingChopstick = false;
let dragStartClientX = 0;
let dragStartClientY = 0;
let dragBaseX = 0;
let dragBaseY = 0;
let targetLiftX = 0;
let targetLiftY = 0;
let dragVelX = 0;
let lastPointerClientX = 0;

let isPettingDown = false;
let pettingUntil = 0;
let lastHeartAt = 0;
let tapTimes = [];
let dizzyUntil = 0;
let lastSpiralAt = 0;
const mouseNDC = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();

function setChopstickMode(active) {
  chopstickMode = active;
  chopstickBtn.classList.toggle("active", active);
  if (rig.chopsticks) rig.chopsticks.visible = active;
  if (rig.headphones) rig.headphones.visible = !active;
  if (!active) {
    isDraggingChopstick = false;
    targetLiftX = 0;
    targetLiftY = 0;
    dragVelX = 0;
    controls.enabled = true;
    // Landing bounce if released from air
    if (springs.liftY.val > 0.06) {
      springs.squash.impulse(0.09);
    }
  } else {
    springs.pinch.impulse(0.06);
  }
}

chopstickBtn.addEventListener("click", () => {
  if (chopstickBtn.disabled) return;
  setChopstickMode(!chopstickMode);
});

function projectWorldToScreen(vec) {
  const v = vec.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * window.innerWidth,
    y: (-v.y * 0.5 + 0.5) * window.innerHeight,
  };
}

function triggerPet(clientX, clientY, nowSec) {
  // Snappy 500ms recovery after petting stops
  pettingUntil = nowSec + 0.50;
  springs.squash.impulse(0.065);
  if (nowSec - lastHeartAt > 0.22) {
    lastHeartAt = nowSec;
    spawnInkFX("heart", clientX, clientY - 12);
  }
}

function registerTapForDizzy(nowSec) {
  tapTimes.push(nowSec);
  tapTimes = tapTimes.filter((ts) => nowSec - ts <= 1.2);
  if (tapTimes.length >= 5) {
    tapTimes = [];
    dizzyUntil = nowSec + 3.0;
    springs.bodyRotZ.impulse(0.14);
    springs.squash.impulse(0.08);
  }
}

canvas.addEventListener("pointerdown", (e) => {
  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  if (!rig.catBody) return;

  raycaster.setFromCamera(mouseNDC, camera);
  const targets = [rig.catBody, rig.chopsticks].filter(Boolean);
  const hits = raycaster.intersectObjects(targets, true);
  if (hits.length === 0) return;

  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    // Ignore if pointer capture is unsupported
  }

  if (chopstickMode) {
    isDraggingChopstick = true;
    controls.enabled = false;
    dragStartClientX = e.clientX;
    dragStartClientY = e.clientY;
    lastPointerClientX = e.clientX;
    dragBaseX = targetLiftX;
    dragBaseY = targetLiftY;
    canvas.style.cursor = "grabbing";
  } else {
    isPettingDown = true;
    controls.enabled = false;
    registerTapForDizzy(clock.elapsedTime);
    triggerPet(e.clientX, e.clientY, clock.elapsedTime);
  }
});

// Prevent iOS Safari scroll/pull-to-refresh when touching the 3D canvas
canvas.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length === 1) e.preventDefault();
  },
  { passive: false }
);

window.addEventListener("pointermove", (e) => {
  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;

  if (isDraggingChopstick) {
    const dx = (e.clientX - dragStartClientX) / (window.innerHeight * 0.55);
    const dy = (dragStartClientY - e.clientY) / (window.innerHeight * 0.55);
    targetLiftX = THREE.MathUtils.clamp(dragBaseX + dx, -0.55, 0.55);
    targetLiftY = THREE.MathUtils.clamp(dragBaseY + dy, 0.0, 0.58);

    const instantVelX = (e.clientX - lastPointerClientX) * 0.015;
    dragVelX = THREE.MathUtils.lerp(dragVelX, instantVelX, 0.4);
    lastPointerClientX = e.clientX;

    // Spawn happy ink heart when lifted high or shaken
    if ((targetLiftY > 0.25 || Math.abs(dragVelX) > 0.25) && clock.elapsedTime - lastHeartAt > 0.45) {
      lastHeartAt = clock.elapsedTime;
      spawnInkFX("heart", e.clientX, e.clientY - 20);
    }
    return;
  }

  if (isPettingDown && rig.catBody) {
    raycaster.setFromCamera(mouseNDC, camera);
    if (raycaster.intersectObjects([rig.catBody], true).length > 0) {
      triggerPet(e.clientX, e.clientY, clock.elapsedTime);
    }
  }
});

function endPointerInteraction(e) {
  if (e?.pointerId !== undefined) {
    try {
      if (canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  }
  if (isDraggingChopstick) {
    isDraggingChopstick = false;
    controls.enabled = true;
    canvas.style.cursor = "grab";
    const wasHigh = targetLiftY > 0.12;
    targetLiftX = 0;
    targetLiftY = 0;
    dragVelX = 0;
    if (wasHigh) {
      // Elastic boing upon release
      setTimeout(() => {
        if (!isDraggingChopstick) springs.squash.impulse(0.11);
      }, 140);
    }
  }
  if (isPettingDown) {
    isPettingDown = false;
    controls.enabled = true;
  }
}

window.addEventListener("pointerup", endPointerInteraction);
window.addEventListener("pointercancel", endPointerInteraction);

/* ============================================================
   7. Audio Engine: Playlist, Procedural Demos & Ambient Mixer
   ============================================================ */
const audioEl = document.getElementById("audio-element");
const uploadInput = document.getElementById("audio-upload");
const playPauseBtn = document.getElementById("play-pause-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const iconPlay = document.getElementById("icon-play");
const iconPause = document.getElementById("icon-pause");
const trackTitleEl = document.getElementById("track-title");
const progressBar = document.getElementById("progress-bar");
const timeReadoutEl = document.getElementById("time-readout");
const playlistToggle = document.getElementById("playlist-toggle");
const playlistDrawer = document.getElementById("playlist-drawer");
const playlistList = document.getElementById("playlist-list");
const playlistCount = document.getElementById("playlist-count");
const demo1Btn = document.getElementById("demo-1-btn");
const demo2Btn = document.getElementById("demo-2-btn");
const dropOverlay = document.getElementById("drop-overlay");

let audioCtx = null;
let analyser = null;
let masterGain = null;
let freqData = null;
let timeData = null;
let sourceConnected = false;
let isSeeking = false;

const playlist = [];
let currentTrackIdx = -1;
let activeSource = "none"; // "none" | "demo" | "playlist" | "audius"
let activeDemo = null;
let isDemoPlaying = false;
let demoElapsed = 0;
const DEMO_DURATION = 96;
let demoTimerId = null;
let demoStep = 0;
let nextNoteTime = 0;

let rainGain = null;
let vinylGain = null;
let ambientStarted = false;

// Live Lo-Fi Audio Filters
let blanketFilter = null;
let dryGain = null;
let reverbNode = null;
let reverbWetGain = null;
let underBlanket = false;
let dreamySlowed = false;

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

function setMarqueeTitle(text) {
  trackTitleEl.textContent = text;
  trackTitleEl.classList.remove("scrolling");
  requestAnimationFrame(() => {
    const wrap = document.getElementById("marquee-wrap");
    if (trackTitleEl.scrollWidth > wrap.clientWidth + 4) {
      trackTitleEl.classList.add("scrolling");
    }
  });
}

function createReverbImpulse(ctx, seconds = 2.1, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  return impulse;
}

function applyAudioFilters() {
  if (!audioCtx || !blanketFilter) return;
  const now = audioCtx.currentTime;
  blanketFilter.frequency.setTargetAtTime(underBlanket ? 480 : 22000, now, 0.06);
  blanketFilter.Q.setTargetAtTime(underBlanket ? 1.2 : 0.7, now, 0.06);

  if (reverbWetGain && dryGain) {
    reverbWetGain.gain.setTargetAtTime(dreamySlowed ? 0.42 : 0.0, now, 0.08);
    dryGain.gain.setTargetAtTime(dreamySlowed ? 0.78 : 1.0, now, 0.08);
  }

  audioEl.playbackRate = dreamySlowed ? 0.88 : 1.0;
  if ("preservesPitch" in audioEl) audioEl.preservesPitch = !dreamySlowed;
  if ("mozPreservesPitch" in audioEl) audioEl.mozPreservesPitch = !dreamySlowed;
  if ("webkitPreservesPitch" in audioEl) audioEl.webkitPreservesPitch = !dreamySlowed;
}

function ensureAudioGraph() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    blanketFilter = audioCtx.createBiquadFilter();
    blanketFilter.type = "lowpass";
    blanketFilter.frequency.value = 22000;

    dryGain = audioCtx.createGain();
    dryGain.gain.value = 1.0;

    reverbNode = audioCtx.createConvolver();
    reverbNode.buffer = createReverbImpulse(audioCtx);
    reverbWetGain = audioCtx.createGain();
    reverbWetGain.gain.value = 0.0;

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    freqData = new Uint8Array(analyser.frequencyBinCount);
    timeData = new Uint8Array(analyser.fftSize);

    masterGain.connect(blanketFilter);
    blanketFilter.connect(dryGain);
    dryGain.connect(analyser);
    blanketFilter.connect(reverbNode);
    reverbNode.connect(reverbWetGain);
    reverbWetGain.connect(analyser);
    analyser.connect(audioCtx.destination);
    applyAudioFilters();
  }
  if (!sourceConnected) {
    const src = audioCtx.createMediaElementSource(audioEl);
    src.connect(masterGain);
    sourceConnected = true;
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (!ambientStarted) {
    initAmbientNodes();
    ambientStarted = true;
  }
}

function initAmbientNodes() {
  const rainLen = audioCtx.sampleRate * 3;
  const rainBuf = audioCtx.createBuffer(1, rainLen, audioCtx.sampleRate);
  const rData = rainBuf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < rainLen; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.950 * b2 + white * 0.048;
    rData[i] = (b0 + b1 + b2 + white * 0.08) * 0.5;
  }
  const rainSrc = audioCtx.createBufferSource();
  rainSrc.buffer = rainBuf;
  rainSrc.loop = true;

  const rainFilter = audioCtx.createBiquadFilter();
  rainFilter.type = "bandpass";
  rainFilter.frequency.value = 1100;
  rainFilter.Q.value = 0.65;

  rainGain = audioCtx.createGain();
  rainGain.gain.value = (Number(document.getElementById("rain-slider").value) / 100) * 0.35;
  rainSrc.connect(rainFilter).connect(rainGain).connect(audioCtx.destination);
  rainSrc.start();

  const vinylLen = audioCtx.sampleRate * 4;
  const vinylBuf = audioCtx.createBuffer(1, vinylLen, audioCtx.sampleRate);
  const vData = vinylBuf.getChannelData(0);
  for (let i = 0; i < vinylLen; i++) {
    vData[i] = Math.random() < 0.0028 ? (Math.random() * 2 - 1) * 0.75 : (Math.random() * 2 - 1) * 0.015;
  }
  const vinylSrc = audioCtx.createBufferSource();
  vinylSrc.buffer = vinylBuf;
  vinylSrc.loop = true;

  const vinylFilter = audioCtx.createBiquadFilter();
  vinylFilter.type = "highpass";
  vinylFilter.frequency.value = 1800;

  vinylGain = audioCtx.createGain();
  vinylGain.gain.value = (Number(document.getElementById("vinyl-slider").value) / 100) * 0.35;
  vinylSrc.connect(vinylFilter).connect(vinylGain).connect(audioCtx.destination);
  vinylSrc.start();
}

document.getElementById("blanket-btn").addEventListener("click", (e) => {
  underBlanket = !underBlanket;
  e.currentTarget.classList.toggle("active", underBlanket);
  e.currentTarget.setAttribute("aria-pressed", String(underBlanket));
  ensureAudioGraph();
  applyAudioFilters();
});

document.getElementById("dreamy-btn").addEventListener("click", (e) => {
  dreamySlowed = !dreamySlowed;
  e.currentTarget.classList.toggle("active", dreamySlowed);
  e.currentTarget.setAttribute("aria-pressed", String(dreamySlowed));
  ensureAudioGraph();
  applyAudioFilters();
});

document.getElementById("rain-slider").addEventListener("input", (e) => {
  const val = Number(e.target.value);
  document.getElementById("rain-val").textContent = `${val}%`;
  ensureAudioGraph();
  if (rainGain) rainGain.gain.setTargetAtTime((val / 100) * 0.35, audioCtx.currentTime, 0.05);
});

document.getElementById("vinyl-slider").addEventListener("input", (e) => {
  const val = Number(e.target.value);
  document.getElementById("vinyl-val").textContent = `${val}%`;
  ensureAudioGraph();
  if (vinylGain) vinylGain.gain.setTargetAtTime((val / 100) * 0.35, audioCtx.currentTime, 0.05);
});

const DEMO_TRACKS = {
  1: {
    name: "01 · Midnight Tea (Lo-Fi)",
    bpm: 72,
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ],
  },
  2: {
    name: "02 · Rainy Terrace (Chill)",
    bpm: 82,
    chords: [
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [174.61, 220.0, 261.63, 329.63],
      [130.81, 164.81, 196.0, 246.94],
      [196.0, 246.94, 293.66, 329.63],
    ],
  },
};

function playKick(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(118, time);
  osc.frequency.exponentialRampToValueAtTime(38, time + 0.14);
  gain.gain.setValueAtTime(0.68, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
  osc.connect(gain).connect(masterGain);
  osc.start(time);
  osc.stop(time + 0.3);
}

function playSnare(time) {
  const bufSize = Math.floor(audioCtx.sampleRate * 0.12);
  const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buf;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400;
  filter.Q.value = 0.8;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.22, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
  src.connect(filter).connect(gain).connect(masterGain);
  src.start(time);
}

function playHat(time, accent = false) {
  const bufSize = Math.floor(audioCtx.sampleRate * 0.045);
  const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buf;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 6500;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(accent ? 0.09 : 0.045, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
  src.connect(filter).connect(gain).connect(masterGain);
  src.start(time);
}

function playEpChord(freqs, time, dur) {
  const lp = audioCtx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1150, time);
  lp.connect(masterGain);

  freqs.forEach((f, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = idx === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(f, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.075, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain).connect(lp);
    osc.start(time + idx * 0.015);
    osc.stop(time + dur + 0.05);
  });
}

function scheduleDemoStep(demoId, step, time) {
  const track = DEMO_TRACKS[demoId];
  const stepDur = 60 / track.bpm / 2;
  const barStep = step % 8;

  if (barStep === 0) {
    const chordIdx = Math.floor(step / 8) % track.chords.length;
    playEpChord(track.chords[chordIdx], time, stepDur * 7.5);
  }
  if (barStep === 0 || barStep === 3 || (demoId === 2 && barStep === 5)) {
    playKick(time);
  }
  if (barStep === 2 || barStep === 6) {
    playSnare(time);
  }
  playHat(time, barStep % 2 === 0);
}

function stopDemoPlayback() {
  isDemoPlaying = false;
  if (demoTimerId) {
    clearInterval(demoTimerId);
    demoTimerId = null;
  }
}

function updatePlayUI(playing) {
  iconPlay.hidden = playing;
  iconPause.hidden = !playing;
  playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  // Automatically retract Chopsticks when music plays; enable Chopstick button when paused
  if (playing && chopstickMode) {
    setChopstickMode(false);
  }
  chopstickBtn.disabled = playing;
}

function startDemoPlayback(demoId) {
  ensureAudioGraph();
  if (!audioEl.paused) audioEl.pause();
  stopDemoPlayback();

  activeSource = "demo";
  activeDemo = demoId;
  isDemoPlaying = true;
  nextNoteTime = audioCtx.currentTime + 0.04;
  demoStep = Math.floor((demoElapsed / DEMO_DURATION) * 128);

  const track = DEMO_TRACKS[demoId];
  demoTimerId = setInterval(() => {
    if (!isDemoPlaying) return;
    const speedFactor = dreamySlowed ? 0.88 : 1.0;
    const stepDur = 60 / (track.bpm * speedFactor) / 2;
    while (nextNoteTime < audioCtx.currentTime + 0.14) {
      scheduleDemoStep(activeDemo, demoStep, nextNoteTime);
      nextNoteTime += stepDur;
      demoStep++;
    }
  }, 40);

  demo1Btn.classList.toggle("active", demoId === 1);
  demo2Btn.classList.toggle("active", demoId === 2);
  setMarqueeTitle(track.name);
  updatePlayUI(true);
}

demo1Btn.addEventListener("click", () => {
  demoElapsed = 0;
  startDemoPlayback(1);
  tracksPop.hidden = true;
  tracksBtn.setAttribute("aria-expanded", "false");
});

/* --- Audius Public API Search & Streaming --- */
const audiusForm = document.getElementById("audius-form");
const audiusInput = document.getElementById("audius-search");
const audiusResults = document.getElementById("audius-results");
const audiusChips = document.getElementById("audius-chips");

async function searchAudiusTracks(query) {
  const q = query.trim();
  if (!q) return;
  audiusResults.innerHTML = `<li class="audius-status mono">Searching Audius...</li>`;
  try {
    const url = `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(q)}&app_name=MochiBeats`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const tracks = (json.data || []).slice(0, 6);
    if (!tracks.length) {
      audiusResults.innerHTML = `<li class="audius-status">No tracks found.</li>`;
      return;
    }
    audiusResults.innerHTML = "";
    tracks.forEach((track) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "audius-track-btn";
      const artist = track.user?.name || "Unknown Artist";
      btn.innerHTML = `<span class="audius-track-title">${track.title}</span><span class="audius-track-artist">${artist}</span>`;
      btn.addEventListener("click", () => streamAudiusTrack(track));
      li.appendChild(btn);
      audiusResults.appendChild(li);
    });
  } catch (err) {
    console.warn("Audius search failed:", err);
    audiusResults.innerHTML = `<li class="audius-status">Could not reach Audius API.</li>`;
  }
}

async function streamAudiusTrack(track) {
  stopDemoPlayback();
  activeSource = "audius";
  activeDemo = null;
  currentTrackIdx = -1;
  demo1Btn.classList.remove("active");
  demo2Btn.classList.remove("active");
  renderPlaylist();

  audioEl.crossOrigin = "anonymous";
  audioEl.src = `https://api.audius.co/v1/tracks/${track.id}/stream?app_name=MochiBeats`;
  const artist = track.user?.name || "Audius";
  setMarqueeTitle(`${track.title} — ${artist}`);
  ensureAudioGraph();
  applyAudioFilters();

  tracksPop.hidden = true;
  tracksBtn.setAttribute("aria-expanded", "false");

  try {
    await audioEl.play();
    updatePlayUI(true);
  } catch (err) {
    console.warn("Audius stream failed:", err);
    updatePlayUI(false);
  }
}

audiusForm.addEventListener("submit", (e) => {
  e.preventDefault();
  searchAudiusTracks(audiusInput.value);
});

audiusChips.addEventListener("click", (e) => {
  const chip = e.target.closest(".genre-chip");
  if (!chip) return;
  document.querySelectorAll(".genre-chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  audiusInput.value = chip.dataset.query;
  searchAudiusTracks(chip.dataset.query);
});

demo2Btn.addEventListener("click", () => {
  demoElapsed = 0;
  startDemoPlayback(2);
  tracksPop.hidden = true;
  tracksBtn.setAttribute("aria-expanded", "false");
});

function renderPlaylist() {
  playlistList.innerHTML = "";
  playlistCount.textContent = `${playlist.length} track${playlist.length === 1 ? "" : "s"}`;
  playlistToggle.hidden = playlist.length === 0;
  prevBtn.disabled = playlist.length <= 1;
  nextBtn.disabled = playlist.length <= 1;

  playlist.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = `playlist-item${idx === currentTrackIdx && activeDemo === null ? " active" : ""}`;
    li.innerHTML = `<span>${item.name}</span><span class="mono">${idx + 1}</span>`;
    li.addEventListener("click", () => playPlaylistTrack(idx));
    playlistList.appendChild(li);
  });
}

async function playPlaylistTrack(idx) {
  if (idx < 0 || idx >= playlist.length) return;
  stopDemoPlayback();
  activeSource = "playlist";
  activeDemo = null;
  demo1Btn.classList.remove("active");
  demo2Btn.classList.remove("active");

  currentTrackIdx = idx;
  const item = playlist[idx];
  audioEl.removeAttribute("crossOrigin");
  audioEl.src = item.url;
  setMarqueeTitle(item.name);
  renderPlaylist();
  ensureAudioGraph();
  applyAudioFilters();

  try {
    await audioEl.play();
    updatePlayUI(true);
  } catch (err) {
    console.warn("Autoplay prevented:", err);
    updatePlayUI(false);
  }
}

function addFilesToPlaylist(files) {
  const audioFiles = Array.from(files).filter((f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(f.name));
  if (!audioFiles.length) return;

  const firstNewIdx = playlist.length;
  audioFiles.forEach((file) => {
    playlist.push({
      name: file.name.replace(/\.[^/.]+$/, "") || "Uploaded Track",
      url: URL.createObjectURL(file),
    });
  });

  renderPlaylist();
  playPlaylistTrack(firstNewIdx);
}

uploadInput.addEventListener("change", (e) => {
  if (e.target.files?.length) addFilesToPlaylist(e.target.files);
  uploadInput.value = "";
});

playlistToggle.addEventListener("click", () => {
  playlistDrawer.hidden = !playlistDrawer.hidden;
});

prevBtn.addEventListener("click", () => {
  if (playlist.length < 2) return;
  playPlaylistTrack((currentTrackIdx - 1 + playlist.length) % playlist.length);
});

nextBtn.addEventListener("click", () => {
  if (playlist.length < 2) return;
  playPlaylistTrack((currentTrackIdx + 1) % playlist.length);
});

playPauseBtn.addEventListener("click", async () => {
  ensureAudioGraph();
  if (activeSource === "demo" && activeDemo !== null) {
    if (isDemoPlaying) {
      stopDemoPlayback();
      updatePlayUI(false);
    } else {
      startDemoPlayback(activeDemo);
    }
    return;
  }

  if (activeSource === "audius" || activeSource === "playlist") {
    if (audioEl.paused) {
      await audioEl.play();
      updatePlayUI(true);
    } else {
      audioEl.pause();
      updatePlayUI(false);
    }
    return;
  }

  demoElapsed = 0;
  startDemoPlayback(1);
});

audioEl.addEventListener("loadedmetadata", () => {
  timeReadoutEl.textContent = `${formatTime(audioEl.currentTime)} / ${formatTime(audioEl.duration)}`;
});

audioEl.addEventListener("timeupdate", () => {
  if (activeDemo !== null || isSeeking || !audioEl.duration) return;
  progressBar.value = (audioEl.currentTime / audioEl.duration) * 100;
  timeReadoutEl.textContent = `${formatTime(audioEl.currentTime)} / ${formatTime(audioEl.duration)}`;
});

audioEl.addEventListener("ended", () => {
  if (activeSource === "playlist" && playlist.length > 1) {
    playPlaylistTrack((currentTrackIdx + 1) % playlist.length);
  } else {
    updatePlayUI(false);
  }
});

progressBar.addEventListener("input", () => {
  isSeeking = true;
  const dur = activeDemo !== null ? DEMO_DURATION : audioEl.duration;
  if (dur) {
    const target = (Number(progressBar.value) / 100) * dur;
    timeReadoutEl.textContent = `${formatTime(target)} / ${formatTime(dur)}`;
  }
});

progressBar.addEventListener("change", () => {
  if (activeDemo !== null) {
    demoElapsed = (Number(progressBar.value) / 100) * DEMO_DURATION;
  } else if (audioEl.duration) {
    audioEl.currentTime = (Number(progressBar.value) / 100) * audioEl.duration;
  }
  isSeeking = false;
});

let dragDepth = 0;
window.addEventListener("dragenter", (e) => {
  e.preventDefault();
  dragDepth++;
  dropOverlay.hidden = false;
});
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("dragleave", () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) dropOverlay.hidden = true;
});
window.addEventListener("drop", (e) => {
  e.preventDefault();
  dragDepth = 0;
  dropOverlay.hidden = true;
  if (e.dataTransfer?.files?.length) addFilesToPlaylist(e.dataTransfer.files);
});

/* ============================================================
   8. Animation Loop: Chopstick Physics, Tilting & Music Groove
   ============================================================ */
const clock = new THREE.Clock();

let nextIdleBlinkAt = 3.2;
let idleBlinkUntil = 0;
let lastNoteSpawn = 0;
let lastZzzSpawn = 0;

function getBandEnergy(data, startBin, endBin) {
  let sum = 0;
  const count = endBin - startBin + 1;
  for (let i = startBin; i <= endBin; i++) sum += data[i];
  return sum / (count * 255);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const dtScale = dt * 60;
  const t = clock.elapsedTime;

  if (activeDemo !== null && isDemoPlaying && !isSeeking) {
    demoElapsed = (demoElapsed + dt) % DEMO_DURATION;
    progressBar.value = (demoElapsed / DEMO_DURATION) * 100;
    timeReadoutEl.textContent = `${formatTime(demoElapsed)} / ${formatTime(DEMO_DURATION)}`;
  }

  const isPlaying = Boolean(
    analyser && ((activeDemo !== null && isDemoPlaying) || (!audioEl.paused && !audioEl.ended))
  );

  let bass = 0;
  let mid = 0;
  if (isPlaying) {
    analyser.getByteFrequencyData(freqData);
    analyser.getByteTimeDomainData(timeData);
    bass = Math.pow(getBandEnergy(freqData, 0, 10), 1.25);
    mid = getBandEnergy(freqData, 11, 60);
  }

  drawWeather(dt, t);
  drawWaveformHorizon(timeData, isPlaying);

  // Decay horizontal drag velocity smoothly
  dragVelX = THREE.MathUtils.lerp(dragVelX, 0, 0.14);

  const isPetting = !chopstickMode && t < pettingUntil;
  const isDizzy = !isPlaying && !chopstickMode && t < dizzyUntil;
  const liftAmt = springs.liftY.step(chopstickMode ? targetLiftY : 0, dtScale);
  const liftX = springs.liftX.step(chopstickMode ? targetLiftX : 0, dtScale);

  // Blush visibility (fades within 500ms after petting stops; active during playback, lift, or dizzy)
  if (rig.blush) {
    rig.blush.visible = Boolean(
      isPlaying || isPetting || isDizzy || (chopstickMode && (liftAmt > 0.08 || isDraggingChopstick))
    );
  }

  // Eye Expression State: Always EyesClosed during playback; EyesDizzy during 5-tap dizzy; EyesOpen + blink when idle
  if (rig.eyesOpen && rig.eyesClosed) {
    let showClosed = false;
    let showDizzy = false;

    if (isPlaying || isPetting || (chopstickMode && (liftAmt > 0.08 || isDraggingChopstick))) {
      showClosed = true;
    } else if (isDizzy) {
      showDizzy = true;
    } else {
      if (t >= nextIdleBlinkAt) {
        idleBlinkUntil = t + 0.12;
        nextIdleBlinkAt = t + 3.1 + Math.random() * 1.1;
      }
      showClosed = t < idleBlinkUntil;
    }
    rig.eyesOpen.visible = !showClosed && !showDizzy;
    rig.eyesClosed.visible = showClosed;
    if (rig.eyesDizzy) rig.eyesDizzy.visible = showDizzy;
  }

  // Floating ink spirals while dizzy
  if (isDizzy && t - lastSpiralAt > 0.42 && rig.catBody) {
    lastSpiralAt = t;
    const scr = projectWorldToScreen(new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.62, 0));
    spawnInkFX("spiral", scr.x, scr.y);
  }

  // Audio-reactive MatchaSteam animation
  if (rig.matchaSteam && rig.propMatcha?.visible && rig.rest.steamPos) {
    const steamBoost = isPlaying ? 1.0 + bass * 0.55 + mid * 0.35 : 1.0;
    rig.matchaSteam.scale.y = rig.rest.steamScale.y * (steamBoost + Math.sin(t * 2.4) * 0.08);
    rig.matchaSteam.position.y = rig.rest.steamPos.y + Math.sin(t * 2.4) * 0.008;
    rig.matchaSteam.rotation.y = Math.sin(t * 1.8) * 0.14;
  }

  // PinchStretch morph target
  const targetPinch = chopstickMode ? Math.min(1.0, 0.55 + liftAmt * 1.1) : 0.0;
  const pinchVal = springs.pinch.step(targetPinch, dtScale);
  for (const { mesh, idx } of rig.pinchMeshes) {
    mesh.morphTargetInfluences[idx] = Math.max(0, Math.min(1.15, pinchVal));
  }

  // Floor Ripples & Floating Notes / Zzz
  if (isPlaying && bass > 0.30) {
    triggerRipple(t);
  }
  const isVibing = isPlaying && (bass > 0.24 || mid > 0.20);
  if (isVibing && t - lastNoteSpawn > 0.72 && rig.leftEarcup && rig.rightEarcup) {
    lastNoteSpawn = t;
    const cup = Math.random() < 0.5 ? rig.leftEarcup : rig.rightEarcup;
    const worldPos = new THREE.Vector3();
    cup.getWorldPosition(worldPos);
    const scr = projectWorldToScreen(worldPos);
    spawnInkFX(Math.random() < 0.5 ? "note1" : "note2", scr.x, scr.y - 16);
  } else if (isPlaying && !isVibing && t - lastZzzSpawn > 1.8 && rig.catBody) {
    lastZzzSpawn = t;
    const scr = projectWorldToScreen(new THREE.Vector3(0.14, 0.55, 0));
    spawnInkFX("zzz", scr.x, scr.y);
  }

  for (const r of ripples) {
    if (!r.active) continue;
    r.age += dt;
    const p = r.age / r.maxAge;
    if (p >= 1) {
      r.active = false;
      r.mesh.material.opacity = 0;
    } else {
      const s = 1 + p * 1.85;
      r.mesh.scale.set(s, s * 0.85, 1);
      r.mesh.material.opacity = (1 - p) * 0.45;
    }
  }

  // Hooke's Law Spring Targets for CatBody (Chopstick Lift OR Music Groove OR Gentle Cursor Tilt)
  let targetRotX, targetRotZ, targetRotY, targetSquash;

  if (chopstickMode) {
    // Pendulum sway + elastic vertical stretch while pinched/lifted
    const pendulum = -dragVelX * 0.85 + Math.sin(t * 2.6) * (0.04 + liftAmt * 0.08) - liftX * 0.35;
    targetRotX = -liftAmt * 0.14;
    targetRotZ = THREE.MathUtils.clamp(pendulum, -0.45, 0.45);
    targetRotY = mouseNDC.x * 0.08;
    // Negative squash = vertical stretch!
    targetSquash = -(0.04 + liftAmt * 0.34);
  } else if (isDizzy) {
    // Woozy circular head-swirl wobble
    targetRotZ = Math.sin(t * 7.8) * 0.22;
    targetRotX = Math.cos(t * 7.8) * 0.14;
    targetRotY = Math.sin(t * 3.9) * 0.18;
    targetSquash = Math.sin(t * 7.8) * 0.03;
  } else if (isPlaying) {
    targetRotX = 0.03 + bass * 0.22 + Math.sin(t * 7.2) * 0.025;
    targetRotZ = Math.sin(t * 3.6) * (0.045 + mid * 0.11);
    targetRotY = Math.sin(t * 1.8) * (0.045 + mid * 0.09) + mouseNDC.x * 0.06;
    targetSquash = bass * 0.09 + Math.abs(Math.sin(t * 3.6)) * 0.024;
  } else {
    // Gentle cursor-following cat tilt + calm breathing
    targetRotX = -mouseNDC.y * 0.055 + Math.sin(t * 2.0) * 0.012;
    targetRotZ = Math.sin(t * 1.1) * 0.010;
    targetRotY = mouseNDC.x * 0.095;
    targetSquash = Math.sin(t * 2.0) * -0.012;
  }

  const rotX = springs.bodyRotX.step(targetRotX, dtScale);
  const rotZ = springs.bodyRotZ.step(targetRotZ, dtScale);
  const rotY = springs.bodyRotY.step(targetRotY, dtScale);
  const squash = springs.squash.step(targetSquash, dtScale);

  if (rig.catBody && rig.rest.bodyScale) {
    const restP = rig.rest.bodyPos;
    const restS = rig.rest.bodyScale;
    const restR = rig.rest.bodyRot;

    rig.catBody.position.x = restP.x + liftX;
    rig.catBody.position.y = restP.y + Math.max(-0.02, liftAmt);
    rig.catBody.rotation.x = restR.x + rotX;
    rig.catBody.rotation.z = restR.z + rotZ;
    rig.catBody.rotation.y = restR.y + rotY;

    rig.catBody.scale.y = restS.y * (1 - squash);
    rig.catBody.scale.x = restS.x * (1 + squash * 0.48);
    rig.catBody.scale.z = restS.z * (1 + squash * 0.48);

    // Shrink flat oval floor shadow as cat is lifted higher
    const heightShrink = Math.max(0.45, 1.0 - Math.max(0, liftAmt) * 0.85);
    const shadowScale = (1.05 + squash * 0.45) * heightShrink;
    floorShadow.position.x = liftX * 0.85;
    floorShadow.scale.set(shadowScale, shadowScale * 0.85, 1.0);
    floorShadow.material.opacity = 0.42 * heightShrink;
  }

  if (rig.leftEarcup && rig.rightEarcup && rig.rest.leftCupScale) {
    const cupScale = springs.cupPulse.step(1 + (isPlaying ? bass * 0.15 : 0), dtScale);
    rig.leftEarcup.scale.copy(rig.rest.leftCupScale).multiplyScalar(cupScale);
    rig.rightEarcup.scale.copy(rig.rest.rightCupScale).multiplyScalar(cupScale);
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

/* ============================================================
   9. Minimal Japanese Postcard Snapshot Export (1200x1500 PNG)
   ============================================================ */
const snapshotBtn = document.getElementById("snapshot-btn");
const shutterFlash = document.getElementById("shutter-flash");

let markImage = null;
let markLoaded = false;

function preloadMarkSvg() {
  const img = new Image();
  img.onload = () => {
    markImage = img;
    markLoaded = true;
  };
  img.src = "./svg/mark.svg";
}
preloadMarkSvg();

function loadMarkOnDemand() {
  if (markLoaded && markImage) return Promise.resolve(markImage);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      markImage = img;
      markLoaded = true;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = "./svg/mark.svg";
  });
}

function loadImageFromSrc(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawTruncatedText(ctx, text, x, y, maxWidth) {
  let out = text;
  if (ctx.measureText(out).width <= maxWidth) {
    ctx.fillText(out, x, y);
    return;
  }
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  ctx.fillText(`${out}…`, x, y);
}

async function exportPostcardPNG() {
  // Trigger subtle shutter flash feedback
  shutterFlash.classList.remove("flash");
  void shutterFlash.offsetWidth;
  shutterFlash.classList.add("flash");

  // Render exact current Three.js frame synchronously right before capture
  renderer.render(scene, camera);
  const threeDataUrl = renderer.domElement.toDataURL("image/png");

  const [threeImg, markImg] = await Promise.all([
    loadImageFromSrc(threeDataUrl),
    loadMarkOnDemand(),
  ]);

  const W = 1200;
  const H = 1500;
  const offscreen = document.createElement("canvas");
  offscreen.width = W;
  offscreen.height = H;
  const ctx = offscreen.getContext("2d");

  // 1. Active Theme Background Gradient
  const styles = getComputedStyle(document.body);
  const bgTop = styles.getPropertyValue("--bg-top").trim() || "#ece8de";
  const bgBottom = styles.getPropertyValue("--bg-bottom").trim() || "#dfd9cc";
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle Washi-Paper Texture
  ctx.save();
  for (let i = 0; i < 4200; i++) {
    const px = Math.random() * W;
    const py = Math.random() * H;
    const alpha = Math.random() * 0.038;
    ctx.fillStyle = i % 2 === 0 ? `rgba(30, 30, 28, ${alpha})` : `rgba(255, 255, 255, ${alpha * 1.4})`;
    ctx.fillRect(px, py, 1.5, 1.5);
  }
  ctx.restore();

  // 3. Thin #1E1E1C Inner Ink Border Frame & Subtle Horizon Line
  const pad = 48;
  ctx.strokeStyle = "#1E1E1C";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

  const horizonY = Math.round(H * 0.64);
  ctx.save();
  ctx.strokeStyle = "rgba(30, 30, 28, 0.24)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 28, horizonY);
  ctx.lineTo(W - pad - 28, horizonY);
  ctx.stroke();
  ctx.restore();

  // 4. Composite Captured 3D Cat + Floor Prop Centered inside Frame
  const frameW = W - pad * 2;
  const frameH = H - pad * 2 - 140;
  const imgAspect = threeImg.width / threeImg.height;
  let drawW = frameW * 1.06;
  let drawH = drawW / imgAspect;
  if (drawH < frameH * 0.85) {
    drawH = frameH * 0.92;
    drawW = drawH * imgAspect;
  }
  const drawX = (W - drawW) * 0.5;
  const drawY = pad + (frameH - drawH) * 0.5 + 36;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad + 2, pad + 2, W - pad * 2 - 4, H - pad * 2 - 4);
  ctx.clip();
  ctx.drawImage(threeImg, drawX, drawY, drawW, drawH);
  ctx.restore();

  // 5. Bottom-Left Metadata (Track Title & Artist, or "Quiet Washi Session")
  const isPlayingNow = Boolean(
    analyser && ((activeDemo !== null && isDemoPlaying) || (!audioEl.paused && !audioEl.ended))
  );
  const trackMeta = isPlayingNow ? trackTitleEl.textContent.trim() : "Quiet Washi Session";

  ctx.fillStyle = "#1E1E1C";
  ctx.textBaseline = "alphabetic";
  ctx.font = '400 22px "Space Mono", monospace';
  drawTruncatedText(ctx, trackMeta, pad + 36, H - pad - 42, 640);

  ctx.fillStyle = "rgba(30, 30, 28, 0.58)";
  ctx.font = '400 16px "Space Mono", monospace';
  ctx.fillText(PALETTES[currentPaletteIdx].name.toUpperCase(), pad + 36, H - pad - 76);

  // 6. Bottom-Right Custom Mark (./svg/mark.svg only, prominent size)
  const rightEdge = W - pad - 36;
  if (markImg) {
    const markW = 180;
    const markH = markW * ((markImg.naturalHeight || 427) / (markImg.naturalWidth || 679));
    ctx.drawImage(markImg, rightEdge - markW, H - pad - 32 - markH, markW, markH);
  }

  // 7. Automatic PNG Download
  const link = document.createElement("a");
  link.download = "mochibeats-postcard.png";
  link.href = offscreen.toDataURL("image/png");
  link.click();
}

snapshotBtn.addEventListener("click", () => {
  exportPostcardPNG().catch((err) => console.error("Postcard export failed:", err));
});
