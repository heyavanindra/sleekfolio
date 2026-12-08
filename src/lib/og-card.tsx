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
  surface: "#151413",
  foreground: "#e7e7e7",
  secondary: "#9b9b9b",
  muted: "#6b6a67",
  border: "rgba(255, 255, 255, 0.1)",
  accent: "#59ca02",
  accentSoft: "rgba(89, 202, 2, 0.14)",
  accentBorder: "rgba(89, 202, 2, 0.35)",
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
      ? 46
      : 54
    : title.length > 36
      ? 56
      : 66;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COLORS.background,
        backgroundImage:
          "radial-gradient(circle at 12% 0%, rgba(89, 202, 2, 0.12), transparent 45%), radial-gradient(circle at 92% 100%, rgba(255, 255, 255, 0.04), transparent 45%)",
        padding: "56px 64px",
        color: COLORS.foreground,
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Row: Eyebrow badge + Domain */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "8px 16px",
            borderRadius: "9999px",
            backgroundColor: COLORS.accentSoft,
            border: `1px solid ${COLORS.accentBorder}`,
          }}
        >
          <div
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "9999px",
              backgroundColor: COLORS.accent,
            }}
          />
          <span
            style={{
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: COLORS.foreground,
            }}
          >
            {eyebrow}
          </span>
        </div>

        <span
          style={{
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: COLORS.secondary,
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
          gap: "44px",
          flex: 1,
          marginTop: "32px",
          marginBottom: "32px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            maxWidth: hasCover ? "650px" : "980px",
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
              marginTop: "22px",
              fontSize: hasCover ? 23 : 27,
              lineHeight: 1.45,
              color: COLORS.secondary,
            }}
          >
            {description.length > 145
              ? `${description.slice(0, 142).trimEnd()}...`
              : description}
          </div>

          {tags && tags.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                marginTop: "24px",
              }}
            >
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: 17,
                    color: COLORS.secondary,
                    backgroundColor: "rgba(255, 255, 255, 0.05)",
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: "8px",
                    padding: "6px 14px",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {coverSrc && (
          <div
            style={{
              display: "flex",
              width: "380px",
              height: "310px",
              borderRadius: "20px",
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
              width={380}
              height={310}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        )}
      </div>

      {/* Footer Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${COLORS.border}`,
          paddingTop: "22px",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "32px",
              height: "4px",
              borderRadius: "9999px",
              backgroundColor: COLORS.accent,
            }}
          />
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: COLORS.foreground,
            }}
          >
            Avanindra Tiwari
          </span>
        </div>

        {meta && meta.length > 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: 20,
              color: COLORS.secondary,
            }}
          >
            {meta.join("  ·  ")}
          </div>
        ) : (
          <span
            style={{
              fontSize: 20,
              color: COLORS.muted,
            }}
          >
            Software Engineer
          </span>
        )}
      </div>
    </div>,
    {
      ...OG_IMAGE_SIZE,
    },
  );
}
