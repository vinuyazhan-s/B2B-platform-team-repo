const express = require("express");
const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

const router = express.Router();

router.get("/convert", auth, role("SELLER"), async (req, res) => {
  const amount = Number(req.query.amount);
  const from = String(req.query.from || "").trim().toUpperCase();
  const to = String(req.query.to || "").trim().toUpperCase();

  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12) {
    return res.status(400).json({ message: "Amount must be greater than zero and no more than 1,000,000,000,000" });
  }
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
    return res.status(400).json({ message: "Use valid three-letter currency codes" });
  }

  const apiKey = process.env.EXCHANGE_RATES_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ message: "Currency conversion is not configured" });
  }

  // The provider's dedicated convert endpoint can be restricted by plan. The
  // latest-rates endpoint is broadly available, so calculate the cross-rate
  // from its common EUR base instead.
  const params = new URLSearchParams({ access_key: apiKey, symbols: [from, to].join(",") });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`https://api.exchangeratesapi.io/v1/latest?${params}`, {
      signal: controller.signal
    });
    const data = await response.json();
    const rates = data.rates || {};
    const fromRate = from === data.base ? 1 : Number(rates[from]);
    const toRate = to === data.base ? 1 : Number(rates[to]);
    if (!response.ok || !data.success || !Number.isFinite(fromRate) || !Number.isFinite(toRate) || fromRate <= 0 || toRate <= 0) {
      console.error("Exchange rate provider rejected a conversion", data.error?.code || response.status);
      return res.status(502).json({ message: "The exchange rate provider could not complete this conversion" });
    }
    const rate = toRate / fromRate;

    return res.json({
      from,
      to,
      amount,
      result: amount * rate,
      rate,
      date: data.date || null
    });
  } catch (error) {
    const timedOut = error.name === "AbortError";
    console.error("Exchange rate request failed:", timedOut ? "request timed out" : error.message);
    return res.status(502).json({ message: timedOut ? "The exchange rate provider timed out" : "Could not reach the exchange rate provider" });
  } finally {
    clearTimeout(timeout);
  }
});

module.exports = router;
