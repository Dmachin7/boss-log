# Boss Log

A voice-to-task manager for two users. Jason records voice memos on his phone — the app splits them into individual tasks that the admin can then manage (check off, edit, delete, export).

---

## What it does

- **Jason** logs in, taps the mic, and dictates a list of tasks. The app splits his speech into individual tasks automatically.
- **Admin** sees all tasks, grouped by recording session. Admin can check off tasks, edit them inline, delete them, filter by status, and export/import tasks as JSON.
- No backend. No API keys. Everything lives in the browser's localStorage.

---

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) and click **Add New → Project**
3. Import your GitHub repo
4. Click **Deploy** — no environment variables needed

---

## How to change PINs

Open `components/PinPad.js` and find this section near the top:

```js
const PINS = {
  '0000': 'jason',
  '3264': 'admin',
}
```

Replace `'0000'` and `'3264'` with your preferred 4-digit codes, then redeploy.

---

## Syncing tasks between devices

**Important:** localStorage is per-browser. If Jason records on his phone and you check tasks on your computer, they are in different browsers — tasks won't sync automatically.

**To transfer tasks between devices:**

1. On the device that has the tasks, go to the **Admin** view
2. Tap **↓ EXPORT JSON** — this downloads a `.json` file
3. Transfer that file to the other device (AirDrop, email, etc.)
4. On the other device, open **Admin** view and tap **↑ IMPORT JSON**
5. Select the file — tasks will merge in (duplicates are skipped)

---

## Security note

PINs are hardcoded in the frontend JavaScript (`components/PinPad.js`). Anyone who inspects the page source can find them. This app is designed for simple, trusted two-person use — not for protecting sensitive data. Do not store anything confidential in task text.

---

## Voice recording

The app uses the browser's built-in Web Speech API — no third-party service, no API keys, completely free. Works on Chrome and Safari on mobile. If the browser doesn't support voice recording, a text fallback will appear automatically.
