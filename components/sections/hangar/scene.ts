import { GROUND } from "@/lib/jet";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { HangarScene } from "./types";

export const scene: HangarScene = {
  id: "hangar",
  title: "Hangar",
  from: 0,
  to: 10,
  tint: "#0a1220",
  lines: [
    "Every flight starts on the ground.",
    "Before the speed, there is preparation.",
  ],
};

export const sky = "hangar";

export const keys: PathKey[] = [[0, 0, GROUND, 0]];

export const shot: ShotFactory = ({ shot, mix }) => (f) =>
  shot({ az: mix(18, 158, f), el: mix(5, 9, f), fov: 38 });
