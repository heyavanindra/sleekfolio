import {
  formatEditorialDate,
  getBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/lib/blog";
import { renderCoverOgImage, renderOgCard } from "@/lib/og-card";

export const alt = "Blog Post — Avanindra Tiwari";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getPublishedBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return renderOgCard({
      eyebrow: "Writing",
      title: "Blog — Avanindra Tiwari",
      description: "Notes on engineering, product systems, and software craft.",
    });
  }

  if (post.frontmatter.image) {
    const cover = await renderCoverOgImage(
      post.frontmatter.image,
      post.frontmatter.title,
    );
    if (cover) {
      return cover;
    }
  }

  return renderOgCard({
    eyebrow: "Article",
    title: post.frontmatter.title,
    description: post.frontmatter.description,
    meta: [
      formatEditorialDate(post.frontmatter.date),
      post.frontmatter.readingTime,
    ],
    tags: post.frontmatter.tags,
    coverImagePath: post.frontmatter.image,
  });
}
