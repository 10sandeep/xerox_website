require("dotenv").config();

const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-me",
  databaseUrl: process.env.DATABASE_URL || "postgresql://printora:printora_pg_2026@localhost:5432/printora",
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:3000,http://localhost:3001")
    .split(",")
    .map((s) => s.trim()),
  firebase: {
    apiKey: process.env.FIREBASE_API_KEY || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
  },
  upload: {
    maxDocumentBytes: 50 * 1024 * 1024, // 50 MB
    maxImageBytes: 20 * 1024 * 1024,    // 20 MB
    maxFilesPerOrder: 10,
    allowedMimes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "image/jpeg",
      "image/png",
      "image/webp",
    ],
  },
};

module.exports = config;
