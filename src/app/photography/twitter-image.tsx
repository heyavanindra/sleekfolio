import { renderOgCard } from "@/lib/og-card";

export const alt = "Photographs — Avanindra Tiwari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Photographs",
    title: "Photographs.",
    description:
      "A personal photography collection. Fragments of light, places, architecture, and quiet intervals.",
    meta: ["35mm", "Medium Format"],
  });
}
