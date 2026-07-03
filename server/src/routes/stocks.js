import express from "express";
import {
  getAllStocks,
  getStockDetails,
  getSparkline,
  getHighStocks,
  getLowStocks,
  filterStocks,
  getTopMovers,
  getHighestEpsGrowth,
} from "../controllers/stocksController.js";

const router = express.Router();

router.get("/", getAllStocks);
router.get("/high", getHighStocks);
router.get("/low", getLowStocks);
router.post("/filter", filterStocks);
router.get("/top-movers", getTopMovers);
router.get("/highest-eps", getHighestEpsGrowth);
router.get("/:ticker/sparkline", getSparkline);
router.get("/:ticker", getStockDetails);

export default router;
