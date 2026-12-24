import SectionShell from "@/components/SectionShell";
import type { SectionProps } from "@/types/scene";
import { DISPLAY, sceneTiming, STACK } from "@/lib/scene";

export default function FormationSection({ scene: s, last, cut }: SectionProps) {
  const projects = s.projects;
  const { rotate } = sceneTiming(s, last, cut);

  return (
    <SectionShell scene={s} last={last} cut={cut}>
      {projects && (
        <div className={STACK}>
          {projects.map((p, i) => (
            <article
              key={i}
              {...rotate(i, projects.length)}
              className="max-w-md rounded-lg border border-white/20 bg-[#070b12]/70 p-4 backdrop-blur"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.image && (
                <img
                  src={p.image}
                  alt={`Screenshot of ${p.name}`}
                  loading="lazy"
                  className="mb-3 aspect-video w-full rounded object-cover"
                />
              )}
              <h3 className={`${DISPLAY} text-3xl font-bold`}>{p.name}</h3>
              <p className="mt-1 text-white/80">{p.description}</p>
              <a
                href={p.link}
                className="mt-3 inline-block text-[#9fe8ff] underline underline-offset-4"
              >
                Open project
              </a>
            </article>
          ))}
        </div>
      )}
    </SectionShell>
  );
}
