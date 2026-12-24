"use client";

/**
 * Sortie — scroll-driven portfolio. One self-contained client component.
 *
 * Needs:    npm i three@0.188.0 gsap@3.15.1 lenis@1.3.32
 *           npm i -D @types/three@0.188.0
 * Tailwind: v4 or v3.4+, no config changes
 * Assets:   public/assets/  (su57.glb, the sky .jpg files, cloud.png, poster.jpg)
 */
import { useEffect, useRef, type RefObject } from "react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GroundedSkybox } from "three/addons/objects/GroundedSkybox.js";
import { HorizontalBlurShader } from "three/addons/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/addons/shaders/VerticalBlurShader.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const body = Barlow({ subsets: ["latin"], weight: ["400", "500"] });
const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-condensed",
});

/* ---------- types ---------- */
type Scene = {
  id: string;
  title: string;
  from: number;
  to: number;
  tint: string;
  lines: string[];
  systems?: { part: string; skills: string }[];
  roles?: string[];
  projects?: {
    name: string;
    description: string;
    image: string;
    link: string;
  }[];
  contacts?: { label: string; href: string }[];
};
type Content = {
  scrollLength: number;
  scenes: Scene[];
  credit: { text: string; model: string; license: string };
};
type Sky = {
  file: string;
  scenes: string[];
  sun: [number, number];
  color: number;
  power: number;
  env: number;
  fill: number;
  exposure: number;
};
type Part = {
  anchor: [number, number, number];
  az: number;
  el: number;
  size: number;
};
type Shot = {
  az: number;
  el: number;
  fov: number;
  fill: number;
  side: number;
  lag: THREE.Vector3;
  target: THREE.Vector3;
  points: THREE.Vector3[];
  pointsB?: THREE.Vector3[];
  mixB?: number;
};
type Rect = { x0: number; x1: number; y0: number; y1: number };
type Pin = {
  part: string;
  beat: HTMLElement;
  box: HTMLElement;
  dot: HTMLElement;
  line: HTMLElement;
};
type Stage = ReturnType<typeof setupScene>;
type FlightPath = ReturnType<typeof createFlightPath>;
type CameraRig = ReturnType<typeof createCamera>;

/* =====================================================================
   CONTENT — edit your text and scene ranges here. Ranges are % of scroll.
   ===================================================================== */
const CONTENT: Content = {
  scrollLength: 1400, // total scroll distance, in vh
  scenes: [
    {
      id: "hangar",
      title: "Hangar",
      from: 0,
      to: 10,
      tint: "#0a1220",
      lines: [
        "Every flight starts on the ground.",
        "Before the speed, there is preparation.",
      ],
    },

    {
      id: "ignition",
      title: "Ignition",
      from: 10,
      to: 20,
      tint: "#0d1626",
      lines: ["I'm [Name].", "I build [what you build]."],
    },

    {
      id: "climb",
      title: "Night climb",
      from: 20,
      to: 32,
      tint: "#050a1c",
      lines: [
        "First lines of code.",
        "No map. Just curiosity.",
        "[How and when you started]",
      ],
    },

    {
      id: "systems",
      title: "Systems check",
      from: 32,
      to: 46,
      tint: "#2b2350",
      lines: ["These are the systems I fly with."],
      systems: [
        { part: "Cockpit", skills: "[Frontend skills]" },
        { part: "Engines", skills: "[Backend skills]" },
        { part: "Fuselage", skills: "[Database skills]" },
        { part: "Wings", skills: "[Tools]" },
      ],
    },

    {
      id: "cloud",
      title: "Cloud break",
      from: 46,
      to: 56,
      tint: "#6b4a5e",
      lines: [
        "Then came real problems.",
        "That's where I learned to solve them.",
      ],
    },

    {
      id: "banner",
      title: "Banner",
      from: 56,
      to: 68,
      tint: "#1f5f9e",
      lines: ["Where I've served."],
      roles: ["[Role, company, years]"],
    },

    {
      id: "formation",
      title: "Formation",
      from: 68,
      to: 88,
      tint: "#2a6fae",
      lines: ["Missions completed."],
      projects: [
        {
          name: "[Project name 1]",
          description: "[Two-line description]",
          image: "",
          link: "#",
        },
        {
          name: "[Project name 2]",
          description: "[Two-line description]",
          image: "",
          link: "#",
        },
        {
          name: "[Project name 3]",
          description: "[Two-line description]",
          image: "",
          link: "#",
        },
      ],
    },

    {
      id: "final",
      title: "Final climb",
      from: 88,
      to: 100,
      tint: "#7a3518",
      lines: [
        "The sky was never the limit.",
        "Next mission: yours. Let's talk.",
      ],
      contacts: [
        { label: "[Email]", href: "mailto:you@example.com" },
        { label: "[GitHub]", href: "#" },
        { label: "[LinkedIn]", href: "#" },
        { label: "[Resume PDF]", href: "#" },
      ],
    },
  ],
  credit: {
    text: '"Sukhoi Su-57 Felon - Fighter Jet - Free" by bohmerang, CC BY-NC-SA 4.0, compressed for web.',
    model:
      "https://sketchfab.com/3d-models/sukhoi-su-57-felon-fighter-jet-free-59995d6f34ba4bb7990195be3a745fc5",
    license: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
  },
};

/* ---------- measured from su57.glb (model units) ---------- */
const MODEL = {
  url: "/assets/su57.glb",
  scale: 0.1, // 196 units long -> 19.6 m
  centerX: 10.99, // recentres the pivot along the fuselage
  nozzles: [
    [-73.8, -0.82, -14.73],
    [-73.8, -0.82, 14.73],
  ],
  nozzleRadius: 4.1,
  gearBottomY: -24.2, // lowest wheel point
  gearDown: ["SU57-landingOn_6", "SU57-landingOnLight_7"],
  gearUp: ["SU57-landingOff_5"],
};
const GROUND = -MODEL.gearBottomY * MODEL.scale; // jet origin height when parked

