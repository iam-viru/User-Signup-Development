# CLAUDE.md

## Project Overview

This project is a **User Sign-up and DID Number Purchase System** built using:

* TypeScript
* JavaScript
* HTML5
* CSS
* API integrations

The goal is to create a seamless onboarding flow where users can:

1. Sign up with email verification
2. Select and reserve a DID number
3. Complete payment via Stripe or PayPal
4. Automatically create their account and assign the purchased number
5. Receive onboarding email with login instructions

---

## Core Features to Implement

### 1. User Sign-Up with Email Verification

* Build a responsive sign-up form using HTML5 + CSS
* Capture:

  * Name
  * Email
  * Password
* Implement **real-time email verification**:

  * Send OTP or verification link via API
  * Validate before proceeding
* Prevent duplicate email registrations

---

### 2. DID Number Selection & Reservation

* Fetch available DID numbers from backend API
* Display numbers in a clean UI list/grid
* Allow user to:

  * Search/filter numbers
  * Select a number
* Implement **temporary reservation system**:

  * Reserve selected DID for a limited time (e.g., 5–10 minutes)
  * Release if payment not completed

---

### 3. Payment Integration (Stripe / PayPal)

* Integrate payment gateway:

  * Prefer Stripe Checkout (fallback PayPal if needed)
* Pass metadata:

  * user_email
  * selected_did
  * session_id
* Handle:

  * Success callback
  * Failure/cancel flow
* Ensure frontend does NOT expose secret keys

---

### 4. Backend API Integration

After successful payment:

* Call backend APIs to:

  1. Create user account
  2. Assign/purchase DID number
  3. Store transaction details

* Use REST APIs with proper error handling:

  * Retry logic for critical operations
  * Show user-friendly errors

---

### 5. Onboarding Email

* Trigger onboarding email via backend:

  * Welcome message
  * Login URL
  * Credentials or password setup link
* Ensure email is sent only after successful payment + provisioning

---

## Technical Guidelines

### Frontend

* Use TypeScript for all logic
* Use modular structure:

  * components/
  * services/
  * utils/
* Avoid inline scripts
* Follow clean UI/UX practices

### API Handling

* Centralize API calls in a service layer
* Use async/await
* Handle:

  * Loading states
  * Errors
  * Timeouts

### State Management

* Use simple state management:

  * Local state or lightweight store (no heavy frameworks unless needed)

---

## Security Considerations

* Validate all inputs on frontend
* Never trust frontend-only validation
* Do not expose API keys
* Sanitize user inputs
* Use HTTPS endpoints only

---

## Expected Flow

1. User lands on Sign-up page
2. Enters details → verifies email
3. Selects DID number → reserved temporarily
4. Proceeds to payment
5. Payment success → backend APIs triggered
6. Account created + DID assigned
7. Onboarding email sent
8. Redirect to login or dashboard

---

## Code Quality Expectations

* Write clean, readable TypeScript
* Use meaningful variable names
* Add comments where logic is non-trivial
* Keep functions small and modular
* Avoid duplication

---

## What Claude Should Do

When generating code:

* Always prefer TypeScript over plain JavaScript
* Provide complete working snippets (not partial)
* Include basic error handling
* Follow best practices for frontend + API integration
* Ask for clarification if backend API contracts are missing

---

## What Claude Should NOT Do

* Do not assume undocumented APIs
* Do not hardcode secrets
* Do not overcomplicate architecture
* Do not introduce unnecessary frameworks

---

## Optional Enhancements (If Time Permits)

* Resend email verification
* Countdown timer for DID reservation
* Payment status polling
* Basic dashboard after login

---

## Notes

* This is an MVP-focused implementation
* Prioritize simplicity, clarity, and reliability over complexity
* All integrations should be mockable for testing

---
   