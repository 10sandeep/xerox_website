/**
 * JWT authentication middleware.
 */
const jwt = require("jsonwebtoken");
const config = require("../config");
const db = require("../db/database");

/**
 * Required auth — rejects with 401 if no valid token.
 */
async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, config.jwtSecret);
    const { rows } = await db.query(
      "SELECT id, full_name, email, phone, college, role FROM users WHERE id = $1",
      [payload.userId]
    );
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

/**
 * Optional auth — attaches user if token is valid, continues either way.
 */
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, config.jwtSecret);
    const { rows } = await db.query(
      "SELECT id, full_name, email, phone, college, role FROM users WHERE id = $1",
      [payload.userId]
    );
    req.user = rows[0] || null;
  } catch {
    req.user = null;
  }
  return next();
}

/**
 * Admin-only — requires auth + role='admin'.
 */
function requireAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    return next();
  });
}

/**
 * Generate a JWT for a user.
 */
function generateToken(userId) {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: "7d" });
}

module.exports = { requireAuth, optionalAuth, requireAdmin, generateToken };
