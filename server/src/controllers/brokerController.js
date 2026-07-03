import Broker from "../models/Broker.js";

export const getBrokers = async (req, res) => {
  try {
    const brokers = await Broker.find().select("_id name");
    res.json(brokers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
