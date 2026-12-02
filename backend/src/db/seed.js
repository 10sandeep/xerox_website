/**
 * Seed script: creates an admin user, student user, and sample order in PostgreSQL.
 * Run: npm run seed
 */
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const db = require("./database");

async function seed() {
  await db.initDb();

  const adminHash = bcrypt.hashSync("admin123", 10);
  const userHash = bcrypt.hashSync("user1234", 10);

  await db.query(
    `INSERT INTO users (id, full_name, email, phone, college, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (email) DO NOTHING`,
    [uuidv4(), "Admin", "admin@printora.com", "9000000001", null, adminHash, "admin"]
  );

  await db.query(
    `INSERT INTO users (id, full_name, email, phone, college, password_hash, role)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (email) DO NOTHING`,
    [uuidv4(), "Test Student", "student@example.com", "9000000002", "KIIT University", userHash, "user"]
  );

  const studentRes = await db.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1)", ["student@example.com"]);
  const userId = studentRes.rows[0].id;

  const ORDER_ID = "PR-SAMPLE01";
  const now = new Date().toISOString();

  const orderInsert = await db.query(
    `INSERT INTO orders
      (id, user_id, status, payment_method, payment_status, total, items_total, delivery_fee, platform_fee,
       full_name, phone, address_line, landmark, location_type, pincode, lat, lng, estimated_delivery, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
     ON CONFLICT (id) DO NOTHING
     RETURNING id`,
    [
      ORDER_ID, userId, "printing", "cod", "cod",
      149, 124, 20, 5,
      "Test Student", "9000000002",
      "Room 214, Sample Hostel Block B", "Near canteen",
      "hostel", "751024",
      20.353, 85.819,
      new Date(Date.now() + 70 * 60_000).toISOString(),
      now, now,
    ]
  );

  if (orderInsert.rowCount > 0) {
    await db.query(
      `INSERT INTO order_items (order_id, file_name, file_kind, file_path, pages, options_json, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        ORDER_ID,
        "Sample-Lab-Record.pdf", "pdf", null, 42,
        JSON.stringify({ type: "document", colorMode: "bw", sides: "double", paperSize: "A4", copies: 1, pageRange: "", binding: "spiral" }),
        124,
      ]
    );

    await db.query(
      "INSERT INTO order_status_history (order_id, status, created_at) VALUES ($1, $2, $3), ($1, $4, $5), ($1, $6, $7)",
      [
        ORDER_ID,
        "placed", new Date(Date.now() - 95 * 60_000).toISOString(),
        "accepted", new Date(Date.now() - 80 * 60_000).toISOString(),
        "printing", new Date(Date.now() - 20 * 60_000).toISOString(),
      ]
    );
  }

  console.log("✅ PostgreSQL seed complete!");
  console.log("   Admin:   admin@printora.com / admin123");
  console.log("   Student: student@example.com / user1234");
  console.log(`   Sample order: ${ORDER_ID}`);
  await db.pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