const sceneById: Record<string, Scene> = Object.fromEntries(
  CONTENT.scenes.map((s) => [s.id, s]),
);
/** scroll % at fraction f (0..1) of a scene */
const at = (id: string, f: number) => {
  const s = sceneById[id];
  return s.from + (s.to - s.from) * f;
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** device flags: only known in the browser, so the hook fills them in on mount */
const env = { debug: false, reducedMotion: false, isMobile: false };

/* ---------- skies: one 360 image per group of scenes, lit to match ---------- */
// sun = [azimuth, elevation] in degrees, measured from each image (0 = jet's heading, + = right)
const SKIES: Record<string, Sky> = {
  hangar: {
    file: "/assets/hangar.jpg",
    scenes: ["hangar", "ignition"],
    sun: [0, 35],
    color: 0x9fc4ff,
    power: 3.2,
    env: 2.8,
    fill: 1.2,
    exposure: 1.25,
  },
  night: {
    file: "/assets/night.jpg",
    scenes: ["climb"],
    sun: [22, 25],
    color: 0xaac4ff,
    power: 4.5,
    env: 3.5,
    fill: 1.1,
    exposure: 1.1,
  },
  dawn: {
    file: "/assets/dawn.jpg",
    scenes: ["systems", "cloud"],
    sun: [-84, 8],
    color: 0xffa264,
    power: 3.2,
    env: 1.7,
    fill: 1.1,
    exposure: 1.05,
  },
  day: {
    file: "/assets/day.jpg",
    scenes: ["banner", "formation"],
    sun: [-142, 42],
    color: 0xfff4e2,
    power: 3.0,
    env: 1.6,
    fill: 1.3,
    exposure: 1.0,
  },
  sunset: {
    file: "/assets/sunset.jpg",
    scenes: ["final"],
    sun: [15, 8],
    color: 0xff9a72,
    power: 3.0,
    env: 1.6,
    fill: 0.9,
    exposure: 1.05,
  },
};
const HANGAR = { eyeHeight: 10, radius: 160 }; // ground projection of hangar.jpg
const skyOf = (id: string) =>
  Object.keys(SKIES).find((k) => SKIES[k].scenes.includes(id))!;
/** scroll % where the sky changes: each one is hidden behind the cloud flash */
const CUTS = CONTENT.scenes
  .slice(1)
  .filter((s, i) => skyOf(s.id) !== skyOf(CONTENT.scenes[i].id))
  .map((s) => s.from);

/* ---------- systems check: label anchors (jet metres) and closeup angles ---------- */
const PARTS: Record<string, Part> = {
  Cockpit: { anchor: [6.0, 1.35, 0], az: 48, el: 16, size: 2.3 },
  Engines: { anchor: [-7.2, 0.4, 1.5], az: 148, el: 22, size: 3.0 },
  Fuselage: { anchor: [0.5, 1.0, 0], az: 100, el: 40, size: 4.8 },
  Wings: { anchor: [-3.2, 0.1, 4.8], az: 65, el: 58, size: 4.0 },
};
/** start and end (fraction of the systems scene) of closeup i; used by camera and labels */
const systemSlot = (i: number) => [0.14 + i * 0.215, 0.14 + (i + 1) * 0.215];

/* =====================================================================
   SCENE SETUP
   ===================================================================== */
function setupScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, env.isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5); // follows the camera, keeps the near side readable
  scene.add(sun, sun.target, fill, fill.target);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 5000);

  return {
    renderer,
    scene,
    camera,
    sun,
    fill,
    resize() {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    },
    dispose() {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        for (const m of [mesh.material].flat().filter(Boolean)) {
          Object.values(m).forEach(
            (v) =>
              (v as THREE.Texture | null)?.isTexture &&
              (v as THREE.Texture).dispose(),
          );
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}

/* =====================================================================
   JET — model, gear, and a flight path that is a pure function of scroll
   ===================================================================== */
/** monotone cubic: smooth, and never overshoots (no dipping through the floor) */
function monotone(xs: number[], ys: number[]) {
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = ys.map((_, i) => {
    if (i === 0) return d[0];
    if (i === ys.length - 1) return d[i - 1];
    return d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  });
  return (x: number) => {
    x = clamp(x, xs[0], xs[xs.length - 1]);
    let i = 0;
    while (i < xs.length - 2 && x > xs[i + 1]) i++;
    const w = xs[i + 1] - xs[i],
      t = (x - xs[i]) / w,
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * w * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * w * m[i + 1]
    );
  };
}

function createFlightPath() {
  const G = GROUND;
  // [scroll %, x (forward), y (up), z (right)] in metres
  const keys = [
    [0, 0, G, 0],
    [at("ignition", 0), 0, G, 0],
    [at("ignition", 0.7), 24, G, 0],
    [at("climb", 0), 55, G + 2.5, 0],
    [at("climb", 0.3), 112, G + 17, 0],
    [at("climb", 0.6), 200, 40, 0],
    [at("climb", 1), 380, 92, -10],
    [at("systems", 0.5), 470, 110, -12],
    [at("systems", 1), 560, 114, -10],
    [at("cloud", 0.5), 750, 128, 0],
    [at("cloud", 1), 940, 140, 8],
    [at("banner", 0.5), 1140, 142, 0],
    [at("banner", 1), 1340, 142, -10],
    [at("formation", 0.5), 1660, 150, 6],
    [at("formation", 1), 1980, 155, 0],
    [at("final", 0.25), 2110, 175, 0],
    [at("final", 0.55), 2200, 290, 0],
    [at("final", 0.8), 2228, 450, 0],
    [100, 2236, 640, 0],
  ];
  const col = (i: number) =>
    monotone(
      keys.map((k) => k[0]),
      keys.map((k) => k[i]),
    );
  const fx = col(1),
    fy = col(2),
    fz = col(3);

  const position = (p: number, out: THREE.Vector3) =>
    out.set(fx(p), fy(p), fz(p));
  const heading = (p: number) => {
    const e = 0.4,
      a = Math.max(0, p - e),
      b = Math.min(100, p + e);
    const dx = fx(b) - fx(a),
      dy = fy(b) - fy(a),
      dz = fz(b) - fz(a);
    if (Math.hypot(dx, dy, dz) < 0.05) return { yaw: 0, pitch: 0 };
    return {
      yaw: Math.atan2(-dz, dx),
      pitch: Math.atan2(dy, Math.hypot(dx, dz)),
    };
  };
  return {
    position,
    pose(p: number, jet: THREE.Object3D) {
      position(p, jet.position);
      const { yaw, pitch } = heading(p);
      const turn =
        heading(Math.min(100, p + 2)).yaw - heading(Math.max(0, p - 2)).yaw;
      const airborne = clamp((jet.position.y - G) / 20, 0, 1);
      jet.rotation.set(
        clamp(turn * 2.5, -0.6, 0.6) * airborne,
        yaw,
        pitch,
        "YZX",
      );
    },
  };
}

function createJet(gltfScene: THREE.Group | null) {
  const jet = new THREE.Group();
  const model = gltfScene ?? placeholderJet();
  if (gltfScene) {
    model.scale.setScalar(MODEL.scale);
    model.position.x = -MODEL.centerX * MODEL.scale;
  }
  jet.add(model);

  const find = (names: string[]) =>
    names
      .map((n) => model.getObjectByName(n))
      .filter((o): o is THREE.Object3D => !!o);
  const down = find(MODEL.gearDown),
    up = find(MODEL.gearUp);

  /* nozzle anchors: afterburners attach here in phase 4 */
  const nozzles = MODEL.nozzles.map(([x, y, z]) => {
    const n = new THREE.Object3D();
    n.position.set(
      (x - MODEL.centerX) * MODEL.scale,
      y * MODEL.scale,
      z * MODEL.scale,
    );
    if (env.debug) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(MODEL.nozzleRadius * MODEL.scale, 0.04, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xff3366, depthTest: false }),
      );
      ring.rotation.y = Math.PI / 2;
      n.add(ring);
    }
    jet.add(n);
    return n;
  });

  return {
    object: jet,
    nozzles,
    setGear(isDown: boolean) {
      down.forEach((o) => (o.visible = isDown));
      up.forEach((o) => (o.visible = !isDown));
    },
  };
}

