# CareQueue: Hospital Queue Management System

A web app that replaces shouting and paper lists in hospital waiting rooms. Reception issues numbered tickets, staff call the next patient, a waiting-room screen shows who is next, and patients check their place in line from their own phone.

**Live demo:** https://client-queue-bond.vercel.app (demo data, so the first load can take about a minute)

**Waiting-room screen:** https://client-queue-bond.vercel.app/display

## Screenshots

### Patient ticket tracker
![Patient ticket tracker](screenshots/ticket.png.jpeg)

### Reception desk
![Reception desk](screenshots/reception.png.jpeg)

### Waiting-room screen
![Waiting-room screen](screenshots/display.png.jpeg)

### Admin dashboard
![Admin dashboard](screenshots/admin.png.jpeg)

### Home page
![Home page](screenshots/home.png.jpeg)

## What it does

**Reception**
- Issues a numbered ticket per department (like O-014), and prints it
- Sees who is waiting and who is being served
- Calls the next patient, marks visits done, or skips a ticket

**Doctors and nurses**
- Call the next patient and finish or skip visits from the same desk screen

**Patients**
- Type the ticket number to see how many people are ahead and the estimated wait
- The page updates by itself

**Waiting-room screen**
- A TV-friendly board with "Now serving" and "Next in line" for every department
- Refreshes every few seconds

**Admin**
- Today's totals: patients, waiting, served, finished, skipped
- Average wait and average visit time
- Busy hours chart
- Add departments and staff accounts

## How it works
- Ticket numbers restart every day for each department (Ethiopian local time).
- The estimated wait uses the day's average visit time, and defaults to 10 minutes until the first visits finish.
- Staff sign in with JWT tokens, and access is limited by role: admin, reception, doctor.
- The screens ask the server for updates every few seconds, which works well on slow internet.
- Hospital name and logo are set in one file: `client/src/branding.js`.

## Tech stack
React, Vite, Tailwind CSS, React Router, Node.js, Express, MongoDB with Mongoose, JWT, bcrypt.

## Run it locally
1. Install Node.js and create a free MongoDB Atlas database.
2. In `server`, create a `.env` file with `PORT=5000`, `MONGODB_URI=your-connection-string`, and `JWT_SECRET=any-long-random-text`.
3. In `server`, run `npm install`, then `npm run seed` to add demo data, then `npm run dev`.
4. In `client`, run `npm install`, then `npm run dev`.
5. Open http://localhost:5173

## Demo accounts
The password for all of them is `demo1234`.
- Admin: `admin@demo.com`
- Reception: `reception@demo.com`
- Doctor: `doctor@demo.com`

## Deployment
Frontend on Vercel, backend on Render, database on MongoDB Atlas. In production, set `VITE_API_URL` on the frontend and `CLIENT_URL` on the backend.

## Possible next steps
- Link each doctor to one department
- Amharic and Somali screens
- QR code on every ticket
- SMS alerts when a patient is next