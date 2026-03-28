# 🚀 User Sign-up & DID Number Purchase System (MVP)

A full-stack MVP onboarding flow where users can sign up, verify email via OTP, select a DID (Direct Inward Dialing) number, complete payment via Stripe, and receive a provisioned account with onboarding email.

---

## 📌 Overview

This project demonstrates a complete **end-to-end onboarding system** built with a lightweight, scalable architecture. It is designed to be:

* ✅ Simple (no heavy frontend frameworks)
* 🔄 Easily extensible (swap mocks with real providers)
* 🔐 Secure (secrets handled server-side)
* ⚡ Fast to iterate (in-memory DB + modular services)

---

## 🧱 Tech Stack

### Frontend

* TypeScript + HTML5 + CSS
* Vite (bundler)

### Backend

* Node.js + Express + TypeScript

### Integrations

* 💳 Stripe Checkout (payments)
* 📧 SendGrid (OTP + onboarding emails)
* 📞 Mock DID Provider (pluggable with Twilio/Telnyx later)

### Database

* In-memory store (MVP) → easily replaceable with real DB

---

## 📂 Project Structure

```
User-Signup-Development/
├── package.json
├── tsconfig.json
├── tsconfig.server.json
├── vite.config.ts
├── .env.example
├── .gitignore
├── index.html

├── src/                       # Frontend
│   ├── main.ts
│   ├── router.ts
│   ├── types.ts
│   ├── state/
│   │   └── appStore.ts
│   ├── components/
│   │   ├── SignupForm.ts
│   │   ├── OtpVerification.ts
│   │   ├── DidSelector.ts
│   │   ├── ReservationTimer.ts
│   │   ├── PaymentGateway.ts
│   │   ├── PaymentCallback.ts
│   │   ├── ProvisioningStatus.ts
│   │   └── Notification.ts
│   ├── services/
│   │   ├── apiClient.ts
│   │   ├── authService.ts
│   │   ├── didService.ts
│   │   ├── paymentService.ts
│   │   └── provisioningService.ts
│   └── utils/
│       ├── validator.ts
│       ├── sanitizer.ts
│       ├── timer.ts
│       ├── storage.ts
│       └── errorHandler.ts

├── styles/
│   ├── main.css
│   ├── form.css
│   ├── did-selector.css
│   ├── payment.css
│   └── notification.css

└── server/                    # Backend
    ├── server.ts
    ├── config/
    │   └── env.ts
    ├── routes/
    │   ├── auth.routes.ts
    │   ├── did.routes.ts
    │   ├── payment.routes.ts
    │   └── provisioning.routes.ts
    ├── controllers/
    │   ├── authController.ts
    │   ├── didController.ts
    │   ├── paymentController.ts
    │   └── provisioningController.ts
    ├── middleware/
    │   ├── rateLimiter.ts
    │   └── inputValidator.ts
    ├── mocks/
    │   ├── didData.ts
    │   └── store.ts
    └── services/
        ├── emailService.ts
        └── stripeService.ts
```

---

## 🔄 User Flow

| Step | Component          | Action                 |
| ---- | ------------------ | ---------------------- |
| 1    | SignupForm         | User enters email      |
| 2    | OtpVerification    | Email OTP verification |
| 3    | DidSelector        | Choose DID + reserve   |
| 4    | PaymentGateway     | Redirect to Stripe     |
| 4b   | PaymentCallback    | Handle Stripe return   |
| 5    | ProvisioningStatus | Provision account      |
| 6    | Complete           | Success screen         |

👉 Router enforces guards to prevent skipping steps.

---

## 🔌 API Endpoints

### Auth

```
POST /api/auth/check-email
POST /api/auth/send-otp
POST /api/auth/verify-otp
```

### DID

```
GET  /api/did/available
POST /api/did/reserve
POST /api/did/release
```

### Payment

```
POST /api/payment/create-session
GET  /api/payment/status/:id
POST /api/payment/webhook
```

### Provisioning

```
POST /api/provisioning/complete
```

---

## 🔐 Security Highlights

* Secrets stored only in `.env` (server-side)
* Stripe Checkout prevents exposing keys
* Webhook signature verification enabled
* Rate limiting for OTP (5 attempts / 10 min)
* No sensitive data stored in `sessionStorage`
* Dual validation (client + server)

---

## ⚙️ Setup & Installation

### 1. Clone the repo

```bash
git clone https://github.com/your-username/user-signup-did-system.git
cd user-signup-did-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Fill in:

```
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
SENDGRID_API_KEY=
BASE_URL=http://localhost:5173
```

---

## ▶️ Run the App

```bash
npm run dev
```

* Frontend → [http://localhost:5173](http://localhost:5173)
* Backend → [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testing the Flow

1. Sign up with email
2. Enter OTP (from SendGrid or console in mock mode)
3. Select DID number
4. Complete Stripe test payment
5. Observe provisioning + success screen

### Stripe Webhook (local)

```bash
stripe listen --forward-to localhost:3000/api/payment/webhook
```

---

## 🧠 Key Design Decisions

* **Vanilla TS frontend** → avoids framework overhead
* **Central app store** → predictable state transitions
* **Mock-first backend** → fast MVP iteration
* **Service abstraction** → easy provider swaps (DID, email, payment)

---

## 🔧 Future Improvements

* Replace in-memory DB with PostgreSQL / MongoDB
* Add authentication (JWT / sessions)
* Integrate real DID providers (Twilio, Telnyx)
* Add dashboard for DID management
* Improve UI/UX with component library
* Add automated tests (unit + e2e)

---

## ✅ Verification Checklist

* [ ] Full signup → payment → provisioning flow works
* [ ] Session persists across refresh
* [ ] DID reservation expires correctly
* [ ] Stripe webhook triggers successfully
* [ ] Emails are sent (or logged in mock mode)
* [ ] No secrets exposed in frontend

---

## 📜 License

MIT License

---

## 🤝 Contributing

Pull requests are welcome. For major changes, open an issue first to discuss what you'd like to change.

---

## 💡 Author Notes

This project is designed as a **production-grade MVP blueprint** — clean separation of concerns, scalable architecture, and real-world integrations without unnecessary complexity.

---

