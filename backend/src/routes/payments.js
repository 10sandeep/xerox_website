/**
 * Payment routes — Razorpay Standard Checkout integration (PostgreSQL).
 */
const { Router } = require("express");
const crypto = require("crypto");
const config = require("../config");
const db = require("../db/database");
const { requireAuth } = require("../middleware/auth");

const router = Router();

function isRazorpayConfigured() {
  return !!(config.razorpay.keyId && config.razorpay.keySecret);
}

let razorpayInstance = null;
function getRazorpay() {
  if (!razorpayInstance && isRazorpayConfigured()) {
    const Razorpay = require("razorpay");
    razorpayInstance = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
  return razorpayInstance;
}

// ── GET /api/payments/config ────────────────────────────────────
router.get("/config", (_req, res) => {
  res.json({
    ok: true,
    data: {
      configured: isRazorpayConfigured(),
      provider: "razorpay",
      keyId: config.razorpay.keyId || null,
    },
  });
});

// ── Create Razorpay Order handler ───────────────────────────────
async function createOrderHandler(req, res) {
  if (!isRazorpayConfigured()) {
    return res.status(503).json({
      error: "Online payments are not configured. Use Pay on Delivery.",
      notConfigured: true,
    });
  }

  const { orderId, amountInr, amount, currency = "INR", receipt } = req.body || {};

  let amountPaise;
  if (amount !== undefined && amount !== null) {
    amountPaise = Math.round(Number(amount));
  } else if (amountInr !== undefined && amountInr !== null) {
    amountPaise = Math.round(Number(amountInr) * 100);
  }

  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    return res.status(400).json({
      error: "Invalid amount: minimum payment amount is 100 paise (₹1).",
    });
  }

  let matchedOrder = null;
  if (orderId) {
    const { rows } = await db.query(
      "SELECT * FROM orders WHERE id = $1 AND user_id = $2",
      [orderId, req.user.id]
    );
    matchedOrder = rows[0] || null;

    if (!matchedOrder) {
      return res.status(404).json({ error: "Order not found" });
    }
    if (matchedOrder.payment_status === "paid") {
      return res.status(400).json({ error: "Order is already paid" });
    }
    if (Math.round(matchedOrder.total * 100) !== amountPaise) {
      return res.status(400).json({
        error: `Amount mismatch: order total is ₹${matchedOrder.total}`,
      });
    }
  }

  try {
    const razorpay = getRazorpay();
    const rpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: String(currency || "INR").toUpperCase(),
      receipt: String(receipt || orderId || `rcpt_${Date.now()}`).slice(0, 40),
      notes: {
        ...(orderId ? { printora_order_id: orderId } : {}),
        user_id: req.user.id,
      },
    });

    if (matchedOrder) {
      await db.query(
        "UPDATE orders SET razorpay_order_id = $1, updated_at = NOW() WHERE id = $2",
        [rpOrder.id, matchedOrder.id]
      );
    }

    return res.json({
      ok: true,
      order_id: rpOrder.id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      data: {
        order_id: rpOrder.id,
        razorpayOrderId: rpOrder.id,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        keyId: config.razorpay.keyId,
      },
    });
  } catch (err) {
    const statusCode = err?.statusCode === 401 ? 401 : 500;
    const message =
      err?.error?.description || err?.message || "Failed to create Razorpay order";
    return res.status(statusCode).json({ error: message });
  }
}

// ── Verify Razorpay Payment Signature handler ───────────────────
async function verifyPaymentHandler(req, res, next) {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({ error: "Payments not configured" });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !razorpay_order_id.trim() ||
      !razorpay_payment_id.trim() ||
      !razorpay_signature.trim()
    ) {
      return res.status(400).json({ error: "Missing payment verification fields" });
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", config.razorpay.keySecret)
      .update(payload)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const actualBuf = Buffer.from(razorpay_signature, "utf8");
    const signatureValid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!signatureValid) {
      return res.status(400).json({ error: "Invalid payment signature" });
    }

    const { rows } = await db.query(
      "SELECT * FROM orders WHERE razorpay_order_id = $1",
      [razorpay_order_id]
    );
    const existingOrder = rows[0];

    if (existingOrder) {
      if (existingOrder.user_id !== req.user.id) {
        return res.status(403).json({ error: "Order does not belong to this user" });
      }

      await db.query(
        `UPDATE orders
         SET payment_status = 'paid', razorpay_payment_id = $1, updated_at = NOW()
         WHERE id = $2`,
        [razorpay_payment_id, existingOrder.id]
      );
    }

    return res.json({
      ok: true,
      verified: true,
      data: {
        orderId: existingOrder ? existingOrder.id : razorpay_order_id,
        paymentId: razorpay_payment_id,
        verified: true,
      },
    });
  } catch (err) {
    return next(err);
  }
}

router.post("/create-order", requireAuth, createOrderHandler);
router.post("/verify", requireAuth, verifyPaymentHandler);

module.exports = router;
module.exports.createOrderHandler = createOrderHandler;
module.exports.verifyPaymentHandler = verifyPaymentHandler;
