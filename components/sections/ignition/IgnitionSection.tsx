import SectionShell from "@/components/SectionShell";
import type { SectionProps } from "@/types/scene";

export default function IgnitionSection({ scene, last, cut }: SectionProps) {
  return <SectionShell scene={scene} last={last} cut={cut} />;
}
