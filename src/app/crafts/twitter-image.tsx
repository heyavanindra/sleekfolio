import { renderOgCard } from "@/lib/og-card";

export const alt = "Crafts — Avanindra Tiwari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Crafts",
    title: "UI Components & Micro-Interactions",
    description:
      "Interactive UI components and micro-interactions to copy, paste, and adapt.",
    meta: ["React", "Motion", "Design Engineering"],
  });
}
