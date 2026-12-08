import { Undo03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import { Link } from "next-view-transitions";
import Container from "@/component/container";
import { BlogPreviewList } from "@/components/blog/blog-preview-list";
import { SiteNav } from "@/components/site-nav";
import { TextReveal } from "@/components/text-reveal";
import { blogPageConfig } from "@/config";
import { getPublishedBlogPosts } from "@/lib/blog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog",
  description: blogPageConfig.metadata.description,
  path: "/blog",
});

export default function BlogPage() {
  const posts = getPublishedBlogPosts();

  return (
    <main id="main-content" className="relative z-10 min-h-screen">
      <SiteNav />
      <Container>
        <section className="pt-10 pb-28 sm:pt-14 sm:pb-36">
          {/* Back to Home Link */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-secondary hover:text-foreground transition-colors group"
            >
              <HugeiconsIcon
                icon={Undo03Icon}
                size={15}
                strokeWidth={1.8}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              <span>Back</span>
            </Link>
          </div>

          {/* Page Heading */}
          <TextReveal as="header" className="mb-10 sm:mb-12">
            <h1 className="t-stagger-line t-stagger-line--1 font-sans text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-foreground text-pretty">
              {blogPageConfig.heading}
            </h1>
            <p className="t-stagger-line t-stagger-line--2 mt-3.5 text-base sm:text-lg text-secondary leading-relaxed max-w-xl text-pretty font-sans">
              {blogPageConfig.description}
            </p>
          </TextReveal>

          {/* Posts List matching '/' route's blog section */}
          <div className="mt-8">
            <BlogPreviewList posts={posts} />
          </div>
        </section>
      </Container>
    </main>
  );
}
