import type { SectionModule } from "@/types/scene";
import IgnitionSection from "./IgnitionSection";
import { scene, sky, keys, shot } from "./scene";

const ignition: SectionModule = {
  id: "ignition",
  Component: IgnitionSection,
  scene,
  sky,
  keys,
  shot,
};

export default ignition;
