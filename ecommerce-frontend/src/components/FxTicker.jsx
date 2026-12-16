import { useEffect, useState } from "react";

const BASE_RATES = { USD: 91.95, EUR: 98.78, AED: 25.05, INR: 1.0 };
const MAX_DELTAS = { USD: 0.15, EUR: 0.15, AED: 0.05 };

const FxTicker = () => {
  const [market, setMarket] = useState({ rates: BASE_RATES, directions: {} });

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMarket((currentMarket) => {
        const currentRates = currentMarket.rates;
        const nextRates = { ...currentRates, INR: 1.0 };
        const nextDirections = {};

        Object.entries(MAX_DELTAS).forEach(([currency, maxDelta]) => {
          const delta = (Math.random() * 2 - 1) * maxDelta;
          const nextRate = Math.max(0.01, currentRates[currency] + delta);
          nextRates[currency] = Number(nextRate.toFixed(2));
          nextDirections[currency] = nextRates[currency] > currentRates[currency]
            ? "up"
            : nextRates[currency] < currentRates[currency]
              ? "down"
              : "steady";
        });

        return { rates: nextRates, directions: nextDirections };
      });
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <section className="fx-ticker" aria-label="Indicative exchange rates in Indian rupees">
      <div className="fx-ticker-inner">
        <span className="fx-ticker-label">FX rates <span>INR base</span></span>
        {Object.entries(market.rates).map(([currency, rate]) => {
          const direction = currency === "INR" ? "steady" : market.directions[currency];
          return (
            <span className={`fx-ticker-rate ${direction || ""}`} key={currency}>
              <strong>{currency}</strong>
              <span>₹{rate.toFixed(2)}</span>
              {direction && (
                <span
                  className={`fx-ticker-arrow ${direction}`}
                  aria-label={direction === "up" ? "up" : direction === "down" ? "down" : "unchanged"}
                >
                  {direction === "up" ? "↑" : direction === "down" ? "↓" : "•"}
                </span>
              )}
            </span>
          );
        })}
      </div>
    </section>
  );
};

export default FxTicker;
