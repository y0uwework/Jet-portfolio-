import SectionShell from "@/components/SectionShell";
import type { SectionProps } from "@/types/scene";
import { sceneTiming, STACK } from "@/lib/scene";

export default function BannerSection({ scene: s, last, cut }: SectionProps) {
  const roles = s.roles;
  const { rotate } = sceneTiming(s, last, cut);

  return (
    <SectionShell scene={s} last={last} cut={cut}>
      {roles && (
        <div className={STACK}>
          {roles.map((role, i) => (
            <p
              key={i}
              {...rotate(i, roles.length)}
              className="text-2xl drop-shadow-lg sm:text-3xl"
            >
              {role}
            </p>
          ))}
        </div>
      )}
    </SectionShell>
  );
}
