import type { Scene, SceneSystem, SectionProps } from "@/types/scene";

export type PartName = "Cockpit" | "Engines" | "Fuselage" | "Wings";

export type Part = {
  anchor: [number, number, number];
  az: number;
  el: number;
  size: number;
};

export type SystemsScene = Scene & { systems: SceneSystem[] };

export type SystemsSectionProps = SectionProps;

/** A system label pinned to a part of the jet. */
export type Pin = {
  part: string;
  beat: HTMLElement;
  box: HTMLElement;
  dot: HTMLElement;
  line: HTMLElement;
};
