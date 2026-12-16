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

const sampleBuyers = [
  { name: "Sample Buyer One", email: "samplebuyer1@demo.local" },
  { name: "Sample Buyer Two", email: "samplebuyer2@demo.local" },
  { name: "Sample Buyer Three", email: "samplebuyer3@demo.local" },
  { name: "Sample Buyer Four", email: "samplebuyer4@demo.local" },
];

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
      {
        name: "Bamboo Kitchen Utensil Set",
        category: "Kitchen",
        price: 649,
        stock: 42,
        minOrderQuantity: 2,
        specifications:
          "Set of 6 sustainably sourced bamboo utensils with a food-safe finish.",
        image: null,
      },
      {
        name: "Organic Cotton Apron",
        category: "Kitchen",
        price: 499,
        stock: 38,
        minOrderQuantity: 2,
        specifications:
          "100% organic cotton apron with adjustable neck strap and two pockets.",
        image: null,
      },
      {
        name: "Coconut Coir Plant Pots",
        category: "Garden",
        price: 299,
        stock: 75,
        minOrderQuantity: 5,
        specifications:
          "Set of 6 biodegradable 10 cm seedling pots made from coconut fiber.",
        image: null,
      },
      {
        name: "Recycled Glass Storage Jars",
        category: "Kitchen",
        price: 749,
        stock: 31,
        minOrderQuantity: 2,
        specifications:
          "Set of 3 recycled-glass jars with airtight bamboo lids.",
        image: null,
      },
      {
        name: "Jute Laundry Hamper",
        category: "Storage",
        price: 1199,
        stock: 22,
        minOrderQuantity: 1,
        specifications:
          "Handwoven natural jute hamper with cotton lining and carry handles.",
        image: null,
      },
      {
        name: "Neem Wood Cutting Board",
        category: "Kitchen",
        price: 579,
        stock: 28,
        minOrderQuantity: 1,
        specifications:
          "40 × 25 cm food-grade neem wood board with a juice groove.",
        image: null,
      },
      {
        name: "Hemp Fiber Door Mat",
        category: "Home",
        price: 449,
        stock: 34,
        minOrderQuantity: 2,
        specifications:
          "Natural hemp fiber mat, 60 × 40 cm, with textured non-slip backing.",
        image: null,
      },
      {
        name: "Beeswax Food Wraps",
        category: "Kitchen",
        price: 399,
        stock: 50,
        minOrderQuantity: 3,
        specifications:
          "Set of 3 reusable cotton wraps coated with natural beeswax.",
        image: null,
      },
      {
        name: "Bamboo Toothbrush Family Pack",
        category: "Personal Care",
        price: 249,
        stock: 100,
        minOrderQuantity: 5,
        specifications:
          "Pack of 4 bamboo-handle toothbrushes with soft bristles.",
        image: null,
      },
      {
        name: "Natural Soy Wax Candle",
        category: "Home Decor",
        price: 349,
        stock: 46,
        minOrderQuantity: 2,
        specifications:
          "180 g hand-poured soy wax candle in a reusable glass jar.",
        image: null,
      },
      {
        name: "Organic Cotton Cushion Covers",
        category: "Home Decor",
        price: 599,
        stock: 32,
        minOrderQuantity: 2,
        specifications:
          "Pair of 40 × 40 cm organic cotton covers with concealed zippers.",
        image: null,
      },
      {
        name: "Terracotta Herb Planter Set",
        category: "Garden",
        price: 699,
        stock: 26,
        minOrderQuantity: 1,
        specifications:
          "Set of 3 unglazed terracotta planters with drainage saucers.",
        image: null,
      },
      {
        name: "Recycled Paper Gift Bags",
        category: "Packaging",
        price: 199,
        stock: 140,
        minOrderQuantity: 10,
        specifications:
          "Pack of 10 kraft paper gift bags with twisted paper handles.",
        image: null,
      },
      {
        name: "Organic Cotton Bath Towel",
        category: "Bath",
        price: 799,
        stock: 29,
        minOrderQuantity: 2,
        specifications:
          "70 × 140 cm, 500 GSM organic cotton, soft and highly absorbent.",
        image: null,
      },
      {
        name: "Bamboo Serving Tray",
        category: "Kitchen",
        price: 899,
        stock: 21,
        minOrderQuantity: 1,
        specifications:
          "Natural bamboo tray, 38 × 25 cm, raised edges and sturdy handles.",
        image: null,
      },
      {
        name: "Natural Loofah Dish Scrubbers",
        category: "Cleaning",
        price: 149,
        stock: 110,
        minOrderQuantity: 5,
        specifications:
          "Pack of 3 compostable plant-fiber scrubbers for dishes and cookware.",
        image: null,
      },
      {
        name: "Cork Coaster Set",
        category: "Home Decor",
        price: 229,
        stock: 64,
        minOrderQuantity: 3,
        specifications:
          "Set of 6 natural cork coasters, 10 cm diameter, heat resistant.",
        image: null,
      },
      {
        name: "Recycled Cotton Floor Rug",
        category: "Home Decor",
        price: 1299,
        stock: 17,
        minOrderQuantity: 1,
        specifications:
          "Handwoven 90 × 150 cm rug made from recycled cotton yarn.",
        image: null,
      },
      {
        name: "Stainless Steel Lunch Box",
        category: "Kitchen",
        price: 699,
        stock: 40,
        minOrderQuantity: 2,
        specifications:
          "900 ml food-grade stainless steel lunch box with secure clips.",
        image: null,
      },
      {
        name: "Bamboo Toilet Paper Holder",
        category: "Bath",
        price: 549,
        stock: 24,
        minOrderQuantity: 1,
        specifications:
          "Freestanding bamboo holder with weighted base and spare-roll storage.",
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
  for (const buyer of [
    { name: "Demo Buyer", email: "buyer@demo.local" },
    ...sampleBuyers,
  ]) {
    await upsertUser({
      ...buyer,
      password: passwords.buyer,
      role: "BUYER",
      approved: true,
    });
  }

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

    for (const product of seller.products) {
      await Product.updateOne(
        { seller: user._id, name: product.name },
        { $set: { ...product, seller: user._id } },
        { upsert: true },
      );
    }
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
