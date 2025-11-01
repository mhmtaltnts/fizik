import dotenv from "dotenv";
import helmet from "helmet";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { logger, logEvents } from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import corsOptions from "./config/corsOptions.js";
import connectDB from "./config/dbConn.js";
import mongoose from "mongoose";
import fs from "fs";
import rateLimit from "express-rate-limit";
import rootRoutes from "./routes/root.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
//import topicRoutes from "./routes/topicRoutes.js";
import lessonRoutes from "./routes/lessonRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import quizResultRoutes from "./routes/quizResultRoutes.js";
// YENİ: Tüm modül route'larını tek import ile al
import apiModulesRoutes from "./routes/api/index.js";
dotenv.config();

// ES6'da __dirname ve __filename'i manuel oluşturmalıyız
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3500;
const app = express();

connectDB();

app.use(helmet());
app.use(logger);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use("/", limiter);

app.use(cors(corsOptions));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

app.use("/", express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/", rootRoutes);
app.use("/api", uploadRoutes);
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/teacher", teacherRoutes);
//app.use("/topics", topicRoutes);
app.use("/lessons", lessonRoutes);
app.use("/quizzes", quizRoutes);
app.use("/quizResult", quizResultRoutes);

// YENİ: TÜM MODÜL ROUTE'LARI TEK SEFERDE
app.use("/api", apiModulesRoutes);

app.use((req, res) => {
  if (req.accepts("html")) {
    const filePath = path.join(__dirname, "views", "404.html");
    if (fs.existsSync(filePath)) {
      res.status(404).sendFile(filePath);
    } else {
      res.status(404).send("<h1>404 - Sayfa bulunamadı</h1>");
    }
  } else if (req.accepts("json")) {
    res.status(404).json({ message: "404 Not Found" });
  } else {
    res.status(404).type("txt").send("404 Not Found");
  }
});

app.use(errorHandler);

mongoose.connection.once("open", () => {
  console.log("Connected to MongoDB");

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

mongoose.connection.on("error", (err) => {
  console.log(err);
  logEvents(
    `${err.no}: ${err.code}\t${err.syscall}\t${err.hostname}`,
    "mongoErrLog.log"
  );
});

export default app;
