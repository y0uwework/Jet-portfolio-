import config from "@/config/portfolio.config";
import { GROUND } from "@/lib/jet";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { ClimbScene } from "./types";

export const scene: ClimbScene = {
  id: "climb",
  title: "Night climb",
  from: 20,
  to: 32,
  tint: "#050a1c",
  lines: [
    "First lines of code.",
    "No map. Just curiosity.",
    config.origin,
  ],
};

export const sky = "night";

export const keys: PathKey[] = [
  [0, 55, GROUND + 2.5, 0],
  [0.3, 112, GROUND + 17, 0],
  [0.6, 200, 40, 0],
  [1, 380, 92, -10],
];

export const shot: ShotFactory = ({ shot, mix, smooth }) => (f) =>
  shot({
    az: mix(204, 196, f),
    el: mix(-7, -17, smooth(f * 2)),
    fov: 48,
    fill: 0.8,
  });
