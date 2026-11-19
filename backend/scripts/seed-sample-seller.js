require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");

const sampleProducts = [
  { name: "Stainless Steel Water Bottle", category: "Home", price: 399, stock: 80, minOrderQuantity: 1, specifications: "750 ml capacity, double-wall insulation, leak-resistant screw lid." },
  { name: "USB-C Fast Charging Cable", category: "Electronics", price: 249, stock: 150, minOrderQuantity: 2, specifications: "1.5 m braided cable, USB-C to USB-C, supports up to 60 W charging." },
  { name: "LED Desk Lamp", category: "Office", price: 899, stock: 35, minOrderQuantity: 1, specifications: "Adjustable neck, three brightness levels, USB powered, warm and cool light modes." },
  { name: "A5 Ruled Notebook Pack", category: "Stationery", price: 299, stock: 120, minOrderQuantity: 5, specifications: "Pack of 3 notebooks, 160 ruled pages each, 70 GSM paper." },
  { name: "Wireless Optical Mouse", category: "Electronics", price: 649, stock: 55, minOrderQuantity: 1, specifications: "2.4 GHz wireless receiver, adjustable DPI, compatible with Windows and macOS." },
  { name: "Cotton Kitchen Towel Set", category: "Home", price: 349, stock: 90, minOrderQuantity: 2, specifications: "Set of 4 absorbent cotton towels, each 40 × 60 cm, machine washable." },
  { name: "Document Storage Box", category: "Storage", price: 499, stock: 45, minOrderQuantity: 1, specifications: "A4 size, reinforced corrugated board, snap-close lid, label panel." },
  { name: "Reusable Shopping Bag", category: "Accessories", price: 179, stock: 200, minOrderQuantity: 10, specifications: "Foldable woven polypropylene bag, 15 kg load capacity, 38 × 42 cm." },
  { name: "Ceramic Coffee Mug", category: "Home", price: 279, stock: 70, minOrderQuantity: 2, specifications: "350 ml glazed ceramic mug, microwave safe, assorted neutral colors." },
  { name: "A4 Clipboard Folder", category: "Office", price: 229, stock: 100, minOrderQuantity: 5, specifications: "A4 hardboard folder with metal clip, inside document pocket, 0.3 kg." }
];

async function seedSampleSeller() {
  const { MONGO_URI } = process.env;
  const email = String(process.env.SEED_SELLER_EMAIL || "").trim().toLowerCase();
  const plainPassword = process.env.SEED_SELLER_PASSWORD;
  if (!MONGO_URI || !email || !plainPassword) {
    throw new Error("MONGO_URI, SEED_SELLER_EMAIL, and SEED_SELLER_PASSWORD are required.");
  }

  await mongoose.connect(MONGO_URI);
  let seller = await User.findOne({ email });
  if (seller && seller.role !== "SELLER") {
    throw new Error("That email already belongs to a non-seller account; no changes were made.");
  }

  const hashedPassword = await bcrypt.hash(plainPassword, 10);
  if (!seller) {
    seller = await User.create({
      name: "Vinu Sample Seller",
      email,
      password: hashedPassword,
      role: "SELLER",
      approved: true,
      companyName: "Kaveri Demo Supply Co.",
      companyAddress: "Chennai, Tamil Nadu, India",
      gstNumber: "33VRNKS6812P1ZT"
    });
  } else {
    seller.name = "Vinu Sample Seller";
    seller.password = hashedPassword;
    seller.approved = true;
    seller.companyName = "Kaveri Demo Supply Co.";
    seller.companyAddress = "Chennai, Tamil Nadu, India";
    seller.gstNumber = "33VRNKS6812P1ZT";
    await seller.save();
  }

  const existingProducts = await Product.find({ seller: seller._id }).select("name");
  const existingNames = new Set(existingProducts.map(product => product.name));
  const productsToCreate = sampleProducts
    .filter(product => !existingNames.has(product.name))
    .map(product => ({ ...product, image: null, seller: seller._id }));
  if (productsToCreate.length) await Product.insertMany(productsToCreate);

  console.log(`Sample seller is ready: ${email}; added ${productsToCreate.length} sample products. GST number is demo data and must be replaced with the seller's real GSTIN.`);
}

seedSampleSeller()
  .catch(error => {
    console.error(`Could not seed sample seller: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
