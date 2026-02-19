import { ImageResponse } from "next/og";

import { getAllEntrySlugs, getEntryBySlug } from "@/lib/content";
import { SECTION_LABELS } from "@/types/content";

export const dynamic = "force-static";
export const dynamicParams = false;
export const contentType = "image/png";
export const size = {
  width: 1200,
  height: 630,
};

interface OpenGraphImageProps {
  params: Promise<{ slug: string }>;
}

function fallbackImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#101418",
          color: "#f6f2ea",
          fontSize: 48,
          fontFamily: "sans-serif",
        }}
      >
        grinry.com
      </div>
    ),
    size,
  );
}

export function generateStaticParams() {
  return getAllEntrySlugs().map((slug) => ({ slug }));
}

export default async function OpenGraphImage({ params }: OpenGraphImageProps) {
  const { slug } = await params;
  const entry = getEntryBySlug(slug);

  if (!entry) {
    return fallbackImage();
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(160deg, rgb(10, 26, 36) 0%, rgb(14, 54, 66) 45%, rgb(245, 204, 121) 100%)",
          color: "#f7f3eb",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            border: "1px solid rgba(247, 243, 235, 0.5)",
            borderRadius: "999px",
            padding: "8px 20px",
            fontSize: "24px",
          }}
        >
          {SECTION_LABELS[entry.section]}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <p style={{ margin: 0, fontSize: "64px", lineHeight: 1.1, fontWeight: 700 }}>
            {entry.title}
          </p>
          <p style={{ margin: 0, fontSize: "30px", lineHeight: 1.35, opacity: 0.9 }}>
            {entry.description}
          </p>
        </div>
        <p style={{ margin: 0, fontSize: "28px", opacity: 0.85 }}>grinry.com</p>
      </div>
    ),
    size,
  );
}
