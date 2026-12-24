import config from "@/config/portfolio.config";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { BannerScene } from "./types";

export const scene: BannerScene = {
  id: "banner",
  title: "Banner",
  from: 56,
  to: 68,
  tint: "#1f5f9e",
  lines: ["Where I've served."],
  roles: config.experience.map((e) => `${e.role}, ${e.company} — ${e.period}`),
};

export const sky = "day";

export const keys: PathKey[] = [
  [0.5, 1140, 142, 0],
  [1, 1340, 142, -10],
];

export const shot: ShotFactory =
  ({ shot, mix }) =>
  (f) =>
    shot({ az: mix(96, 86, f), el: 3, fov: 34, fill: 0.95, side: 1 });
