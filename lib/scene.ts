import type { Scene } from "@/types/scene";

export const FADE = 0.8; // scroll % used by a text fade
export const DISPLAY = "[font-family:var(--font-condensed)]";
export const STACK = "grid gap-4 [.live_&]:[&>*]:[grid-area:1/1]";

/** start and end (fraction of the systems scene) of closeup i; used by camera and labels */
export const systemSlot = (i: number) => [0.14 + i * 0.215, 0.14 + (i + 1) * 0.215];

export type BeatAttrs = {
  "data-beat": true;
  "data-in": number;
  "data-out": number;
};

/** scroll positions (in %) for the text beats of a scene */
export function sceneTiming(scene: Scene, last: boolean, cut: boolean) {
  const span = scene.to - scene.from;
  const end = last ? 101 : scene.to - FADE;
  const firstLine = scene.from + (cut ? 1.2 : span * 0.02);
  const lineGap = span * (scene.roles || scene.projects ? 0.04 : 0.24);
  const beat = (inAt: number, outAt = end): BeatAttrs => ({
    "data-beat": true,
    "data-in": inAt,
    "data-out": outAt,
  });
  /* roles and projects share one spot and show one at a time */
  const rotate = (i: number, count: number) => {
    const slot = (span * 0.84) / count;
    const start = scene.from + span * 0.14 + slot * i;
    return beat(start, last ? 101 : start + slot - FADE);
  };
  return { span, end, firstLine, lineGap, beat, rotate };
}
