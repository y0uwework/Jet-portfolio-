import type { ReactNode, RefObject } from "react";
import type { Content } from "@/types/scene";
import Footer from "@/components/Footer";

type Props = {
  credit: Content["credit"];
  loadingRef: RefObject<HTMLParagraphElement | null>;
  children: ReactNode;
};

// Plain page shown while the 3D world loads. It stays if WebGL is missing. 
export default function PlainPage({ credit, loadingRef, children }: Props) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/poster.jpg"
        alt=""
        className="h-[55vh] w-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
      <p
        ref={loadingRef}
        role="status"
        className="fixed top-4 left-4 z-20 hidden [font-family:var(--font-condensed)] text-lg tracking-widest text-[#9fe8ff] uppercase"
      />
      <main className="relative z-10">{children}</main>
      <Footer credit={credit} />
    </>
  );
}
