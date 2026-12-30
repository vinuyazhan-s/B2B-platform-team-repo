import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import { useNavigate } from "react-router-dom";
import ChatBot from "../components/ChatBot";

const BuyerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [invoiceOrders, setInvoiceOrders] = useState([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);

  // ✅ FILTER STATES
  const [category, setCategory] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await api.get("/order/my");
      setInvoiceOrders(res.data.filter(order => order.invoice));
    } catch {
      setInvoiceOrders([]);
    } finally {
      setInvoicesLoading(false);
    }
  };

  // FETCH ALL PRODUCTS
  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
      setFilteredProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products");
    }
  };

  // APPLY FILTERS
  useEffect(() => {
    let filtered = [...products];

    if (category !== "ALL") {
      filtered = filtered.filter(
        p => p.category === category
      );
    }

    if (maxPrice) {
      filtered = filtered.filter(
        p => p.price <= Number(maxPrice)
      );
    }

    setFilteredProducts(filtered);
  }, [category, maxPrice, products]);

  // GET UNIQUE CATEGORIES
  const categories = [
    "ALL",
    ...new Set(products.map(p => p.category))
  ];

  return (
    <>
      <Navbar />

      <div className="container">
        {/* HEADER */}
        <div className="buyer-header">
          <h2>🛍️ Products</h2>
          <button
            className="btn"
            onClick={() => navigate("/buyer/orders")}
          >
            📦 My Orders, Invoices & Messages
          </button>
          <button
            className="btn"
            onClick={() => navigate("/buyer/requests")}
          >
            📋 Sourcing requests & offers
          </button>
        </div>

        {/* FILTER BAR */}
        <div className="buyer-filter-bar">
          <label>🔍 Filter Products:</label>
          {/* CATEGORY FILTER */}
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* PRICE FILTER */}
          <input
            type="number"
            placeholder="Max Price ₹"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
          />

          {/* RESET */}
          <button
            className="btn btn-secondary"
            onClick={() => {
              setCategory("ALL");
              setMaxPrice("");
            }}
          >
            🔄 Reset
          </button>
        </div>

        <section className="buyer-invoice-panel">
          <div className="buyer-invoice-heading">
            <div>
              <h3>🧾 Invoices from sellers</h3>
              <p>Seller invoices for your orders appear here.</p>
            </div>
            <button className="btn" onClick={() => navigate("/buyer/orders")}>Orders & invoice details</button>
          </div>
          {invoicesLoading ? <p>Loading invoices…</p> : invoiceOrders.length === 0 ? (
            <p className="buyer-invoice-empty">No seller invoices yet. Invoices will appear here when a seller sends one for your order.</p>
          ) : (
            <div className="buyer-invoice-list">
              {invoiceOrders.map(order => (
                <article className="buyer-invoice-item" key={order._id}>
                  <div>
                    <strong>{order.invoice.invoiceNumber}</strong>
                    <span>{order.seller?.companyName || order.seller?.name || "Seller"} · Order #{String(order._id).slice(-6).toUpperCase()}</span>
                    <span>{order.invoice.incoterm} · {order.invoice.namedPlace}</span>
                  </div>
                  <div className="buyer-invoice-item-action">
                    <strong>₹{Number(order.invoice.invoiceTotal || 0).toFixed(2)}</strong>
                    <button className="seller-update-stock-btn" onClick={() => navigate("/buyer/orders", { state: { openInvoiceId: order._id } })}>View invoice</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* PRODUCT GRID */}
        {filteredProducts.length === 0 ? (
          <div className="buyer-empty-state">
            <p>😔 No products found. Try adjusting your filters!</p>
          </div>
        ) : (
          <div className="grid">
            {filteredProducts.map(product => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        )}
      </div>

      {/* CHAT BOT */}
      <ChatBot />
    </>
  );
};

export default BuyerDashboard;
