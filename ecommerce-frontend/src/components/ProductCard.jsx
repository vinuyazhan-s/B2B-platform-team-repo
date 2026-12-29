import { useEffect, useState } from "react";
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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const navigate = useNavigate();

  const role = localStorage.getItem("role"); // BUYER / SELLER / ADMIN
  const isOutOfStock = product.stock < minimumQuantity;
  const applicableTierPrice = quantity >= minimumQuantity ? bulkPrice : unitPrice;
  const estimatedTotal = quantity * applicableTierPrice;

  useEffect(() => {
    if (!detailsOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setDetailsOpen(false);
    };

    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("product-details-scroll-lock");

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("product-details-scroll-lock");
    };
  }, [detailsOpen]);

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
    <>
    <div className="buyer-product-card">
      {/* PRODUCT IMAGE */}
      <button
        type="button"
        className="buyer-product-image-button"
        onClick={() => setDetailsOpen(true)}
        aria-label={`View details for ${product.name}`}
      >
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
      </button>

      <button
        type="button"
        className="buyer-product-name-button"
        onClick={() => setDetailsOpen(true)}
      >
        <h3>{product.name}</h3>
      </button>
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

    {detailsOpen && (
      <div
        className="product-details-backdrop"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDetailsOpen(false);
        }}
      >
        <section
          className="product-details-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`product-details-${product._id}`}
        >
          <button
            type="button"
            className="product-details-close"
            aria-label="Close product details"
            onClick={() => setDetailsOpen(false)}
          >
            ×
          </button>

          <div className="product-details-image-wrap">
            <img
              src={product.image || "/images/shop.svg"}
              alt={product.name}
              onError={(event) => {
                event.currentTarget.src = "/images/shop.svg";
              }}
            />
          </div>

          <div className="product-details-content">
            <p className="product-details-eyebrow">{product.category || "Product"}</p>
            <h2 id={`product-details-${product._id}`}>{product.name}</h2>

            {product.specifications && (
              <p className="product-details-specifications">{product.specifications}</p>
            )}

            <div className="product-details-price-row">
              <div>
                <span>Unit price</span>
                <strong>₹{unitPrice}</strong>
              </div>
              <div>
                <span>Bulk price from {minimumQuantity} units</span>
                <strong>₹{bulkPrice}</strong>
              </div>
            </div>

            <dl className="product-details-list">
              <div>
                <dt>Minimum order quantity</dt>
                <dd>{minimumQuantity} units</dd>
              </div>
              <div>
                <dt>Availability</dt>
                <dd className={isOutOfStock ? "out-of-stock" : "in-stock"}>
                  {isOutOfStock ? "Out of Stock" : `${product.stock} in stock`}
                </dd>
              </div>
              {product.seller && (
                <div>
                  <dt>Seller</dt>
                  <dd>{product.seller.companyName || product.seller.name || product.seller.email}</dd>
                </div>
              )}
            </dl>

            {!isOutOfStock && (
              <div className="product-details-order">
                <label htmlFor={`details-quantity-${product._id}`}>
                  Quantity
                  <input
                    id={`details-quantity-${product._id}`}
                    type="number"
                    min={minimumQuantity}
                    max={product.stock}
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(
                        Math.min(
                          product.stock,
                          Math.max(minimumQuantity, Number(event.target.value)),
                        ),
                      )
                    }
                  />
                </label>
                <p>
                  Estimated total
                  <strong>₹{quantity * (quantity >= minimumQuantity ? bulkPrice : unitPrice)}</strong>
                </p>
              </div>
            )}

            <button
              type="button"
              className="buyer-add-to-cart-btn"
              onClick={async () => {
                await addToCart();
                if (!isOutOfStock && role === "BUYER") setDetailsOpen(false);
              }}
              disabled={isOutOfStock}
            >
              {isOutOfStock
                ? "❌ Unavailable"
                : role !== "BUYER"
                  ? "Buy"
                  : "🛒 Add to Cart"}
            </button>
          </div>
        </section>
      </div>
    )}
    </>
  );
};

export default ProductCard;
