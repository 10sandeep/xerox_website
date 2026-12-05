"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/** Reads ?shop=<slug> from the URL (set by QR code) and saves it to localStorage. */
export function ShopParamCapture() {
  const params = useSearchParams();

  useEffect(() => {
    const shop = params.get("shop");
    if (shop) {
      try { localStorage.setItem("printora_shop", shop); } catch {}
    }
  }, [params]);

  return null;
}
