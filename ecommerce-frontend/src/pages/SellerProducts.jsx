import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", stock: "", category: "", specifications: "", minOrderQuantity: "1" });
  const [imageFile, setImageFile] = useState(null);
  const [stockInputs, setStockInputs] = useState({}); // Track stock input values for each product
  const [minimumInputs, setMinimumInputs] = useState({});

  const fetchProducts = async () => {
    const res = await api.get("/products/my-products");
    setProducts(res.data);
    // Initialize stock inputs with current stock values
    const initialStockInputs = {};
    res.data.forEach(product => {
      initialStockInputs[product._id] = product.stock;
    });
    setStockInputs(initialStockInputs);
    setMinimumInputs(Object.fromEntries(res.data.map(product => [product._id, product.minOrderQuantity || 1])));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addProduct = async () => {
    const price = Number(form.price);
    const stock = Number(form.stock);
    const minimum = Number(form.minOrderQuantity);
    if (!form.name.trim() || !form.category.trim() || form.price === "" || form.stock === "" ||
      !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 ||
      !Number.isInteger(minimum) || minimum < 1) {
      alert("Enter a product name, category, valid price, whole-number stock, and minimum order quantity.");
      return;
    }
    try {
      let productData = form;
      if (imageFile) {
        if (!imageFile.type.startsWith("image/")) {
          alert("Choose an image file");
          return;
        }
        if (imageFile.size > 5 * 1024 * 1024) {
          alert("Product images must be 5 MB or smaller");
          return;
        }
        productData = new FormData();
        Object.entries(form).forEach(([key, value]) => productData.append(key, value));
        productData.append("image", imageFile);
      }
      await api.post("/products", productData);

      setForm({ name: "", price: "", stock: "", category: "", specifications: "", minOrderQuantity: "1" });
      setImageFile(null);
      fetchProducts();
    } catch (err) {
      console.error("Failed to add product", err);
      alert(err.response?.data?.message || err.message || "Failed to add product. Restart the backend and try again.");
    }
  };

  const updateStock = async (id) => {
    const newStock = stockInputs[id];
    if (newStock === undefined || newStock === "") {
      return; // Don't update if input is empty
    }
    await api.put(`/products/${id}`, { stock: newStock });
    fetchProducts();
  };

  const updateMinimumOrder = async id => {
    const minimum = Number(minimumInputs[id]);
    if (!Number.isInteger(minimum) || minimum < 1) return;
    await api.put(`/products/${id}`, { minOrderQuantity: minimum });
    fetchProducts();
  };

  const handleStockInputChange = (id, value) => {
    setStockInputs(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const deleteProduct = async id => {
    await api.delete(`/products/${id}`);
    fetchProducts();
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="seller-header">
          <h2>📦 My Products</h2>
        </div>

        <div className="seller-products-form">
          <h3>➕ Add New Product</h3>
          <div className="seller-form-row">
            <input 
              className="seller-form-input" 
              placeholder="Product Name" 
              value={form.name} 
              onChange={e => setForm({ ...form, name: e.target.value })} 
            />
            <input 
              className="seller-form-input" 
              placeholder="Price (₹)" 
              type="number"
              value={form.price} 
              onChange={e => setForm({ ...form, price: e.target.value })} 
            />
            <input 
              className="seller-form-input" 
              placeholder="Stock Quantity" 
              type="number"
              value={form.stock} 
              onChange={e => setForm({ ...form, stock: e.target.value })} 
            />
            <input 
              className="seller-form-input" 
              placeholder="Category" 
              value={form.category} 
              onChange={e => setForm({ ...form, category: e.target.value })} 
            />
            <input
              className="seller-form-input"
              placeholder="Minimum order quantity"
              type="number"
              min="1"
              value={form.minOrderQuantity}
              onChange={e => setForm({ ...form, minOrderQuantity: e.target.value })}
            />
            <textarea
              className="seller-form-input"
              placeholder="Product specifications and details"
              value={form.specifications}
              onChange={e => setForm({ ...form, specifications: e.target.value })}
            />
            <label className="seller-form-input">
              Product image (optional)
              <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
            </label>
          </div>



          <button className="seller-add-product-btn" onClick={addProduct}>
            ➕ Add Product
          </button>
        </div>

        {products.length === 0 ? (
          <div className="seller-empty-state">
            <p>📭 No products yet. Add your first product above!</p>
          </div>
        ) : (
          <div className="grid">
            {products.map(p => (
              <div key={p._id} className="seller-product-card">
                <h3>{p.name}</h3>
                {p.image && <img src={p.image} alt={p.name} style={{ width: "100%", maxHeight: 200, objectFit: "contain" }} />}
                <p className="product-price">₹ {p.price}</p>
                <p className="product-stock">📊 Current Stock: {p.stock}</p>
                <p>Minimum order: {p.minOrderQuantity || 1}</p>
                {p.specifications && <p>{p.specifications}</p>}
                {p.category && <p>Category: {p.category}</p>}

                <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                  <input
                    className="seller-form-input"
                    type="number"
                    placeholder="New stock quantity"
                    value={stockInputs[p._id] !== undefined ? stockInputs[p._id] : p.stock}
                    onChange={e => handleStockInputChange(p._id, e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button
                    className="seller-update-stock-btn"
                    onClick={() => updateStock(p._id)}
                  >
                    ✅ Update
                  </button>
                </div>

                <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                  <input
                    className="seller-form-input"
                    type="number"
                    min="1"
                    aria-label={`Minimum order quantity for ${p.name}`}
                    value={minimumInputs[p._id] ?? p.minOrderQuantity ?? 1}
                    onChange={e => setMinimumInputs(prev => ({ ...prev, [p._id]: e.target.value }))}
                  />
                  <button className="seller-update-stock-btn" onClick={() => updateMinimumOrder(p._id)}>Update MOQ</button>
                </div>

                <button className="seller-delete-btn" onClick={() => deleteProduct(p._id)}>
                  🗑️ Delete Product
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default SellerProducts;
