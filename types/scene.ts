import type { ComponentType } from "react";
import type * as THREE from "three";

export type SceneSystem = {
  part: string;
  skills: string;
};

export type SceneProject = {
  name: string;
  description: string;
  image: string;
  link: string;
};

export type SceneContact = {
  label: string;
  href: string;
};

export type Scene = {
  id: string;
  title: string;
  from: number;
  to: number;
  tint: string;
  lines: string[];
  systems?: SceneSystem[];
  roles?: string[];
  projects?: SceneProject[];
  contacts?: SceneContact[];
};

export type Content = {
  scrollLength: number;
  scenes: Scene[];
  credit: { text: string; model: string; license: string };
};

/** Props shared by every section component. */
export type SectionProps = {
  scene: Scene;
  last: boolean;
  cut: boolean; // true when the sky changes at the start of this scene
};

/* ---------- 3D engine types used by every section scene file ---------- */

export type Sky = {
  file: string;
  sun: [number, number];
  color: number;
  power: number;
  env: number;
  fill: number;
  exposure: number;
};

export type Part = {
  anchor: [number, number, number];
  az: number;
  el: number;
  size: number;
};

export type Shot = {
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

export type FlightPath = {
  position: (p: number, out: THREE.Vector3) => THREE.Vector3;
};

/** Helpers the engine gives to each section's shot function. */
export type ShotHelpers = {
  V: (x: number, y: number, z: number) => THREE.Vector3;
  shot: (o: Partial<Shot> & { az: number; el: number }) => Shot;
  part: (name: string) => Shot;
  blend: (a: Shot, b: Shot, t: number) => Shot;
  around: (c: THREE.Vector3, r: number) => THREE.Vector3[];
  mix: (a: number, b: number, t: number) => number;
  smooth: (t: number) => number;
  at: (id: string, f: number) => number;
  path: FlightPath;
};

export type ShotFactory = (helpers: ShotHelpers) => (f: number) => Shot;

/** [fraction of the scene, x (forward), y (up), z (right)] in metres */
export type PathKey = [number, number, number, number];

/** Everything one section folder exports to the page. */
export type SectionModule = {
  id: string;
  Component: ComponentType<SectionProps>;
  scene: Scene;
  sky: string;
  keys: PathKey[];
  shot: ShotFactory;
};
