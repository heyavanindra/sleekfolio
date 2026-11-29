import { Undo03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import Container from "@/component/container";
import { CraftShowcase } from "@/components/crafts/craft-showcase";
import { SiteNav } from "@/components/site-nav";
import { TextReveal } from "@/components/text-reveal";
import { TornPaperCorners } from "@/components/torn-paper-corners";
import { craftsData } from "@/data/crafts";

export const metadata: Metadata = {
  title: "Crafts — Avanindra Tiwari",
  description:
    "Interactive UI components and micro-interactions to copy, paste, and adapt.",
  openGraph: {
    title: "Crafts — Avanindra Tiwari",
    description:
      "Interactive UI components and micro-interactions to copy, paste, and adapt.",
  },
};

export default function CraftsPage() {
  return (
    <main id="main-content" className="relative z-10 min-h-screen">
      <SiteNav />
      <TornPaperCorners />
      <Container>
        <section className="relative z-10 pt-10 pb-28 sm:pt-14 sm:pb-36">
          {/* Back to Home Link */}
          <div className="mb-8">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-xs font-medium text-secondary transition-colors hover:text-foreground sm:text-sm"
            >
              <HugeiconsIcon
                icon={Undo03Icon}
                size={15}
                strokeWidth={1.8}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              <span>Back</span>
            </Link>
          </div>

          {/* Page Heading */}
          <TextReveal as="header" className="mb-10 sm:mb-12">
            <h1 className="t-stagger-line t-stagger-line--1 font-sans text-3xl font-medium tracking-tight text-foreground text-pretty sm:text-4xl md:text-5xl">
              Crafts
            </h1>
            <p className="t-stagger-line t-stagger-line--2 mt-3.5 max-w-xl font-sans text-base leading-relaxed text-secondary text-pretty sm:text-lg">
              Interactive UI components and micro-interactions to copy, paste,
              and adapt.
            </p>
          </TextReveal>

          {/* Components Showcase */}
          <div className="mt-8 space-y-8">
            {craftsData.map((craft) => (
              <CraftShowcase key={craft.id} craft={craft} />
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
