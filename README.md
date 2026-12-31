# 🌾 Kisan Setu

**Hyperlocal Farmer-to-Market Platform** — *Smart India Hackathon 2026 (Problem Statement: SIH26033)*

Kisan Setu bridges the gap between farmers, consumers, and bulk institutional buyers/exporters by combining AI-powered selling recommendations, live APMC mandi rates, government MSP comparisons, multilingual voice-based crop listing, and a direct farm-to-consumer marketplace.

---

## ✨ Key Features

### 👨‍🌾 Farmer Portal (`/farmer/*`)
- **Farmer Dashboard** — Overview of listings, orders, market signals, and notifications.
- **Smart Sell (AI Profit Advisor)** — Compares selling channels (APMC Mandis, Regional Wholesalers, Bulk Exporters for `>= 1,000 kg`, and Direct Consumer Market for `<= 50 kg`), factors in logistics/transport costs, and highlights potential losses in red when selling price falls below cultivation cost.
- **Multilingual Voice Listing** — Speak crop details naturally in supported Indian languages (Hindi, Marathi, Punjabi, Tamil, Telugu, English) to auto-fill listing forms using NLP standardization.
- **Live Mandi Prices** — State/district APMC mandi rates backed by the `data.gov.in` Agmarknet feed with an offline preloaded cache (`cachedMandiFeed.json`).
- **MSP Prices** — Official Minimum Support Price reference with deficit/surplus comparison indicators.
- **Price Intelligence (ML)** — Forward 5-day crop price forecasts powered by a trained model (`backend/ml/price_prediction_model.json`, trained on 737,393 historical price rows).
- **My Store** — Manage active produce inventory, photos, and orders.
- **Bulk Demand (Confidential Sealed Bidding)** — View institutional/export procurement demands and submit private quotations. Competitor bids are stripped at the API level so farmers can only view their own quotes.
- **Notifications** — Real-time alerts for orders, price movements, and buyer responses.

### 🛒 Consumer Portal (`/consumer/*`)
- **Marketplace & Product Details** — Browse farm-fresh produce listed directly by farmers.
- **Shopping Cart & Checkout** — Add items, adjust quantities, and see total price including delivery cost breakdown.
- **Order Confirmation, History & Tracking** — Track order status end-to-end.
- **Notifications** — Order updates and alerts.

### 🚢 Exporter / Institutional Buyer Portal (`/exporter/*`)
- **Post Bulk Demand** — Broadcast large procurement requirements (crop, grade, quantity, target price, deadline, region).
- **Manage Orders & Bids** — Review all confidential farmer quotations and accept offers.

### 🤖 Setu AI Assistant
- Floating global chatbot widget powered by Google Gemini with an in-memory response cache and local knowledge-base fallback for fast responses.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, React Router 6, Tailwind CSS 3, Lucide React |
| **Backend** | Node.js (ESM), Express 4, CORS, dotenv |
| **AI / ML** | Google Gemini API (Chat & Smart Sell), Custom Price Prediction Model (`price_prediction_model.json`) |
| **Market Data** | `data.gov.in` Agmarknet API + preloaded JSON feed fallback |

---

## 📁 Project Structure

```text
KISAN SETU/
├── backend/
│   ├── controllers/        # API handlers (smartSell, chat, demand, mandi, ml, nlp, etc.)
│   ├── ml/                 # Price model training script & trained JSON model
│   ├── mock/               # Seed/mock data & cachedMandiFeed.json
│   ├── routes/             # Express route definitions
│   ├── index.js            # Backend server entry point (port 5000)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, ChatbotWidget, Modals, etc.
│   │   ├── context/        # Auth, Cart, Location, Toast contexts
│   │   ├── hooks/          # Geolocation & Web Speech recognition hooks
│   │   ├── layouts/        # DashboardLayout
│   │   ├── pages/          # Landing, Farmer, Consumer, Exporter screens
│   │   ├── services/       # API service modules
│   │   ├── utils/          # Translations, locations, formatters
│   │   └── App.jsx         # Client routes
│   ├── vite.config.js      # Vite dev server & /api proxy to port 5000
│   └── package.json
├── .env.example            # Environment variable template
├── .gitignore
├── package.json            # Root helper scripts
└── start.bat               # Windows quick-launch script
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+ (tested with v20.11.1)
- **npm** v9+

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd "<your-repo-name>"
```

### 2. Install dependencies
```bash
npm run install:all
```
Or install manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure environment variables
Copy `.env.example` into `backend/.env` and fill in your own keys:
```env
PORT=5000
DATA_GOV_IN_API_KEY=your_data_gov_in_api_key
AGMARKNET_RESOURCE_ID=9ef84268-d588-465a-a308-a864a43d0070
GEMINI_API_KEY=your_gemini_api_key
```
> **Note:** Never commit your real `.env` file or API keys to GitHub.

### 4. Run the application locally

Start the **Backend** (port `5000`):
```bash
npm run backend
```

In a second terminal, start the **Frontend** (port `5173`):
```bash
npm run frontend
```

On Windows, you can also inspect and run `start.bat` (update the Node path inside `start.bat` if your Node installation is in a different location).

Open the app in your browser:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

### 5. Build for production
```bash
npm run build
```

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/farmer/dashboard` | Farmer dashboard summary data |
| `POST` | `/api/smart-sell/recommend` | AI selling channel & profit comparison |
| `GET` | `/api/mandi` (`/prices`, `/rates`) | Live/cached APMC mandi rates |
| `GET` | `/api/msp` | Government MSP rates |
| `GET` | `/api/ml/prediction`, `/api/ml/predict-price` | ML crop price forecasts |
| `POST` | `/api/nlp/standardize` | Voice transcript to structured listing |
| `GET/POST/DELETE` | `/api/products` | Marketplace product listings |
| `GET/POST` | `/api/orders` | Consumer & farmer orders |
| `GET/POST/DELETE` | `/api/bulk-demands` | Bulk buyer demands (sealed bidding for farmers) |
| `GET` | `/api/demands/responses/:demandId` | Fetch responses for a demand (buyer view) |
| `POST` | `/api/bulk-demands/:demandId/respond` | Submit a farmer's private quotation |
| `POST` | `/api/bulk-demands/accept-offer` | Accept a farmer's quotation |
| `GET/POST` | `/api/notifications` | Fetch & manage notifications |
| `POST` | `/api/chat` | Setu AI chatbot endpoint |

---

## 🧠 Retraining the ML Price Model (Optional)

The repository includes the pre-trained model at `backend/ml/price_prediction_model.json`.
The raw `Agriculture_price_dataset.csv` (~55 MB) is excluded via `.gitignore`. If you place it back in the project root, you can retrain the model with:

```bash
npm --prefix backend run train-ml
```

---

## ⚠️ Prototype Notice

This project uses in-memory persistence and mock seed data alongside live API integrations (Agmarknet & Gemini) for hackathon demonstration purposes. Data created at runtime resets when the backend server restarts.

---

## 📄 License

This project was built for **Smart India Hackathon 2026 (SIH26033)**. Add your preferred license (e.g., MIT) before public distribution.
