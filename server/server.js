import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import auth from "./middleware/auth.js";
import Shop from "./models/Shop.js";
import authRoutes from "./routes/authRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import parseRoutes from "./routes/parseRoutes.js";

const app = express();

// Render proxy ke peeche hai, warna rate limit sabko ek hi IP samjhega
app.set("trust proxy", 1);
app.use(helmet());

// CLIENT_URL mein comma se kai URL de sakte ho (bina trailing slash)
const origins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: origins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);
app.use(express.json({ limit: "100kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { message: "Bahut zyada attempts. 15 minute baad try karo." },
});
const parseLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { message: "Thoda ruko, bahut zyada requests ho gayi." },
});

// UptimeRobot / Render health check ke liye
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authLimiter, authRoutes);

app.get("/api/config", auth, async (req, res) => {
  const shop = await Shop.findById(req.shopId);
  res.json({
    upiId: shop?.upiId || process.env.UPI_ID,
    upiName: shop?.shopName || process.env.UPI_NAME,
  });
});
app.use("/api/shop", auth, shopRoutes);
app.use("/api/invoices", auth, invoiceRoutes);
app.use("/api/parse", auth, parseLimiter, parseRoutes);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server on :${PORT}`)))
  .catch((err) => {
    console.error("DB error:", err.message);
    process.exit(1);
  });