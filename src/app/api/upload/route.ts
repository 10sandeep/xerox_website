import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME ?? process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
const API_KEY = process.env.CLOUDINARY_API_KEY ?? "";
const API_SECRET = process.env.CLOUDINARY_API_SECRET ?? "";

function sign(params: Record<string, string>): string {
  const str = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha256").update(str + API_SECRET).digest("hex");
}

export async function POST(req: NextRequest) {
  if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
    return NextResponse.json({ error: "Cloudinary not configured" }, { status: 500 });
  }

  try {
    const body = await req.formData();
    const file = body.get("file") as File | null;
    const folder = (body.get("folder") as string | null) ?? "printora-orders";
    const resourceType = (body.get("resource_type") as string | null) ?? "raw";

    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

    const timestamp = String(Math.floor(Date.now() / 1000));
    const params: Record<string, string> = { folder, timestamp };
    const signature = sign(params);

    const form = new FormData();
    form.append("file", file);
    form.append("api_key", API_KEY);
    form.append("timestamp", timestamp);
    form.append("signature", signature);
    form.append("folder", folder);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`,
      { method: "POST", body: form },
    );
    const json = await res.json() as { secure_url?: string; error?: { message: string } };

    if (!json.secure_url) {
      console.error("Cloudinary error:", json.error?.message);
      return NextResponse.json({ error: json.error?.message ?? "Upload failed" }, { status: 502 });
    }

    return NextResponse.json({ url: json.secure_url });
  } catch (err) {
    console.error("Upload route error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
