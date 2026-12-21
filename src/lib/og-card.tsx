import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_CONTENT_TYPE = "image/png";

const COLORS = {
  background: "#0e0d0c",
  surface: "#141312",
  foreground: "#e7e7e7",
  secondary: "#9b9b9b",
  muted: "#6e6d6a",
  border: "#2a2a2a",
  accent: "#59ca02",
};

export interface OgCardProps {
  eyebrow: string;
  title: string;
  description: string;
  meta?: string[];
  tags?: string[];
  coverImagePath?: string;
}

async function loadLocalImageDataUri(publicPath?: string) {
  if (!publicPath || !publicPath.startsWith("/")) {
    return null;
  }

  try {
    const filePath = join(process.cwd(), "public", publicPath.slice(1));
    const buffer = await readFile(filePath);
    const ext = publicPath.split(".").pop()?.toLowerCase();
    const mime =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : "image/jpeg";
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function renderCoverOgImage(coverImagePath: string, alt: string) {
  const coverSrc = await loadLocalImageDataUri(coverImagePath);

  if (!coverSrc) {
    return null;
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: COLORS.background,
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: ImageResponse requires native img elements */}
      <img
        src={coverSrc}
        alt={alt}
        width={OG_IMAGE_SIZE.width}
        height={OG_IMAGE_SIZE.height}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>,
    {
      ...OG_IMAGE_SIZE,
    },
  );
}

export async function renderOgCard({
  eyebrow,
  title,
  description,
  meta,
  tags,
  coverImagePath,
}: OgCardProps) {
  const coverSrc = await loadLocalImageDataUri(coverImagePath);
  const hasCover = Boolean(coverSrc);

  const titleFontSize = hasCover
    ? title.length > 42
      ? 48
      : 56
    : title.length > 36
      ? 58
      : 68;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COLORS.background,
        padding: "60px 68px",
        color: COLORS.foreground,
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Header: Clean editorial eyebrow + domain */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          borderBottom: `1px solid ${COLORS.border}`,
          paddingBottom: "22px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: COLORS.foreground,
              letterSpacing: "-0.01em",
            }}
          >
            Avanindra Tiwari
          </span>
          <span style={{ fontSize: 18, color: COLORS.border }}>/</span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 500,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: COLORS.secondary,
            }}
          >
            {eyebrow}
          </span>
        </div>

        <span
          style={{
            fontSize: 16,
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: COLORS.muted,
          }}
        >
          AVANINDRA.IN
        </span>
      </div>

      {/* Main Content */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "48px",
          flex: 1,
          paddingTop: "24px",
          paddingBottom: "24px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            maxWidth: hasCover ? "620px" : "980px",
          }}
        >
          <div
            style={{
              fontSize: titleFontSize,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: COLORS.foreground,
            }}
          >
            {title}
          </div>

          <div
            style={{
              marginTop: "20px",
              fontSize: hasCover ? 23 : 27,
              lineHeight: 1.5,
              color: COLORS.secondary,
            }}
          >
            {description.length > 145
              ? `${description.slice(0, 142).trimEnd()}...`
              : description}
          </div>

          {/* Minimal accent rule + metadata */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginTop: "28px",
            }}
          >
            <div
              style={{
                width: "28px",
                height: "3px",
                borderRadius: "9999px",
                backgroundColor: COLORS.accent,
              }}
            />
            {meta && meta.length > 0 ? (
              <span
                style={{
                  fontSize: 18,
                  color: COLORS.muted,
                  letterSpacing: "0.01em",
                }}
              >
                {meta.join("  ·  ")}
              </span>
            ) : (
              <span
                style={{
                  fontSize: 18,
                  color: COLORS.muted,
                }}
              >
                Software Engineer
              </span>
            )}
          </div>
        </div>

        {coverSrc && (
          <div
            style={{
              display: "flex",
              width: "390px",
              height: "330px",
              borderRadius: "16px",
              overflow: "hidden",
              border: `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.surface,
              flexShrink: 0,
            }}
          >
            {/* biome-ignore lint/performance/noImgElement: ImageResponse requires native img elements */}
            <img
              src={coverSrc}
              alt={title}
              width={390}
              height={330}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        )}
      </div>

      {/* Bottom Breathing Room (kept clear of X's bottom-left title overlay) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          width: "100%",
          minHeight: "24px",
        }}
      >
        {tags && tags.length > 0 && (
          <span
            style={{
              fontSize: 16,
              color: COLORS.muted,
              letterSpacing: "0.04em",
            }}
          >
            {tags.slice(0, 3).join("  ·  ")}
          </span>
        )}
      </div>
    </div>,
    {
      ...OG_IMAGE_SIZE,
    },
  );
}
