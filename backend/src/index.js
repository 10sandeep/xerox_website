/**
 * Printora Backend — Express API Server (PostgreSQL)
 */
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const config = require("./config");
const db = require("./db/database");
const errorHandler = require("./middleware/error");

const authRoutes = require("./routes/auth");
const fileRoutes = require("./routes/files");
const orderRoutes = require("./routes/orders");
const paymentRoutes = require("./routes/payments");
const adminRoutes = require("./routes/admin");
const { requireAuth } = require("./middleware/auth");

const app = express();

// ── Middleware ───────────────────────────────────────────────────
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  const time = new Date().toLocaleTimeString();
  console.log(`${time}  ${req.method} ${req.path}`);
  next();
});

// ── Routes ──────────────────────────────────────────────────────
app.get("/api/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ ok: true, service: "printora-backend", db: "postgres", timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ ok: false, service: "printora-backend", db: "error", error: err.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/upload", fileRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.post("/api/create-order", requireAuth, paymentRoutes.createOrderHandler);
app.post("/api/verify-payment", requireAuth, paymentRoutes.verifyPaymentHandler);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

async function startServer() {
  await db.initDb();
  app.listen(config.port, () => {
    console.log("");
    console.log("  ╔═══════════════════════════════════════════════╗");
    console.log("  ║          Printora Backend API (Postgres)      ║");
    console.log(`  ║  → http://localhost:${config.port}                    ║`);
    console.log(`  ║  → CORS: ${Array.isArray(config.frontendUrl) ? config.frontendUrl.join(", ") : config.frontendUrl}  ║`);
    console.log(`  ║  → Razorpay: ${config.razorpay.keyId ? "configured ✓" : "not configured (COD only)"}      ║`);
    console.log("  ╚═══════════════════════════════════════════════╝");
    console.log("");
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = app;
module.exports.startServer = startServer;
