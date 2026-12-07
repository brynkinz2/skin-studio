You're helping me build the UI for a booking website for my sister's esthetician business. I'm presenting it tomorrow, so it needs to look polished and demo well. It does NOT need real data yet. Build every screen against MOCK DATA that has the same shape as my database design, so it can be swapped for Firestore later without rewriting the screens.

## Brand and design

- Business name: [BayleeSkinStudio]
- Overall feel: [e.g. soft, calm, luxurious, clean, spa-like]
- Color palette (use these as CSS variables in one place, like :root in index.css, and never hardcode colors elsewhere):
  --color-primary: [#FCEDE3]
  --color-primary-dark: [#000000]
  --color-accent: [##FAF0F4]
  --color-background: [#FFFFFF]
- Fonts: heading pick a tasteful serif from Google Fonts, body - a clean sans-serif
- Plain CSS (CSS modules or one stylesheet per component). No Tailwind, no UI frameworks.
- MOBILE-FIRST. Design for a 375px-wide phone first, then enhance for desktop. No horizontal scrolling at 375px. Buttons and tap targets at least 44px tall.
- Accessible basics: labels on inputs, visible focus states, sufficient contrast, semantic HTML.
- Include loading, empty, and error states where a screen would have them.

## Mock data (create src/mockData.js)

Use these exact field names, which match my database design:

- clients: id, email, skin_type, notes, name (extra, for display)
- appointments: id, client_id, appointment_type (enum), start_time (ISO string), end_time (ISO string), status ("requested" | "confirmed" | "completed" | "cancelled" | "no-show")
- add_ons: id, name, price_cents, extra_minutes
- appointment_add_ons: appointment_id, add_on_id
- weekly_hours: id, day_of_week (0-6), open_time, close_time
- time_blocks: id, start_time, end_time, reason
- services (extra): id (matches the appointment_type enum value), name, description, duration_minutes, price_cents

Create realistic placeholder content: These services with reasonable durations and prices:Facial, Microneedling, Classic Lash Set, Volume Lash Set, and Eyebrow Waxing; add-ons: dermaplaning, facial massage, nanoneedling - addons for facial. facial - add-on for microneedling; [4] clients; and about 10 appointments spread around the current week (compute dates relative to today so the demo always looks current), with a mix of statuses. A few past appointments should include recommendations text and 1 to 2 placeholder photo URLs (use https://picsum.photos with fixed seeds). Include a weekly_hours pattern (e.g. Tue to Sat, 9:00 to 5:00) and one or two time_blocks.

Export small helper functions (getServices, getAddOns, getAppointments, getAppointmentsForClient, getAvailableSlots(date, serviceId), etc.) that return Promises, so screens can use async/await and loading states. Screens must only import from these helpers and never from the raw arrays, so only this one file changes when Firestore is connected. Keep getAvailableSlots simple: slots every 30 minutes within working hours that don't overlap an existing appointment or time block.

## Screens to build

1. Landing page (public, route /): hero section with the business name, tagline and a "Book now" button; a services section with prices and durations; add-ons; a short about section with placeholder text; footer. This is the first thing people see, so make it look great.

2. Booking flow (public, route /book): a multi-step flow with a progress indicator.
   Step 1: choose a service. Step 2: choose add-ons (optional). Step 3: pick a date, then a time from the available slots. Step 4: your details (name, email). Step 5: confirmation screen showing a summary, the deposit amount, and instructions to send the deposit by Venmo to [@bayleetew] within [24 hours], with a note that the appointment is confirmed once the deposit is received.
   Show a running summary (service, add-ons, total price, total duration). Allow going back without losing selections. Submitting does NOT write to a database yet: just hold it in state and show the confirmation. Leave a clear comment where the Firestore write and login step will go.

3. Customer history (protected, route /history): list of the logged-in client's appointments, split into "Upcoming" and "Past". Past visits are expandable cards showing date, service, add-ons, the esthetician's recommendations, and a progress photo gallery. For now use the mock client that matches the logged-in user's email, or fall back to a default mock client.

4. Admin calendar (protected, admin only, route /admin): use react-big-calendar with Month, Week, and Day views, defaulting to Week on desktop and Day on mobile. Color events by status using the status colors above. Clicking an event opens a details panel or modal with client name, skin type, service, add-ons, time, status, and notes. Include buttons for "Mark deposit received / Confirm" and "Cancel" that update LOCAL state only (clearly commented as placeholders). Add a small summary row above the calendar: today's appointment count, pending deposits, and this week's total.

5. A shared navigation bar and layout: logo or business name, links appropriate to the user's state (logged out: Book, Log in; customer: Book, My appointments, Log out; admin: Schedule, Log out). Collapses to a simple mobile menu.

## Working style

- First, list the files you plan to create or change and wait for my OK.
- Then build in this order: design tokens and layout, mockData.js, landing page, booking flow, admin calendar, customer history. After each screen, tell me what to run to check it.
- Keep components small and readable, with brief comments explaining anything non-obvious. I need to be able to explain this code to my class.
- Don't invent features beyond this list. If something is ambiguous, ask me.
- When finished, give me a short list of: files created, anything that's mocked and needs real data later, and any known bugs.

## Done when

- npm run dev shows all five screens working with mock data, at 375px and at desktop width
- npm run build completes without errors
- Existing login and role-based routing still work
