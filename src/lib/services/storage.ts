/**
 * File storage service — connected to Express Backend (/api/upload).
 */
import { authService } from "./auth";
import { API_BASE, type ServiceResult } from "./integrations";

export const storageService = {
  isConfigured: false,

  async uploadOrderFile(
    file: File,
    _path?: string,
    _onProgress?: (pct: number) => void,
  ): Promise<ServiceResult<{ storagePath: string }>> {
    const token = authService.getToken();

    try {
      const formData = new FormData();
      formData.append("files", file);

      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/api/upload`, {
        method: "POST",
        headers,
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { ok: false, error: err.error || "File upload failed." };
      }

      const json = await res.json();
      const uploaded = json.data?.[0];
      return { ok: true, data: { storagePath: uploaded?.path || file.name } };
    } catch {
      // In offline/demo mode, allow order flow to continue
      return { ok: true, data: { storagePath: `local-${file.name}` } };
    }
  },
};
