# Project Report: B2B E-Commerce Platform

> This report summarizes facts verified in the repository source, package manifests, and README. Configuration values and operational facts not available in those files are marked **[TBD]**. Secret values are intentionally not reproduced.

## 1. Executive Summary & Problem Statement

The repository contains a role-based e-commerce web application with Admin, Seller, and Buyer experiences. Its implemented workflows include seller registration and approval, product listings and stock management, buyer carts and orders, seller order approval, order messaging, and EXW/FOB commercial invoices. The README describes the product as a MERN-stack e-commerce platform and documents a shopping assistant for product lookup and cart actions.

**Problem statement:** The repository does not contain a separate, explicit business problem statement or requirements document. **[TBD]**

**Observed scope:** This is a web application split into a React/Vite frontend and an Express/Mongoose backend. The backend persists users, products, carts, orders, and order messages in MongoDB. The frontend calls the backend over HTTP.

## 2. Tech Stack, Dependencies, and Folder Structure

### Technology stack

| Area                   | Verified technologies                                                                                                                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend               | React 19, Vite 7, React Router, Axios, Framer Motion, React Toastify                                                                                                                                             |
| Backend                | Node.js, CommonJS, Express 5, Mongoose, MongoDB                                                                                                                                                                  |
| Authentication         | JWT (`jsonwebtoken`); `bcryptjs` is included in backend dependencies                                                                                                                                             |
| Product image handling | Multer; Cloudinary and `multer-storage-cloudinary` are included. The README documents local `backend/uploads` storage as a fallback.                                                                             |
| Styling                | CSS files under `ecommerce-frontend/src`; the README describes custom CSS and says the UI does not use Tailwind or Bootstrap. Tailwind-related packages are nevertheless listed among frontend dev dependencies. |
| External service       | Currency conversion code calls ExchangeRatesAPI and reads `EXCHANGE_RATES_API_KEY`.                                                                                                                              |

Backend runtime dependencies are declared in [backend/package.json](backend/package.json): `bcryptjs`, `cloudinary`, `cors`, `dotenv`, `express`, `jsonwebtoken`, `mongoose`, `multer`, and `multer-storage-cloudinary`. `nodemon` is a backend dev dependency.

Frontend runtime dependencies are declared in [ecommerce-frontend/package.json](ecommerce-frontend/package.json): `axios`, `framer-motion`, `react`, `react-dom`, `react-router-dom`, and `react-toastify`. Its dev dependencies include Vite, the React Vite plugin, ESLint and plugins, Tailwind-related packages, and React type packages.

### Repository layout

```text
B2B-platform-team-repo/
├── README.md
├── DEMO_CREDENTIALS.md
├── package-lock.json
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── config/          # database and Cloudinary setup modules
│   ├── controllers/     # auth, admin, buyer, cart, chatbot, message, order, product
│   ├── middleware/      # JWT auth, role checks, image upload
│   ├── models/          # User, Product, Cart, Order, Message
│   ├── routes/          # Express route modules
│   ├── scripts/         # admin creation and demo/sample data scripts
│   └── uploads/         # local product image storage path
└── ecommerce-frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── api/         # Axios client
        ├── assets/
        ├── components/  # Navbar, ProductCard, ProtectedRoute, ChatBot, OrderMessages
        ├── context/     # AuthContext and CartContext
        ├── pages/       # Admin, Buyer, Seller, login, registration, product and checkout views
        └── styles/      # application and chatbot CSS
```

The repository root contains a lockfile but no root `package.json`; backend and frontend have their own manifests. A backend `.env` file is present, but its values are not included in this report.

## 3. Architecture, Key Modules, and Data Flow

### Data flow diagram

The diagram shows the primary request path and the supporting persistence and external-service paths. JWT is sent with authenticated API requests; the backend middleware validates it and applies role checks on protected routes.

