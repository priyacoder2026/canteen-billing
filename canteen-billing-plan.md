# Canteen Billing Application — Plan

## Overview

Build a web-based billing application for a college canteen using **React** (frontend), **Node.js/Express** (backend), and **MySQL** (database). The app is a single shared screen used only by canteen staff — no authentication required. It covers the full billing workflow: managing the menu, placing orders, generating bills with 5% GST, recording payments (cash or UPI), and viewing a daily sales report. Receipts are displayed on-screen only.

---

## Architecture

- **Frontend**: React SPA served on a local campus network
- **Backend**: Node.js + Express REST API
- **Database**: MySQL with tables for menu items, orders, order items, and payments
- **No auth layer**: single shared screen, open access on campus network

---

## Sub-Tasks

---

### Sub-Task 1 — Project Scaffolding

**Status**: `[ ] pending`

**Intent**
Set up the monorepo folder structure, initialize both the React frontend and Express backend, and configure the MySQL database connection. This establishes the foundation every other sub-task builds on.

**Expected Outcomes**
- `frontend/` folder bootstrapped with React (Vite or Create React App)
- `backend/` folder initialized with Express, with a working `/health` endpoint
- MySQL database `canteen_db` created and backend connects successfully
- `.env` file pattern established for DB credentials
- Both apps start without errors

**Todo List**
1. Create root project folder with `frontend/` and `backend/` subfolders
2. Initialize React app in `frontend/`
3. Initialize Node.js project in `backend/`, install Express, dotenv, mysql2, cors
4. Create a `.env` file in `backend/` for DB host, port, user, password, and database name
5. Create MySQL database `canteen_db`
6. Write a DB connection module in `backend/src/db.js`
7. Add a `GET /health` route that returns `{ status: "ok" }` to verify connectivity
8. Add a proxy in the React app config so API calls go to the Express server

**Relevant Context**
- No auth middleware needed — keep it simple
- Use `mysql2/promise` for async/await support

---

### Sub-Task 2 — Database Schema

**Status**: `[ ] pending`

**Intent**
Define and create all MySQL tables needed to support the full feature set. Getting the schema right early avoids costly migrations later.

**Expected Outcomes**
- `menu_items` table created
- `orders` table created
- `order_items` table created
- `payments` table created
- All foreign key relationships in place
- A seed script populates a sample set of menu items

**Todo List**
1. Write `backend/src/db/schema.sql` with all four tables:
   - `menu_items` (id, name, category, price, available)
   - `orders` (id, created_at, subtotal, tax, total, status)
   - `order_items` (id, order_id, menu_item_id, name_snapshot, price_snapshot, quantity)
   - `payments` (id, order_id, method, amount, paid_at)
2. Write `backend/src/db/seed.sql` with 8–10 sample menu items across categories (snacks, meals, beverages)
3. Run schema and seed scripts against `canteen_db`
4. Verify tables and seed data via MySQL client

**Relevant Context**
- `order_items` stores a name and price snapshot at the time of order so historical bills remain accurate if menu prices change
- `payments.method` values: `'cash'` or `'upi'`
- `orders.status` values: `'pending'` | `'paid'`

---

### Sub-Task 3 — Menu Management API + UI

**Status**: `[ ] pending`

**Intent**
Allow canteen staff to view, add, edit, and toggle availability of menu items so the menu can be kept up to date without touching the database directly.

**Expected Outcomes**
- REST endpoints: `GET /api/menu`, `POST /api/menu`, `PUT /api/menu/:id`, `DELETE /api/menu/:id`
- React page at `/menu` shows all items in a table
- Staff can add a new item via a form
- Staff can edit price/name/category inline or via modal
- Staff can toggle an item's availability (shows/hides it on the order screen)

**Todo List**
1. Create `backend/src/routes/menu.js` with all four CRUD routes
2. Mount menu router in `backend/src/app.js` at `/api/menu`
3. Create `frontend/src/pages/MenuPage.jsx` with:
   - Table listing all menu items (name, category, price, available toggle)
   - Add Item form (name, category, price fields)
   - Edit modal/inline edit
   - Delete button with confirmation
4. Wire up API calls using `fetch` or `axios`
5. Show success/error feedback on save actions

**Relevant Context**
- Only available items (`available = true`) should appear on the order entry screen
- Category examples: Snacks, Meals, Beverages

---

### Sub-Task 4 — Order Entry UI

**Status**: `[ ] pending`

**Intent**
Give staff a fast, intuitive screen to build a customer's order by selecting menu items and setting quantities, before proceeding to bill generation.

**Expected Outcomes**
- React page at `/order` shows all available menu items grouped by category
- Staff can click items to add them to the current order (cart)
- Quantity can be increased or decreased per item
- Running subtotal is shown at all times
- A "Generate Bill" button is active once at least one item is in the cart

