import { renderOgCard } from "@/lib/og-card";

export const alt = "Contact — Avanindra Tiwari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    eyebrow: "Contact",
    title: "Get in Touch",
    description:
      "Reach out about engineering, product systems, developer tools, or collaboration.",
    meta: ["heyavanindra@gmail.com"],
  });
}
