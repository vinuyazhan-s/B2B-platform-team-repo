import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";

const ProductCard = ({ product }) => {
  const minimumQuantity = Math.max(
    1,
    Number(product.minimumOrderQuantity ?? product.minOrderQuantity) || 1,
  );
  const unitPrice = Number(product.price) || 0;
  const bulkPrice = Math.round(unitPrice * 0.85);
  const [quantity, setQuantity] = useState(minimumQuantity);
  const navigate = useNavigate();

  const role = localStorage.getItem("role"); // BUYER / SELLER / ADMIN
  const isOutOfStock = product.stock < minimumQuantity;
  const applicableTierPrice = quantity >= minimumQuantity ? bulkPrice : unitPrice;
  const estimatedTotal = quantity * applicableTierPrice;

  const addToCart = async () => {
    if (isOutOfStock) return;

    // require buyer login to add to cart
    if (role !== "BUYER") {
      toast.info("Please login as a Buyer to add items to cart");
      navigate("/login");
      return;
    }

    try {
      await api.post("/cart", {
        productId: product._id,
        quantity,
      });

      toast.success(`${quantity} ${product.name} added to cart 🛒`);
    } catch (err) {
      toast.error("Failed to add product to cart");
    }
  };

  return (
    <div className="buyer-product-card">
      {/* PRODUCT IMAGE */}
      <img
        src={product.image || "/images/shop.svg"}
        alt={product.name}
        onError={(event) => {
          event.currentTarget.src = "/images/shop.svg";
        }}
        style={{
          opacity: isOutOfStock ? 0.6 : 1,
        }}
      />

      <h3>{product.name}</h3>
      <p className="buyer-product-price">₹ {unitPrice}</p>
      <div className="buyer-pricing-badges" aria-label="Bulk pricing">
        <span className="buyer-moq-badge">MOQ: {minimumQuantity} units</span>
        <div className="buyer-bulk-tier-pill">
          <span>1–{minimumQuantity - 1}: ₹{unitPrice}</span>
          <span>{minimumQuantity}+: ₹{bulkPrice}</span>
        </div>
      </div>
      {product.category && <p>Category: {product.category}</p>}
      {product.specifications && <p>{product.specifications}</p>}

      {/* SELLER NAME (BUYER ONLY) */}
      {role === "BUYER" && product.seller && (
        <p className="buyer-product-seller">
          Sold by:{" "}
          <strong>{product.seller.name || product.seller.email}</strong>
        </p>
      )}

      {/* STOCK STATUS */}
      <p
        className={`buyer-product-stock ${
          isOutOfStock ? "out-of-stock" : "in-stock"
        }`}
      >
        {isOutOfStock ? "❌ Out of Stock" : `✅ In Stock: ${product.stock}`}
      </p>

      {/* QUANTITY (ONLY IF IN STOCK) */}
      {!isOutOfStock && (
        <div className="buyer-order-estimate">
          <div className="buyer-quantity-control">
            <label htmlFor={`quantity-${product._id}`}>Quantity:</label>
            <input
              id={`quantity-${product._id}`}
              type="number"
              min={minimumQuantity}
              max={product.stock}
              value={quantity}
              onChange={(e) =>
                setQuantity(
                  Math.min(
                    product.stock,
                    Math.max(minimumQuantity, Number(e.target.value)),
                  ),
                )
              }
            />
          </div>
          <p className="buyer-estimated-total" aria-live="polite">
            Estimated total <strong>₹{estimatedTotal}</strong>
          </p>
        </div>
      )}

      {/* ADD TO CART */}
      <button
        className="buyer-add-to-cart-btn"
        onClick={addToCart}
        disabled={isOutOfStock}
      >
        {isOutOfStock
          ? "❌ Unavailable"
          : role !== "BUYER"
            ? "Buy"
            : "🛒 Add to Cart"}
      </button>
    </div>
  );
};

export default ProductCard;
