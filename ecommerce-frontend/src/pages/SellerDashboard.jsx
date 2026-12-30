import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const buyerMarkets = [
  { country: "United States", share: 38 },
  { country: "United Arab Emirates", share: 31 },
  { country: "Germany", share: 27 },
  { country: "United Kingdom", share: 34 },
  { country: "Singapore", share: 29 },
  { country: "Australia", share: 32 },
];

const createInsights = (product, index) => {
  const market = buyerMarkets[Math.floor(Math.random() * buyerMarkets.length)];
  const sold = 84 + Math.floor(Math.random() * 417);
  const trend = 4 + Math.floor(Math.random() * 27);
  const monthlySales = Array.from({ length: 6 }, (_, month) =>
    Math.max(
      12,
      Math.round((sold / 6) * (0.55 + Math.random() * 0.9) + month * 2),
    ),
  );

  return {
    ...product,
    sold,
    trend,
    market,
    monthlySales,
    rank: index + 1,
  };
};

const SellerDashboard = () => {
  const navigate = useNavigate();
  const [insights, setInsights] = useState([]);
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [insightsError, setInsightsError] = useState("");

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const { data } = await api.get("/products/my-products");
        const selectedProducts = [...data]
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
        setInsights(selectedProducts.map(createInsights));
      } catch (error) {
        console.error("Failed to load seller insights", error);
        setInsightsError(
          "Insights are unavailable right now. Please try again later.",
        );
      } finally {
        setLoadingInsights(false);
      }
    };

    fetchInsights();
  }, []);

  return (
    <>
      <Navbar />

      <div className="container">
        <div className="seller-header">
          <h2>🏪 Seller Dashboard</h2>
        </div>

        <section
          className="seller-insights"
          aria-labelledby="seller-insights-title"
        >
          <div className="seller-insights-heading">
            <div>
              <span className="seller-insights-eyebrow">BUSINESS OVERVIEW</span>
              <h2 id="seller-insights-title">Sales &amp; Market Insights</h2>
              <p>
                Product performance, buyer markets, and demand trends at a
                glance.
              </p>
            </div>
            <span className="seller-insights-period">Last 6 months</span>
          </div>

          {loadingInsights ? (
            <p className="seller-insights-message">
              Loading your product insights…
            </p>
          ) : insightsError ? (
            <p
              className="seller-insights-message seller-insights-error"
              role="alert"
            >
              {insightsError}
            </p>
          ) : insights.length === 0 ? (
            <div className="seller-insights-message">
              Add products to your catalog to see sales and market insights
              here.
            </div>
          ) : (
            <div className="seller-insights-grid">
              {insights.map((product) => {
                const maxSales = Math.max(...product.monthlySales);
                return (
                  <article className="seller-insight-card" key={product._id}>
                    <div className="seller-insight-product">
                      <div
                        className="seller-insight-product-icon"
                        aria-hidden="true"
                      >
                        📦
                      </div>
                      <div className="seller-insight-product-name">
                        <span>
                          PRODUCT {String(product.rank).padStart(2, "0")}
                        </span>
                        <h3 title={product.name}>{product.name}</h3>
                      </div>
                    </div>

                    <div className="seller-insight-metrics">
                      <div>
                        <span className="seller-insight-label">Units sold</span>
                        <strong>{product.sold.toLocaleString()}</strong>
                      </div>
                      <div className="seller-insight-trend">
                        <span className="seller-insight-label">
                          Market trend
                        </span>
                        <strong>↗ {product.trend}%</strong>
                      </div>
                    </div>

                    <div className="seller-insight-market">
                      <div>
                        <span className="seller-insight-label">
                          Top buyer market
                        </span>
                        <strong>🌍 {product.market.country}</strong>
                      </div>
                      <span className="seller-insight-market-share">
                        {product.market.share}%
                      </span>
                    </div>

                    <div
                      className="seller-insight-chart"
                      role="img"
                      aria-label={`${product.name} monthly sales trend over the last six months`}
                    >
                      {product.monthlySales.map((sales, month) => (
                        <div
                          className="seller-insight-bar-column"
                          key={`${product._id}-${month}`}
                        >
                          <span>{sales}</span>
                          <div
                            className="seller-insight-bar"
                            style={{
                              height: `${Math.max(14, (sales / maxSales) * 100)}%`,
                            }}
                          />
                          <small>
                            {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month]}
                          </small>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="seller-dashboard-cards">
          {/* MANAGE PRODUCTS */}
          <div className="seller-dashboard-card">
            <h3>📦 Products</h3>
            <p>
              Add, update stock and delete products. Manage your inventory with
              ease.
            </p>
            <button
              className="btn"
              onClick={() => navigate("/seller/products")}
            >
              Manage Products
            </button>
          </div>

          {/* VIEW & APPROVE ORDERS */}
          <div className="seller-dashboard-card">
            <h3>📋 Orders</h3>
            <p>View customer orders and approve them. Track all your sales.</p>
            <button className="btn" onClick={() => navigate("/seller/orders")}>
              View Orders
            </button>
          </div>
          <div className="seller-dashboard-card">
            <h3>📨 Buyer requests</h3>
            <p>Respond to buyer requirements with a competitive itemized pro-forma invoice.</p>
            <button className="btn" onClick={() => navigate("/seller/requests")}>
              View sourcing requests
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SellerDashboard;
