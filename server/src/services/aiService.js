import Groq from "groq-sdk";

const MODEL = "llama-3.3-70b-versatile";

// Lazy-create so a missing key doesn't crash the whole server at startup
const getClient = () => {
  const key = process.env.GROQ_API_KEY;
  if (!key || key.startsWith("replace_")) {
    throw new Error("GROQ_API_KEY not set. Add it to server/.env and restart.");
  }
  return new Groq({ apiKey: key });
};

export const getPortfolioInsights = async (portfolioSummary) => {
  const groq = getClient();
  const completion = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 400,
    messages: [
      {
        role: "user",
        content: `You are a financial analysis assistant for a stock trading simulator. Given this portfolio summary, provide a brief (3-4 sentence) plain-English analysis covering diversification, risk concentration, and one actionable observation. Be factual, not prescriptive financial advice.\n\nPortfolio: ${JSON.stringify(portfolioSummary)}`,
      },
    ],
  });
  return completion.choices[0].message.content;
};

export const getStockAnalysis = async (stockData) => {
  const groq = getClient();
  const completion = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 300,
    messages: [
      {
        role: "user",
        content: `Summarize this stock's financial data in plain English for a beginner investor, 3-4 sentences. Cover what the PE ratio and EPS growth suggest, factually. Do not give buy/sell recommendations.\n\nData: ${JSON.stringify(stockData)}`,
      },
    ],
  });
  return completion.choices[0].message.content;
};

export const chatWithAssistant = async (userMessage, context) => {
  const groq = getClient();
  const completion = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 500,
    messages: [
      {
        role: "user",
        content: `You are a helpful assistant inside a stock trading simulator app called "Stock Tracker". Answer the user's question. Relevant context: ${JSON.stringify(context)}\n\nUser question: ${userMessage}\n\nKeep answers concise (2-4 sentences) and educational. Do not give specific buy/sell financial advice.`,
      },
    ],
  });
  return completion.choices[0].message.content;
};
