# skin-studio
CS 452 Final Project, Baylee's booking website  
I'm building a booking website for my sister's esthetician business. She currently handles scheduling by text, and clients can fall off before they ever book. Clients log in with a magic link (no password), pick a service and a time, and get a confirmation email with instructions for sending a deposit. She sees every appointment on a calendar, confirms bookings once the deposit arrives, and adds notes and progress photos after each visit. Clients can look back at their past appointments to see what she recommended and how their skin has progressed.

I'm interested in this project because it's a real business with a real user, and I'll get feedback from her as I build. I'm also excited to design the database myself and work through the trickier parts, like preventing double-booking and keeping client photos private.

I'm planning to use React, Firebase Hosting, Firestore, Firebase Auth, and Cloud Functions for emails and reminders. Deposits will start as a manual Venmo confirmation, and I'd like to swap in Stripe if I have time. I'd love feedback on how to structure appointments in Firestore so both the client dashboard and the admin calendar can query them efficiently, and on the best way to stop two people from booking the same slot at once.

![Project backend design](erd.png)


  

## Project Log
| Date | What | Hours |
|------|------|------:|
| 11/14 | Worked on initial designs | 1 |
| 12/29 | Finalize ERD | 1 |
| **Total** | | **1** |
