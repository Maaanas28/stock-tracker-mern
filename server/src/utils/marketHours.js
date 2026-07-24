/**
 * marketHours.js
 * Central utility for Indian stock market (NSE/BSE) trading hours.
 *
 * Market Hours (IST):
 *   Pre-open session:  09:00 – 09:15
 *   Normal session:    09:15 – 15:30  (trading allowed)
 *   Post-close:        15:30 – 15:40  (closing price calculation)
 *
 * Weekdays only (Monday = 1 ... Friday = 5).
 * Indian public holidays are NOT modelled here (out of scope for paper trading).
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC +5:30

/**
 * Returns the current time as a Date object in IST.
 */
export function nowIST() {
  return new Date(Date.now() + IST_OFFSET_MS);
}

/**
 * Returns true if the market is currently open for normal trading.
 * Normal session: Mon–Fri, 09:15–15:30 IST.
 */
export function isMarketOpen() {
  const now = nowIST();
  const day = now.getUTCDay(); // 0=Sun, 1=Mon ... 5=Fri, 6=Sat

  // Weekend — closed
  if (day === 0 || day === 6) return false;

  const hh = now.getUTCHours();
  const mm = now.getUTCMinutes();
  const totalMinutes = hh * 60 + mm;

  const openMinutes  = 9 * 60 + 15;  // 09:15 IST
  const closeMinutes = 15 * 60 + 30; // 15:30 IST

  return totalMinutes >= openMinutes && totalMinutes < closeMinutes;
}

/**
 * Returns true if intraday trading is allowed.
 * Intraday (MIS) must be squared off by 15:15 IST; new positions accepted from 09:15.
 */
export function isIntradayOpen() {
  const now = nowIST();
  const day = now.getUTCDay();

  if (day === 0 || day === 6) return false;

  const hh = now.getUTCHours();
  const mm = now.getUTCMinutes();
  const totalMinutes = hh * 60 + mm;

  const openMinutes       = 9 * 60 + 15;  // 09:15 IST
  const intradayCutMinutes = 15 * 60 + 15; // 15:15 IST (MIS auto square-off)

  return totalMinutes >= openMinutes && totalMinutes < intradayCutMinutes;
}

/**
 * Returns a human-readable string describing current market status.
 */
export function marketStatusMessage() {
  const now = nowIST();
  const day = now.getUTCDay();

  if (day === 0 || day === 6) {
    return "Market is closed — weekend. Opens Monday 09:15 IST.";
  }

  const hh = now.getUTCHours();
  const mm = now.getUTCMinutes();
  const totalMinutes = hh * 60 + mm;

  if (totalMinutes < 9 * 60 + 15) {
    return "Market not yet open. Normal session starts at 09:15 IST.";
  }
  if (totalMinutes >= 15 * 60 + 30) {
    return "Market is closed for today. Opens tomorrow at 09:15 IST.";
  }
  return "Market is open (09:15 – 15:30 IST).";
}
