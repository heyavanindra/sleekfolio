import type { Metadata } from "next";
import Container from "@/component/container";
import { ContactComingSoon } from "@/components/contact/contact-coming-soon";
import { SiteNav } from "@/components/site-nav";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description: "Get in touch with Avanindra Tiwari.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main
      id="main-content"
      className="relative z-10 flex min-h-screen flex-col"
    >
      <SiteNav />
      <Container>
        <section className="flex min-h-[calc(100vh-8rem)] items-center py-20 pb-32 sm:pb-36">
          <ContactComingSoon />
        </section>
      </Container>
    </main>
  );
}
