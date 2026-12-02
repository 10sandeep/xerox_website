/**
 * Integration tests for Printora Backend.
 * Tests the Express app directly without network calls.
 */
const http = require("http");
const db = require("./db/database");
const app = require("./index");

async function runTests() {
  await db.initDb();

  // Clean test data first
  await db.query("DELETE FROM order_status_history WHERE order_id IN (SELECT id FROM orders WHERE user_id IN (SELECT id FROM users WHERE LOWER(email) = 'testrunner@test.com'))");
  await db.query("DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id IN (SELECT id FROM users WHERE LOWER(email) = 'testrunner@test.com'))");
  await db.query("DELETE FROM orders WHERE user_id IN (SELECT id FROM users WHERE LOWER(email) = 'testrunner@test.com')");
  await db.query("DELETE FROM users WHERE LOWER(email) = 'testrunner@test.com'");

  // Start server on a random port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const BASE = `http://127.0.0.1:${port}`;

  let token = "";
  let adminToken = "";
  let orderId = "";
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log("  ✅ " + name);
      passed++;
    } catch (e) {
      console.log("  ❌ " + name + ": " + e.message);
      failed++;
    }
  }

  async function req(method, path, body, headers = {}) {
    return new Promise((resolve, reject) => {
      const url = new URL(path, BASE);
      const options = {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers: { "Content-Type": "application/json", ...headers },
      };
      const r = http.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, data: data });
          }
        });
      });
      r.on("error", reject);
      if (body) r.write(JSON.stringify(body));
      r.end();
    });
  }

  console.log("\n🧪 Testing Printora Backend API\n");

  // ── Auth Tests ──────────────────────────────────────────────
  await test("GET /api/health", async () => {
    const r = await req("GET", "/api/health");
    if (!r.data.ok) throw new Error("health not ok");
  });

  await test("POST /api/auth/signup", async () => {
    const r = await req("POST", "/api/auth/signup", {
      fullName: "Test Runner",
      email: "testrunner@test.com",
      phone: "9876543210",
      password: "Test1234",
      college: "Test College",
    });
    if (r.status !== 201) throw new Error("status " + r.status + " " + JSON.stringify(r.data));
    token = r.data.data.token;
    if (!token) throw new Error("no token");
  });

  await test("POST /api/auth/signup (duplicate → 409)", async () => {
    const r = await req("POST", "/api/auth/signup", {
      fullName: "Test Runner",
      email: "testrunner@test.com",
      phone: "9876543210",
      password: "Test1234",
    });
    if (r.status !== 409) throw new Error("expected 409, got " + r.status);
  });

  await test("POST /api/auth/login", async () => {
    const r = await req("POST", "/api/auth/login", { email: "testrunner@test.com", password: "Test1234" });
    if (r.status !== 200) throw new Error("status " + r.status);
    token = r.data.data.token;
  });

  await test("POST /api/auth/login (wrong password → 401)", async () => {
    const r = await req("POST", "/api/auth/login", { email: "testrunner@test.com", password: "wrong" });
    if (r.status !== 401) throw new Error("expected 401, got " + r.status);
  });

  await test("GET /api/auth/me", async () => {
    const r = await req("GET", "/api/auth/me", null, { Authorization: "Bearer " + token });
    if (r.status !== 200) throw new Error("status " + r.status);
    if (r.data.data.user.email !== "testrunner@test.com") throw new Error("wrong user");
  });

  await test("GET /api/auth/me (no auth → 401)", async () => {
    const r = await req("GET", "/api/auth/me");
    if (r.status !== 401) throw new Error("expected 401");
  });

  await test("POST /api/auth/signup (validation → 400)", async () => {
    const r = await req("POST", "/api/auth/signup", {
      fullName: "",
      email: "bad",
      phone: "123",
      password: "short",
    });
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
  });

  // ── Order Tests ─────────────────────────────────────────────
  await test("POST /api/orders", async () => {
    const r = await req(
      "POST",
      "/api/orders",
      {
        items: [
          {
            fileName: "test.pdf",
            fileKind: "pdf",
            pages: 10,
            options: {
              type: "document",
              colorMode: "bw",
              sides: "single",
              paperSize: "A4",
              copies: 1,
              pageRange: "",
              binding: "none",
            },
            price: 20,
          },
        ],
        address: {
          fullName: "Test Student",
          phone: "9876543210",
          addressLine: "Room 101, Test Hostel, Test Road",
          locationType: "hostel",
          pincode: "751024",
          lat: 20.353,
          lng: 85.819,
        },
        paymentMethod: "cod",
        itemsTotal: 20,
        deliveryFee: 20,
        platformFee: 5,
        total: 45,
      },
      { Authorization: "Bearer " + token }
    );
    if (r.status !== 201) throw new Error("status " + r.status + " " + JSON.stringify(r.data));
    orderId = r.data.data.id;
    if (!orderId.startsWith("PR-")) throw new Error("bad order ID: " + orderId);
  });

  await test("POST /api/orders (price mismatch → 400)", async () => {
    const r = await req(
      "POST",
      "/api/orders",
      {
        items: [
          {
            fileName: "test.pdf",
            fileKind: "pdf",
            pages: 10,
            options: { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "none" },
            price: 999,
          },
        ],
        address: { fullName: "Test", phone: "9876543210", addressLine: "Room 101, Test Hostel Road", locationType: "hostel", pincode: "751024", lat: 20.353, lng: 85.819 },
        paymentMethod: "cod",
        itemsTotal: 999,
        deliveryFee: 20,
        platformFee: 5,
        total: 1024,
      },
      { Authorization: "Bearer " + token }
    );
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
  });

  await test("GET /api/orders", async () => {
    const r = await req("GET", "/api/orders", null, { Authorization: "Bearer " + token });
    if (!Array.isArray(r.data.data)) throw new Error("not array");
    if (r.data.data.length < 1) throw new Error("empty");
  });

  await test("GET /api/orders/:id", async () => {
    const r = await req("GET", "/api/orders/" + orderId, null, { Authorization: "Bearer " + token });
    if (r.data.data.id !== orderId) throw new Error("wrong ID");
    if (r.data.data.status !== "placed") throw new Error("expected placed");
    if (r.data.data.demo !== false) throw new Error("should not be demo");
    if (r.data.data.items.length !== 1) throw new Error("expected 1 item");
    if (r.data.data.address.fullName !== "Test Student") throw new Error("wrong address name");
  });

  await test("GET /api/orders/:id (not found → 404)", async () => {
    const r = await req("GET", "/api/orders/PR-DOESNOTEXIST", null, { Authorization: "Bearer " + token });
    if (r.status !== 404) throw new Error("expected 404");
  });

  // ── Admin Tests ─────────────────────────────────────────────
  await test("POST /api/auth/login (admin)", async () => {
    const r = await req("POST", "/api/auth/login", { email: "admin@printora.com", password: "admin123" });
    if (r.status !== 200) throw new Error("status " + r.status);
    adminToken = r.data.data.token;
  });

  await test("GET /api/admin/orders", async () => {
    const r = await req("GET", "/api/admin/orders", null, { Authorization: "Bearer " + adminToken });
    if (!Array.isArray(r.data.data)) throw new Error("not array");
  });

  await test("GET /api/admin/orders?status=placed", async () => {
    const r = await req("GET", "/api/admin/orders?status=placed", null, { Authorization: "Bearer " + adminToken });
    if (!Array.isArray(r.data.data)) throw new Error("not array");
    if (r.data.data.some((o) => o.status !== "placed")) throw new Error("wrong status filter");
  });

  await test("PATCH status: placed → accepted", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "accepted" }, { Authorization: "Bearer " + adminToken });
    if (r.status !== 200) throw new Error("status " + r.status + " " + JSON.stringify(r.data));
    if (r.data.data.status !== "accepted") throw new Error("not accepted");
  });

  await test("PATCH status: accepted → printing", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "printing" }, { Authorization: "Bearer " + adminToken });
    if (r.data.data.status !== "printing") throw new Error("not printing");
  });

  await test("PATCH status: invalid transition (printing → delivered) → 400", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "delivered" }, { Authorization: "Bearer " + adminToken });
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
  });

  await test("PATCH status: printing → printed", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "printed" }, { Authorization: "Bearer " + adminToken });
    if (r.data.data.status !== "printed") throw new Error("not printed");
  });

  await test("PATCH status: printed → out_for_delivery", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "out_for_delivery" }, { Authorization: "Bearer " + adminToken });
    if (r.data.data.status !== "out_for_delivery") throw new Error("not out_for_delivery");
  });

  await test("PATCH status: out_for_delivery → delivered", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "delivered" }, { Authorization: "Bearer " + adminToken });
    if (r.data.data.status !== "delivered") throw new Error("not delivered");
  });

  await test("PATCH status: delivered → no transitions allowed", async () => {
    const r = await req("PATCH", "/api/admin/orders/" + orderId + "/status", { status: "cancelled" }, { Authorization: "Bearer " + adminToken });
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
  });

  await test("GET /api/admin/orders (non-admin → 403)", async () => {
    const r = await req("GET", "/api/admin/orders", null, { Authorization: "Bearer " + token });
    if (r.status !== 403) throw new Error("expected 403");
  });

  await test("GET /api/admin/stats", async () => {
    const r = await req("GET", "/api/admin/stats", null, { Authorization: "Bearer " + adminToken });
    if (typeof r.data.data.totalOrders !== "number") throw new Error("missing totalOrders");
    if (typeof r.data.data.totalRevenue !== "number") throw new Error("missing totalRevenue");
    if (typeof r.data.data.totalUsers !== "number") throw new Error("missing totalUsers");
    if (typeof r.data.data.byStatus !== "object") throw new Error("missing byStatus");
  });

  // ── Payment Config & Razorpay Flow ──────────────────────────
  await test("GET /api/payments/config", async () => {
    const r = await req("GET", "/api/payments/config");
    if (r.data.data.provider !== "razorpay") throw new Error("wrong provider");
    if (r.data.data.configured !== true) throw new Error("expected Razorpay to be configured");
  });

  await test("POST /api/create-order (no auth → 401)", async () => {
    const r = await req("POST", "/api/create-order", { amount: 5000, currency: "INR" });
    if (r.status !== 401) throw new Error("expected 401, got " + r.status);
  });

  await test("POST /api/payments/create-order (amount < 100 paise → 400)", async () => {
    const r = await req("POST", "/api/payments/create-order", { amount: 50 }, { Authorization: "Bearer " + token });
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
  });

  let onlineOrderId = "";
  let razorpayOrderId = "";
  await test("POST /api/orders (UPI online order pending)", async () => {
    const r = await req(
      "POST",
      "/api/orders",
      {
        items: [
          {
            fileName: "razorpay-test.pdf",
            fileKind: "pdf",
            pages: 10,
            options: { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "none" },
            price: 20,
          },
        ],
        address: {
          fullName: "Razorpay Test",
          phone: "9876543210",
          addressLine: "Room 101, Test Hostel, Test Road",
          locationType: "hostel",
          pincode: "751024",
          lat: 20.353,
          lng: 85.819,
        },
        paymentMethod: "upi",
        itemsTotal: 20,
        deliveryFee: 20,
        platformFee: 5,
        total: 45,
      },
      { Authorization: "Bearer " + token }
    );
    if (r.status !== 201) throw new Error("status " + r.status);
    onlineOrderId = r.data.data.id;
  });

  await test("POST /api/payments/create-order (Razorpay live test API)", async () => {
    const r = await req(
      "POST",
      "/api/payments/create-order",
      { orderId: onlineOrderId, amountInr: 45 },
      { Authorization: "Bearer " + token }
    );
    if (r.status !== 200) throw new Error("status " + r.status + " " + JSON.stringify(r.data));
    if (!r.data.order_id || !r.data.order_id.startsWith("order_")) throw new Error("invalid order_id: " + r.data.order_id);
    if (r.data.amount !== 4500) throw new Error("expected 4500 paise, got " + r.data.amount);
    razorpayOrderId = r.data.order_id;
  });

  await test("POST /api/payments/verify (missing fields → 400)", async () => {
    const r = await req("POST", "/api/payments/verify", { razorpay_order_id: razorpayOrderId }, { Authorization: "Bearer " + token });
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
  });

  await test("POST /api/payments/verify (invalid signature → 400)", async () => {
    const r = await req(
      "POST",
      "/api/payments/verify",
      {
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: "pay_test_invalid123",
        razorpay_signature: "0000000000000000000000000000000000000000000000000000000000000000",
      },
      { Authorization: "Bearer " + token }
    );
    if (r.status !== 400) throw new Error("expected 400, got " + r.status);
    const check = await req("GET", "/api/orders/" + onlineOrderId, null, { Authorization: "Bearer " + token });
    if (check.data.data.paymentStatus === "paid") throw new Error("order should NOT be marked paid on invalid signature");
  });

  await test("POST /api/verify-payment (valid HMAC-SHA256 signature → 200 & paid)", async () => {
    const crypto = require("crypto");
    const paymentId = "pay_test_valid123";
    const sig = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${paymentId}`)
      .digest("hex");

    const r = await req(
      "POST",
      "/api/verify-payment",
      {
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: sig,
      },
      { Authorization: "Bearer " + token }
    );
    if (r.status !== 200 || !r.data.verified) throw new Error("status " + r.status + " " + JSON.stringify(r.data));
    const check = await req("GET", "/api/orders/" + onlineOrderId, null, { Authorization: "Bearer " + token });
    if (check.data.data.paymentStatus !== "paid") throw new Error("expected paymentStatus=paid, got " + check.data.data.paymentStatus);
  });

  // ── Order Status History ────────────────────────────────────
  await test("Order status history is complete", async () => {
    const r = await req("GET", "/api/orders/" + orderId, null, { Authorization: "Bearer " + token });
    const h = r.data.data.statusHistory;
    const expected = ["placed", "accepted", "printing", "printed", "out_for_delivery", "delivered"];
    if (h.length !== expected.length) throw new Error(`expected ${expected.length} entries, got ${h.length}`);
    for (let i = 0; i < expected.length; i++) {
      if (h[i].status !== expected[i]) throw new Error(`entry ${i}: expected ${expected[i]}, got ${h[i].status}`);
    }
  });

  // ── Rate Card Verification ──────────────────────────────────
  await test("Rate card matches configured prices (Color, Passport, Binding, Editing)", async () => {
    const { estimateItem } = require("./lib/pricing");
    const bwSingle = estimateItem(1, { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "none" });
    const bwBoth = estimateItem(2, { type: "document", colorMode: "bw", sides: "double", paperSize: "A4", copies: 1, pageRange: "", binding: "none" });
    const colSingle = estimateItem(1, { type: "document", colorMode: "color", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "none" });
    const colBoth = estimateItem(2, { type: "document", colorMode: "color", sides: "double", paperSize: "A4", copies: 1, pageRange: "", binding: "none" });
    const withEdit = estimateItem(1, { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "none", editing: true });
    const spiral30 = estimateItem(20, { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "spiral" });
    const spiral90 = estimateItem(250, { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "spiral" });
    const hard150 = estimateItem(50, { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "hard" });
    const hard190 = estimateItem(350, { type: "document", colorMode: "bw", sides: "single", paperSize: "A4", copies: 1, pageRange: "", binding: "hard" });
    const passport = estimateItem(1, { type: "photo", photoSize: "passport", finish: "glossy", copies: 1 });
    const a4Glossy = estimateItem(1, { type: "photo", photoSize: "A4", finish: "glossy", copies: 1 });

    if (bwSingle.total !== 2 || bwBoth.total !== 3) throw new Error("B&W mismatch");
    if (colSingle.total !== 6 || colBoth.total !== 10) throw new Error("Color mismatch");
    if (withEdit.total !== 22) throw new Error("Editing fee mismatch");
    if (spiral30.bindingCost !== 30 || spiral90.bindingCost !== 90) throw new Error("Spiral binding tier mismatch");
    if (hard150.bindingCost !== 150 || hard190.bindingCost !== 190) throw new Error("Book binding tier mismatch");
    if (passport.total !== 50 || a4Glossy.total !== 20) throw new Error("Photo mismatch");
  });

  // ── Results ─────────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  Results: ${passed} passed, ${failed} failed out of ${passed + failed} tests`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  server.close();
  await db.pool.end();
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
