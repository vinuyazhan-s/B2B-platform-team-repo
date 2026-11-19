# 🛒 Full-Stack E-Commerce Platform

A complete **role-based e-commerce web application** built using the **MERN stack** with **Admin, Seller, and Buyer dashboards**, real-time cart management, order approval workflow, and an **AI-powered chatbot** for product search and cart actions.

---

## 🚀 Features

### 👤 Authentication & Roles
- JWT-based authentication
- Role-based access control
- Supported roles:
  - **Admin**
  - **Seller**
  - **Buyer**

---

### 🧑‍💼 Admin Dashboard
- View total buyers
- View total sellers
- View active sellers
- Approve seller registration requests
- Monitor overall platform activity

---

### 🏪 Seller Dashboard
- Add new products
- Upload product images
- Set a minimum order quantity for each product
- Update stock using **+ / − buttons**
- Delete products
- View orders placed for their products
- Approve buyer orders
- Create and print EXW or FOB invoices with shipment cost breakdowns
- Automatic stock reduction after order approval

---

### 🛍 Buyer Dashboard
- View all products
- Filter products by:
  - Category
  - Price
- View seller information
- Stock-aware UI (Out of Stock handling)
- Add products to cart
- Update cart quantity
- Remove items from cart
- Checkout and place orders
- Track order status (Pending / Approved)

---

### 🛒 Cart & Orders
- Persistent cart per user
- Quantity updates synced with backend
- Cart item removal
- Order creation from cart
- Seller approval-based order flow
- Automatic stock management

---

### 🤖 AI Chatbot
- Floating chatbot interface
- Product search
- Filter products by price
- Add products to cart via chat
- Prevents adding out-of-stock products
- Toast notifications for user actions

---

## 🧰 Tech Stack

### Frontend
- React (Vite)
- React Router DOM
- Axios
- Context API
- Framer Motion
- React Toastify
- Custom CSS (No Tailwind / Bootstrap)

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer (optional for image uploads)

---

🔐 Application Flow

Seller registers

Seller applications include company name, company address, and a GST number for admin review.

Admin approves seller

Seller adds products

### Initial admin account

Create the first admin account from the backend directory. The default admin name is `vinuyazhanadmin` and the default password is `12345678`. To change either value, set these optional variables in `backend/.env` before running the command:

```env
ADMIN_NAME=vinuyazhanadmin
ADMIN_EMAIL=vinuyazhanadmin
ADMIN_PASSWORD=12345678
```

Then run:

```bash
cd backend
npm run create-admin
```

Run the backend during development with `cd backend && npm run dev`. Nodemon restarts it when backend files change.

Use the **Admin Login** button on the home page with that name and password. From the dashboard, view all buyers and sellers, approve seller registrations, and see order quantities and totals. Sellers can only log in and list products after approval. The normal registration endpoint cannot create admin accounts.

Buyer browses products

Buyer adds items to cart

Buyer places order

Seller approves order

Stock updates automatically

Buyer tracks order status

🧠 Key Learnings

Full-stack MERN development

REST API design

Role-based authorization

MongoDB relationships & population

Defensive UI coding

Cart synchronization

Order lifecycle handling

AI chatbot logic integration

Real-world debugging practices

📈 Future Enhancements

Online payment gateway (Razorpay / Stripe)

Invoice generation (PDF)

Product reviews & ratings

Admin analytics dashboard

Email notifications

Real AI integration (OpenAI / Gemini)

Dark mode support

👨‍💻 Author

Logeshwaran A
Full-Stack Developer
📍 India

⭐ Final Note

This project is resume-ready, placement-ready, and demonstrates real-world full-stack development skills including authentication, authorization, cart management, and AI-powered features.

If you like this project, consider giving it a ⭐ on GitHub!
