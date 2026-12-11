# skin-studio
#### CS 452 Final Project, Baylee's booking website  
I'm building a booking website for my sister's esthetician business. She currently handles scheduling by text, and clients can fall off before they ever book. Clients log in with a magic link (no password), pick a service and a time, and get a confirmation email with instructions for sending a deposit. She sees every appointment on a calendar, confirms bookings once the deposit arrives, and adds notes and progress photos after each visit. Clients can look back at their past appointments to see what she recommended and how their skin has progressed.

I'm interested in this project because it's a real business with a real user, and I'll get feedback from her as I build. I'm also excited to design the database myself and work through the trickier parts, like preventing double-booking and keeping client photos private.

I'm planning to use React, Firebase Hosting, Firestore, Firebase Auth, and Cloud Functions for emails and reminders. Deposits will start as a manual Venmo confirmation, and I'd like to swap in Stripe if I have time. I'd love feedback on how to structure appointments in Firestore so both the client dashboard and the admin calendar can query them efficiently, and on the best way to stop two people from booking the same slot at once.

![Project backend design](erd.png)


## Learning Log
**Emulators**  
One really cool aspect of Firebase that I knew a little bit about but got to dive into deeper with the set up is emulators. Emulators allow you to get more robust testing 
because you can test directly with fake data. Though I had used firebase emulators in testing before, I didn't really understand what difference it makes in a development stage. However, for this project, I will be able to create fake data for different things, including users, scheduled appointments, and blocked out time. That means that as I update and make changes, I can ensure those changes will work properly without having to deploy every time. Though the emulators reset every time you turn them off, populating scripts make it really easy to restart emulators and get right to work.

**Payment Plans**  
I originally decided to do the free plan, just because I'm cheap, but upon further research, and desire for more features, I decided to go with the pay-as-you-go plan. It still includes everything that comes for free, but charges once you get to a certain amount of requests and such. Because Baylee is a solo esthetician, she won't have nearly enough traffic to owe a lot of money, and if she does, that means she will have money to pay for it. :) Firebase actually includes an incredible amount of features for free.

**Firebase Rules**
This is another cool aspect of Firebase I got to learn about. It basically solves the issue of worrying about who can see what data and allows you to centralize that information. It uses the Auth roles and compares against what is a user is *trying* to do, and ensures that they are allowed to do that before it is executed. You can set rules for reading and writing data like this:
```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /services/{serviceId} {
      allow read: if true;
      allow write: if isAdmin();
    }

  }
}
```
This does count as a document read cost for every time it checks the users role, so it can create more costs, but for this small-scale project it won't affect us. However, even with the costs, the tradeoffs may be worth it to some teams. It may be very beneficial to some teams to have that code centralized in one file and not have to create functions for every read or write. Either way, it's still a really cool option to know about.

**Old Data**
Something that was brought to my attention as I was using AI for some changes in my website was that when you make changes in the database, you have to pay attention to how it will affect old data. In my case, I decided to add the ability for Baylee to update what services she offers, since she will always be learning and growing. If I was doing this myself, I probably would have just decided to delete a service from the database if I was no longer offering it. Claude helped me see that in doing that, I would be interfering with old appointments and being able to see them on a users history. 

## Project Log
| Date | What | Hours |
|------|------|------:|
| 11/14 | Worked on initial designs | 1 |
| 11/24 | Class Collaboration time | 1.5 |
| 11/29 | Finalize ERD | 1 |
| 12/2 | Setup firebase | 1.5 |
| 12/3 | Start magic link | 1 |
| 12/4 | Research Emulators | 1 | 
| 12/4 | Get Emulators and Seed script set up | 2 | 
| 12/5 | I broke it by deleting the wrong files, fix time | 1 |
| 12/5 | Basic UI, make it work with business logic  | 3 | 
| 12/7 | Run through it a few times, practice for presentation | 1 |
| 12/7 | Class Collaboration time | 1.5 |
| 12/7 | Start connecting the frontend to the back | 1.5 |
| 12/8 | Learn about Firebase Rules | 1 |
| 12/8 | Implement Firebase Rules and finish connecting to backend | 2 |
| 12/9 | Make a logo and deploy (for favicon) | 1 |
| 12/9 | Collaborate with Chloe | 1 |
| 12/9 | Make a new page for Baylee to update services offered | 2 |
| **Total** | | **23** |
