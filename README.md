# MERN Chat — Real-Time Messenger + Video Meetings

A complete full-stack chat application built with the **MERN** stack, plus a **Google Meet style**
video room. Register, find friends, chat instantly, then jump into a live audio/video call with
screen sharing.

Built to the brief *"What to Build: MERN Chat App"*.

---

## Table of contents

1. [What's included](#whats-included)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Step 1 — Get the code](#step-1--get-the-code)
6. [Step 2 — Start MongoDB](#step-2--start-mongodb)
7. [Step 3 — Run the backend](#step-3--run-the-backend)
8. [Step 4 — Run the frontend](#step-4--run-the-frontend)
9. [Step 5 — Try it out](#step-5--try-it-out)
10. [Environment variables](#environment-variables)
11. [API reference](#api-reference)
12. [Socket.IO events](#socketio-events)
13. [How the features work](#how-the-features-work)
14. [Troubleshooting](#troubleshooting)
15. [Deployment notes](#deployment-notes)

---

## What's included

### Accounts
- **Register** page with name, email and password
- **Login** page with JWT sessions and bcrypt-hashed passwords
- Success and error messages on every form
- **Logout** that also marks the user offline

### Messenger
- Friend list showing **every registered user**
- **Search box** to find a friend by name (or email)
- Chat window for the selected friend
- **Last message** preview under each friend, with a relative timestamp
- **Unread badge** per conversation

### Messaging
- Send **text** messages, saved in MongoDB
- Send **emojis** (full picker) and **images** (upload, 5 MB limit)
- **Chat history** loads when a friend is opened
- Messages appear **instantly** for the receiver
- **Delivered** (✓✓) and **seen** (blue ✓✓) status
- **New message notification** toast

### Real-time
- **Active users** shown with a green dot
- **Online / offline** updates without refreshing
- **Live message delivery** through Socket.IO
- Typing indicator

### Polish
- **Dark and light theme**, remembered in `localStorage`, applied before first paint
- **Responsive** design for mobile, tablet and desktop

### Google Meet clone
- **Landing page** and **home page**
- **Create** a meeting room or **join** one with a code
- **Live audio and video** between users (WebRTC)
- **Screen sharing**
- **Chat inside the meeting**

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Redux Toolkit, React Router 6, Bootstrap 5, custom CSS |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose |
| Real-time | Socket.IO 4 |
| Auth | JWT + bcryptjs |
| Video | WebRTC (browser native) with Socket.IO signalling |
| Uploads | Multer (local disk) |

---

## Project structure

```
mern-chat-app/
├── README.md
├── .gitignore
│
├── server/                        # Express + Socket.IO backend
│   ├── server.js                  # App entry: middleware, routes, socket, error handling
│   ├── package.json
│   ├── .env.example               # Copy to .env
│   ├── config/
│   │   └── db.js                  # Mongoose connection
│   ├── models/
│   │   ├── User.js                # name, email, password (hashed), avatar, bio, isOnline
│   │   ├── Conversation.js        # 1-to-1 thread, last message, unread counts
│   │   ├── Message.js             # text / emoji / image + delivered & seen status
│   │   └── Meeting.js             # room id, title, host, participants
│   ├── controllers/
│   │   ├── authController.js      # register, login, me, logout, profile
│   │   ├── userController.js      # list, search, get by id
│   │   ├── messageController.js   # history, send, delivered, seen, delete
│   │   └── meetingController.js   # create, get, join, list, end
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── messageRoutes.js       # includes POST /upload
│   │   └── meetingRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   └── uploadMiddleware.js    # Multer config
│   ├── socket/
│   │   └── socketHandler.js       # presence, chat, receipts, WebRTC signalling
│   ├── utils/
│   │   └── helpers.js             # token signing, async wrapper, room id
│   └── uploads/                   # Uploaded chat images (served at /uploads)
│
└── client/                        # React frontend
    ├── package.json
    ├── .env.example               # Copy to .env
    ├── public/
    │   └── index.html             # Theme applied before first paint
    └── src/
        ├── index.js               # ReactDOM + Provider + Router
        ├── App.js                 # Routes + global socket wiring
        ├── components/
        │   ├── chat/
        │   │   ├── FriendList.js
        │   │   ├── ChatWindow.js
        │   │   ├── MessageBubble.js
        │   │   └── MessageInput.js
        │   ├── common/
        │   │   ├── Avatar.js
        │   │   ├── ProtectedRoute.js
        │   │   ├── ThemeToggle.js
        │   │   └── ToastStack.js
        │   └── layout/
        │       └── Navbar.js
        ├── pages/
        │   ├── LandingPage.js
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── MessengerPage.js
        │   ├── MeetingHomePage.js
        │   ├── MeetingRoomPage.js
        │   ├── ProfilePage.js
        │   └── NotFoundPage.js
        ├── services/
        │   ├── api.js             # Axios instance + JWT interceptor
        │   └── socket.js          # Single Socket.IO connection
        ├── store/
        │   ├── store.js
        │   └── slices/
        │       ├── authSlice.js
        │       ├── chatSlice.js
        │       ├── meetingSlice.js
        │       └── themeSlice.js
        └── styles/
            ├── theme.css          # Design tokens + light/dark palettes
            └── app.css            # Component styles
```

---

## Prerequisites

Install these first:

| Tool | Version | Download |
|---|---|---|
| **Node.js** | 18 or newer (20 recommended) | https://nodejs.org |
| **npm** | comes with Node | — |
| **MongoDB** | 6 or newer, running locally | https://www.mongodb.com/try/download/community |
| **VS Code** | any recent version | https://code.visualstudio.com |

> **No local MongoDB?** You can use a free **MongoDB Atlas** cluster instead — see
> [Environment variables](#environment-variables). You only need the connection string.

Check your versions:

```bash
node -v
npm -v
```

---

## Step 1 — Get the code

1. Unzip `mern-chat-app.zip`.
2. Open **VS Code** → `File → Open Folder…` → select the `mern-chat-app` folder.
3. You should see `client/` and `server/` in the Explorer.

You will run **two terminals** — one for the backend, one for the frontend.
In VS Code: `Terminal → New Terminal`, then click the `+` for a second one.

---

## Step 2 — Start MongoDB

### Windows (installed as a service)
MongoDB usually starts automatically. Check by opening a terminal:

```bash
mongosh
```

If it connects, you're done. If not, start the service:

```bash
net start MongoDB
```

### macOS (Homebrew)

```bash
brew services start mongodb-community
```

### Linux (systemd)

```bash
sudo systemctl start mongod
sudo systemctl status mongod
```

### Using MongoDB Atlas instead
Skip this step. Create a free cluster at https://cloud.mongodb.com, add a database user,
allow your IP, and copy the connection string — you'll paste it in Step 3.

---

## Step 3 — Run the backend

In **terminal 1**:

```bash
cd server
npm install
```

Create your environment file:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env

# Windows (cmd)
copy .env.example .env
```

Open `server/.env` and set at minimum:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_chat_app
JWT_SECRET=some_long_random_string_change_me
CLIENT_URL=http://localhost:3000
```

> **Atlas users:** replace `MONGO_URI` with your Atlas string, e.g.
> `mongodb+srv://user:pass@cluster0.abcde.mongodb.net/mern_chat_app`

Start the server:

```bash
npm run dev      # auto-restarts on changes (nodemon)
# or
npm start        # plain node
```

You should see:

```
[server] MERN Chat API + Socket.IO listening on http://localhost:5000
[server] Allowing requests from http://localhost:3000
[db] MongoDB connected: 127.0.0.1/mern_chat_app
```

Quick check — open http://localhost:5000/api/health in a browser. You should get
`{"success":true,"status":"ok",...}`.

---

## Step 4 — Run the frontend

In **terminal 2**:

```bash
cd client
npm install
```

Create the frontend env file:

```bash
cp .env.example .env          # macOS / Linux
Copy-Item .env.example .env   # Windows PowerShell
```

Defaults are already correct for local development:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

Start it:

```bash
npm start
```

Your browser opens **http://localhost:3000** automatically.

---

## Step 5 — Try it out

### Test the messenger with two users
1. Register as **Alice** (`alice@test.com` / `secret123`).
2. Open an **incognito window** (or a different browser) and register as **Bob**.
3. Both windows now show each other in the friend list with a **green dot**.
4. Click Bob in Alice's window, type a message, press Enter.
5. It appears **instantly** in Bob's window, and Alice sees ✓ → ✓✓ → blue ✓✓ as it's
   delivered and then read.
6. Try the **emoji** button and the **image** button.
7. Toggle **dark mode** — the choice survives a page refresh.

### Test a video meeting
1. In Alice's window click the **video icon** (top of the friend list) → **Create meeting**.
2. Copy the room code from the top bar.
3. In Bob's window go to **Meet** → paste the code → **Join meeting**.
4. Allow camera/microphone when the browser asks.
5. You should see each other. Try **mute**, **camera off**, **screen share** and the
   **in-call chat**.

> **Camera permission:** browsers only allow `getUserMedia` on `localhost` or HTTPS.
> `http://localhost:3000` is fine. If you open the app via a LAN IP (`http://192.168.x.x:3000`)
> the camera will be blocked — use `localhost` or set up HTTPS.

---

## Environment variables

### `server/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | no | `5000` | Port the API + Socket.IO server listens on |
| `NODE_ENV` | no | `development` | `development` or `production` |
| `MONGO_URI` | **yes** | — | MongoDB connection string |
| `JWT_SECRET` | **yes** | — | Secret used to sign tokens. Use a long random string |
| `JWT_EXPIRES_IN` | no | `30d` | Token lifetime |
| `CLIENT_URL` | no | `http://localhost:3000` | Allowed CORS origin |

### `client/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `REACT_APP_API_URL` | no | `http://localhost:5000/api` | REST API base URL |
| `REACT_APP_SOCKET_URL` | no | `http://localhost:5000` | Socket.IO server URL |

> React only exposes variables that start with `REACT_APP_`. **Restart `npm start`** after
> changing `.env`.

---

## API reference

Base URL: `http://localhost:5000/api`
Protected routes need `Authorization: Bearer <token>`.

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Create an account. Body: `{ name, email, password }` |
| POST | `/login` | Public | Log in. Body: `{ email, password }` |
| GET | `/me` | Private | Current user |
| POST | `/logout` | Private | Log out and mark offline |
| PUT | `/profile` | Private | Update `{ name, bio, avatar }` |

### Users — `/api/users`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Private | All other users + last message + unread count |
| GET | `/search?q=term` | Private | Search by name or email |
| GET | `/:id` | Private | One user's public profile |

### Messages — `/api/messages`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/:userId` | Private | Full history with one friend |
| POST | `/` | Private | Send. Body: `{ receiverId, text, type, imageUrl }` |
| POST | `/upload` | Private | Multipart image upload (`image` field) → `{ imageUrl }` |
| PUT | `/delivered/:userId` | Private | Mark their messages delivered |
| PUT | `/seen/:userId` | Private | Mark their messages seen |
| DELETE | `/:id` | Private | Delete your own message |

### Meetings — `/api/meetings`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Private | Create a room. Body: `{ title }` |
| GET | `/` | Private | Your recent meetings |
| GET | `/:roomId` | Private | Meeting details |
| POST | `/:roomId/join` | Private | Join a room |
| PUT | `/:roomId/end` | Private (host) | End the meeting |

### Example with curl

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"secret123"}'

# Send a message (use the token and a real receiver id)
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"receiverId":"USER_ID","text":"Hello!"}'
```

---

## Socket.IO events

### Client → server

| Event | Payload | Purpose |
|---|---|---|
| `user:online` | `{ userId }` | Announce presence, get the online list |
| `user:join` | `{ userId }` | Join your private room |
| `message:send` | `{ senderId, receiverId, message }` | Fan out a saved message |
| `message:seen` | `{ by, chatWith }` | Mark a conversation read |
| `typing` | `{ from, to, isTyping }` | Typing indicator |
| `meeting:join` | `{ roomId, user }` | Enter a room, receive peer list |
| `meeting:offer` | `{ to, offer, user }` | WebRTC offer |
| `meeting:answer` | `{ to, answer }` | WebRTC answer |
| `meeting:ice-candidate` | `{ to, candidate }` | ICE candidate |
| `meeting:chat` | `{ roomId, message }` | In-call chat |
| `meeting:leave` | `{ roomId }` | Leave the room |

### Server → client

| Event | Payload | Purpose |
|---|---|---|
| `users:online` | `[userId]` | Full online list |
| `user:status` | `{ userId, isOnline }` | Someone came online / went offline |
| `message:receive` | `{ message }` | New incoming message |
| `message:sent` | `{ message }` | Echo to your other tabs |
| `messages:delivered` | `{ by, messageIds }` | Delivered receipt |
| `messages:seen` | `{ by, chatWith }` | Seen receipt |
| `typing` | `{ from, isTyping }` | Someone is typing |
| `meeting:peers` | `{ peers }` | Existing participants |
| `meeting:user-joined` | `{ socketId, user }` | Someone arrived |
| `meeting:offer` / `meeting:answer` / `meeting:ice-candidate` | signalling | WebRTC handshake |
| `meeting:chat` | `{ message }` | In-call chat message |
| `meeting:user-left` | `{ socketId }` | Someone left |

---

## How the features work

**Presence.** The server keeps an in-memory `Map<userId, Set<socketId>>`. A user is online while
at least one socket is connected, so multiple tabs work correctly. On connect the server also
flips any `sent` messages to `delivered` and notifies the senders.

**Delivered vs seen.** A message is created as `sent`. It becomes `delivered` when the receiver's
socket is online (or when they next connect). It becomes `seen` when they open that conversation.

**Unread counts.** Stored per participant on the `Conversation` document, incremented on send and
reset when the conversation is opened.

**WebRTC.** The newcomer asks the server for the peer list, then creates an offer for each existing
peer. Existing peers answer. ICE candidates are relayed through the same socket. Public Google STUN
servers are used, which is enough for most home networks. For restrictive corporate networks you
would add a TURN server in `MeetingRoomPage.js` (`ICE_SERVERS`).

**Screen sharing.** `getDisplayMedia()` captures the screen, and the video track is swapped on every
open peer connection with `RTCRtpSender.replaceTrack()`, so no renegotiation is needed.

**Theme.** `public/index.html` applies the saved theme before React mounts (no flash). The
`themeSlice` writes to `localStorage` and sets `data-theme` on `<html>`; every colour in
`theme.css` is a CSS variable, so the switch is instant.

---

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `[db] MongoDB connection FAILED` | MongoDB not running, or bad `MONGO_URI` | Start MongoDB (Step 2) and check the URI |
| `MONGO_URI is missing` | No `.env` file | `cp .env.example .env` in `server/` |
| Frontend shows "Something went wrong" | Backend not running | Start the backend, check port 5000 |
| CORS error in console | `CLIENT_URL` doesn't match the frontend origin | Set `CLIENT_URL=http://localhost:3000` |
| Messages don't arrive live | Socket not connected | Check the backend terminal; confirm `REACT_APP_SOCKET_URL` |
| "Camera / microphone permission denied" | Browser blocked the device, or you're not on `localhost`/HTTPS | Allow the permission; use `http://localhost:3000` |
| Video connects but no picture | Both peers behind strict NAT | Add a TURN server to `ICE_SERVERS` |
| Images don't display | `server/uploads` missing | It's created automatically; check write permission |
| `EADDRINUSE :5000` | Port already in use | Change `PORT` in `server/.env` and `REACT_APP_*` in `client/.env` |
| `npm install` fails | Old npm / Node | Use Node 18+ and `npm install --legacy-peer-deps` |
| Blank page after build | Wrong `homepage` | For local dev use `npm start`, not the build |

### Reset the database
Stop the backend, then:

```bash
mongosh
use mern_chat_app
db.dropDatabase()
```

Restart the backend — collections are recreated automatically.

---

## Deployment notes

The brief's final goal is a deployed product. The pieces map like this:

| Part | Where | Notes |
|---|---|---|
| Backend | **Render** | Root dir `server`, build `npm install`, start `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL) |
| Frontend | **Vercel** | Root dir `client`, build `npm run build`, output `build`. Set `REACT_APP_API_URL` and `REACT_APP_SOCKET_URL` to the Render URL |
| Database | **MongoDB Atlas** | Free M0 cluster is enough. Allow `0.0.0.0/0` or Render's IPs |

Two things to change for production:

1. **Uploads.** Multer writes to local disk, which is ephemeral on Render. Swap
   `middleware/uploadMiddleware.js` for a cloud store (Cloudinary, S3) before relying on images.
2. **TURN.** Add a TURN server to `ICE_SERVERS` so calls work behind strict NAT.

---

## License

MIT — free to use for learning and personal projects.
