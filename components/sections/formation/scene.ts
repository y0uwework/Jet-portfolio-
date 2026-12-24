import config from "@/config/portfolio.config";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { FormationScene } from "./types";

export const scene: FormationScene = {
  id: "formation",
  title: "Formation",
  from: 68,
  to: 88,
  tint: "#2a6fae",
  lines: ["Missions completed."],
  projects: config.projects,
};

export const sky = "day";

export const keys: PathKey[] = [
  [0.5, 1660, 150, 6],
  [1, 1980, 155, 0],
];

export const shot: ShotFactory = ({ shot, mix }) => (f) =>
  shot({
    az: mix(132, 152, f),
    el: mix(36, 46, f),
    fov: 42,
    fill: mix(0.6, 0.45, f),
  });
