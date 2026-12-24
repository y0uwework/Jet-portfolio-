import type { Content } from "@/types/scene";

/** Credits shown under the plain page and in the corner of the live story. */
export default function Footer({ credit }: { credit: Content["credit"] }) {
  return (
    <footer className="relative z-10 px-5 py-8 text-xs text-transparent in-[.live]:fixed in-[.live]:right-0 in-[.live]:bottom-0 in-[.live]:max-w-[70vw] in-[.live]:py-2 in-[.live]:text-right in-[.live]:text-[10px]">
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
