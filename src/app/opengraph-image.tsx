import { renderOgCard } from "@/lib/og-card";

export const alt = "Avanindra Tiwari — Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Portfolio",
    title: "Avanindra Tiwari",
    description:
      "Software engineer building real-time products, full-stack systems, and interfaces that feel considered.",
    meta: ["Full-Stack", "Real-Time Systems", "Design Engineering"],
  });
}
