
import express from "express";
import dotenv from "dotenv";
import dns from "node:dns";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import categoryRoutes from "./routes/categories.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import couponRoutes from "./routes/coupons.js";
import { syncProductCatalog } from "./services/catalog.js";
import paymentRoutes from "./routes/payments.js";
import adminRoutes from "./routes/admin.js";
import requireDatabase from "./middleware/requireDatabase.js";

dotenv.config();

const mongoDnsServers = process.env.MONGO_DNS_SERVERS?.split(",").map((server) => server.trim()).filter(Boolean);
if (mongoDnsServers?.length) {
  dns.setServers(mongoDnsServers);
  console.log(`MongoDB DNS servers: ${mongoDnsServers.join(", ")}`);
}

const app = express();

app.use(cors());
app.use(express.json());
app.get("/", (_req, res) => {
  res.json({ name: "FreshCart API", status: "running", health: "/api/health" });
});
app.get("/api/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "degraded", database: connected ? "connected" : "disconnected" });
});

app.use("/api", requireDatabase);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5001;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function connectDatabaseWithRetry() {
  let attempt = 0;

  while (true) {
    try {
      if (mongoose.connection.readyState !== 1) await connectDB();
      await syncProductCatalog();
      console.log("FreshCart catalog is ready.");
      return;
    } catch {
      attempt += 1;
      const delay = Math.min(5_000 * (2 ** Math.min(attempt - 1, 3)), 30_000);
      console.log(`MongoDB retry ${attempt} scheduled in ${Math.round(delay / 1000)} seconds.`);
      await wait(delay);
    }
  }
}

const startServer = async () => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  void connectDatabaseWithRetry();
};

startServer();
