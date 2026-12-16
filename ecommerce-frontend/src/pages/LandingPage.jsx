import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import VerifiedSuppliers from "../components/VerifiedSuppliers";
import FxTicker from "../components/FxTicker";
import RfqModal from "../components/RfqModal";
import Navbar from "../components/Navbar";
import IncotermEstimator from "../components/IncotermEstimator";

/* ✅ SAMPLE FLOW IMAGES */
const demoFlow = [
  { name: "iPhone 15", price: "₹79,999", image: "/images/iphone.jpg" },
  { name: "MacBook Air", price: "₹1,14,999", image: "/images/macbook.jpg" },
  { name: "Nike Shoes", price: "₹5,999", image: "/images/shoes.jpg" },
  { name: "Headphones", price: "₹2,999", image: "/images/headphones.jpg" },
  { name: "Smart Watch", price: "₹4,499", image: "/images/watch.jpg" },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [selectedSellerId, setSelectedSellerId] = useState(null);
  const [isRfqOpen, setIsRfqOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const visibleProducts = products.filter(
    (product) =>
      !selectedSellerId ||
      String(product.seller?._id || product.seller) ===
        String(selectedSellerId),
  );

  // Animation variants for staggered entrance
  const containerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
  };

  const itemVariant = {
    hidden: { opacity: 0, y: 18, scale: 0.98 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 120, damping: 14 },
    },
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/products");
        setProducts(res.data || []);
      } catch (err) {
        console.error("Failed to fetch products for landing page");
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="landing-wrapper">
      {/* NAVBAR */}
      <Navbar />
      <FxTicker />
      {isRfqOpen && <RfqModal onClose={() => setIsRfqOpen(false)} />}

      <main className="trade-home">
        <section className="trade-hero" aria-labelledby="hero-title">
          <div className="trade-hero-copy">
            <span className="trade-eyebrow">A smarter way to source</span>
            <h1 id="hero-title">Source better.<br /><span>Trade with confidence.</span></h1>
            <p>Discover trusted suppliers and quality products for your business, all in one place.</p>
            <form className="trade-search" onSubmit={event => { event.preventDefault(); navigate(`/products${searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : ""}`); }}>
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search products or suppliers" value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Search products, categories, or suppliers" />
              <button type="submit">Search</button>
            </form>
            <div className="trade-stats" aria-label="TradeBridge at a glance">
              <div><strong>500+</strong><span>Products listed</span></div>
              <div><strong>120+</strong><span>Trusted suppliers</span></div>
              <div><strong>24/7</strong><span>Trade support</span></div>
            </div>
          </div>
          <motion.aside className="trade-rfq-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <span className="trade-rfq-icon" aria-hidden="true">↗</span>
            <span className="trade-eyebrow">For your next big order</span>
            <h2>Get the right quote, faster.</h2>
            <p>Tell suppliers what you need and compare custom offers for your business.</p>
            <button type="button" className="trade-rfq-button" onClick={() => {
              if (!localStorage.getItem("token")) { toast.info("Please log in to request a quote"); navigate("/login"); return; }
              setIsRfqOpen(true);
            }}>Request for quotation <span aria-hidden="true">→</span></button>
            <small>Free to submit · No obligation</small>
          </motion.aside>
        </section>
        <section className="trade-categories" aria-labelledby="categories-title">
          <div><span className="trade-eyebrow">Explore the marketplace</span><h2 id="categories-title">Trade categories</h2></div>
          <div className="trade-category-pills">
            {[{ label: "Electronics", value: "Electronics", icon: "⌁" }, { label: "Footwear & Fashion", value: "Footwear", icon: "◇" }, { label: "Home & Living", value: "Home", icon: "⌂" }, { label: "Kitchen", value: "Kitchen", icon: "⚙" }, { label: "Personal Care", value: "Personal Care", icon: "✳" }].map(category => (
              <button type="button" className="trade-category-pill" key={category.label} onClick={() => navigate(`/products?category=${encodeURIComponent(category.value)}`)}><span aria-hidden="true">{category.icon}</span>{category.label}<b aria-hidden="true">→</b></button>
            ))}
          </div>
        </section>
      </main>

      <IncotermEstimator />

      {/* FEATURED PRODUCTS */}
      <VerifiedSuppliers
        selectedSellerId={selectedSellerId}
        onSelectSeller={setSelectedSellerId}
      />

      <div className="container featured-container" style={{ marginTop: 8 }}>
        <div className="buyer-header">
          <h2>
            {selectedSellerId ? "🏢 Supplier Products" : "🎯 Featured Products"}
          </h2>
          <button className="btn" onClick={() => navigate("/products")}>
            View All
          </button>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="buyer-empty-state">
            <p>😔 No products found yet. Try again later or explore sellers.</p>
          </div>
        ) : (
          <motion.div
            className="grid"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {visibleProducts.slice(0, 8).map((product) => (
              <motion.div
                key={product._id}
                variants={itemVariant}
                whileHover={{ scale: 1.02 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <footer className="trade-footer"><span>© {new Date().getFullYear()} TradeBridge B2B</span><span>Connecting businesses with better trade.</span><button type="button" onClick={() => navigate("/products")}>Explore products <span aria-hidden="true">→</span></button></footer>
    </div>
  );
};

export default LandingPage;
