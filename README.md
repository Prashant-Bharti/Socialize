# SOCIALIZE — AI-Powered Event Recommendation Platform

<img width="1912" height="1199" alt="image" src="https://github.com/user-attachments/assets/a6afa3d7-1cf9-4229-83d3-3eeab6043195" />

<img width="1919" height="1072" alt="image" src="https://github.com/user-attachments/assets/d6f2507a-8cd2-470c-b9d2-e99be1b83529" />

<img width="1919" height="1073" alt="image" src="https://github.com/user-attachments/assets/19571ba6-af49-4843-95ba-8262e38c435c" />

<img width="1915" height="1074" alt="image" src="https://github.com/user-attachments/assets/e0ab77d2-5a18-4c2b-a741-2483cd8984d6" />

<img width="1914" height="1069" alt="image" src="https://github.com/user-attachments/assets/b1ee2ab7-8833-489a-b749-3e0899605e4d" />


## Complete Setup Guide (No coding knowledge needed)

---

## WHAT YOU NEED BEFORE STARTING

1. A computer (Windows, Mac, or Linux)
2. Internet connection
3. About 15 minutes

---

## STEP 1 — Install Node.js

Node.js is the engine that runs your backend server.

1. Go to: **https://nodejs.org**
2. Click the big green **"LTS"** button (the recommended version)
3. Run the installer — click Next → Next → Install
4. To verify it worked: open **Terminal** (Mac/Linux) or **Command Prompt** (Windows) and type:
   ```
   node --version
   ```
   You should see something like `v20.x.x` ✅

---

## STEP 2 — Set Up Your Free MongoDB Database

MongoDB Atlas is a free cloud database. Your users, events, and tickets are stored here.

1. Go to: **https://www.mongodb.com/cloud/atlas/register**
2. Create a free account
3. When asked, choose **"Free Shared"** cluster → select any region → click **Create**
4. On the **Security** screen:
   - Username: pick something like `socialize_admin`
   - Password: click **"Autogenerate Secure Password"** → **Copy** the password (save it somewhere!)
   - Click **Create User**
5. On **Network Access**: click **"Add IP Address"** → click **"Allow Access from Anywhere"** → Confirm
6. Go to **Database** → click **Connect** → **Connect your application**
7. Copy the connection string — it looks like:
   ```
   mongodb+srv://socialize_admin:<password>@cluster0.abc12.mongodb.net/?retryWrites=true&w=majority
   ```
   Replace `<password>` with your actual password from step 4.
8. Add `/socialize` before the `?` so it becomes:
   ```
   mongodb+srv://socialize_admin:YOURPASSWORD@cluster0.abc12.mongodb.net/socialize?retryWrites=true&w=majority
   ```
   **Save this string. You'll need it in Step 4.**

---

## STEP 3 — Copy All Project Files

Create a folder on your computer called `socialize-app`.

Inside it, create the following folder structure (you can do this in File Explorer / Finder):

```
socialize-app/
├── public/
│   └── js/
├── src/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── utils/
```

Now copy ALL the files into their correct locations:

| File | Where to put it |
|------|----------------|
| `server.js` | `socialize-app/` (root) |
| `package.json` | `socialize-app/` (root) |
| `src/models/User.js` | `socialize-app/src/models/` |
| `src/models/Event.js` | `socialize-app/src/models/` |
| `src/models/Ticket.js` | `socialize-app/src/models/` |
| `src/middleware/auth.js` | `socialize-app/src/middleware/` |
| `src/routes/auth.js` | `socialize-app/src/routes/` |
| `src/routes/events.js` | `socialize-app/src/routes/` |
| `src/routes/tickets.js` | `socialize-app/src/routes/` |
| `src/utils/recommender.js` | `socialize-app/src/utils/` |
| `src/utils/qrGenerator.js` | `socialize-app/src/utils/` |
| `src/utils/seeder.js` | `socialize-app/src/utils/` |
| `src/utils/mailer.js` | `socialize-app/src/utils/` |
| `public/js/api.js` | `socialize-app/public/js/` |
| `public/index.html` | `socialize-app/public/` |
| `public/login.html` | `socialize-app/public/` |
| `public/register.html` | `socialize-app/public/` |
| `public/main.html` | `socialize-app/public/` |
| `public/profile.html` | `socialize-app/public/` |
| `public/create_event.html` | `socialize-app/public/` |
| `public/event_detail.html` | `socialize-app/public/` |
| `public/ticket.html` | `socialize-app/public/` |

---

## STEP 4 — Create Your .env File

This file holds your secret keys. **Never share this file or upload it to GitHub.**

1. In your `socialize-app/` root folder, create a new file called exactly: `.env` (note the dot at the start)
   - On Windows: open Notepad, paste the content, then Save As → type `.env` → change "Save as type" to "All files" → Save
   - On Mac: use TextEdit → Format → Make Plain Text → Save as `.env`

2. Paste this inside, replacing the values:

```
MONGODB_URI=mongodb+srv://socialize_admin:YOURPASSWORD@cluster0.abc12.mongodb.net/socialize?retryWrites=true&w=majority
JWT_SECRET=socialize_super_secret_key_change_this_to_something_long_random_2025
PORT=3000
```

   - Replace the `MONGODB_URI` with YOUR connection string from Step 2
   - The `JWT_SECRET` can be any long random text — just change it from the example

---

## STEP 5 — Install Dependencies

1. Open **Terminal** (Mac/Linux) or **Command Prompt** (Windows)
2. Navigate to your project folder:
   ```
   cd path/to/socialize-app
   ```
   Example on Windows: `cd C:\Users\YourName\Desktop\socialize-app`
   Example on Mac: `cd ~/Desktop/socialize-app`

