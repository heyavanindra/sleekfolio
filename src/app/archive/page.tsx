import { Undo03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import Container from "@/component/container";
import { ArchiveRegister } from "@/components/archive/archive-register";
import { SiteNav } from "@/components/site-nav";
import { TextReveal } from "@/components/text-reveal";
import { getArchiveEntries } from "@/lib/archive";

export const metadata: Metadata = {
  title: "Repository of Curiosities — Avanindra Tiwari",
  description:
    "A curated collection of papers, RFCs, books, and essays worth returning to.",
  openGraph: {
    title: "Repository of Curiosities — Avanindra Tiwari",
    description:
      "A curated collection of papers, RFCs, books, and essays worth returning to.",
  },
};

export default function ArchivePage() {
  const entries = getArchiveEntries();
  const isEmpty = entries.length === 0;

  return (
    <main id="main-content" className="relative z-10 min-h-screen">
      <SiteNav />
      <Container>
        <section className="pt-10 pb-28 sm:pt-14 sm:pb-36">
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
              Repository of Curiosities
            </h1>
            <p className="t-stagger-line t-stagger-line--2 mt-3.5 max-w-xl font-sans text-base leading-relaxed text-secondary text-pretty sm:text-lg">
              A curated collection of papers, RFCs, books, and essays worth
              returning to.
            </p>
          </TextReveal>

          {/* Entries Grid */}
          <div className="mt-8">
            {isEmpty ? (
              <p className="py-4 text-[15px] text-secondary">
                The first entry is being chosen.
              </p>
            ) : (
              <ArchiveRegister entries={entries} />
            )}
          </div>
        </section>
      </Container>
    </main>
  );
}
