import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import { startPriceStreamer } from "./services/priceStreamer.js";
import { startPriceUpdateJob } from "./jobs/updatePrices.js";

import authRoutes from "./routes/auth.js";
import portfolioRoutes from "./routes/portfolio.js";
import stocksRoutes from "./routes/stocks.js";
import transactionsRoutes from "./routes/transactions.js";
import adminRoutes from "./routes/admin.js";
import brokerRoutes from "./routes/brokers.js";
import watchlistRoutes from "./routes/watchlist.js";
import aiRoutes from "./routes/ai.js";
import ordersRoutes from "./routes/orders.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import alertsRoutes from "./routes/alerts.js";
import intradayRoutes from "./routes/intraday.js";
import mutualFundsRoutes from "./routes/mutualFunds.js";
import ipoRoutes from "./routes/ipos.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/stocks", stocksRoutes);
app.use("/api/transactions", transactionsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/brokers", brokerRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/alerts", alertsRoutes);
app.use("/api/intraday", intradayRoutes);
app.use("/api/mutual-funds", mutualFundsRoutes);
app.use("/api/ipos", ipoRoutes);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("WS client connected:", socket.id);
  socket.on("joinRoom", (userId) => {
    socket.join(userId);
    console.log(`Socket ${socket.id} joined room ${userId}`);
  });
  socket.on("disconnect", () => console.log("WS client disconnected:", socket.id));
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  startPriceStreamer(io);
  startPriceUpdateJob();
});
