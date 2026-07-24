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
  const reply = completion.choices[0].message.content;
  return reply;
};

export const getFinancialCoachReport = async (coachData) => {
  const groq = getClient();
  const completion = await groq.chat.completions.create({
    model: MODEL,
    max_tokens: 600,
    messages: [
      {
        role: "user",
        content: `You are an expert investing coach on a learning platform like Groww. Review the user's trading profile and portfolio to provide structured, encouraging feedback.
Return a JSON object with the following fields:
- "grade": A letter grade (A+, A, B, C, D, or F) representing their diversification and discipline.
- "summary": A 2-sentence summary of their current progress.
- "strengths": Array of 2 strings highlighting positive trading behaviors.
- "improvements": Array of 2 strings highlighting areas to grow (e.g. overconcentration, not using mutual funds/SIPs, over-leveraging in intraday).
- "recommendation": A short educational action plan.

Ensure the response is STRICTLY valid JSON, with NO surrounding text, markdown formatting, or triple backticks.

Profile Data: ${JSON.stringify(coachData)}`,
      },
    ],
  });
  try {
    let content = completion.choices[0].message.content.trim();
    if (content.startsWith("```")) {
      content = content.replace(/^```json\s*/, "").replace(/```$/, "").trim();
    }
    return JSON.parse(content);
  } catch (err) {
    return {
      grade: "B",
      summary: "You are making steady progress with simulated trading. Keep exploring the platform to build solid investing habits.",
      strengths: ["Actively trading stocks to learn the market dynamics.", "Using virtual cash to practice without real risk."],
      improvements: ["Consider diversifying into Mutual Funds.", "Keep learning through guides in the Academy."],
      recommendation: "Browse our guides on Mutual Funds and try creating your first SIP to reduce stock-specific volatility.",
    };
  }
};
