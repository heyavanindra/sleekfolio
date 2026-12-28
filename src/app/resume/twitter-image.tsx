import { renderOgCard } from "@/lib/og-card";

export const alt = "Resume — Avanindra Tewari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Resume",
    title: "Avanindra Tewari",
    description:
      "Software Engineer building full-stack products, real-time systems, and mobile experiences.",
    meta: ["Masters' Union", "Go · TypeScript · React", "Gurugram, India"],
  });
}
