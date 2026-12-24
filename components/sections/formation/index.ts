import type { SectionModule } from "@/types/scene";
import FormationSection from "./FormationSection";
import { scene, sky, keys, shot } from "./scene";

const formation: SectionModule = {
  id: "formation",
  Component: FormationSection,
  scene,
  sky,
  keys,
  shot,
};

export default formation;
