# Copilot Instructions for Quick Commerce Stub Code

## Big Picture Architecture
- The workspace is split into three main folders:
  - `Applicationserver/`: Node.js Express backend for user, item, and order management. Connects to MongoDB.
  - `Frontend/`: React + Vite frontend for user interaction and order placement.
  - `Orderprocessing/`: Node.js backend for warehouse and hotspot logic, likely for fulfillment and logistics.

## Data Flow & Service Boundaries
- Orders are placed via the frontend, sent to `Applicationserver` (`/api/orders`).
- Warehouses and hotspots are managed in `Orderprocessing`, with MongoDB geospatial queries for nearest location.
- User, item, and order models are in `Applicationserver/models/`. Warehouse and hotspot models are in `Orderprocessing/models/`.

## Developer Workflows
- **Backend:**
  - Start with `node server.js` in `Applicationserver` and `Orderprocessing`.
  - API routes are defined in `Applicationserver/routes/` and `Orderprocessing/routes/`.
  - MongoDB connection uses env var `MONGO_URI` or config file (`config/default.json`).
  - For JWT, generate secrets using: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
- **Frontend:**
  - Start with `npm run dev` in `Frontend`.
  - Uses Vite for fast refresh and HMR.
  - Main entry: `src/main.jsx`, root component: `src/App.jsx`.

## Project-Specific Patterns
- **Order IDs:** Custom format (`ABC-YYYYMMDD-XXX`) generated in `Applicationserver/routes/orders.js`.
- **Geospatial Queries:** Warehouses use GeoJSON `location` field for nearest search in MongoDB.
- **Address Suggestions:** Frontend uses OpenStreetMap Nominatim API for address autocomplete.
- **Payment Field:** Only numeric input for card number in checkout.

## Integration Points
- **API Endpoints:**
  - `/api/items`, `/api/users`, `/api/orders` in `Applicationserver`.
  - `/api/warehouse` and related in `Orderprocessing`.
- **CORS:** Enabled for frontend at `http://localhost:5173`.
- **Frontend-backend communication:** Uses fetch to backend endpoints.

## Conventions & Patterns
- Use Mongoose for MongoDB models.
- Use Express routers for API endpoints.
- Use environment variables for secrets and DB URIs.
- Use Vite for frontend dev/build.

## Key Files & Directories
- `Applicationserver/server.js`: Main backend entry, route mounting.
- `Applicationserver/routes/orders.js`: Order placement, custom order ID logic.
- `Frontend/src/components/Checkout.jsx`: Checkout logic, address, payment, order placement.
- `Orderprocessing/models/Warehouse.js`: Warehouse model, geospatial logic.

---
For unclear workflows or missing conventions, ask the user for clarification or examples.