```mermaid
flowchart LR
    subgraph Client[Browser]
        U[Admin / Seller / Buyer]
        UI[React app<br/>Vite pages and components]
        AUTH[AuthContext<br/>token in local storage]
        AX[Axios API client]
        U --> UI
        UI <--> AUTH
        UI --> AX
    end

    subgraph Server[Express backend]
        API[REST API routes]
        JWT[JWT authentication<br/>and role middleware]
        CTRL[Controllers<br/>business logic]
        MODELS[Mongoose models]
        UPLOAD[Multer image upload]
        API --> JWT --> CTRL --> MODELS
        CTRL --> UPLOAD
    end

    DB[(MongoDB<br/>users, products, carts,<br/>orders, messages)]
    IMG[Product image storage<br/>Cloudinary or local uploads]
    FX[ExchangeRatesAPI]

    AX -->|HTTP requests<br/>Bearer token when signed in| API
    MODELS <--> DB
    UPLOAD --> IMG
    CTRL -->|seller currency conversion| FX
    API -->|JSON responses| AX
    IMG -. image URL/reference .-> MODELS
```

For checkout, the API reads the buyer's cart and product records, creates a pending order per seller, then clears the cart. Seller approval updates the order and product stock in MongoDB. The frontend later fetches order status and invoice data through the same API path.

### Backend architecture

[backend/server.js](backend/server.js) creates the Express application, enables CORS and JSON request parsing, serves `/uploads`, mounts API route modules under `/api`, connects to MongoDB, and listens on `PORT` (default `5000`). Route handlers call controllers, which use Mongoose models. JWT middleware verifies bearer tokens; role middleware restricts selected routes by role.

The mounted route groups are:

| Prefix          | Responsibility                                                                    |
| --------------- | --------------------------------------------------------------------------------- |
| `/api/auth`     | Registration, login, current-user lookup, admin password change                   |
| `/api/products` | Public product listing and seller product create/list/update/delete               |
| `/api/cart`     | Authenticated cart read, add, quantity update, and removal                        |
| `/api/order`    | Buyer order creation/history and seller order listing, invoice save, and approval |
| `/api/admin`    | Seller approval, user/order listings, and admin statistics                        |
| `/api/messages` | Buyer/seller messages associated with orders                                      |
| `/api/currency` | Seller-only currency conversion                                                   |

`backend/routes/buyer.routes.js` and `backend/routes/chatbot.routes.js` exist in the source tree, but [backend/server.js](backend/server.js) does not mount them. The mounted buyer order flow is implemented under `/api/order`.

### Data model

The Mongoose models in [backend/models](backend/models) represent:

- `User`: name, email, password, role (`ADMIN`, `SELLER`, or `BUYER`), seller company fields, GST number, approval flag, and timestamps.
- `Product`: name, price, stock, category, specifications, minimum order quantity, image reference, seller reference, and timestamps.
- `Cart`: one user reference and a list of product/quantity entries.
- `Order`: buyer and seller references, item snapshots (name, quantity, price, product reference), total amount, address/mobile, status, optional invoice, and timestamps.
- `Message`: order and sender references, sender role, message body, and timestamps.
- `Rfq`: requester reference, product category, target quantity, EXW/FOB incoterm, notes, and timestamps.

### Chen ER diagram

![Chen ER diagram of the B2B platform data model](docs/chen-er-diagram.svg)

[Open the full-size SVG diagram](docs/chen-er-diagram.svg) to zoom in on the attributes and relationship labels.

The diagram expands the model list above with all persisted attributes and relationship cardinalities. **PK** denotes the Mongoose-generated `_id`; **FK** denotes an ObjectId reference to another model (logical relationship, not a MongoDB-enforced foreign-key constraint); **UQ** denotes a uniqueness constraint. `CartItem` and `OrderItem` are embedded subdocuments, not separate collections. Their `_id` values are generated by Mongoose by default. `OrderItem.product` is optional in the schema, while `CartItem.product` is required. Mongoose timestamps add `createdAt` and `updatedAt` to timestamp-enabled models.

### Database table design

MongoDB stores these records as collections rather than relational tables. This table-style schema lists the persisted fields; **PK** is the document `_id`, and **ref** is an ObjectId reference to another collection.

