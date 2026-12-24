import type { SectionModule } from "@/types/scene";
import FinalSection from "./FinalSection";
import { scene, sky, keys, shot } from "./scene";

const final: SectionModule = {
  id: "final",
  Component: FinalSection,
  scene,
  sky,
  keys,
  shot,
};

export default final;
