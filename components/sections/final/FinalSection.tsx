import SectionShell from "@/components/SectionShell";
import type { SectionProps } from "@/types/scene";
import { DISPLAY, sceneTiming } from "@/lib/scene";

export default function FinalSection({ scene: s, last, cut }: SectionProps) {
  const contacts = s.contacts;
  const { span, beat } = sceneTiming(s, last, cut);

  return (
    <SectionShell scene={s} last={last} cut={cut}>
      {contacts && (
        <nav
          aria-label="Contact"
          {...beat(s.from + span * 0.55)}
          className="flex flex-wrap gap-3 pt-3"
        >
          {contacts.map((c) => (
            <a
              key={c.label}
              href={c.href}
              className={`${DISPLAY} rounded border border-[#9fe8ff]/60 bg-[#070b12]/60 px-4 py-2 text-lg tracking-wider hover:bg-[#9fe8ff] hover:text-[#070b12] focus-visible:bg-[#9fe8ff] focus-visible:text-[#070b12]`}
            >
              {c.label}
            </a>
          ))}
        </nav>
      )}
    </SectionShell>
  );
}
