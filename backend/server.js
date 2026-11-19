const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());
// Serve uploaded files (fallback when Cloudinary not configured)
app.use('/uploads', express.static('uploads'));

/* ROUTES */
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/cart", require("./routes/cart.routes"));

// 🔥 THIS WAS MISSING / WRONG
app.use("/api/order", require("./routes/order.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/messages", require("./routes/message.routes"));
app.use("/api/currency", require("./routes/currency.routes"));

/* JSON errors for upload middleware and other request failures */
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const tooLarge = err.code === "LIMIT_FILE_SIZE";
  console.error("REQUEST ERROR:", err.message);
  res.status(tooLarge ? 413 : 400).json({
    message: tooLarge ? "Product images must be 5 MB or smaller" : err.message || "Request failed"
  });
});

/* DB */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
