import mongoose from "mongoose";
import Stock from "../models/Stock.js";
import Order from "../models/Order.js";
import Portfolio from "../models/Portfolio.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import PortfolioHistory from "../models/PortfolioHistory.js";
import Alert from "../models/Alert.js";
import { getQuote } from "./yfinanceService.js";
import { runInTransaction } from "../utils/dbUtils.js";
import { isMarketOpen, marketStatusMessage } from "../utils/marketHours.js";

// Simulate a realistic intraday price drift when live data isn't available
const simulateTick = (currentPrice) => {
  const drift = (Math.random() - 0.499) * 0.008; // ±0.4% per tick
  return Math.round(currentPrice * (1 + drift) * 100) / 100;
};

export const startPriceStreamer = (io) => {
  let useSimulation = false;

  const tick = async () => {
    try {
      const marketOpen = isMarketOpen();

      // Always broadcast market status so clients can show banner
      io.emit("marketStatus", {
        open: marketOpen,
        message: marketStatusMessage(),
      });

      const stocks = await Stock.find();
      if (!stocks.length) return;

      if (!marketOpen) {
        // Market closed — broadcast frozen prices without changing them
        for (const stock of stocks) {
          io.emit("priceUpdate", {
            ticker: stock.ticker,
            price: stock.price,
            high_52: stock.high_52,
            low_52: stock.low_52,
            changePercent: 0,
            simulated: false,
            marketClosed: true,
          });
        }
        return; // Skip price update + limit order processing
      }

      for (const stock of stocks) {
        let newPrice = stock.price;
        let high_52 = stock.high_52;
        let low_52 = stock.low_52;
        let changePercent = 0;
        let usedSimulation = false;

        if (!useSimulation) {
          try {
            const quote = await getQuote(stock.ticker);
            newPrice = quote.price ?? stock.price;
            high_52 = quote.high_52 ?? stock.high_52;
            low_52 = quote.low_52 ?? stock.low_52;
          } catch (err) {
            if (err.message.includes("429") || err.message.includes("crumb")) {
              useSimulation = true; // switch to simulation for this session
            }
            newPrice = simulateTick(stock.price);
            usedSimulation = true;
          }
        } else {
          newPrice = simulateTick(stock.price);
          usedSimulation = true;
        }

        const prevPrice = stock.price;
        changePercent = prevPrice > 0
          ? Math.round(((newPrice - prevPrice) / prevPrice) * 10000) / 100
          : 0;

        // Update 52w highs/lows dynamically
        if (newPrice > high_52) high_52 = newPrice;
        if (newPrice < low_52) low_52 = newPrice;

        stock.price = newPrice;
        stock.high_52 = high_52;
        stock.low_52 = low_52;
        await stock.save();

        // ─── Process Pending Limit Orders ───
        const pendingOrders = await Order.find({ stock_ticker: stock.ticker, status: "PENDING" });
        for (const order of pendingOrders) {
          const conditionMet =
            (order.type === "BUY" && stock.price <= order.limit_price) ||
            (order.type === "SELL" && stock.price >= order.limit_price);

          if (!conditionMet) continue;

          try {
            await runInTransaction(mongoose, async (session) => {
              const user = await User.findById(order.user_id).session(session);
              if (!user) throw new Error("User not found");

              if (order.type === "BUY") {
                const portfolio = await Portfolio.findOne({ user_id: user._id, stock_ticker: stock.ticker }).session(session);
                if (portfolio) {
                  const newQty = portfolio.quantity + order.quantity;
                  const newAvgPrice = (portfolio.avg_price * portfolio.quantity + stock.price * order.quantity) / newQty;
                  portfolio.quantity = newQty;
                  portfolio.avg_price = Math.round(newAvgPrice * 100) / 100;
                  await portfolio.save({ session });
                } else {
                  await Portfolio.create(
                    [{
                      user_id: user._id,
                      stock_ticker: stock.ticker,
                      quantity: order.quantity,
                      avg_price: stock.price,
                    }],
                    { session }
                  );
                }

                // Refund the difference if actual fill price is less than limit threshold
                const reservedAmt = Math.round(order.limit_price * order.quantity * 100) / 100;
                const actualCost = Math.round(stock.price * order.quantity * 100) / 100;
                if (reservedAmt > actualCost) {
                  const diff = Math.round((reservedAmt - actualCost) * 100) / 100;
                  user.balance = Math.round((user.balance + diff) * 100) / 100;
                  await user.save({ session });
                }
              } else {
                // SELL
                const portfolio = await Portfolio.findOne({ user_id: user._id, stock_ticker: stock.ticker }).session(session);
                if (!portfolio || portfolio.quantity < order.quantity) {
                  throw new Error("Insufficient holdings to execute limit sell");
                }

                const proceeds = Math.round(stock.price * order.quantity * 100) / 100;
                user.balance = Math.round((user.balance + proceeds) * 100) / 100;
                await user.save({ session });

                portfolio.quantity -= order.quantity;
                if (portfolio.quantity === 0) {
                  await Portfolio.deleteOne({ _id: portfolio._id }).session(session);
                } else {
                  await portfolio.save({ session });
                }
              }

              // Create Transaction document
              await Transaction.create(
                [{
                  user_id: user._id,
                  stock_ticker: stock.ticker,
                  type: order.type,
                  quantity: order.quantity,
                  price: stock.price,
                }],
                { session }
              );

              // Update PortfolioHistory snapshot
              const holdings = await Portfolio.find({ user_id: user._id }).session(session);
              let stocksValue = 0;
              for (const h of holdings) {
                const sObj = await Stock.findOne({ ticker: h.stock_ticker }).session(session);
                if (sObj) {
                  stocksValue += h.quantity * sObj.price;
                }
              }
              const totalValue = Math.round((user.balance + stocksValue) * 100) / 100;

              const todayStart = new Date();
              todayStart.setHours(0, 0, 0, 0);
              const todayEnd = new Date();
              todayEnd.setHours(23, 59, 59, 999);

              await PortfolioHistory.findOneAndUpdate(
                {
                  user_id: user._id,
                  timestamp: { $gte: todayStart, $lte: todayEnd },
                },
                {
                  user_id: user._id,
                  value: totalValue,
                  timestamp: new Date(),
                },
                { upsert: true, session }
              );

              order.status = "FILLED";
              order.filled_at = new Date();
              await order.save({ session });

              // Notify client via websocket
              io.to(user._id.toString()).emit("orderFilled", {
                order,
                price: stock.price,
                balance: user.balance,
              });
            });
          } catch (err) {
            console.error(`Limit order execution failed for order ${order._id}:`, err.message);
          }
        }

        // ─── Process Active Price Alerts ───
        const activeAlerts = await Alert.find({ ticker: stock.ticker, triggered: false });
        for (const alert of activeAlerts) {
          const triggered =
            (alert.direction === "above" && stock.price >= alert.target_price) ||
            (alert.direction === "below" && stock.price <= alert.target_price);

          if (triggered) {
            alert.triggered = true;
            await alert.save();
            io.to(alert.user_id.toString()).emit("alertTriggered", {
              ticker: alert.ticker,
              direction: alert.direction,
              target_price: alert.target_price,
              current_price: stock.price,
            });
          }
        }

        io.emit("priceUpdate", {
          ticker: stock.ticker,
          price: stock.price,
          high_52,
          low_52,
          changePercent,
          simulated: usedSimulation,
        });
      }
    } catch (err) {
      console.error("Price streamer error:", err.message);
    }
  };

  tick(); // immediate on startup
  setInterval(tick, 5000); // every 5s for lively demo; increase to 30000 for production
};
