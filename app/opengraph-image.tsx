import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const contentType = "image/png";
export const size = {
  width: 1200,
  height: 630,
};

export default function SiteOpenGraphImage() {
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
            "linear-gradient(130deg, rgb(4, 24, 34) 0%, rgb(12, 52, 64) 44%, rgb(242, 200, 120) 100%)",
          color: "#f7f3eb",
          padding: "70px",
          fontFamily: "sans-serif",
        }}
      >
        <p style={{ margin: 0, fontSize: "30px", opacity: 0.85 }}>grinry.com</p>
        <p style={{ margin: 0, fontSize: "78px", lineHeight: 1.06, fontWeight: 700 }}>
          Building products.
          <br />
          Sharing progress.
        </p>
        <p style={{ margin: 0, fontSize: "34px", maxWidth: "75%", lineHeight: 1.3 }}>
          Blog posts, project notes, and concise updates from ongoing work.
        </p>
      </div>
    ),
    size,
  );
}
