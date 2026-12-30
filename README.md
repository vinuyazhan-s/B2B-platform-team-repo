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
- Review buyer sourcing requests and submit itemized pro-forma invoices (approved suppliers)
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
- Post sourcing requests with quantity, delivery destination, Incoterm, and specifications
- Compare supplier pro-forma invoices and choose a supplier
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

## ▶️ How to run locally

### 1. Prerequisites

- Node.js and npm
- A MongoDB Atlas cluster or a local MongoDB instance
- Network access to your MongoDB database

### 2. Configure the backend

Create `backend/.env` if it does not already exist and set:

```env
MONGO_URI=your-mongodb-connection-string
PORT=5000
JWT_SECRET=your-long-random-secret

# Optional image storage
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Optional first-admin values
ADMIN_NAME=vinuyazhanadmin
ADMIN_EMAIL=vinuyazhanadmin
ADMIN_PASSWORD=12345678
```

For MongoDB Atlas, add the computer's public IP address to the Atlas Network Access allowlist. Cloudinary is optional; when it is not configured, uploaded images are stored under `backend/uploads`.

### GSTIN verification setup

The backend verifies seller GSTINs with ClearTax's [GST taxpayer information API](https://docs.cleartax.in/cleartax-docs/gst-api-1/gst-api-reference/taxpayer-information.md). Each developer must obtain a ClearTax auth token and taxable entity ID for their account; these credentials are not committed to Git.

Copy the shared example and add your own credentials:

```bash
cp backend/.env.example backend/.env
```

Set `CLEARTAX_AUTH_TOKEN` and `CLEARTAX_TAXABLE_ENTITY_ID` in `backend/.env`. The token is sent only from the backend using ClearTax's `X-Cleartax-Auth-Token` header. Keep `backend/.env` private and never commit it. The shared example contains placeholders only.

On seller registration, the GSTIN is checked against ClearTax and the taxpayer status, legal/trade names, business type, registered address, registration date, and verification timestamp are saved to MongoDB. The form checks the GSTIN on blur and displays the returned details; registration verifies it again. If credentials are missing or ClearTax is unavailable, the app reports the error and does not create an unverified seller. Only an `Active` GST registration is shown with the GST Verified badge.

### 3. Install dependencies

From the project root:

```bash
npm --prefix backend install
npm --prefix ecommerce-frontend install
```

### 4. Start the backend

to start mongo db in linux (sudo systemctl start mongod
)

In terminal 1:

```bash
cd backend
npm start
```

For automatic restart during backend development:

```bash
cd backend
npm run dev
```

The API is available at `http://localhost:5000`.

### 5. Start the frontend

In terminal 2:

```bash
cd ecommerce-frontend
npm run dev
```

Open the local address printed by Vite, normally `http://localhost:5173`.

### 6. Load demo accounts and products

Run this command from the `backend` directory to create 29 sample products from 4 approved sellers, five buyer accounts, one admin account, two sample pending seller applications with simulated GST results, three sourcing requests with sample supplier invoices, and one open notebook sourcing request for a seller-response demonstration:

```bash
cd backend
npm run seed-demo
```

All demo login credentials are listed in [`DEMO_CREDENTIALS.md`](./DEMO_CREDENTIALS.md).
The sourcing requests are stored in MongoDB and inserted once for the demo buyer, so rerunning the seed does not reset or duplicate requests that have already received buyer activity. To demonstrate the open request, log in as the demo buyer and open **My sourcing requests**, then log in as a seller and submit a pro-forma invoice for the A5 notebook pack request.
The two sample seller applications are also inserted once. Their GSTINs and verification details are fictional demo data; use **Verify with GST provider** on an application to perform a real lookup, which requires the ClearTax credentials above.

### 7. Create the initial admin (optional)

The current backend `.env` may already contain an admin configuration. To create or reset the configured admin account:

```bash
cd backend
npm run create-admin
```

The default credentials are:

- Name/email: `vinuyazhanadmin`
- Password: `12345678`

Change the optional `ADMIN_*` values in `backend/.env` before creating the account.

### 8. Production frontend build

```bash
cd ecommerce-frontend
npm run build
npm run preview
```

### Troubleshooting

- **Backend cannot connect to MongoDB:** verify `MONGO_URI`, database credentials, and MongoDB Atlas IP allowlisting.
- **Frontend cannot reach the API:** confirm the backend is running on port `5000`.
- **Missing Nodemon executable:** run `chmod +x backend/node_modules/.bin/nodemon` and retry `npm run dev`.
- **Port already in use:** stop the existing process or change `PORT` in `backend/.env` and update `src/api/axios.js` accordingly.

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

Buyer can also post a sourcing request for a product, quantity, destination, and specifications. Approved suppliers can submit competing itemized pro-forma invoices; selecting an offer creates a pending order with the chosen invoice for the buyer and supplier.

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
