import type { SectionModule } from "@/types/scene";
import BannerSection from "./BannerSection";
import { scene, sky, keys, shot } from "./scene";

const banner: SectionModule = {
  id: "banner",
  Component: BannerSection,
  scene,
  sky,
  keys,
  shot,
};

export default banner;