| Collection | Fields and types | Keys, rules, and purpose |
| --- | --- | --- |
| `User` | `name`: String; `email`: String; `password`: String; `companyName`, `companyAddress`, `gstNumber`: String; `role`: String; `approved`, `premiumFeatured`: Boolean; `createdAt`, `updatedAt`: Date | `_id` PK; `email` required and unique; name and password required; role enum `ADMIN`/`SELLER`/`BUYER` (default `BUYER`). Company fields default to empty string; flags default false. |
| `Product` | `name`, `category`, `specifications`, `image`: String; `price`, `stock`, `minOrderQuantity`: Number; `seller`: ObjectId | `_id` PK; `seller` required, ref `User`; minimum quantity defaults to 1 (minimum 1); specifications default empty. Timestamps enabled. |
| `Cart` | `user`: ObjectId; `items[]`: embedded `{ product: ObjectId, quantity: Number }` | `_id` PK; `user` required, unique, ref `User` (one cart per user); each product required, ref `Product`; quantity required, minimum 1. Timestamps enabled. |
| `Order` | `buyer`, `seller`: ObjectId; `items[]`: embedded `{ product: ObjectId, name: String, quantity: Number, price: Number }`; `totalAmount`: Number; `invoice`: embedded object; `address`, `mobile`: String; `status`: String | `_id` PK; buyer and seller required, ref `User`; item product ref `Product` is optional; status enum `PENDING`/`APPROVED`/`REJECTED` (default `PENDING`). Invoice holds EXW/FOB term, named place, charges, invoice total/number, and generated date. Timestamps enabled. |
| `Message` | `order`, `sender`: ObjectId; `senderRole`, `body`: String; timestamps | `_id` PK; order required, indexed, ref `Order`; sender required, ref `User`; sender role required enum `BUYER`/`SELLER`; body required, max 2,000 chars. |
| `Rfq` | `requester`: ObjectId; `productCategory`, `incoterm`, `notes`: String; `targetQuantity`: Number; timestamps | `_id` PK; requester required, indexed, ref `User`; category required, max 160 chars; quantity required, minimum 1; incoterm required enum `EXW`/`FOB`; notes default empty, max 2,000 chars. |

`Cart.items`, `Order.items`, and `Order.invoice` are embedded in their parent documents, not stored as separate collections. ObjectId references are application-level relationships, not relational foreign-key constraints.

### Main order and invoice flow

1. A buyer uses the frontend product/cart pages, which call the backend API. Checkout sends delivery address and mobile data to the order API.
2. The backend loads the buyer's cart, checks product availability and minimum-order/stock bounds, groups items by seller, and creates a pending order for each seller. Item prices and names are copied into order items; the cart is cleared after order creation.
3. A seller views their orders and can save an EXW or FOB invoice. The backend calculates the invoice from the order goods total plus applicable seller-side charges. Freight and insurance values are stored separately and excluded from the seller invoice total.
4. A seller can approve an order. The order controller checks product ownership and stock, reduces stock, and marks the order approved.
5. Buyers can view order status and seller invoices. The buyer order page refreshes its order data every 15 seconds. Seller and buyer pages provide browser print actions for invoices.

### Frontend architecture

[ecommerce-frontend/src/main.jsx](ecommerce-frontend/src/main.jsx) mounts the app inside `BrowserRouter` and `AuthProvider`. [ecommerce-frontend/src/App.jsx](ecommerce-frontend/src/App.jsx) declares public routes and role-protected Admin, Seller, and Buyer routes. `AuthContext` stores the token and role in browser local storage. [ecommerce-frontend/src/api/axios.js](ecommerce-frontend/src/api/axios.js) sets the API base URL to `http://localhost:5000/api` and adds the stored token as a bearer header when available.

The frontend contains dashboard, product management, cart, checkout, order, login, and registration pages. It also contains shared navigation, product card, protected-route, chatbot, and order-message components. `CartContext` exists, but `main.jsx` does not wrap the application with its provider; cart-related pages/components call the API client directly.

The README calls the chatbot AI-powered. The current frontend `ChatBot.jsx` instead loads products and handles fixed text patterns locally (show products, price filtering, search, and add-to-cart). It does not call an AI model. The separate backend chatbot route/controller is present but is not mounted by the server.

### Home page and navigation presentation

The landing page presents the marketplace under the **TradeBridge B2B** brand. Its responsive hero uses a two-column layout within a 1,200 px maximum content width: the main column contains introductory copy and a product search field, while the second column contains a request-for-quotation (RFQ) callout. The search submits its text as a `search` query parameter to `/products`; the products page filters the loaded product list against product name, category, and specifications. The RFQ call to action opens the RFQ flow for signed-in users and sends signed-out users to login.

