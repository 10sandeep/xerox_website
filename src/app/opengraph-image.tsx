import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/config/site";

/** Default 1200×630 share image (Open Graph + X), in the site's neobrutalist style. */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${siteConfig.name}: online document printing and delivery`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#dfe5f2", padding: 56 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "#fff",
            border: "4px solid #000",
            borderRadius: 10,
            boxShadow: "12px 12px 0 0 #000",
            padding: "56px 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{ width: 72, height: 72, display: "flex", alignItems: "center", justifyContent: "center", background: "#88aaee", border: "4px solid #000", borderRadius: 10 }}
            >
              <svg width="52" height="52" viewBox="0 0 32 32">
                <path d="M10 8h8.5L23 12.5V24a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#fff" />
                <path d="M12.5 17.5h5.2m0 0-2-2m2 2-2 2" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <span style={{ fontSize: 44, fontWeight: 700 }}>{siteConfig.name}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>Your documents.</span>
            <span style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, color: "#2a4a9c" }}>
              Printed &amp; delivered.
            </span>
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            {["PDF", "Assignments", "Reports", "Photos"].map((t) => (
              <span key={t} style={{ fontSize: 28, fontWeight: 700, background: "#88aaee", border: "3px solid #000", borderRadius: 8, padding: "6px 18px" }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
