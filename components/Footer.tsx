import type { Content } from "@/types/scene";

/** Credits shown under the plain page and in the corner of the live story. */
export default function Footer({ credit }: { credit: Content["credit"] }) {
  return (
    <footer className="relative z-10 px-5 py-8 text-xs text-white/60 in-[.live]:fixed in-[.live]:right-0 [.live_&]:bottom-0 [.live_&]:max-w-[70vw] [.live_&]:py-2 [.live_&]:text-right [.live_&]:text-[10px]">
      {credit.text}{" "}
      <a
        href={credit.model}
        target="_blank"
        rel="noopener"
        className="underline"
      >
        Model
      </a>
      {" · "}
      <a
        href={credit.license}
        target="_blank"
        rel="noopener"
        className="underline"
      >
        License
      </a>
    </footer>
  );
}
