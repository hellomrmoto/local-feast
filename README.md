# LocalFeast 🍽️

A token-based local food marketplace where community cooks sell homemade food with secure, scam-proof transactions.

## Features

- **Role-based accounts**: Vendor (seller) and Buyer (purchaser)
- **Token system**: $1 = 1 token for transaction settlement
- **Secure transactions**: QR code + verification code for fraud prevention
- **Firebase backend**: Authentication, Firestore database, Cloud Storage

## Quick Start

```bash
npm install
npm run dev:app
# Open http://localhost:5173
```

## Pages

- **Landing** (`/`) - Role selection
- **Login** (`/login?role=vendor|buyer`) - Auth with signup/login modes

## Tech Stack

- React 18 + TypeScript
- React Router
- Firebase (Auth, Firestore, Storage)
- Vite

## Environment Setup

Copy `.env.example` to `.env.local` and add your Firebase credentials:

```
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project
...
```

## Next Steps

- [ ] Vendor dashboard (menu management)
- [ ] Buyer home (food browsing)
- [ ] Order management
- [ ] QR code verification system
- [ ] Wallet/token management

---

Built with ❤️ for local communities
