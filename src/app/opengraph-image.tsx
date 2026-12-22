import { ImageResponse } from "next/og";
import { getPortfolio } from "@/content/portfolio";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG_URL =
  "https://res.cloudinary.com/bhoiaxss/image/upload/f_png,w_1200,h_630,c_fill,q_auto/v1789674591/lzwlp8guwwmw8xh8ogpx.webp";

export default async function Image() {
  const { site } = await getPortfolio();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#08090c",
          position: "relative",
          fontFamily: "monospace",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BG_URL}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            maxWidth: 760,
          }}
        >
          <div style={{ display: "flex", fontSize: 26, color: "#6ea8fe" }}>
            {site.role}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 20,
              fontSize: 72,
              color: "#e7e9ee",
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            {site.name}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 30,
              lineHeight: 1.4,
              color: "#8b93a7",
              fontFamily: "sans-serif",
            }}
          >
            {site.tagline}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
