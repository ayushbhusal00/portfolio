import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview card in the site's pastel style. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background:
            "radial-gradient(60% 70% at 0% 20%, #ffd9c4 0%, transparent 70%), radial-gradient(60% 70% at 100% 0%, #d2ccff 0%, transparent 70%), radial-gradient(50% 60% at 15% 90%, #fbd3ea 0%, transparent 70%)",
          backgroundColor: "#ffffff",
          color: "#15141a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#5d5b66" }}>
          {`${SITE.name} · ${SITE.role} · ${SITE.location}`}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 84, lineHeight: 1.02, letterSpacing: -3, maxWidth: 980 }}>
          Designing products that make complex work&nbsp;
          <span style={{ color: "#5b45f0" }}>feel effortless.</span>
        </div>
        <div style={{ fontSize: 28, color: "#5d5b66" }}>ayushbhusal.com.np</div>
      </div>
    ),
    size,
  );
}
