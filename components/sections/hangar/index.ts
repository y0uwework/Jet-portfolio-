import type { SectionModule } from "@/types/scene";
import HangarSection from "./HangarSection";
import { scene, sky, keys, shot } from "./scene";

const hangar: SectionModule = {
  id: "hangar",
  Component: HangarSection,
  scene,
  sky,
  keys,
  shot,
};

export default hangar;
