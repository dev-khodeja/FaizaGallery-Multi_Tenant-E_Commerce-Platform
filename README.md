# FaizaGallery E-Commerce Platform

## Objective

FaizaGallery is a multi-tenant e-commerce storefront and store-management platform. Customers can browse products, manage a cart, place and track orders, and request exchanges. Store administrators can manage products, categories, orders, campaigns, storefront content, and customer messages.

The project has a React storefront and an Express API backed by MongoDB. Organizations are isolated by tenant and can be resolved using a configured hostname or an organization slug.

## Dataset

This is an application, not a data-analysis project, so it does not include a fixed research dataset or precomputed business metrics. The application reads and writes live store data in MongoDB.

The optional demo catalog is defined in `server/seed/seedData.js`:

| Source | Sample size | Contents |
| --- | ---: | --- |
| `server/seed/seedData.js` | 5 categories, 20 products | Four example products per category: Women's Wear, Men's Wear, Modest Wear, Kidswear, and Fashion Accessories |

The demo records include category name, description, and image; product name, description, price, brand, stock, and image. MongoDB product records also include organization, category, rating, review count, active status, and timestamps. Categories, products, users, organizations, orders, campaigns, exchanges, contact messages, and storefront sections are stored as MongoDB documents. Their actual sample size depends on the database and store.

Demo products are only populated when `SEED_DEMO=true`. By default, startup removes built-in placeholder-image demo products rather than replacing a store's live catalog.

## Method

The frontend is a single-page React application built with Vite, React Router, and Tailwind CSS. It calls the REST API using Axios. The API is an Express application using Mongoose models and MongoDB. Tenant middleware scopes storefront and admin data to an organization; authentication uses JWTs in cookies. The server also configures CORS, Helmet, request sanitization, rate limits, and upload handling.

## Results

The seeded demo catalog contains the following example inventory when demo seeding is enabled:

| Category | Example products |
| --- | ---: |
| Women's Wear | 4 |
| Men's Wear | 4 |
| Modest Wear | 4 |
| Kidswear | 4 |
| Fashion Accessories | 4 |
| **Total** | **20** |

These are seed-data counts, not live inventory or sales results. The application does not ship with measured sales, conversion, or order analytics.

## Conclusion

This project provides the core customer shopping flow and organization-scoped tools for managing an online store. A MongoDB database and environment-specific credentials are required to run it. Use the optional seed catalog for local demonstration; do not enable demo seeding against a production store.

## How to Run

### Requirements

- Node.js 20 or newer and npm
- A running MongoDB instance or MongoDB connection URI

### Configure the API

Create `server/.env` with the required settings:

```env
MONGO_URI=replace-with-your-mongodb-connection-uri
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=replace-with-your-frontend-url
ADMIN_EMAIL=replace-with-your-admin-email
ADMIN_PASSWORD=replace-with-a-strong-password
PORT=5000
DEFAULT_ORG_SLUG=bag-shop
```

Replace the placeholder values with your MongoDB connection URI, a long random JWT secret, your frontend URL, and the admin email and password. `ADMIN_PASSWORD` must satisfy the application's password-strength validation. Keep real credentials private and do not commit `.env` files. `CLIENT_URL` can contain a comma-separated list of allowed frontend origins. In production, use a JWT secret of at least 32 characters and set the correct frontend origin. `PORT` and `DEFAULT_ORG_SLUG` can be left at their defaults or changed to match your setup.

To load the example products and categories in a development database, optionally add:

```env
SEED_DEMO=true
```

The server creates or updates the initial organization admin during startup. `ADMIN_EMAIL` defaults to `admin@faiza.com`; an `ADMIN_PASSWORD` is required when creating the initial admin and must be set if the legacy seeded admin password is still active. The server exposes a health endpoint at `http://localhost:5000/api/health`.

Email delivery is optional for local startup. Configure `EMAIL_USER` and `EMAIL_PASS` to enable password-recovery and other email notifications. By default, the server uses Gmail; for another SMTP provider, set `EMAIL_HOST` and optionally `EMAIL_PORT` (defaults to `465`) and `EMAIL_SECURE` (defaults to `true` on port 465). `EMAIL_SERVICE` selects a Nodemailer service when `EMAIL_HOST` is not set, and `EMAIL_FROM` can override the sender address.

### Install and start

Open separate terminals from the project root:

```powershell
cd server
npm ci
npm run dev
```

```powershell
cd client
npm ci
npm run dev
```

Open the Vite URL shown in the client terminal (normally `http://localhost:5173`). The development frontend uses `http://localhost:5000/api` by default. To use another API URL, set `VITE_API_URL` in `client/.env`, for example:

```env
VITE_API_URL=http://localhost:5000/api
```

Useful commands:

| Directory | Command | Purpose |
| --- | --- | --- |
| `client` | `npm run build` | Build the production frontend |
| `client` | `npm run preview` | Preview the production frontend build |
| `client` | `npm run lint` | Run ESLint |
| `server` | `npm start` | Start the API without the development watcher |
| `server` | `npm run seed` | Connect to MongoDB and run the seed setup |

The `server` seed command also requires the server environment variables and a reachable MongoDB database.
