import config from "@/config/portfolio.config";
import { GROUND } from "@/lib/jet";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { IgnitionScene } from "./types";

export const scene: IgnitionScene = {
  id: "ignition",
  title: "Ignition",
  from: 10,
  to: 20,
  tint: "#0d1626",
  lines: [`I'm ${config.name}.`, config.summary],
};

export const sky = "hangar";

export const keys: PathKey[] = [
  [0, 0, GROUND, 0],
  [0.7, 24, GROUND, 0],
];

export const shot: ShotFactory = ({ V, shot, around, mix }) => (f) => {
  const target = V(-7.6, 0, 0);
  return shot({
    az: mix(166, 178, f),
    el: 3,
    target,
    points: around(target, 3.8),
    fov: 46,
    fill: 0.9,
  });
};
