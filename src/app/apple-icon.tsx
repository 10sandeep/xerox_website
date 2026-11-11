import { ImageResponse } from "next/og";

/** 180×180 PNG: Apple touch icon, and the logo used in Organization schema. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#88aaee" }}>
        <svg width="132" height="132" viewBox="0 0 32 32">
          <path d="M10 8h8.5L23 12.5V24a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#fff" stroke="#000" strokeWidth="0.8" />
          <path d="M18.5 8v3.5a1 1 0 0 0 1 1H23" fill="#DBEAFE" />
          <path d="M12.5 17.5h5.2m0 0-2-2m2 2-2 2" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12.5 21.5h7" stroke="#BFDBFE" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}
