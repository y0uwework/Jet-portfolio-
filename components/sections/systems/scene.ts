import config from "@/config/portfolio.config";
import { systemSlot } from "@/lib/scene";
import type { PathKey, ShotFactory } from "@/types/scene";
import type { SystemsScene } from "./types";

export const scene: SystemsScene = {
  id: "systems",
  title: "Systems check",
  from: 32,
  to: 46,
  tint: "#2b2350",
  lines: ["These are the systems I fly with."],
  systems: config.skills.map((s) => ({
    part: s.part,
    skills: `${s.label}: ${s.skills}`,
  })),
};

export const sky = "dawn";

export const keys: PathKey[] = [
  [0.5, 470, 110, -12],
  [1, 560, 114, -10],
];

export const shot: ShotFactory =
  ({ shot, part, blend, smooth }) =>
  (f) => {
    const names = scene.systems.map((s) => s.part);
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
  };
