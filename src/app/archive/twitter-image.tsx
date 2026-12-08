import { renderOgCard } from "@/lib/og-card";

export const alt = "Repository of Curiosities — Avanindra Tiwari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Curiosities",
    title: "Repository of Curiosities",
    description:
      "A curated collection of papers, RFCs, books, and essays worth returning to.",
    meta: ["Papers", "RFCs", "Books", "Essays"],
  });
}
