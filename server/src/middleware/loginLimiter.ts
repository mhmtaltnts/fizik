import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 5, // Her IP için 5 login denemesi
  message: {
    success: false,
    error: "Çok fazla login denemesi. Lütfen 15 dakika sonra tekrar deneyin.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  // keyGenerator'ı tamamen kaldırın, default kullanılsın
});

export default loginLimiter;