3. Run:
   ```
   npm install
   ```
   This downloads all the required packages. It takes 1-2 minutes. You'll see a `node_modules` folder appear.

---

## STEP 6 — Run the Server

In the same Terminal window, type:

```
npm run dev
```

You should see:
```
═══════════════════════════════════════════
🚀  SOCIALIZE running → http://localhost:3000
═══════════════════════════════════════════
✅  MongoDB connected
🌱  Database seeded with 6 sample events
```

**Your website is now running!** Open your browser and go to:
```
http://localhost:3000
```

---

## STEP 7 — Test Everything

1. **Landing page** loads at `http://localhost:3000` ✅
2. **Register** at `/register.html` — create an account ✅
3. **Discover events** at `/main.html` — see the "For You" AI tab ✅
4. **Click an event** → full detail page loads ✅
5. **Book a ticket** → get redirected to QR ticket page ✅
6. **Host an event** at `/create_event.html` ✅

---

## DEPLOYING ONLINE (So anyone can access it)

### Option A: Render.com (FREE — recommended)

1. Push your code to GitHub:
   - Create account at **github.com**
   - Create new repository called `socialize-app`
   - Upload all files (drag and drop works)
   - **IMPORTANT: Do NOT upload the `.env` file** — keep it on your computer only

2. Go to **https://render.com** → Sign up with GitHub

3. Click **New +** → **Web Service** → connect your GitHub repo

4. Settings:
   - **Name:** socialize-app
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

5. Click **Advanced** → **Add Environment Variables**:
   - Add `MONGODB_URI` → paste your connection string
   - Add `JWT_SECRET` → paste your secret key
   - Add `PORT` → `3000`

6. Click **Create Web Service**. Render will build and deploy in ~3 minutes.

7. Your live URL will be something like: `https://socialize-app.onrender.com` 🎉

---

## OPTIONAL: Enable Email Notifications

To send ticket confirmation emails to users:

1. Use a Gmail account
2. Go to your Google Account → Security → **2-Step Verification** (must be ON)
3. Then → Security → **App Passwords** → Select app: Mail → Generate
4. Copy the 16-character app password
5. Add to your `.env`:
   ```
   EMAIL_USER=your.gmail@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx
   APP_URL=https://your-render-url.onrender.com
   ```
6. In `src/routes/tickets.js`, find the two commented lines near the bottom and uncomment them

---

## TROUBLESHOOTING

| Problem | Fix |
|---------|-----|
| `npm install` fails | Make sure Node.js is installed: `node --version` |
| MongoDB connection error | Check your `MONGODB_URI` in `.env` — password might have special characters, URL-encode them |
| Page shows "Could not fetch" | Make sure `npm run dev` is still running in terminal |
| Events not loading | Check terminal for error messages |
| QR code not generating | Run `npm install qrcode` separately |
| Port 3000 already in use | Change `PORT=3001` in `.env` and visit `http://localhost:3001` |

---

## FILE STRUCTURE REFERENCE

```
socialize-app/
├── public/                    ← Frontend (what users see)
│   ├── js/api.js              ← Shared JS helper (auth, API calls)
│   ├── index.html             ← Landing page
│   ├── login.html             ← Login form
│   ├── register.html          ← Registration with interest picker
│   ├── main.html              ← Event discovery (3 tabs + AI + map)
│   ├── profile.html           ← User profile + hosted events + tickets
│   ├── create_event.html      ← Host an event form
│   ├── event_detail.html      ← Full event info + booking
│   └── ticket.html            ← QR code ticket
│
├── src/                       ← Backend logic
│   ├── models/
│   │   ├── User.js            ← User database schema
│   │   ├── Event.js           ← Event database schema
│   │   └── Ticket.js          ← Ticket + QR schema
│   ├── routes/
│   │   ├── auth.js            ← Register, login, update profile
│   │   ├── events.js          ← CRUD + AI recommendations + nearby
│   │   └── tickets.js         ← Book, view, cancel tickets
│   ├── middleware/
│   │   └── auth.js            ← JWT token verification
│   └── utils/
│       ├── recommender.js     ← TF-IDF AI engine
│       ├── qrGenerator.js     ← QR code generator
│       ├── seeder.js          ← Sample data on first run
│       └── mailer.js          ← Optional email notifications
│
├── server.js                  ← Main entry point
├── package.json               ← Dependencies
├── .env                       ← YOUR SECRETS (never commit!)
└── .env.example               ← Template (safe to share)
```

---

## API ENDPOINTS REFERENCE

| Method | Endpoint | Auth? | What it does |
|--------|----------|-------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, get JWT token |
| GET | `/api/auth/me` | Yes | Get my profile |
| PUT | `/api/auth/profile` | Yes | Update my profile |
| GET | `/api/events` | No | All events (with filters) |
| GET | `/api/events/recommendations` | Yes | AI-personalised events |
| GET | `/api/events/nearby?lat=&lng=` | No | Events by GPS distance |
| GET | `/api/events/:id` | No | Single event detail |
| POST | `/api/events` | Yes | Create new event |
| PUT | `/api/events/:id` | Yes | Edit your event |
| DELETE | `/api/events/:id` | Yes | Cancel your event |
| GET | `/api/events/my/hosted` | Yes | Your hosted events |
| POST | `/api/tickets/book` | Yes | Book a ticket + get QR |
| GET | `/api/tickets/my` | Yes | All my tickets |
| GET | `/api/tickets/:id` | Yes | Single ticket detail |
| DELETE | `/api/tickets/:id` | Yes | Cancel a ticket |

---

*Built with ❤️ — SOCIALIZE v1.0 (Phase 1)*
