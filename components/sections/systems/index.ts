import type { SectionModule } from "@/types/scene";
import SystemsSection from "./SystemsSection";
import { scene, sky, keys, shot } from "./scene";

const systems: SectionModule = {
  id: "systems",
  Component: SystemsSection,
  scene,
  sky,
  keys,
  shot,
};

export default systems;
