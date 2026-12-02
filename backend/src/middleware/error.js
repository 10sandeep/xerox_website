/**
 * Global error handler middleware.
 */
function errorHandler(err, req, res, _next) {
  // Don't log expected validation errors
  if (err.name !== "ZodError") {
    console.error("❌ Error:", err.message);
    if (process.env.NODE_ENV !== "production") {
      console.error(err.stack);
    }
  }

  // Multer file size error
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "File too large" });
  }

  // Multer file count error
  if (err.code === "LIMIT_FILE_COUNT") {
    return res.status(400).json({ error: "Too many files" });
  }

  // Zod validation error
  if (err.name === "ZodError") {
    const messages = err.errors.map((e) => `${e.path.join(".")}: ${e.message}`);
    return res.status(400).json({ error: "Validation failed", details: messages });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || "Internal server error",
  });
}

module.exports = errorHandler;
