# SyncBoard

SyncBoard is a minimal, no-login shared clipboard application designed for instant text sharing between devices. It serves as a volatile "scratchpad" for quickly moving text between a computer and a phone, or between colleagues, without the friction of authentication or email.

## Features

- **Instant Rooms**: Opening the application automatically redirects to a unique, volatile room (UUID).
- **Real-time Synchronization**: Text updates are broadcast instantly to all connected devices in the room using WebSockets.
- **QR Code Sharing**: Easily join a room on a mobile device by scanning the generated QR code.
- **Privacy Focused**: No accounts, no database, no persistent logs. Rooms exist only in the server's memory and are destroyed when the last user leaves (or after a timeout).
- **Live Presence**: visual indicator of how many users are currently connected to the room.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend**: Node.js, `ws` (WebSocket) library.

## Getting Started

### Prerequisites

- Node.js (v16+)

### Installation

1. Install project dependencies:
   ```bash
   npm install
   ```

2. Install backend-specific dependencies:
   ```bash
   npm install ws @types/ws uuid @types/uuid
   ```

### Running Locally

1. **Start the Backend Server**:
   ```bash
   # Runs the WebSocket server on port 8080
   npx ts-node backend/server.ts
   ```

2. **Start the Frontend**:
   ```bash
   # In a separate terminal
   npm run dev
   ```
3. Open your browser to the local development URL (e.g., `http://localhost:5173`).

## Deployment Guide

Because this application relies on WebSockets, the deployment must be split into two parts:

1. **Backend (WebSocket Server)**:
   - Deploy `backend/server.ts` to a platform that supports long-running Node.js processes (e.g., **Render**, **Railway**, **Fly.io**, or **Heroku**).
   - Netlify Functions or Vercel Functions **will not work** for the backend because they are stateless and ephemeral.
   - **Environment Variable**: The backend listens on `process.env.PORT` automatically.

2. **Frontend (Static Site)**:
   - Deploy the React app to a static host like **Netlify**, **Vercel**, or **Cloudflare Pages**.
   - **Environment Variable**: You must set `VITE_WS_URL` in your frontend build settings to point to your deployed backend (e.g., `wss://your-backend-app.onrender.com`).

## Usage

1. Visit the root URL.
2. You will be redirected to a unique room (e.g., `/#/a1b2-c3d4...`).
3. Type text into the main area.
4. Click the **QR Code** icon in the header to display a code.
5. Scan it with your phone to join the same room and see the text instantly.
