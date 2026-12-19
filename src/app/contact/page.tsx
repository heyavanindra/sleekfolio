import type { Metadata } from "next";
import Container from "@/component/container";
import { ContactComingSoon } from "@/components/contact/contact-coming-soon";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description: "Get in touch with Avanindra Tiwari.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main id="main-content" className="relative z-10 flex-1">
      <Container>
        <section className="pb-12 [@media(max-height:30rem)]:pb-4">
          <ContactComingSoon />
        </section>
      </Container>
    </main>
  );
}
