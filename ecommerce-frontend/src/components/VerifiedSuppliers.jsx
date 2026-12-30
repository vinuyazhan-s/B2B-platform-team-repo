import { useEffect, useState } from "react";
import api from "../api/axios";

const VerifiedSuppliers = ({ selectedSellerId, onSelectSeller }) => {
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const response = await api.get("/products/verified-sellers");
        setSuppliers(response.data || []);
      } catch (error) {
        console.error("Failed to fetch verified suppliers");
      }
    };

    fetchSuppliers();
  }, []);

  if (suppliers.length === 0) return null;

  return (
    <section
      className="container verified-suppliers"
      aria-labelledby="verified-suppliers-title"
    >
      <div className="verified-suppliers-heading">
        <div>
          <p className="verified-suppliers-eyebrow">Trusted B2B partners</p>
          <h2 id="verified-suppliers-title">Verified Suppliers</h2>
        </div>
        {selectedSellerId && (
          <button
            className="verified-suppliers-clear"
            onClick={() => onSelectSeller(null)}
          >
            Clear supplier filter
          </button>
        )}
      </div>

      <div className="verified-suppliers-grid">
        {suppliers.map((supplier) => {
          const isSelected = String(selectedSellerId) === String(supplier._id);
          return (
            <button
              key={supplier._id}
              type="button"
              className={`verified-supplier-card${isSelected ? " selected" : ""}${supplier.premiumFeatured ? " premium-featured" : ""}`}
              aria-pressed={isSelected}
              onClick={() => onSelectSeller(isSelected ? null : supplier._id)}
            >
              <span className="verified-supplier-name">
                {supplier.companyName || supplier.name || "Supplier"}
                {supplier.premiumFeatured && (
                  <span className="premium-supplier-badge">
                    ✦ Premium partner
                  </span>
                )}
                {supplier.gstVerification?.status === "VERIFIED" && (
                  <span className="gst-verified-badge">GST Verified</span>
                )}
              </span>
              <span className="verified-supplier-count">
                {supplier.activeProductCount} Active Products
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default VerifiedSuppliers;
