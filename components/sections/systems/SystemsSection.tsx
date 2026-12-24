import SectionShell from "@/components/SectionShell";
import type { SectionProps } from "@/types/scene";
import { DISPLAY, FADE, sceneTiming, systemSlot } from "@/lib/scene";

export default function SystemsSection({ scene: s, last, cut }: SectionProps) {
  const systems = s.systems;
  const { span, beat } = sceneTiming(s, last, cut);

  return (
    <SectionShell scene={s} last={last} cut={cut}>
      {systems && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 pt-2 in-[.live]:contents">
          {systems.map((sys, i) => {
            const [from, to] = systemSlot(i);
            const out =
              i === systems.length - 1
                ? s.to - FADE
                : s.from + span * to - FADE;
            return (
              // opacity only (data-still): a transform here would break the pin positions
              <div
                key={sys.part}
                data-pin={sys.part}
                data-still
                {...beat(s.from + span * (from + 0.02), out)}
                className="in-[.live]:pointer-events-none in-[.live]:fixed in-[.live]:inset-0"
              >
                <span
                  data-line
                  className="absolute top-0 left-0 hidden h-px origin-left bg-[#9fe8ff]/80 in-[.live]:block"
                />
                <span
                  data-dot
                  className="absolute top-0 left-0 -mt-1.5 -ml-1.5 hidden size-3 rounded-full border-2 border-[#9fe8ff] bg-[#070b12] in-[.live]:block"
                />
                <div
                  data-box
                  className="border-l-2 border-[#9fe8ff] pl-3 in-[.live]:absolute in-[.live]:top-0 in-[.live]:left-0 in-[.live]:w-max in-[.live]:max-w-[min(18rem,70vw)] in-[.live]:bg-[#070b12]/80 in-[.live]:py-2 in-[.live]:pr-4"
                >
                  <dt
                    className={`${DISPLAY} text-sm tracking-[0.25em] text-[#9fe8ff] uppercase`}
                  >
                    {sys.part}
                  </dt>
                  <dd className="text-base sm:text-lg">{sys.skills}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      )}
    </SectionShell>
  );
}
