import { blogPageConfig } from "@/config";
import { renderOgCard } from "@/lib/og-card";

export const alt = "Writing — Avanindra Tiwari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Writing",
    title: "Blog & Engineering Notes",
    description: blogPageConfig.description,
    meta: ["Essays", "Full-Stack", "Systems"],
  });
}
