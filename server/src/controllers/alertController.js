import Alert from "../models/Alert.js";

export const createAlert = async (req, res) => {
  const { ticker, targetPrice, direction } = req.body;

  if (!ticker || !targetPrice || targetPrice <= 0 || !["above", "below"].includes(direction)) {
    return res.status(400).json({ message: "Invalid alert parameters" });
  }

  try {
    const alert = await Alert.create({
      user_id: req.user.id,
      ticker: ticker.toUpperCase(),
      target_price: targetPrice,
      direction,
      triggered: false,
    });
    res.status(201).json(alert);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ user_id: req.user.id }).sort({ created_at: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteAlert = async (req, res) => {
  const { id } = req.params;
  try {
    const alert = await Alert.findOneAndDelete({ _id: id, user_id: req.user.id });
    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    res.json({ message: "Alert deleted successfully", alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
