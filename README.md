# Apex Catalog - Product Catalog Management System

A premium, type-safe Product Catalog and Review Management system built with **Next.js 14+ (App Router)**, **Redux Toolkit**, and **Tailwind CSS**. It incorporates role-based route protection via Next.js Middleware, custom react hooks, local filesystem mock DB persistence with in-memory fallbacks for serverless hosts, and a fully polished user interface.

## 🚀 Live Demo & Repository
*   **Vercel Deployment URL**: [https://apex-catalog-management.vercel.app](https://apex-catalog-management.vercel.app)
*   **Repository**: [https://github.com/lcom-downloads/react-exam](https://github.com/lcom-downloads/react-exam)

---

## 🛠️ Tech Stack & Features

*   **Framework**: Next.js 14+ (App Router, dynamic page generation, api endpoints).
*   **Styling**: Tailwind CSS v4 (Harmonious slate color scheme, dark mode accents, smooth hover transitions, premium layouts).
*   **State Management**: Redux Toolkit & React-Redux (Managing catalog inventory list, reviews state, and active filters scope).
*   **Context API**: Storefront preferences (handling currency conversions for USD, EUR, GBP, INR, and grid/list toggles) with automatic `localStorage` persistence.
*   **Database & File I/O**: Local `lib/db.json` database. During serverless production runs (like on Vercel), writes fall back to active memory to prevent read-only filesystem exceptions.
*   **Security & Guard Rails**: Route protection middleware verifying cookie session headers and logging administrative access timestamps.

---

## 📦 Project Directory Layout

```text
/
├── app/                  # Next.js App Router views & layouts
│   ├── admin/            # Administrative pages (Dashboard, Create, Edit)
│   ├── api/              # API Route Handlers (Auth, Products, Reviews)
│   ├── login/            # Admin credentials login screen
│   ├── shop/             # Storefront catalog explorer & details page
│   ├── wishlist/         # Saved items list
│   ├── layout.tsx        # TopNav wrapper and dynamic styles provider
│   └── page.tsx          # Storefront homepage hero & featured products
├── components/           # Reusable UI Components
│   ├── admin/            # Admin-specific client widgets (MeanPriceText)
│   ├── CatalogFiltersPanel.tsx
│   ├── ProductCard.tsx
│   ├── ProductVariantSelector.tsx
│   ├── StarRating.tsx
│   └── VariantFormRow.tsx
├── context/              # Storefront Preferences Context Provider
├── hooks/                # Custom React Hooks (Filters, Stats, Form state)
├── lib/                  # Local Mock Database helpers & seed data
├── store/                # Redux Toolkit configureStore, slices & thunks
└── types/                # Strict TypeScript schema interfaces
```

---

## ⚙️ Local Installation & Development

### 1. Prerequisites
Ensure you have **Node.js (v18+)** and **npm** installed.

### 2. Install Dependencies
Clone the repository and install the packages:
```bash
npm install
```

### 3. Run Development Server
Start the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build Production Bundle
To check compilation type-safety and page optimization:
```bash
npm run build
```

---

## 🔐 Authentication Credentials

To access the administrative Control Center, click **Admin Login** on the header and sign in with the following credentials:
*   **Username**: `admin`
*   **Password**: `admin123`

Logging in sets the `admin_token=true` cookie. Logging out clears the cookie and redirects you back to the storefront home page `/`.

---

## 🌐 API Routes Reference

*   **`POST /api/auth/login`**: Authenticates user and sets session cookie.
*   **`POST /api/auth/logout`**: Destroys the cookie session.
*   **`GET /api/products`**: Returns active, filtered products sorted by `createdAt` descending.
*   **`POST /api/products`**: Creates a product with variant schemas (capitalized unique SKUs).
*   **`GET /api/products/[id]`**: Retrieves details for a specific item.
*   **`PUT /api/products/[id]`**: Updates product specifications and inventory status.
*   **`DELETE /api/products/[id]`**: Removes item and cascade deletes matching reviews.
*   **`GET /api/reviews?productId=X`**: Returns product reviews.
*   **`POST /api/reviews`**: Submits a customer review (requires active product validation).
*   **`DELETE /api/reviews/[id]`**: Cascade deletes review (Admin privilege).
