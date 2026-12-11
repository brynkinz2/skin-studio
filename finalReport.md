# BayleeSkinStudio
This project is a website for my sister to use in her solo esthetician business. It allows clients to book appointments and see previous appointment history and allows Baylee to see her upcoming 
appointments, leave recommendations for clients, and manage her personal page.

![](BSS.png)

### Updates to the plan
As I went through this project, some changes were made to my original backend design. 
Orignal Design
![](erd.png)
Final Design (at least for this project)
![](NewDiagram.png)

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
Something that was brought to my attention as I was using AI for some changes in my website was that when you make changes in the database, you have to pay attention to how it will affect 
old data. In my case, I decided to add the ability for Baylee to update what services she offers, since she will always be learning and growing. If I was doing this myself, I probably would 
have just decided to delete a service from the database if I was no longer offering it. Claude helped me see that in doing that, I would be interfering with old appointments and being able to 
see them on a users history. The better option (particularly for data that is a dependency for something else) is to make it changeable. For me, that meant a toggle button for "active" appointment
types, but for a different project, it might mean making certain table attribute nullable, or something like that. 

**Business Discussions**
One of the most valuable things I was able to learn during this project was how to work for a business owner. In typical class projects, you are given very specific instructions, or decisions are up to you. 
During this project, I had to really think about the customers and admin that would be using the website. There are so many things that until further planning, I had not thought about in regards to what
people need out of this. One specific example is just the login flow. I knew I wanted logging in to be simple, but I didn't know what that should look like. While deciding on authentication being a magic link of sorts was easy,
deciding how new users should register was a bit harder. I got to put myself in the customer position and talk with my sister about what she wanted and came up with a good login system. There were several other 
things like that where I had to shift my perspective a bit.

## AI Usage
Doing the learning logs throughout the semester was super helpful leading up to this project, because I learned how to better leverage AI usage for learning. Because I am, as stated ealier, very cheap,
I used the free version of Claude for my planning and the student version of Codex for executing. I first had Claude create a 35 hour plan (which ebbed and flowed a bit in action) with key learnings for each session.
I made sure to summarize my learnings back to Claude to check understanding, which in and of itself is helpful for deeper learning. There were also times when I looked through the code Codex had written
where I didn't quite understand what was happening - Firebase Rules was an example of this. Just by seeing something I wasn't sure about and asking for more information, I learned so much about a cool feature I didn't know
before.

I think prior to this project and this class, I *tried* to learn from AI, but just didn't quite get how. Now I feel like I have a much better framework for it.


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
| 12/9 | Make plans for new admin actions | 1 |
| 12/10 | Write Collaboration Report | 1 | 
| 12/10 | Make plans for admin actions and execute | 1 |
| 12/10 | Make sure it works on the deployed site | 2 |
| 12/10 | Finish the project - fill in all the learning, make a demo | 2 | 
| **Total** | | **30** |
