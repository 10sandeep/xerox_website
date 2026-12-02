/**
 * Order routes — create, list, get (PostgreSQL).
 */
const { Router } = require("express");
const crypto = require("crypto");
const db = require("../db/database");
const { requireAuth } = require("../middleware/auth");
const { createOrderSchema } = require("../validation/schemas");
const { verifyOrderTotal } = require("../lib/pricing");

const router = Router();

/** Generate an order ID like PR-7K3M9Q2A */
function generateOrderId() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return "PR-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

function toIso(val) {
  if (!val) return undefined;
  return val instanceof Date ? val.toISOString() : String(val);
}

// ── POST /api/orders ────────────────────────────────────────────
router.post("/", requireAuth, async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const data = createOrderSchema.parse(req.body);

    const priceCheck = verifyOrderTotal(data.items, data.deliveryFee, data.platformFee, data.total);
    if (!priceCheck.ok) {
      return res.status(400).json({ error: priceCheck.error });
    }

    const orderId = generateOrderId();
    const now = new Date().toISOString();
    const estimatedDelivery = new Date(Date.now() + 90 * 60_000).toISOString();

    await client.query("BEGIN");

    await client.query(
      `INSERT INTO orders
        (id, user_id, status, payment_method, payment_status,
         total, items_total, delivery_fee, platform_fee,
         full_name, phone, address_line, landmark, location_type, pincode,
         instructions, lat, lng, estimated_delivery, created_at, updated_at)
       VALUES ($1, $2, 'placed', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
      [
        orderId,
        req.user.id,
        data.paymentMethod,
        data.paymentMethod === "cod" ? "cod" : "pending",
        data.total,
        priceCheck.itemsTotal,
        data.deliveryFee,
        data.platformFee,
        data.address.fullName,
        data.address.phone,
        data.address.addressLine,
        data.address.landmark || null,
        data.address.locationType,
        data.address.pincode,
        data.address.instructions || null,
        data.address.lat,
        data.address.lng,
        estimatedDelivery,
        now,
        now,
      ]
    );

    for (const item of data.items) {
      await client.query(
        `INSERT INTO order_items (order_id, file_name, file_kind, file_path, pages, options_json, price)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          orderId,
          item.fileName,
          item.fileKind,
          item.filePath || null,
          item.pages,
          JSON.stringify(item.options),
          item.price,
        ]
      );
    }

    await client.query(
      `INSERT INTO order_status_history (order_id, status, created_at)
       VALUES ($1, 'placed', $2)`,
      [orderId, now]
    );

    await client.query("COMMIT");

    const order = await buildOrderRecord(orderId);
    res.status(201).json({ ok: true, data: order });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

// ── GET /api/orders ─────────────────────────────────────────────
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { rows } = await db.query(
      "SELECT id FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20",
      [req.user.id]
    );

    const orders = await Promise.all(rows.map((r) => buildOrderRecord(r.id)));
    res.json({ ok: true, data: orders });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/orders/:id ─────────────────────────────────────────
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const orderId = req.params.id.trim().toUpperCase();

    const { rows } = await db.query("SELECT id FROM orders WHERE id = $1 AND user_id = $2", [
      orderId,
      req.user.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    const order = await buildOrderRecord(orderId);
    res.json({ ok: true, data: order });
  } catch (err) {
    next(err);
  }
});

/**
 * Build a full OrderRecord from PostgreSQL, matching the frontend type.
 */
async function buildOrderRecord(orderId) {
  const orderRes = await db.query("SELECT * FROM orders WHERE id = $1", [orderId]);
  const row = orderRes.rows[0];
  if (!row) return null;

  const itemsRes = await db.query("SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC", [orderId]);
  const historyRes = await db.query(
    "SELECT status, created_at AS at FROM order_status_history WHERE order_id = $1 ORDER BY created_at ASC, id ASC",
    [orderId]
  );

  return {
    id: row.id,
    createdAt: toIso(row.created_at),
    status: row.status,
    statusHistory: historyRes.rows.map((h) => ({
      status: h.status,
      at: toIso(h.at),
    })),
    items: itemsRes.rows.map((i) => ({
      name: i.file_name,
      kind: i.file_kind,
      pages: i.pages,
      options: JSON.parse(i.options_json),
      price: i.price,
    })),
    address: {
      fullName: row.full_name,
      phone: row.phone,
      addressLine: row.address_line,
      landmark: row.landmark || undefined,
      locationType: row.location_type,
      pincode: row.pincode,
      instructions: row.instructions || undefined,
      lat: Number(row.lat),
      lng: Number(row.lng),
    },
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    total: row.total,
    estimatedDelivery: toIso(row.estimated_delivery),
    demo: false,
  };
}

module.exports = router;
module.exports.buildOrderRecord = buildOrderRecord;
