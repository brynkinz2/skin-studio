# skin-studio
#### CS 452 Final Project, Baylee's booking website  
I built a booking website for my sister's esthetician business. She currently handles scheduling by text, and clients can fall off before they ever book. Clients log in with a magic link (no password), pick a service and a time, and get a confirmation email with instructions for sending a deposit. She sees every appointment on a calendar, confirms bookings once the deposit arrives, and adds notes and progress photos after each visit. Clients can look back at their past appointments to see what she recommended and how their skin has progressed.

I'm interested in this project because it's a real business with a real user, and I'll get feedback from her as I build. I'm also excited to design the database myself and work through the trickier parts, like preventing double-booking and keeping client photos private.

For this project, I used React, Firebase Hosting, Firestore, Firebase Auth, and Cloud Functions for emails and reminders. Deposits are a manual Venmo confirmation for now, but if her business scales up at all I would love to swap in Stripe for her.

![Project backend design](erd.png)



