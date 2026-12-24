import type { SectionModule } from "@/types/scene";
import CloudSection from "./CloudSection";
import { scene, sky, keys, shot } from "./scene";

const cloud: SectionModule = {
  id: "cloud",
  Component: CloudSection,
  scene,
  sky,
  keys,
  shot,
};

export default cloud;
