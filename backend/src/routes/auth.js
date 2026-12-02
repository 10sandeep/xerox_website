/**
 * Auth routes — signup, login, google, me (PostgreSQL).
 */
const { Router } = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const config = require("../config");
const db = require("../db/database");
const { generateToken, requireAuth } = require("../middleware/auth");
const { signupSchema, loginSchema } = require("../validation/schemas");

const router = Router();

// ── POST /api/auth/signup ───────────────────────────────────────
router.post("/signup", async (req, res, next) => {
  try {
    const data = signupSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const existing = await db.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1)", [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(data.password, 10);

    await db.query(
      `INSERT INTO users (id, full_name, email, phone, college, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, data.fullName, email, data.phone, data.college || null, passwordHash]
    );

    const token = generateToken(id);

    res.status(201).json({
      ok: true,
      data: {
        token,
        user: { id, fullName: data.fullName, email, phone: data.phone, college: data.college || null, role: "user" },
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/login ────────────────────────────────────────
router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);

    const { rows } = await db.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [data.email]);
    const user = rows[0];
    if (!user || !user.password_hash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(data.password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = generateToken(user.id);

    res.json({
      ok: true,
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone,
          college: user.college,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/google ──────────────────────────────────────
router.post("/google", async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: "Missing Firebase ID token" });
    }

    if (!config.firebase.apiKey) {
      return res.status(500).json({ error: "Firebase API key not configured on server" });
    }

    const verifyUrl = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${config.firebase.apiKey}`;
    const fbRes = await fetch(verifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });

    if (!fbRes.ok) {
      const errData = await fbRes.json().catch(() => ({}));
      return res.status(401).json({
        error: errData.error?.message || "Invalid or expired Firebase token",
      });
    }

    const data = await fbRes.json();
    const fbUser = data.users?.[0];
    if (!fbUser || !fbUser.email) {
      return res.status(401).json({ error: "No user account found in Firebase token" });
    }

    const email = fbUser.email.toLowerCase();
    const fullName = fbUser.displayName || email.split("@")[0];

    const existingRes = await db.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [email]);
    let user = existingRes.rows[0];

    if (!user) {
      const id = uuidv4();
      const inserted = await db.query(
        `INSERT INTO users (id, full_name, email, phone, college, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, $6, 'user')
         RETURNING *`,
        [id, fullName, email, null, null, null]
      );
      user = inserted.rows[0];
    } else if (!user.full_name && fullName) {
      await db.query("UPDATE users SET full_name = $1 WHERE id = $2", [fullName, user.id]);
      user.full_name = fullName;
    }

    const token = generateToken(user.id);

    res.json({
      ok: true,
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone || null,
          college: user.college || null,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/auth/me ────────────────────────────────────────────
router.get("/me", requireAuth, (req, res) => {
  res.json({
    ok: true,
    data: {
      user: req.user,
    },
  });
});

module.exports = router;
