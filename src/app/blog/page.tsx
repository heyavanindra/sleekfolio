import type { Metadata } from "next";
import Container from "@/component/container";
import { BlogPreviewList } from "@/components/blog/blog-preview-list";
import { PageIntro } from "@/components/page-intro";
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
    <main id="main-content" className="relative z-10 flex-1">
      <Container>
        <section className="pb-28 sm:pb-36">
          <PageIntro title={blogPageConfig.heading}>
            <p className="t-stagger-line t-stagger-line--2 mt-3.5 text-base sm:text-lg text-secondary leading-relaxed max-w-xl text-pretty font-sans">
              {blogPageConfig.description}
            </p>
          </PageIntro>

          {/* Posts List matching '/' route's blog section */}
          <div className="mt-10 sm:mt-12">
            <BlogPreviewList posts={posts} />
          </div>
        </section>
      </Container>
    </main>
  );
}
