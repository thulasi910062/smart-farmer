# SMART FARMER

**Farm Smart. Trade Direct. Build Trust.**

An AI-powered agricultural platform built with **React, TypeScript, Vite, Tailwind CSS, Lucide React, Express, Gemini API**, and designed for **Firebase** (Authentication, Phone OTP, Cloud Firestore, Storage, Security Rules) with **GitHub** source management and **Vercel** deployment.

---

## Features Built in This Project

- **Bilingual Experience (English & Telugu)** with expandable support for Hindi, Tamil, and Kannada in the voice assistant.
- **Role-Based Portals**: Separate Registration, Login, and full Dashboards for **Farmer**, **Buyer**, and **Administrator**.
- **20-Stage AI Farming Guide**: End-to-end cultivation roadmap from Land Preparation to Selling Guidance, plus personalized AI recommendations via Gemini.
- **AI Crop & Seed Recommendations**: Powered by server-side Gemini (`@google/genai` Interactions API) with cautious non-guaranteed estimates.
- **AI Crop Disease Detection**: Upload or capture a crop leaf photo on mobile/desktop for real Gemini multimodal image analysis.
- **Live Weather Advisory**: Real 7-day agricultural forecast and rain alerts powered by Open-Meteo API.
- **Multilingual Voice Assistant**: Speech-to-text, Gemini answers, read-aloud text-to-speech, and explicit confirmation guards for payments, agreements, or cancellations.
- **Direct Farmer-to-Buyer Marketplace**: Search, filter, upcoming harvests, masked private contact info, purchase offers, and a **Fair-Price Comparison Calculator**.
- **Video Calls & Digital Purchase Agreements**: WebRTC local camera/mic preview, crop photo sharing, versioned agreement acceptances, downloadable copies, and audit trails.
- **Admin Oversight Console**: User/farmer/buyer verification, listing moderation, order/agreement monitoring, and dispute management.

> **Important Honesty Notice**:
> - In the initial preview before Firebase is connected, user accounts, listings, offers, agreements, and expenses run in **local browser preview state** with clearly labeled **Demo Data**. No fake market prices or fake payments are presented as live.
> - **Disease Detection, Crop/Seed Recommendations, Personalized Guide, and Voice Assistant** call real server-side Gemini endpoints when `GEMINI_API_KEY` is configured.
> - **Weather** uses the real **Open-Meteo** API.
> - **Firebase Auth / Phone OTP / Cloud Firestore / Storage** require connecting your Firebase project (see steps below).
> - **Payments & Legal Agreements**: Do not collect UPI PINs or card details directly. Integrate a compliant payment provider (e.g. Razorpay Route / Stripe Connect) via server webhooks, and seek legal review before treating digital agreements as legally binding e-signatures.

---

## Project Folder Structure

```text
smart-farmer/
├── server.ts                    # Express server + Gemini API routes + Open-Meteo weather proxy
├── vercel.json                  # Vercel SPA & build configuration
├── firebase.json                # Firebase rules config
├── firestore.rules.template     # Cloud Firestore security rules (all 24 collections)
├── storage.rules.template       # Firebase Storage security rules
├── .env.example                 # Safe placeholder environment variables
├── .gitignore                   # Blocks secrets, .env, node_modules, dist
├── index.html                   # App entry HTML & Google Fonts (including Telugu)
└── src/
    ├── main.tsx                 # React entry point
    ├── App.tsx                  # Page routing & global layout
    ├── index.css                # Tailwind v4 design tokens & theme
    ├── types/index.ts           # Shared TypeScript interfaces
    ├── i18n/translations.ts     # English & Telugu translations
    ├── data/
    │   ├── farmingGuideStages.ts # 20-stage cultivation guide (EN + TE)
    │   ├── indiaLocations.ts    # Indian districts with real lat/lon
    │   └── sampleData.ts        # Clearly labeled Demo Data for preview
    ├── services/aiService.ts    # Client calls to /api/ai/* and /api/weather
    ├── context/AppContext.tsx   # Global state, role session, marketplace & agreements
    ├── components/              # Navbar, Footer, SafeImage, VoiceAssistant, VideoCall, AgreementModal
    └── pages/                   # Home, Auth, FarmingGuide, Marketplace, Farmer/Buyer/Admin Dashboards
```

