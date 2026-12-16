require("dotenv").config({
  path: require("path").join(__dirname, "..", ".env"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Product = require("../models/Product");

const passwords = {
  admin: "Admin@1234",
  buyer: "Buyer@1234",
  seller: "Seller@1234",
};

const sellers = [
  {
    name: "Arun Electronics",
    email: "electronics@demo.local",
    companyName: "Arun Electronics Private Limited",
    companyAddress: "Anna Nagar, Chennai, Tamil Nadu 600040",
    gstNumber: "33AABCU9603R1ZM",
    products: [
      {
        name: "Apple iPhone 15",
        category: "Electronics",
        price: 79999,
        stock: 18,
        minOrderQuantity: 1,
        specifications:
          "128 GB, A16 chip, 48 MP camera, 6.1-inch display, black, 1-year warranty.",
        image: "/images/iphone.jpg",
      },
      {
        name: "Sony Wireless Headphones",
        category: "Electronics",
        price: 6499,
        stock: 30,
        minOrderQuantity: 1,
        specifications:
          "Noise cancellation, 30-hour battery, Bluetooth 5.2, foldable over-ear design.",
        image: "/images/headphones.jpg",
      },
    ],
  },
  {
    name: "Nova Fashion",
    email: "fashion@demo.local",
    companyName: "Nova Fashion Wholesale",
    companyAddress: "T Nagar, Chennai, Tamil Nadu 600017",
    gstNumber: "33AACCN1204H1Z7",
    products: [
      {
        name: "Premium Running Shoes",
        category: "Footwear",
        price: 2499,
        stock: 45,
        minOrderQuantity: 1,
        specifications:
          "Breathable mesh, cushioned sole, non-slip outsole, sizes 6–11.",
        image: "/images/shoes.jpg",
      },
      {
        name: "Classic Leather Watch",
        category: "Accessories",
        price: 3299,
        stock: 24,
        minOrderQuantity: 1,
        specifications:
          "Brown leather strap, quartz movement, 40 mm case, 3 ATM water resistance.",
        image: "/images/watch.jpg",
      },
    ],
  },
  {
    name: "GreenHome Supplies",
    email: "home@demo.local",
    companyName: "GreenHome Trading Company",
    companyAddress: "Coimbatore, Tamil Nadu 641018",
    gstNumber: "33AARCG4501K1Z2",
    products: [
      {
        name: "Stainless Steel Water Bottle",
        category: "Home",
        price: 399,
        stock: 80,
        minOrderQuantity: 2,
        specifications:
          "750 ml, double-wall insulation, leak-resistant lid, BPA-free.",
        image: null,
      },
      {
        name: "Ceramic Coffee Mug Set",
        category: "Home",
        price: 899,
        stock: 36,
        minOrderQuantity: 2,
        specifications: "Set of 4, 350 ml each, microwave-safe glazed ceramic.",
        image: null,
      },
    ],
  },
  {
    name: "ProOffice Mart",
    email: "office@demo.local",
    companyName: "ProOffice Mart India",
    companyAddress: "Guindy, Chennai, Tamil Nadu 600032",
    gstNumber: "33AAPCP8821M1Z8",
    products: [
      {
        name: "A5 Notebook Pack",
        category: "Stationery",
        price: 299,
        stock: 120,
        minOrderQuantity: 5,
        specifications:
          "Pack of 3, 160 ruled pages each, 70 GSM paper, hardcover.",
        image: null,
      },
      {
        name: "A4 Document Storage Box",
        category: "Office",
        price: 499,
        stock: 55,
        minOrderQuantity: 1,
        specifications:
          "Heavy-duty corrugated board, A4 compatible, snap-close lid and label panel.",
        image: null,
      },
      {
        name: "USB-C Fast Charging Cable",
        category: "Electronics",
        price: 249,
        stock: 150,
        minOrderQuantity: 2,
        specifications:
          "1.5 m braided cable, USB-C to USB-C, supports up to 60 W charging.",
        image: null,
      },
    ],
  },
];

async function upsertUser({
  name,
  email,
  password,
  role,
  approved = true,
  companyName = "",
  companyAddress = "",
  gstNumber = "",
}) {
  let user = await User.findOne({ email });
  const hash = await bcrypt.hash(password, 10);
  if (!user) {
    user = await User.create({
      name,
      email,
      password: hash,
      role,
      approved,
      companyName,
      companyAddress,
      gstNumber,
    });
  } else {
    user.name = name;
    user.password = hash;
    user.role = role;
    user.approved = approved;
    user.companyName = companyName;
    user.companyAddress = companyAddress;
    user.gstNumber = gstNumber;
    await user.save();
  }
  return user;
}

async function seedDemoData() {
  if (!process.env.MONGO_URI)
    throw new Error("Set MONGO_URI in backend/.env before seeding.");
  await mongoose.connect(process.env.MONGO_URI);

  await upsertUser({
    name: "Demo Admin",
    email: "admin@demo.local",
    password: passwords.admin,
    role: "ADMIN",
    approved: true,
  });
  await upsertUser({
    name: "Demo Buyer",
    email: "buyer@demo.local",
    password: passwords.buyer,
    role: "BUYER",
    approved: true,
  });

  let productCount = 0;
  for (const seller of sellers) {
    const user = await upsertUser({
      name: seller.name,
      email: seller.email,
      password: passwords.seller,
      role: "SELLER",
      approved: true,
      companyName: seller.companyName,
      companyAddress: seller.companyAddress,
      gstNumber: seller.gstNumber,
    });

    await Product.deleteMany({ seller: user._id });
    await Product.insertMany(
      seller.products.map((product) => ({ ...product, seller: user._id })),
    );
    productCount += seller.products.length;
  }

  console.log(`Demo accounts and ${productCount} products are ready.`);
}

seedDemoData()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