function placeholderJet() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x8899aa });
  const body = new THREE.Mesh(new THREE.ConeGeometry(1.4, 19, 8), mat);
  body.rotation.z = -Math.PI / 2;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(6, 0.2, 14), mat);
  wing.position.x = -2;
  g.add(body, wing);
  return g;
}

/* =====================================================================
   CAMERA — every shot is a pure function of scroll.
   A shot says where to look from and what to keep in frame; the distance
   is then solved so that it fits in the part of the screen with no text.
   ===================================================================== */
function createCamera(stage: Stage, path: FlightPath, columns: HTMLElement[]) {
  const { camera, fill } = stage;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const rad = THREE.MathUtils.degToRad;
  const smooth = (t: number) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  /* extremities of the airframe, used to fit the whole jet on screen */
  const HULL = [
    [9.8, 0, 0],
    [-9.8, -0.1, 0],
    [-4, 0, 7.1],
    [-4, 0, -7.1],
    [-8.5, 0, 4.6],
    [-8.5, 0, -4.6],
    [-7.6, 2.1, 3.6],
    [-7.6, 2.1, -3.6],
    [6, 1.4, 0],
    [3, -1.6, 0],
  ].map(([x, y, z]) => V(x, y, z));
  const around = (c: THREE.Vector3, r: number) =>
    [
      [r, 0, 0],
      [-r, 0, 0],
      [0, r * 0.6, 0],
      [0, -r * 0.6, 0],
      [0, 0, r],
      [0, 0, -r],
    ].map(([x, y, z]) => V(c.x + x, c.y + y, c.z + z));
  const whole = V(-0.8, 0, 0);

  const shot = (o: Partial<Shot> & { az: number; el: number }): Shot => ({
    fov: 40,
    fill: 0.95,
    side: 0,
    lag: V(0, 0, 0),
    target: whole,
    points: HULL,
    ...o,
  });
  const part = (name: string) => {
    const d = PARTS[name],
      target = V(...d.anchor);
    return shot({
      az: d.az,
      el: d.el,
      target,
      points: around(target, d.size),
      fov: 35,
    });
  };
  const blend = (a: Shot, b: Shot, t: number) =>
    shot({
      az: mix(a.az, b.az, t),
      el: mix(a.el, b.el, t),
      fov: mix(a.fov, b.fov, t),
      fill: mix(a.fill, b.fill, t),
      side: mix(a.side, b.side, t),
      target: a.target.clone().lerp(b.target, t),
      lag: a.lag.clone().lerp(b.lag, t),
      points: a.points,
      pointsB: b.points,
      mixB: t,
    });

  const SHOTS: Record<string, (f: number) => Shot> = {
    // slow orbit from nose to tail
    hangar: (f) => shot({ az: mix(18, 158, f), el: mix(5, 9, f), fov: 38 }),
    // low, behind, close to the nozzles
    ignition: (f) => {
      const target = V(-7.6, 0, 0);
      return shot({
        az: mix(166, 178, f),
        el: 3,
        target,
        points: around(target, 3.8),
        fov: 46,
        fill: 0.9,
      });
    },
    // chase from below, looking toward the moon
    climb: (f) =>
      shot({
        az: mix(204, 196, f),
        el: mix(-7, -17, smooth(f * 2)),
        fov: 48,
        fill: 0.8,
      }),
    systems: (f) => {
      const names = sceneById.systems.systems!.map((s) => s.part);
      let out = blend(
        shot({ az: 80, el: 14 }),
        part(names[0]),
        smooth((f - 0.05) / 0.12),
      );
      for (let i = 1; i < names.length; i++) {
        const [start] = systemSlot(i);
        if (f > start - 0.04)
          out = blend(
            part(names[i - 1]),
            part(names[i]),
            smooth((f - start + 0.04) / 0.1),
          );
      }
      return out;
    },
    // head on, the jet closing in
    cloud: (f) =>
      shot({
        az: mix(14, 5, f),
        el: mix(3, -3, f),
        fov: 34,
        fill: mix(0.4, 1, smooth(f)),
      }),
    // wide side view; the space behind the tail is left empty for the banner
    banner: (f) =>
      shot({ az: mix(96, 86, f), el: 3, fov: 34, fill: 0.95, side: 1 }),
    formation: (f) =>
      shot({
        az: mix(132, 152, f),
        el: mix(36, 46, f),
        fov: 42,
        fill: mix(0.6, 0.45, f),
      }),
    // stay low and look up while the jet climbs away
    final: (f) => {
      const base = path.position(at("final", 0), V(0, 0, 0));
      const lag = path
        .position(at("final", f), V(0, 0, 0))
        .sub(base)
        .multiplyScalar(0.15);
      return shot({
        az: mix(160, 172, f),
        el: mix(-6, -20, smooth(f * 2)),
        fov: 46,
        fill: 0.8,
        lag,
      });
    },
  };

  /** which shot at scroll p, easing between scenes unless a cloud cut hides the jump */
  function shotAt(p: number) {
    const list = CONTENT.scenes;
    let i = list.findIndex((s) => p < s.to);
    if (i < 0) i = list.length - 1;
    const s = list[i],
      f = clamp((p - s.from) / (s.to - s.from), 0, 1);
    const B = 1.6;
    for (const [a, b] of [
      [i - 1, i],
      [i, i + 1],
    ]) {
      if (!list[a] || !list[b]) continue;
      const edge = list[b].from;
      if (!CUTS.includes(edge) && Math.abs(p - edge) < B)
        return {
          index: i,
          shot: blend(
            SHOTS[list[a].id](1),
            SHOTS[list[b].id](0),
            smooth((p - edge + B) / (2 * B)),
          ),
        };
    }
    return { index: i, shot: SHOTS[s.id](f) };
  }

  /* ---- the part of the screen that the narration does not cover ---- */
  function freeRect(index: number, side: number): Rect {
    const W = innerWidth,
      H = innerHeight,
      col = columns[index];
    if (W > H) {
      const r = { x0: col.offsetWidth, x1: W - 24, y0: H * 0.08, y1: H * 0.9 };
      // banner: jet sits high and far right, its trail space runs back over the top
      return side
        ? {
            x0: mix(r.x0, W * 0.64, side),
            x1: r.x1,
            y0: r.y0,
            y1: mix(r.y1, H * 0.56, side),
          }
        : r;
    }
    const top = col.offsetTop + 40; // 40 = the column's top padding
    const r = {
      x0: 10,
      x1: W - 10,
      y0: H * 0.04,
      y1: Math.max(H * 0.34, top - 16),
    };
    r.x0 = mix(r.x0, W * 0.44, side);
    return r;
  }

  const dir = V(0, 0, 0),
    target = V(0, 0, 0),
    q = V(0, 0, 0),
    right = V(0, 0, 0),
    up = V(0, 0, 0);
  const UP = V(0, 1, 0);

  /** closest distance at which every point stays inside the free rectangle */
  function distanceFor(
    points: THREE.Vector3[],
    jet: THREE.Object3D,
    tanX: number,
    tanY: number,
  ) {
    let d = 4;
    for (const local of points) {
      q.copy(local)
        .applyQuaternion(jet.quaternion)
        .add(jet.position)
        .sub(target);
      const toward = q.dot(dir);
      d = Math.max(
        d,
        Math.abs(q.dot(right)) / tanX + toward,
        Math.abs(q.dot(up)) / tanY + toward,
      );
    }
    return d;
  }

  let rect = { x0: 0, x1: 1, y0: 0, y1: 1 };
  return {
    get rect() {
      return rect;
    },
    update(p: number, jet: THREE.Object3D) {
      const { index, shot: s } = shotAt(p);
      const W = innerWidth,
        H = innerHeight;
      rect = freeRect(index, s.side);
      // ease the rectangle across scene changes so the frame never pops
      const prev = CONTENT.scenes[index - 1];
      const since = p - CONTENT.scenes[index].from;
      if (prev && since < 1.6 && !CUTS.includes(CONTENT.scenes[index].from)) {
        const a = freeRect(index - 1, s.side),
          t = smooth(0.5 + since / 3.2);
        for (const k of ["x0", "x1", "y0", "y1"] as const)
          rect[k] = mix(a[k], rect[k], t);
      }

      jet.updateMatrixWorld();
      target.copy(s.target).applyQuaternion(jet.quaternion).add(jet.position);
      dir.set(
        Math.cos(rad(s.el)) * Math.cos(rad(s.az)),
        Math.sin(rad(s.el)),
        Math.cos(rad(s.el)) * Math.sin(rad(s.az)),
      );
      right.crossVectors(UP, dir).normalize();
      up.crossVectors(dir, right);

      const tan = Math.tan(rad(s.fov) / 2);
      const tanX = ((tan * (rect.x1 - rect.x0)) / H) * s.fill;
      const tanY = ((tan * (rect.y1 - rect.y0)) / H) * s.fill;
      let d = distanceFor(s.points, jet, tanX, tanY);
      if (s.pointsB)
        d = mix(d, distanceFor(s.pointsB, jet, tanX, tanY), s.mixB!);

      camera.position.copy(target).addScaledVector(dir, d).sub(s.lag);
      if (skyOf(CONTENT.scenes[index].id) === "hangar")
        camera.position.y = Math.max(0.9, camera.position.y);
      camera.fov = s.fov;
      camera.lookAt(target);
      // slide the lens so the target lands in the middle of the free rectangle
      camera.setViewOffset(
        W,
        H,
        W / 2 - (rect.x0 + rect.x1) / 2,
        H / 2 - (rect.y0 + rect.y1) / 2,
        W,
        H,
      );
      camera.updateMatrixWorld();

      fill.position.copy(camera.position);
      fill.target.position.copy(target);
    },
  };
}

