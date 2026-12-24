import type { SectionModule } from "@/types/scene";
import ClimbSection from "./ClimbSection";
import { scene, sky, keys, shot } from "./scene";

const climb: SectionModule = {
  id: "climb",
  Component: ClimbSection,
  scene,
  sky,
  keys,
  shot,
};

export default climb;