---

## Beginner-Friendly GitHub Workflow (Windows — No VS Code Required)

You can manage the entire `smart-farmer` project directly in your web browser on GitHub.

### 1. Create the Repository on GitHub
1. Open [https://github.com](https://github.com) and sign in (or create a free account).
2. Click the **+** icon at top-right → **New repository**.
3. Repository name: **`smart-farmer`**
4. Visibility: **Private** (recommended while building) or **Public**.
5. Click **Create repository**.

### 2. Upload / Sync Your Code
- If you are in Google AI Studio, use the **Sync to GitHub** / **GitHub** action button to push this project directly to your `smart-farmer` repository.
- **Manual upload option (Windows)**: Download the project ZIP, right-click → **Extract All**, open your `smart-farmer` repo on GitHub → click **uploading an existing file** → drag in all project files (never drag `.env` or any private key file!) → click **Commit changes**.

### 3. Editing Files Directly on GitHub (No VS Code Needed)
1. Open your `smart-farmer` repository on GitHub.
2. Click any file (for example `src/i18n/translations.ts` or `README.md`).
3. Click the **pencil icon** (Edit this file).
4. Make your change.
5. Scroll down to **Commit changes**, write a short description (example: `"Update Telugu homepage greeting"`), choose **Commit directly to the `main` branch** (or create a new branch for a preview), and click **Commit changes**.
6. Every push to `main` automatically updates your live Vercel site!

### 4. Never Upload Secrets
The included `.gitignore` automatically blocks `.env`, `.env.local`, `serviceAccountKey.json`, and private keys. Always verify before uploading manually that no API keys or passwords are included.

---

## Deploying to Vercel

1. Go to [https://vercel.com](https://vercel.com) and click **Sign Up → Continue with GitHub**.
2. Click **Add New → Project**.
3. Select your **`smart-farmer`** repository and click **Import**.
4. Confirm settings (auto-detected from `vercel.json`):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Open **Environment Variables** and add:
   - `GEMINI_API_KEY` (only if deploying API routes / serverless functions)
   - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
6. Click **Deploy**.
7. Vercel gives you a public HTTPS URL.
   - Pushing to **`main`** triggers **automatic production deployment**.
   - Pushing to any other branch creates an automatic **Preview Deployment**.

> **Note on `/api/ai/*` routes on Vercel**: The current `server.ts` runs Express + Vite on a single Node server (ideal for Cloud Run / AI Studio / Render / Railway). For Vercel Serverless Functions hosting, place each Express handler inside a `api/` folder (e.g., `api/ai/crop-recommendation.ts`).

---

## Setting Up Firebase

1. Visit [https://console.firebase.google.com](https://console.firebase.google.com) and create a project named **Smart Farmer**.
2. Enable **Authentication → Sign-in method → Phone** (for OTP login) and **Google** if desired.
3. Add your Vercel domain under **Authentication → Settings → Authorized domains**.
4. Create **Cloud Firestore Database** in production mode.
5. Enable **Firebase Storage**.
6. Rename `firestore.rules.template` → `firestore.rules` and `storage.rules.template` → `storage.rules`, review them carefully, and deploy them.

### Firestore Collections Planned
`users`, `phoneRegistry`, `farmerProfiles`, `buyerProfiles`, `lands`, `farmMedia`, `crops`, `soilReports`, `farmingGuides`, `farmingTasks`, `cropHealth`, `marketPrices`, `cropListings`, `buyerRequirements`, `buyerOffers`, `videoCalls`, `purchaseRequests`, `agreements`, `agreementAcceptances`, `payments`, `orders`, `cancellations`, `disputes`, `voiceInteractions`, `notifications`, `reviews`.

---

## Running Locally on Windows (Optional)

```powershell
# 1. Install Node.js LTS from https://nodejs.org
# 2. Install project packages
npm install

# 3. Copy .env.example to .env and add your GEMINI_API_KEY
copy .env.example .env

# 4. Start the development server
npm run dev
```
Open `http://localhost:3000` in your browser.
