import { useState } from "react";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const IncotermEstimator = () => {
  const [baseAmount, setBaseAmount] = useState("50000");
  const [incoterm, setIncoterm] = useState("EXW");
  const goodsAmount = Math.max(0, Number(baseAmount) || 0);
  const packagingCost = goodsAmount * 0.02;
  const exportCost = incoterm === "FOB" ? 4500 : 0;
  const total = goodsAmount + packagingCost + exportCost;

  return (
    <section
      className="incoterm-estimator-section"
      aria-labelledby="incoterm-estimator-title"
    >
      <div className="incoterm-estimator">
        <div className="incoterm-estimator-controls">
          <p className="incoterm-estimator-eyebrow">Quick estimate</p>
          <h2 id="incoterm-estimator-title">Incoterm Cost Estimator</h2>
          <label
            className="incoterm-amount-label"
            htmlFor="incoterm-base-amount"
          >
            Base goods amount
          </label>
          <div className="incoterm-amount-input">
            <span aria-hidden="true">₹</span>
            <input
              id="incoterm-base-amount"
              type="number"
              min="0"
              step="1000"
              inputMode="decimal"
              value={baseAmount}
              onChange={(event) => setBaseAmount(event.target.value)}
              aria-label="Base goods amount in Indian rupees"
            />
          </div>
          <div
            className="incoterm-toggle"
            role="group"
            aria-label="Choose an Incoterm"
          >
            {["EXW", "FOB"].map((term) => (
              <button
                key={term}
                type="button"
                className={incoterm === term ? "active" : ""}
                aria-pressed={incoterm === term}
                onClick={() => setIncoterm(term)}
              >
                {term}
                <span>{term === "EXW" ? "Ex Works" : "Free on Board"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="incoterm-estimator-summary" aria-live="polite">
          <div className="incoterm-estimator-line">
            <span>Base Goods</span>
            <strong>{currencyFormatter.format(goodsAmount)}</strong>
          </div>
          <div className="incoterm-estimator-line">
            <span>
              Packaging <small>(2%)</small>
            </span>
            <strong>{currencyFormatter.format(packagingCost)}</strong>
          </div>
          <div className="incoterm-estimator-line">
            <span>Export Clearance &amp; Port Handling</span>
            <strong>{currencyFormatter.format(exportCost)}</strong>
          </div>
          <div className="incoterm-estimator-total">
            <span>Estimated Total</span>
            <strong>{currencyFormatter.format(total)}</strong>
          </div>
        </div>

        <p className="incoterm-estimator-note">
          {incoterm === "EXW"
            ? "EXW: buyer arranges pickup and export; seller makes goods available at their premises."
            : "FOB: seller clears and loads goods onboard; buyer handles freight and risk after loading."}
        </p>
      </div>
    </section>
  );
};

export default IncotermEstimator;
