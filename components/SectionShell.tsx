import type { ReactNode } from "react";
import type { Scene } from "@/types/scene";
import { DISPLAY, sceneTiming } from "@/lib/scene";

type Props = {
  scene: Scene;
  last: boolean;
  cut: boolean;
  children?: ReactNode;
};

/** Outer layout shared by every section: title and the scene's text lines. */
export default function SectionShell({ scene: s, last, cut, children }: Props) {
  const { span, firstLine, lineGap, beat } = sceneTiming(s, last, cut);

  return (
    <section
      id={s.id}
      aria-label={s.title}
      data-span={span}
      data-last={last || undefined}
    >
      <div className="in-[.live]:pointer-events-none in-[.live]:fixed in-[.live]:inset-0 in-[.live]:flex in-[.live]:items-end">
        <div
          data-column
          className="w-full max-w-3xl space-y-3 px-5 py-10 in-[.live]:pb-16 sm:in-[.live]:px-12 in-[.live]:landscape:max-w-[min(38rem,44vw)]"
        >
          <h2
            className={`${DISPLAY} text-sm tracking-[0.3em] text-[#9fe8ff] uppercase in-[.live]:sr-only`}
          >
            {s.title}
          </h2>

          {s.lines.map((text, i) => (
            <p
              key={i}
              {...beat(firstLine + i * lineGap)}
              className={
                i < 2
                  ? `${DISPLAY} text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[0.95] font-bold text-balance drop-shadow-lg`
                  : "text-lg text-white/85 drop-shadow-lg sm:text-xl"
              }
            >
              {text}
            </p>
          ))}

          {children}
        </div>
      </div>
    </section>
  );
}
