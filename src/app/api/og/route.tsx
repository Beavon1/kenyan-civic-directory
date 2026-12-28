import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

// Node.js runtime: the Edge Runtime is deprecated in Next.js 16 (build
// warning) and ImageResponse works on the default Node.js runtime.
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Know Your Leader — Kenya 2027").slice(0, 90);
  const subtitle = (
    searchParams.get("subtitle") ||
    "Independent, non-partisan, source-linked civic accountability directory."
  ).slice(0, 160);
  const badge = (searchParams.get("badge") || "CIVIC ACCOUNTABILITY").slice(0, 32).toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#1E293B",
          color: "#F8FAFC",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#334155",
                border: "3px solid #B45309",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 900,
                color: "#F8FAFC",
              }}
            >
              ✓
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "24px", fontWeight: 800, color: "#F8FAFC" }}>
                Know Your Leader
              </span>
              <span style={{ fontSize: "13px", letterSpacing: "2px", color: "#CBD5E1" }}>
                KENYA 2027 · MWJUE KIONGOZI
              </span>
            </div>
          </div>
          <div
            style={{
              backgroundColor: "#B45309",
              color: "#FFFFFF",
              padding: "8px 18px",
              borderRadius: "999px",
              fontSize: "14px",
              fontWeight: 800,
              letterSpacing: "1px",
            }}
          >
            {badge}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1020px" }}>
          <div
            style={{
              fontSize: "52px",
              fontWeight: 900,
              lineHeight: 1.12,
              color: "#FFFFFF",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#CBD5E1",
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #334155",
            paddingTop: "20px",
            fontSize: "16px",
            color: "#94A3B8",
          }}
        >
          <span>Not affiliated with IEBC, Government of Kenya, or any political party.</span>
          <span style={{ color: "#F59E0B", fontWeight: 700 }}>knowyourleader.co.ke</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