/* =====================================================================
   SKIES — lazy-loaded 360 images, matching light, and the hangar floor
   ===================================================================== */
function createSkies(stage: Stage) {
  const { renderer, scene, sun, fill } = stage;
  const loader = new THREE.TextureLoader();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const requests: Record<string, Promise<void>> = {};
  const loaded: Record<
    string,
    { texture: THREE.Texture; env: THREE.WebGLRenderTarget }
  > = {};
  let ground: GroundedSkybox | null = null,
    current = "",
    disposed = false;

  /* 360 images rarely join perfectly at the edges: blend the two sides together */
  function healSeam(image: HTMLImageElement) {
    const w = image.width,
      h = image.height,
      band = Math.round(w * 0.04),
      trim = 2;
    const canvas = Object.assign(document.createElement("canvas"), {
      width: w,
      height: h,
    });
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(image, trim, 0, w - trim * 2, h, 0, 0, w, h);
    const left = ctx.getImageData(0, 0, band, h),
      right = ctx.getImageData(w - band, 0, band, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < band; x++) {
        const t = 1 - x / band,
          k = 0.5 * t * t * (3 - 2 * t);
        const l = (y * band + x) * 4,
          r = (y * band + band - 1 - x) * 4;
        for (let c = 0; c < 3; c++) {
          const a = left.data[l + c],
            b = right.data[r + c];
          left.data[l + c] = a + (b - a) * k;
          right.data[r + c] = b + (a - b) * k;
        }
      }
    ctx.putImageData(left, 0, 0);
    ctx.putImageData(right, w - band, 0);
    return canvas;
  }

  function load(name: string) {
    return (requests[name] ??= loader
      .loadAsync(SKIES[name].file)
      .then((texture) => {
        if (disposed) return texture.dispose();
        texture.image = healSeam(
          texture.image as HTMLImageElement,
        ) as unknown as HTMLImageElement;
        // no mipmaps: they draw a thin line where the two edges of a 360 image meet
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
        texture.needsUpdate = true;
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        loaded[name] = { texture, env: pmrem.fromEquirectangular(texture) };
        if (name === "hangar") {
          ground = new GroundedSkybox(
            texture,
            HANGAR.eyeHeight,
            HANGAR.radius,
            96,
          );
          ground.position.y = HANGAR.eyeHeight - 0.02;
          ground.material.toneMapped = false;
          ground.visible = false;
          scene.add(ground);
        }
        current = ""; // re-apply on the next frame
      })
      .catch((err) =>
        console.warn(`${SKIES[name].file} missing, using a flat colour.`, err),
      ));
  }

  function apply(name: string) {
    const s = SKIES[name],
      sky = loaded[name];
    const tint = sceneById[s.scenes[0]].tint;
    const onGround = name === "hangar" && !!ground;
    if (ground) ground.visible = onGround;
    scene.background = onGround
      ? null
      : (sky?.texture ?? new THREE.Color(tint));
    scene.environment = sky?.env?.texture ?? null;
    scene.environmentIntensity = s.env;
    renderer.toneMappingExposure = s.exposure;
    const [az, el] = s.sun.map(THREE.MathUtils.degToRad);
    sun.position
      .set(
        Math.cos(el) * Math.cos(az),
        Math.sin(el),
        Math.cos(el) * Math.sin(az),
      )
      .multiplyScalar(100);
    sun.color.set(s.color);
    sun.intensity = s.power;
    fill.intensity = s.fill;
  }

  return {
    ready: load("hangar"),
    update(p: number, jet: THREE.Object3D) {
      const scenes = CONTENT.scenes;
      const here = scenes.find((s) => p < s.to) ?? scenes[scenes.length - 1];
      const name = skyOf(here.id);
      load(name);
      const soon =
        scenes.find((s) => p + 10 < s.to) ?? scenes[scenes.length - 1]; // fetch the next one early
      load(skyOf(soon.id));
      if (name !== current) {
        apply(name);
        current = name;
      }
      // keep the sun's shadow-side geometry relative to the travelling jet
      sun.target.position.copy(jet.position);
      const [az, el] = SKIES[name].sun.map(THREE.MathUtils.degToRad);
      sun.position
        .set(
          Math.cos(el) * Math.cos(az),
          Math.sin(el),
          Math.cos(el) * Math.sin(az),
        )
        .multiplyScalar(100)
        .add(jet.position);
    },
    dispose() {
      disposed = true;
      Object.values(loaded).forEach((v) => {
        v.texture?.dispose();
        v.env?.dispose();
      });
      pmrem.dispose();
    },
  };
}

