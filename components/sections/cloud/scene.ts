import type { PathKey, ShotFactory } from "@/types/scene";
import type { CloudScene } from "./types";

export const scene: CloudScene = {
  id: "cloud",
  title: "Cloud break",
  from: 46,
  to: 56,
  tint: "#6b4a5e",
  lines: [
    "Then came real problems.",
    "That's where I learned to solve them.",
  ],
};

export const sky = "dawn";

export const keys: PathKey[] = [
  [0.5, 750, 128, 0],
  [1, 940, 140, 8],
];

export const shot: ShotFactory = ({ shot, mix, smooth }) => (f) =>
  shot({
    az: mix(14, 5, f),
    el: mix(3, -3, f),
    fov: 34,
    fill: mix(0.4, 1, smooth(f)),
  });
