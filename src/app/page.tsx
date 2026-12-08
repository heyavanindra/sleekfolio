import Container from "@/component/container";
import { SiteNav } from "@/components/site-nav";
import { siteConfig } from "@/config/site";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import Blog from "@/sections/blog";
import Experience from "@/sections/experience";
import Footer from "@/sections/footer";
import Hero from "@/sections/hero";
import Projects from "@/sections/projects";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  url: SITE_URL,
  jobTitle: "Software Engineer",
  description: DEFAULT_DESCRIPTION,
  email: `mailto:${siteConfig.author.email}`,
  sameAs: [siteConfig.author.github, siteConfig.author.linkedin],
};

export default function Home() {
  return (
    <main id="main-content" className="relative z-10 overflow-x-clip">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Static JSON-LD structured data
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <SiteNav />
      <Container>
        <Hero />
        {/* <About /> */}
        <Projects />
        <Experience />
        <Blog />
        <Footer />
      </Container>
    </main>
  );
}
