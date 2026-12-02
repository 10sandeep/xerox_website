/**
 * Admin routes — order management, status updates (PostgreSQL).
 */
const { Router } = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");
const { updateStatusSchema } = require("../validation/schemas");
const { buildOrderRecord } = require("./orders");

const router = Router();

/** Valid status transitions */
const VALID_TRANSITIONS = {
  placed: ["accepted", "cancelled"],
  accepted: ["printing", "cancelled"],
  printing: ["printed", "cancelled"],
  printed: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

// ── GET /api/admin/orders ───────────────────────────────────────
router.get("/orders", requireAdmin, async (req, res, next) => {
  try {
    const { status, limit = "50" } = req.query;
    const lim = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);

    const { rows } = status
      ? await db.query(
          "SELECT id FROM orders WHERE status = $1 ORDER BY created_at DESC LIMIT $2",
          [status, lim]
        )
      : await db.query("SELECT id FROM orders ORDER BY created_at DESC LIMIT $1", [lim]);

    const orders = await Promise.all(rows.map((r) => buildOrderRecord(r.id)));
    res.json({ ok: true, data: orders });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/orders/:id ───────────────────────────────────
router.get("/orders/:id", requireAdmin, async (req, res, next) => {
  try {
    const orderId = req.params.id.trim().toUpperCase();
    const order = await buildOrderRecord(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json({ ok: true, data: order });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/admin/orders/:id/status ──────────────────────────
router.patch("/orders/:id/status", requireAdmin, async (req, res, next) => {
  try {
    const orderId = req.params.id.trim().toUpperCase();
    const { status: newStatus } = updateStatusSchema.parse(req.body);

    const { rows } = await db.query("SELECT * FROM orders WHERE id = $1", [orderId]);
    const order = rows[0];
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const allowed = VALID_TRANSITIONS[order.status] || [];
    if (!allowed.includes(newStatus)) {
      return res.status(400).json({
        error: `Cannot transition from '${order.status}' to '${newStatus}'. Allowed: ${allowed.join(", ") || "none"}`,
      });
    }

    const now = new Date().toISOString();

    await db.query("UPDATE orders SET status = $1, updated_at = $2 WHERE id = $3", [
      newStatus,
      now,
      orderId,
    ]);

    await db.query(
      "INSERT INTO order_status_history (order_id, status, created_at) VALUES ($1, $2, $3)",
      [orderId, newStatus, now]
    );

    const updated = await buildOrderRecord(orderId);
    res.json({ ok: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/stats ────────────────────────────────────────
router.get("/stats", requireAdmin, async (_req, res, next) => {
  try {
    const totalOrdersRes = await db.query("SELECT COUNT(*) AS count FROM orders");
    const totalUsersRes = await db.query("SELECT COUNT(*) AS count FROM users WHERE role = 'user'");
    const totalRevenueRes = await db.query(
      "SELECT COALESCE(SUM(total), 0) AS sum FROM orders WHERE payment_status IN ('paid', 'cod')"
    );
    const byStatusRes = await db.query("SELECT status, COUNT(*) AS count FROM orders GROUP BY status");
    const recentRes = await db.query("SELECT id FROM orders ORDER BY created_at DESC LIMIT 5");

    const byStatus = byStatusRes.rows.reduce(
      (acc, r) => ({ ...acc, [r.status]: Number(r.count) }),
      {}
    );

    const recentOrders = await Promise.all(recentRes.rows.map((r) => buildOrderRecord(r.id)));

    res.json({
      ok: true,
      data: {
        totalOrders: Number(totalOrdersRes.rows[0].count),
        totalUsers: Number(totalUsersRes.rows[0].count),
        totalRevenue: Number(totalRevenueRes.rows[0].sum),
        byStatus,
        recentOrders,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
