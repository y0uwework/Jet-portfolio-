import SectionShell from "@/components/SectionShell";
import type { SectionProps } from "@/types/scene";

export default function ClimbSection({ scene, last, cut }: SectionProps) {
  return <SectionShell scene={scene} last={last} cut={cut} />;
}