Three static figures appear below the search field: **500+ products listed**, **120+ trusted suppliers**, and **24/7 trade support**. These are display copy in the frontend and are not calculated from live marketplace data. Trade category pills navigate to `/products?category=...`; the products page initializes its category filter from that query parameter. The landing page ends with a compact footer, and the shared navbar uses the TradeBridge B2B name.

## 4. Setup, Configuration, and Running Instructions

The following local workflow is documented by [README.md](README.md). It requires Node.js/npm and a reachable local MongoDB or MongoDB Atlas database.

1. Install the two packages from the repository root:
   - `npm --prefix backend install`
   - `npm --prefix ecommerce-frontend install`
2. Create/configure `backend/.env` before starting the API.
3. Start the backend from `backend/` with `npm start`; for development, use `npm run dev`. The server defaults to port `5000`.
4. Start the frontend from `ecommerce-frontend/` with `npm run dev`; use the local URL printed by Vite (the README says this is normally `http://localhost:5173`).
5. Optionally, from `backend/`, run `npm run seed-demo` to load the demo data described in the README. Demo login details are kept in [DEMO_CREDENTIALS.md](DEMO_CREDENTIALS.md).
6. The README documents `npm run create-admin` for creating the configured initial admin account.
7. For a frontend production build/preview, run `npm run build` and `npm run preview` from `ecommerce-frontend/`.

### Configuration variables

| Variable                                                               | Use verified in source/docs                                                                                                                         |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MONGO_URI`                                                            | MongoDB connection string used by the server and seed script. Actual value: **[TBD]**.                                                              |
| `JWT_SECRET`                                                           | Secret used to sign/verify authentication tokens. Actual value: **[TBD]**.                                                                          |
| `PORT`                                                                 | Backend listener port; defaults to `5000` when unset.                                                                                               |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional Cloudinary configuration for image storage; actual values/configuration: **[TBD]**.                                                        |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`                          | Optional initial-admin script settings; actual configured values: **[TBD]**.                                                                        |
| `SEED_SELLER_EMAIL`, `SEED_SELLER_PASSWORD`                            | Settings read by the sample-seller seed script; actual configured values: **[TBD]**.                                                                |
| `EXCHANGE_RATES_API_KEY`                                               | Required by the currency conversion endpoint; when absent, the endpoint responds that conversion is not configured. Provisioning status: **[TBD]**. |

The frontend API URL is hard-coded to localhost in `src/api/axios.js`; a production API URL or frontend environment-based override is **[TBD]**. README troubleshooting also calls out MongoDB Atlas IP allowlisting and keeping the frontend API URL aligned with the backend port.

## 5. Testing, Limitations, and Future Work

### Testing

- Neither backend nor frontend `package.json` declares a test script or test framework.
- No files matching common `*.test.*` or `*.spec.*` naming patterns were found in the repository scan.
- CI configuration and automated test execution status: **[TBD]**.
- Available frontend checks in the manifest are `npm run build` and `npm run lint`; no test command is defined.

### Verified limitations and operational gaps

- The API base URL is fixed to localhost, so deployment-specific frontend configuration is **[TBD]**.
- The backend begins listening outside the MongoDB connection promise; a connection failure is logged, but the listener is still started by the source code.
- Currency conversion depends on `EXCHANGE_RATES_API_KEY` and the external ExchangeRatesAPI service.
- The frontend chatbot uses local text-pattern handling rather than a model-backed AI integration; the backend chatbot route is not mounted.
- `Order` supports a `REJECTED` status in its schema, but the mounted order routes and seller order page inspected here provide no rejection action.
- No payment provider integration appears in the inspected checkout flow or backend order routes. Orders are placed directly from the cart.
- Runtime database contents, external API key availability, production deployment configuration, and production readiness are **[TBD]**.

### Future work documented by the README

The README lists these as future enhancements: online payment gateway integration, PDF invoice generation, product reviews and ratings, admin analytics dashboard, email notifications, real AI integration (OpenAI/Gemini), and dark mode.
