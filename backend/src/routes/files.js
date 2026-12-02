/**
 * File upload routes.
 */
const { Router } = require("express");
const path = require("path");
const fs = require("fs");
const { requireAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = Router();

// ── POST /api/upload ────────────────────────────────────────────
// Upload one or more files. Returns array of { originalName, storedName, path, size, mimetype }.
router.post("/", requireAuth, upload.array("files", 10), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "No files uploaded" });
  }

  const result = req.files.map((f) => ({
    originalName: f.originalname,
    storedName: f.filename,
    path: f.filename, // relative to uploads/
    size: f.size,
    mimetype: f.mimetype,
  }));

  res.status(201).json({ ok: true, data: result });
});

// ── GET /api/upload/:filename ───────────────────────────────────
// Download/view an uploaded file.
router.get("/:filename", requireAuth, (req, res) => {
  const filename = path.basename(req.params.filename); // prevent directory traversal
  const filePath = path.join(__dirname, "..", "..", "uploads", filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  res.sendFile(filePath);
});

module.exports = router;