/* =====================================================================
   EFFECTS — contact shadow and the cloud flash that hides sky changes.
   Afterburners, streaks, passing clouds and bloom arrive in phase 4.
   ===================================================================== */
/** bakes a soft shadow once, by looking up at the parked jet from under the floor */
function createContactShadow(stage: Stage, jet: THREE.Object3D) {
  const { renderer, scene } = stage;
  const SIZE = 26,
    RES = env.isMobile ? 256 : 512;
  let a = new THREE.WebGLRenderTarget(RES, RES),
    b = new THREE.WebGLRenderTarget(RES, RES);

  const under = new THREE.OrthographicCamera(
    -SIZE / 2,
    SIZE / 2,
    SIZE / 2,
    -SIZE / 2,
    0,
    8,
  );
  under.up.set(0, 0, -1);
  under.position.set(0, -0.5, 0);
  under.lookAt(0, 1, 0);
  under.updateMatrixWorld();
  const height = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader:
      "varying float h; void main(){ vec4 w = modelMatrix * vec4(position,1.); h = w.y; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader:
      "varying float h; void main(){ gl_FragColor = vec4(0.,0.,0., mix(1., .45, clamp(h/4.,0.,1.))); }",
  });

  const bake = new THREE.Scene();
  const parent = jet.parent!;
  bake.add(jet);
  bake.overrideMaterial = height;
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(a);
  renderer.render(bake, under);
  parent.add(jet);

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const materials = [HorizontalBlurShader, VerticalBlurShader].map(
    (s) =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(s.uniforms),
        vertexShader: s.vertexShader,
        fragmentShader: s.fragmentShader,
        depthTest: false,
      }),
  );
  for (const spread of [3, 1.5, 0.75]) {
    for (const [i, m] of materials.entries()) {
      m.uniforms[i ? "v" : "h"].value = (spread / RES) * 1.6;
      m.uniforms.tDiffuse.value = a.texture;
      quad.material = m;
      renderer.setRenderTarget(b);
      renderer.render(quad, flat);
      [a, b] = [b, a];
    }
  }
  renderer.setRenderTarget(null);
  b.dispose();
  height.dispose();
  quad.geometry.dispose();
  materials.forEach((m) => m.dispose());

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE, SIZE),
    new THREE.MeshBasicMaterial({
      map: a.texture,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.scale.x = -1; // the bake is seen from below, so mirror it back
  plane.position.y = 0.03;
  scene.add(plane);

  return {
    update(p: number) {
      const onGround =
        skyOf(
          (
            CONTENT.scenes.find((s) => p < s.to) ??
            CONTENT.scenes[CONTENT.scenes.length - 1]
          ).id,
        ) === "hangar";
      plane.position.x = jet.position.x;
      plane.position.z = jet.position.z;
      plane.material.opacity =
        0.85 * clamp(1 - (jet.position.y - GROUND) / 5, 0, 1);
      plane.visible = onGround && plane.material.opacity > 0.01;
    },
    dispose: () => a.dispose(),
  };
}

function createCloudFlash(renderer: THREE.WebGLRenderer) {
  const texture = new THREE.TextureLoader().load(
    "/assets/cloud.png",
    undefined,
    undefined,
    () => {
      uniforms.plain.value = 1;
    },
  );
  const uniforms = {
    map: { value: texture },
    amount: { value: 0 },
    travel: { value: 0 },
    aspect: { value: 1 },
    plain: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader:
      "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: `
      uniform sampler2D map; uniform float amount, travel, aspect, plain; varying vec2 vUv;
      float puff(vec2 centre, float size, float phase) {
        vec2 uv = (vUv - .5 - centre * (1. + phase)) * vec2(aspect, 1.) / (size * (.5 + phase * 1.8)) + .5;
        if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.;
        return texture2D(map, uv).r;
      }
      void main() {
        float c = puff(vec2(-.25,-.1), 1.3, travel) + puff(vec2(.3,.15), 1.1, travel)
                + puff(vec2(.05,-.3), 1.0, travel) + puff(vec2(-.2,.3), .9, travel) + puff(vec2(0.), 1.6, travel);
        c = mix(clamp(c, 0., 1.), .5, plain);
        float alpha = clamp(c * amount * 2.2 + amount * 2. - 1., 0., 1.);
        gl_FragColor = vec4(mix(vec3(.84,.87,.93), vec3(1.), c), alpha);
      }`,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const camera = new THREE.Camera();

  return {
    render(p: number) {
      let amount = 0,
        travel = 0;
      for (const cut of CUTS) {
        const d = p - cut,
          a = clamp((1.8 - Math.abs(d)) / 1.5, 0, 1); // solid white for ±0.3%
        if (a > amount) {
          amount = a;
          travel = env.reducedMotion ? 0.3 : clamp((d + 1.8) / 3.6, 0, 1);
        }
      }
      if (!amount) return 0;
      uniforms.amount.value = amount;
      uniforms.travel.value = travel;
      uniforms.aspect.value = innerWidth / innerHeight;
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
      return amount;
    },
    dispose() {
      texture.dispose();
      material.dispose();
      mesh.geometry.dispose();
    },
  };
}

/** keeps each system label pinned to its part of the jet */
function createPins(
  pins: Pin[],
  stage: Stage,
  rig: CameraRig,
  jet: THREE.Object3D,
) {
  const v = new THREE.Vector3();
  return {
    update() {
      for (const pin of pins) {
        if (+pin.beat.style.opacity < 0.01) continue;
        v.set(...PARTS[pin.part].anchor)
          .applyQuaternion(jet.quaternion)
          .add(jet.position)
          .project(stage.camera);
        const x = ((v.x + 1) / 2) * innerWidth,
          y = ((1 - v.y) / 2) * innerHeight;
        const r = rig.rect,
          w = pin.box.offsetWidth,
          h = pin.box.offsetHeight;
        const bx = clamp(x + 36, r.x0, Math.max(r.x0, r.x1 - w));
        const by = clamp(y - h - 56, r.y0, Math.max(r.y0, r.y1 - h));
        pin.dot.style.transform = `translate(${x}px, ${y}px)`;
        pin.box.style.transform = `translate(${bx}px, ${by}px)`;
        const lx = bx + 12,
          ly = by + (by < y ? h : 0);
        pin.line.style.width = `${Math.hypot(lx - x, ly - y)}px`;
        pin.line.style.transform = `translate(${x}px, ${y}px) rotate(${Math.atan2(ly - y, lx - x)}rad)`;
      }
    },
  };
}

/* =====================================================================
   AUDIO — phase 5
   ===================================================================== */
function createAudio() {
  return { update() {}, destroy() {} };
}

/* =====================================================================
   HOOK — loads the model, wires the master timeline, owns cleanup
   ===================================================================== */
const FADE = 0.8; // scroll % used by a text fade

type Refs = {
  root: RefObject<HTMLDivElement | null>;
  story: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  scrim: RefObject<HTMLDivElement | null>;
  loading: RefObject<HTMLParagraphElement | null>;
  debug: RefObject<HTMLParagraphElement | null>;
};

function useSortie(refs: Refs) {
  useEffect(() => {
    const root = refs.root.current!,
      story = refs.story.current!,
      canvas = refs.canvas.current!;
    const scrim = refs.scrim.current!,
      loading = refs.loading.current!,
      debugEl = refs.debug.current!;

    env.debug = new URLSearchParams(location.search).has("debug");
    env.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    env.isMobile = matchMedia("(max-width: 768px), (pointer: coarse)").matches;

    const all = <T extends HTMLElement>(q: string) =>
      Array.from(story.querySelectorAll<T>(q));
    const sections = all("section");
    const columns = all("[data-column]");
    const beats = all("[data-beat]").map((el) => ({
      el,
      in: Number(el.dataset.in),
      out: Number(el.dataset.out),
      still: "still" in el.dataset,
    }));
    const pins: Pin[] = all("[data-pin]").map((el) => ({
      part: el.dataset.pin!,
      beat: el,
      box: el.querySelector<HTMLElement>("[data-box]")!,
      dot: el.querySelector<HTMLElement>("[data-dot]")!,
      line: el.querySelector<HTMLElement>("[data-line]")!,
    }));

    /** size the scroll track so each scene starts exactly at its `from` % */
    const setLive = (on: boolean) => {
      root.classList.toggle("live", on);
      sections.forEach((sec) => {
        const vh =
          (Number(sec.dataset.span) / 100) * CONTENT.scrollLength +
          ("last" in sec.dataset ? 100 : 0);
        sec.style.height = on ? `${vh}vh` : "";
      });
      if (!on) {
        beats.forEach((b) => b.el.removeAttribute("style"));
        pins.forEach((p) =>
          [p.box, p.dot, p.line].forEach((el) => el.removeAttribute("style")),
        );
        scrim.removeAttribute("style");
      }
    };
    const progress = (pct: number) => {
      loading.classList.toggle("hidden", pct >= 100);
      loading.textContent = `Preflight ${Math.round(pct)}%`;
    };
    /* hidden links must not catch clicks */
    const syncPointer = () => {
      for (const b of beats)
        b.el.style.pointerEvents = +b.el.style.opacity > 0.5 ? "auto" : "none";
    };

    /* everything that needs undoing is pushed here, and unwound in reverse */
    const cleanups: (() => void)[] = [];
    let cancelled = false;
    const destroy = () => {
      cancelled = true;
      while (cleanups.length) cleanups.pop()!();
    };

    async function start() {
      if (!document.createElement("canvas").getContext("webgl2")) return; // plain page stays

      progress(5);
      let gltfScene: THREE.Group | null = null;
      try {
        const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
        const gltf = await loader.loadAsync(
          MODEL.url,
          (e) =>
            !cancelled && e.total && progress(5 + (75 * e.loaded) / e.total),
        );
        gltfScene = gltf.scene;
      } catch (err) {
        console.warn("su57.glb did not load, using a placeholder jet.", err);
      }
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      const stage = setupScene(canvas);
      cleanups.push(() => stage.dispose());
      const skies = createSkies(stage);
      cleanups.push(() => skies.dispose());
      await skies.ready;
      if (cancelled) return;

      const path = createFlightPath();
      const jet = createJet(gltfScene);
      stage.scene.add(jet.object);
      path.pose(0, jet.object);
      jet.setGear(true);
      const shadow = createContactShadow(stage, jet.object);
      const flash = createCloudFlash(stage.renderer);
      cleanups.push(() => {
        shadow.dispose();
        flash.dispose();
      });

      setLive(true);
      cleanups.push(() => setLive(false));
      stage.resize();
      const rig = createCamera(stage, path, columns);
      const pinner = createPins(pins, stage, rig, jet.object);
      progress(100);

      const listeners = new AbortController();
      const { signal } = listeners;
      cleanups.push(() => listeners.abort());

      let lenis: Lenis | null = null;
      if (!env.reducedMotion) {
        lenis = new Lenis();
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (t: number) => lenis!.raf(t * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        cleanups.push(() => {
          gsap.ticker.remove(raf);
          gsap.ticker.lagSmoothing(500, 33);
          lenis!.destroy();
        });
      }

      /* ---- the one master timeline: 100 time units = 100% of scroll ---- */
      const state = { p: 0 };
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: story,
          start: "top top",
          end: "bottom bottom",
          scrub: env.reducedMotion ? true : 0.6,
          invalidateOnRefresh: true,
        },
        onUpdate: syncPointer,
      });
      cleanups.push(() => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
      });
      timeline.to(state, { p: 100, duration: 100, ease: "none" }, 0);
      const rise = env.reducedMotion ? 0 : 24;
      for (const b of beats) {
        const y = b.still ? 0 : rise;
        if (b.in > 0.5)
          timeline.fromTo(
            b.el,
            { opacity: 0, y },
            { opacity: 1, y: 0, duration: FADE },
            b.in,
          );
        if (b.out < 100)
          timeline.to(b.el, { opacity: 0, y: -y, duration: FADE }, b.out);
      }
      syncPointer();

      /* keyboard users: focusing a hidden link scrolls to its moment */
      story.addEventListener(
        "focusin",
        (e) => {
          const beat = beats.find((b) => b.el.contains(e.target as Node));
          if (!beat || +beat.el.style.opacity > 0.9) return;
          const max = story.offsetHeight - innerHeight;
          const y =
            story.offsetTop + (Math.min(100, beat.in + FADE * 1.5) / 100) * max;
          if (lenis) lenis.scrollTo(y, { immediate: true });
          else scrollTo(0, y);
        },
        { signal },
      );

      let shown = -1;
      const render = () => {
        const p = state.p;
        path.pose(p, jet.object);
        jet.setGear(jet.object.position.y < GROUND + 8);
        rig.update(p, jet.object);
        skies.update(p, jet.object);
        shadow.update(p);
        pinner.update();
        if (env.debug && Math.abs(p - shown) > 0.05) {
          shown = p;
          debugEl.classList.remove("hidden");
          debugEl.textContent = `${p.toFixed(1)}%  x ${jet.object.position.x.toFixed(0)}  y ${jet.object.position.y.toFixed(0)}`;
        }
        stage.renderer.render(stage.scene, stage.camera);
        scrim.style.opacity = String(1 - flash.render(p)); // keep the flash pure white
      };
      gsap.ticker.add(render);
      cleanups.push(() => gsap.ticker.remove(render));
      addEventListener("resize", () => stage.resize(), { signal });
      canvas.addEventListener("webglcontextlost", destroy, { signal });
    }

    start().catch((err) => {
      console.error("3D story unavailable, showing plain page.", err);
      destroy();
      progress(100);
    });
    return destroy;
    // refs are stable for the life of the component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* =====================================================================
   MARKUP — real HTML, server rendered, readable without WebGL.
   `.live` on the root (set by the hook) turns it into the overlay.
   ===================================================================== */
function SceneSection({ scene: s, last }: { scene: Scene; last: boolean }) {
  const span = s.to - s.from;
  const end = last ? 101 : s.to - FADE;
  const firstLine = s.from + (CUTS.includes(s.from) ? 1.2 : span * 0.02);
  const lineGap = span * (s.roles || s.projects ? 0.04 : 0.24);
  const beat = (inAt: number, outAt = end) => ({
    "data-beat": true,
    "data-in": inAt,
    "data-out": outAt,
  });
  /* roles and projects share one spot and show one at a time */
  const rotate = (i: number, count: number) => {
    const slot = (span * 0.84) / count;
    const start = s.from + span * 0.14 + slot * i;
    return beat(start, last ? 101 : start + slot - FADE);
  };
  const stack = "grid gap-4 [.live_&]:[&>*]:[grid-area:1/1]";
  const display = "[font-family:var(--font-condensed)]";

  return (
    <section
      id={s.id}
      aria-label={s.title}
      data-span={span}
      data-last={last || undefined}
    >
      <div className="[.live_&]:pointer-events-none in-[.live]:fixed [.live_&]:inset-0 [.live_&]:flex [.live_&]:items-end">
        <div
          data-column
          className="w-full max-w-3xl space-y-3 px-5 py-10 [.live_&]:pb-16 sm:[.live_&]:px-12 [.live_&]:landscape:max-w-[min(38rem,44vw)]"
        >
          <h2
            className={`${display} text-sm tracking-[0.3em] text-[#9fe8ff] uppercase [.live_&]:sr-only`}
          >
            {s.title}
          </h2>

          {s.lines.map((text, i) => (
            <p
              key={i}
              {...beat(firstLine + i * lineGap)}
              className={
                i < 2
                  ? `${display} text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[0.95] font-bold text-balance drop-shadow-lg`
                  : "text-lg text-white/85 drop-shadow-lg sm:text-xl"
              }
            >
              {text}
            </p>
          ))}

          {s.systems && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 pt-2 [.live_&]:contents">
              {s.systems.map((sys, i) => {
                const [from, to] = systemSlot(i);
                const out =
                  i === s.systems!.length - 1
                    ? s.to - FADE
                    : s.from + span * to - FADE;
                return (
                  // opacity only (data-still): a transform here would break the pin positions
                  <div
                    key={sys.part}
                    data-pin={sys.part}
                    data-still
                    {...beat(s.from + span * (from + 0.02), out)}
                    className="[.live_&]:pointer-events-none in-[.live]:fixed [.live_&]:inset-0"
                  >
                    <span
                      data-line
                      className="absolute top-0 left-0 hidden h-px origin-left bg-[#9fe8ff]/80 in-[.live]:block"
                    />
                    <span
                      data-dot
                      className="absolute top-0 left-0 -mt-1.5 -ml-1.5 hidden size-3 rounded-full border-2 border-[#9fe8ff] bg-[#070b12] in-[.live]:block"
                    />
                    <div
                      data-box
                      className="border-l-2 border-[#9fe8ff] pl-3 [.live_&]:absolute [.live_&]:top-0 [.live_&]:left-0 [.live_&]:w-max [.live_&]:max-w-[min(18rem,70vw)] [.live_&]:bg-[#070b12]/80 [.live_&]:py-2 [.live_&]:pr-4"
                    >
                      <dt
                        className={`${display} text-sm tracking-[0.25em] text-[#9fe8ff] uppercase`}
                      >
                        {sys.part}
                      </dt>
                      <dd className="text-base sm:text-lg">{sys.skills}</dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          )}

          {s.roles && (
            <div className={stack}>
              {s.roles.map((role, i) => (
                <p
                  key={i}
                  {...rotate(i, s.roles!.length)}
                  className="text-2xl drop-shadow-lg sm:text-3xl"
                >
                  {role}
                </p>
              ))}
            </div>
          )}

          {s.projects && (
            <div className={stack}>
              {s.projects.map((p, i) => (
                <article
                  key={i}
                  {...rotate(i, s.projects!.length)}
                  className="max-w-md rounded-lg border border-white/20 bg-[#070b12]/70 p-4 backdrop-blur"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.image && (
                    <img
                      src={p.image}
                      alt={`Screenshot of ${p.name}`}
                      loading="lazy"
                      className="mb-3 aspect-video w-full rounded object-cover"
                    />
                  )}
                  <h3 className={`${display} text-3xl font-bold`}>{p.name}</h3>
                  <p className="mt-1 text-white/80">{p.description}</p>
                  <a
                    href={p.link}
                    className="mt-3 inline-block text-[#9fe8ff] underline underline-offset-4"
                  >
                    Open project
                  </a>
                </article>
              ))}
            </div>
          )}

          {s.contacts && (
            <nav
              aria-label="Contact"
              {...beat(s.from + span * 0.55)}
              className="flex flex-wrap gap-3 pt-3"
            >
              {s.contacts.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  className={`${display} rounded border border-[#9fe8ff]/60 bg-[#070b12]/60 px-4 py-2 text-lg tracking-wider hover:bg-[#9fe8ff] hover:text-[#070b12] focus-visible:bg-[#9fe8ff] focus-visible:text-[#070b12]`}
                >
                  {c.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  const refs: Refs = {
    root: useRef<HTMLDivElement>(null),
    story: useRef<HTMLElement>(null),
    canvas: useRef<HTMLCanvasElement>(null),
    scrim: useRef<HTMLDivElement>(null),
    loading: useRef<HTMLParagraphElement>(null),
    debug: useRef<HTMLParagraphElement>(null),
  };
  useSortie(refs);
  const { credit, scenes } = CONTENT;

  return (
    <div
      ref={refs.root}
      className={`${body.className} ${condensed.variable} min-h-screen bg-[#070b12] text-white antialiased`}
    >
      <canvas
        ref={refs.canvas}
        aria-hidden
        className="fixed inset-0 hidden h-full w-full in-[.live]:block"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/poster.jpg"
        alt=""
        className="h-[55vh] w-full object-cover [.live_&]:hidden"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
      <div
        ref={refs.scrim}
        aria-hidden
        className="pointer-events-none fixed inset-0 hidden bg-linear-to-tr from-[#070b12]/80 via-[#070b12]/10 to-transparent in-[.live]:block"
      />

      <p
        ref={refs.loading}
        role="status"
        className="fixed top-4 left-4 z-20 hidden [font-family:var(--font-condensed)] text-lg tracking-widest text-[#9fe8ff] uppercase"
      />
      <p
        ref={refs.debug}
        className="fixed top-4 right-4 z-20 hidden font-mono text-xs text-[#9fe8ff]"
      />

      <main ref={refs.story} className="relative z-10">
        {scenes.map((s, i) => (
          <SceneSection key={s.id} scene={s} last={i === scenes.length - 1} />
        ))}
      </main>

      <footer className="relative z-10 px-5 py-8 text-xs text-white/60 in-[.live]:fixed in-[.live]:right-0 [.live_&]:bottom-0 [.live_&]:max-w-[70vw] [.live_&]:py-2 [.live_&]:text-right [.live_&]:text-[10px]">
        {credit.text}{" "}
        <a
          href={credit.model}
          target="_blank"
          rel="noopener"
          className="underline"
        >
          Model
        </a>
        {" · "}
        <a
          href={credit.license}
          target="_blank"
          rel="noopener"
          className="underline"
        >
          License
        </a>
      </footer>
    </div>
  );
}
