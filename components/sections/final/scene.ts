import config from "@/config/portfolio.config";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { FinalScene } from "./types";

export const scene: FinalScene = {
  id: "final",
  title: "Final climb",
  from: 88,
  to: 100,
  tint: "#7a3518",
  lines: [
    "The sky was never the limit.",
    "Next mission: yours. Let's talk.",
  ],
  contacts: config.contacts,
};

export const sky = "sunset";

export const keys: PathKey[] = [
  [0.25, 2110, 175, 0],
  [0.55, 2200, 290, 0],
  [0.8, 2228, 450, 0],
  [1, 2236, 640, 0],
];

export const shot: ShotFactory = ({ V, shot, mix, smooth, at, path }) => (f) => {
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
};
