import { authService } from "./auth";
import { API_BASE } from "./integrations";
import type { OrderRecord, OrderStatus } from "@/types/order";

export interface AdminStats {
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  byStatus: Record<string, number>;
  recentOrders: OrderRecord[];
}

function getHeaders() {
  const token = authService.getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const adminService = {
  async getStats(): Promise<{ ok: boolean; data?: AdminStats; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/api/admin/stats`, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to fetch stats" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getOrders(status?: string, limit = 100): Promise<{ ok: boolean; data?: OrderRecord[]; error?: string }> {
    try {
      const query = new URLSearchParams();
      if (status && status !== "all") query.set("status", status);
      query.set("limit", String(limit));

      const res = await fetch(`${API_BASE}/api/admin/orders?${query.toString()}`, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to fetch orders" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async getOrder(id: string): Promise<{ ok: boolean; data?: OrderRecord; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/api/admin/orders/${id.trim().toUpperCase()}`, {
        headers: getHeaders(),
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Order not found" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },

  async updateStatus(id: string, newStatus: OrderStatus): Promise<{ ok: boolean; data?: OrderRecord; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/api/admin/orders/${id.trim().toUpperCase()}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok) return { ok: false, error: json.error || "Failed to update status" };
      return { ok: true, data: json.data };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  },
};
