# FreshCart

FreshCart is a responsive grocery storefront built with React, React Router and Lucide icons, with an Express API and MongoDB persistence.

## Project layout

```text
frontend/
  src/
    assets/
    freshcart/
      components/
      data/
      pages/
      services/
    context/
    layouts/
    pages/
    services/
    styles/
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  server.js
```

The FreshCart screens and shared store live under `frontend/src/freshcart`; global styles live in `frontend/src/styles`. Express route definitions and role checks live in `backend/routes`, and their request handlers live in `backend/controllers`.

## Run the backend

1. Open PowerShell in `backend`.
2. Copy `.env.example` to `.env` if you do not already have a configured `.env`.
3. Set `MONGO_URI` to your MongoDB Atlas or local MongoDB connection string and set a long random `JWT_SECRET`.
4. For Atlas, add your current IP under **Network Access** and confirm the database user and password in the URI.
5. Run:

   ```powershell
   npm install
   npm run dev
   ```

The API listens on port `5001`. It uses the dedicated `freshcart` database regardless of the database path in the URI, so it does not seed grocery records into MongoDB's `sample_mflix` demo database. The default catalog is inserted once per database; later admin edits and deletions are preserved across backend restarts.

### Google sign-in setup

Google sign-in uses Firebase Authentication. In Firebase Console, create or select a project, add a Web app, enable **Authentication > Sign-in method > Google**, and add the development/deployment hostnames under **Authentication > Settings > Authorized domains**. Copy the Web app config into `frontend/.env.local` using the `VITE_FIREBASE_*` keys from `frontend/.env.example`.

For the API, create a Firebase Admin service account and set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` in `backend/.env`. Keep the private key only on the server; never put it in the frontend environment. Install the added dependencies with `npm install` in both `frontend` and `backend`, then restart both servers. Google sign-in creates a FreshCart customer record on first use and links an existing account only when Firebase reports a verified email.

Check `http://localhost:5001/api/health`. A healthy response reports `"database":"connected"`; a `503` response with `"database":"disconnected"` means the API started but MongoDB is not reachable. The backend retries its initial MongoDB connection with increasing delays, and an open storefront checks for recovery every 10 seconds and refreshes its catalog when the connection returns.

## Run the frontend

1. Open a second PowerShell window in `frontend`.
2. Optionally copy `.env.example` to `.env.local` and change `VITE_API_URL` if the backend uses another address.
3. Run:

   ```powershell
   npm install
   npm run dev
   ```

Open the local Vite URL shown in the terminal.

## Included shopping flows

- Ten grocery categories, product search, product detail pages and responsive product cards.
- Cart quantity controls, persisted browser cart, coupons, delivery fee and checkout totals.
- Registration and sign-in use bcrypt password hashes and JWT when MongoDB is connected.
- Password recovery uses expiring one-time tokens and sends through Resend when RESEND_API_KEY, EMAIL_FROM, and FRONTEND_URL are configured. In non-production mode without Resend, the page provides a local development reset link; production requires email delivery configuration.
- Orders support Cash on Delivery and **Demo Online Payment**. Demo online payment records a simulated paid order; it does not charge a card.
- User profile, saved addresses, order history and cancellation.
- Admin and delivery dashboards, with protected API routes for catalog, coupon and order status changes. Admins can assign pre-pickup orders to delivery-role accounts; delivery users only see and update orders assigned to them.
- Bundled catalog fallback keeps browsing available while the API or database is offline. Orders placed in that fallback mode are saved only in the current browser.

## API routes

- Auth includes registration, login, forgot/reset password, profile, and delivery address management.
- `GET/POST/PUT/DELETE /api/products`
- `GET/POST/DELETE /api/categories`
- `GET/PUT/DELETE /api/cart` (JWT required)
- `GET/POST /api/orders`, `GET /api/orders/:id`, order cancellation, assignment (`PATCH /api/orders/:id/assignment`) and status updates
- `GET/POST/DELETE /api/coupons`
- `GET /api/payments/config`; Razorpay test endpoints remain optional, while demo payment is available without a gateway

## Check the frontend

From `frontend`, run `npm run build` and `npm run lint`.

## Check backend request handling

From `backend`, run `npm test`. The built-in Node test suite checks password hashing, JWT creation and verification, role guards, password reset validation, and request validation for cart, products, categories, coupons, orders, and payments. Database-backed integration checks still require a reachable MongoDB instance.

To use the admin or delivery workspace, create an account and assign its role to admin or delivery in the users collection using MongoDB Compass. API routes enforce these roles on the server.
