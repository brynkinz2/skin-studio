# Baylee's Skin Studio
 
A booking website for an esthetician business. Clients pick a service and a time, and the owner manages her whole schedule from a calendar. Built as the final project for BYU CS 452.
 
**Live site:** https://baylee-booking.web.app
 
For the full write-up (design decisions, what I learned, and how I used AI), see [finalReport.md](./finalReport.md).
 
## What it does
 
**For clients**
- Browse services, add-ons, and prices
- Book an appointment in a few steps, without logging in first
- Log in with just an email (no password) to see upcoming and past appointments
- View recommendations and progress photos from past visits
 
**For the owner (admin)**
- See every appointment on a calendar (month, week, and day views)
- Confirm bookings once a deposit is received, or cancel them
- Add, edit, reorder, and deactivate services and add-ons
- Set weekly hours and block off time
 
## Tech stack
 
- React + Vite (JavaScript)
- Firebase Hosting, Authentication (email link), and Firestore
- Firebase Cloud Functions (planned for availability, holds, and emails)
- react-router-dom, react-big-calendar, date-fns
- Firebase Emulator Suite for local development
 
## Project status
 
| Area | Status |
|---|---|
| Landing page and booking flow UI | Built |
| Email login and role-based routes (admin vs. customer) | Working |
| Firestore data model, security rules, and seed script | Working |
| Customer history and admin services page | Connected to Firestore |
| Availability editor and time-off blocks | Still using demo data |
| Real availability, slot holds, and double-booking prevention | Planned (Cloud Functions) |
| Confirmation and reminder emails | Planned |
| Appointment photo uploads | Planned |
| Stripe deposits | Stretch goal (deposits are manual via Venmo for now) |
 
## Data model
 
| Collection | Purpose |
|---|---|
| `users/{uid}` | Profile and role. Private skin notes live in `users/{uid}/private/profile` (admin only). |
| `appointments/{id}` | One booking, with snapshots of the service and add-ons so price changes don't alter history. Admin-only visit notes live in `appointments/{id}/private/visit_notes`. |
| `services/{id}` | Services and add-ons. Add-ons list the services they apply to in `applies_to`. |
| `settings/business` | Deposit percentage, cancellation cutoff, hold length, and other business rules. |
| `settings/schedule` | Weekly hours, stored as versions with an effective date. |
| `time_blocks/{id}` | One-time unavailable periods. |
| `holds/{id}` | Temporary 10-minute reservations while a client is booking. |
 
## Running it locally
 
**Requirements:** Node.js, the Firebase CLI (`npm install -g firebase-tools`), and Java 21 or newer (the Firestore emulator needs it).
 
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file in the project root with your Firebase web app config:
   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```
3. Start the emulators (this also seeds sample data):
   ```bash
   npm run emulators
   ```
   The Emulator UI is at http://localhost:4000. To re-seed without restarting, run `npm run seed`.
4. In a second terminal, start the app:
   ```bash
   npm run dev
   ```
 
In development the app connects to the local emulators, never to the real database. The seed script refuses to run unless the emulator environment variables are set.
 
**Sample accounts (emulator only):**
- Admin: `admin@example.com`
- Customer: `customer@example.com`
 
In the emulator, sign-in links show up in the terminal running the emulators and in the Auth tab of the Emulator UI.
 
## Deploying
 
```bash
npm run build
firebase deploy --only hosting
```
 
## Project structure
 
```
scripts/seed.js        Seeds the emulators with sample data
src/                   React app (pages, components, services)
src/services/          Firestore reads and writes
firestore.rules        Security rules
firebase.json          Hosting and emulator config
```