**Todo List**
1. Create `frontend/src/pages/OrderPage.jsx`
2. Fetch available menu items from `GET /api/menu?available=true`
3. Render items as clickable cards grouped by category
4. Maintain a local cart state (map of `menuItemId → { item, quantity }`)
5. Show cart summary panel on the right with item lines and running subtotal
6. Add `+` / `−` quantity controls per cart item
7. Enable "Generate Bill" button when cart is non-empty
8. On "Generate Bill" click, navigate to the bill screen passing cart data

**Relevant Context**
- No order is saved to the DB yet at this stage — the order is only persisted when payment is recorded (Sub-Task 5)
- Cart state lives in React component state or React Context

---

### Sub-Task 5 — Bill Generation, GST, and Payment Recording

**Status**: `[ ] pending`

**Intent**
Display the final bill with itemized lines, 5% GST, and grand total. Let the staff record the payment method (cash or UPI) which saves the order and payment to the database.

**Expected Outcomes**
- Bill screen shows: item name, qty, unit price, line total; subtotal; 5% GST amount; grand total
- Staff selects payment method (Cash / UPI) and clicks "Confirm Payment"
- On confirmation: order and order_items are saved to DB, payment record is saved, order status set to `paid`
- A success receipt view is shown on-screen with order ID and all bill details
- Staff can click "New Order" to return to the order entry screen

**Todo List**
1. Create `backend/src/routes/orders.js` with `POST /api/orders` route that:
   - Accepts cart items and payment method
   - Inserts into `orders`, `order_items`, and `payments` in a single DB transaction
   - Returns the saved order with generated ID
2. Create `frontend/src/pages/BillPage.jsx`:
   - Receive cart data via React Router state or Context
   - Compute subtotal, GST (5%), and grand total
   - Render itemized bill table
   - Show payment method selector (Cash / UPI radio buttons)
   - On "Confirm Payment", POST to `/api/orders`
3. After successful save, render on-screen receipt with order details
4. Add "New Order" button that clears cart and navigates back to `/order`

**Relevant Context**
- GST formula: `tax = subtotal * 0.05`, `total = subtotal + tax`
- Use a DB transaction so a failure rolls back all three inserts together
- Receipt is on-screen only — no PDF or printing needed

---

### Sub-Task 6 — Daily Sales Report

**Status**: `[ ] pending`

**Intent**
Give staff a simple report page showing all paid orders for the current day, with totals, so they can reconcile end-of-day sales.

**Expected Outcomes**
- React page at `/report` shows today's orders in a table
- Each row shows: order ID, time, item count, subtotal, GST, total, payment method
- Summary row at the bottom shows total orders, total revenue, and breakdown by payment method
- Staff can filter by a chosen date using a date picker

**Todo List**
1. Create `backend/src/routes/reports.js` with `GET /api/reports/daily?date=YYYY-MM-DD` route that:
   - Queries all paid orders for the given date
   - Returns order rows joined with payment method
2. Mount reports router in `backend/src/app.js`
3. Create `frontend/src/pages/ReportPage.jsx`:
   - Date picker defaulting to today
   - Fetch and display orders table on date change
   - Summary row for totals and payment method breakdown
4. Add navigation link to `/report` in the app header/nav bar

**Relevant Context**
- Filter on `orders.created_at` date part matching the selected date
- Only include orders with `status = 'paid'`

---

### Sub-Task 7 — Navigation and App Shell

**Status**: `[ ] pending`

**Intent**
Wire all pages together with a simple navigation bar and React Router so staff can move between Menu Management, Order Entry, and Reports.

**Expected Outcomes**
- App has a persistent top nav bar with links: Menu | New Order | Daily Report
- React Router routes defined for `/menu`, `/order`, `/bill`, `/report`
- App defaults to `/order` on load (the most-used screen)
- Basic consistent styling across all pages (clean, readable, no frills)

**Todo List**
1. Install `react-router-dom` in `frontend/`
2. Set up routes in `frontend/src/App.jsx`
3. Create `frontend/src/components/NavBar.jsx` with links to main pages
4. Apply minimal global CSS or a lightweight UI library (e.g., plain CSS or Tailwind) for a clean canteen-appropriate look
5. Make the layout mobile-friendly for tablet use at the canteen counter

**Relevant Context**
- `/bill` route should not appear in the nav (it is reached only from the order flow)
- Keep styling minimal — this is an internal staff tool

---

## Implementation Order

```
Sub-Task 1 → Sub-Task 2 → Sub-Task 3 → Sub-Task 7 → Sub-Task 4 → Sub-Task 5 → Sub-Task 6
```

Each sub-task can be built and tested independently before moving to the next.
