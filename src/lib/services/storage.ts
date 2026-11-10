/**
 * File storage service.
 *
 * TODO(supabase): upload to the bucket in NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET at
 * `orders/{userId}/{orderId}/{fileId}-{name}` with a private bucket + RLS policy
 * that allows read only by the owner and the assigned printing partner.
 * Add a scheduled function that deletes objects 24h after an order is delivered.
 * Use a TUS/resumable upload to report real network progress via `onProgress`.
 */
import { integrations, type ServiceResult } from "./integrations";

export const storageService = {
  isConfigured: integrations.supabase,

  async uploadOrderFile(
    _file: File,
    _path: string,
    _onProgress?: (pct: number) => void,
  ): Promise<ServiceResult<{ storagePath: string }>> {
    if (!integrations.supabase) {
      // Files stay in the browser in demo mode. Nothing is sent anywhere.
      return { ok: false, error: "Storage not connected: files remain on this device.", notConfigured: true };
    }
    throw new Error("TODO: implement with Supabase Storage");
  },
};
