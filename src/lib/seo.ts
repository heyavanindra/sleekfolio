import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const SITE_URL = `https://${siteConfig.url}`;
export const SITE_NAME = siteConfig.name;
export const DEFAULT_TITLE = `${siteConfig.name} — Software Engineer`;
export const DEFAULT_DESCRIPTION =
  "Software engineer building real-time products and full-stack systems with React, Next.js, WebSockets, and modern backend technologies.";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  tags?: string[];
  image?: string;
  imageAlt?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  tags,
  image,
  imageAlt,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
  const fullTitle = `${title} — ${SITE_NAME}`;
  const socialImages = image
    ? [
        {
          url: image,
          alt: imageAlt ?? title,
        },
      ]
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: normalizedPath,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      ...(socialImages ? { images: socialImages } : {}),
      ...(type === "article"
        ? {
            publishedTime,
            authors: [SITE_NAME],
            tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(socialImages ? { images: socialImages } : {}),
    },
  };
}
