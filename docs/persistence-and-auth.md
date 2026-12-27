<a id="top"></a>

# Persistence, Sharing & Authentication

SimuIDE works offline with zero cloud accounts required, and supports optional **Firebase Auth + Firestore** or **Express + MongoDB** persistence when configured.

[← Back to README](../README.md) · [Architecture](architecture.md) · [Frontend Guide](frontend.md)

---

## 1. Local & Server-Free Persistence (Always On)

| Mechanism | Storage / Format | What it saves |
| :--- | :--- | :--- |
| **Sandbox Autosave** | `localStorage` | Current parts, wires, bend points, and sketch files across reloads (`src/hooks/useProjectFiles.ts`). |
| **Project Files** | `.simuide.json` | Complete portable Sandbox project (`format: "simuide-project"`, `src/project/serialize.ts`). |
| **Wokwi Import / Export** | `diagram.json` / `.zip` | Circuit diagrams and full multi-file project archives (`src/project/wokwi.ts`, `wokwiZip.ts`). |
| **Offline Share Links** | URL `#circuit=...` | Compressed project embedded in the URL fragment — no server stores or sees it (`src/project/shareLink.ts`). |
| **Learn Progress & Wires** | `localStorage` (`simuide.learn.v1`) | Completed labs, per-lesson wiring/positions/values, and JSON backup import/export (`public/curriculum/preview/progress.mjs`). |

---

## 2. Guest Mode (1 Hour / 24-Hour Cooldown)

Both **SimuIDE Learn** and **SimuIDE Sandbox** let learners click **Continue as guest** without creating an account:

- Grants **1 hour** of access per device every **24 hours**.
- Tracked on the client (`localStorage` key `simuide.guest.v1` + `simuide.deviceId.v1`) and on the server via an `HttpOnly`, `SameSite=Lax` signed cookie (`simuide_guest`) issued by `POST /api/auth/guest`.
- Guest progress remains in the current browser, apart from that of any account. Someone who signs in after working as a guest is asked whether to add that work to the account.

---

## 3. Firebase Auth + Cloud Firestore (Optional)

When the six `VITE_FIREBASE_*` keys are present in `.env`, `GET /api/auth/firebase-config` exposes the web client config to both workspaces:

- **Sign-in methods:** Google Sign-In popup and Email/Password (with password rules enforced in `src/lib/passwordRules.ts` and `public/src/sim/firebase-learn.mjs`: 8+ chars, uppercase, lowercase, digit, symbol).
- **Data layout (`firestore.rules`):**
  - `users/{uid}` — Profile metadata and UI preferences (`theme`, `teacherMode`, `preferredBoard`). Owner read/write only.
  - `users/{uid}/learnProgress/summary` — Merged Learn progress (`canvasJson` serialized string for Firestore compatibility), synced every 15 seconds on change. Owner read/write only.
  - `users/{uid}/circuits/{circuitId}` — Saved Sandbox projects. Owner read/write only.
  - `sharedCircuits/{shareId}` — Publicly readable shared circuits; only `ownerUid` can create, update, or delete.

---

## 4. Express Auth & Optional MongoDB Backend

The Express server provides an owner-scoped storage layer (`server/services/storageStore.js`) backed by Mongoose models (`User`, `Circuit`, `LearnProgress`):

- **Automatic fallback:** If `MONGODB_URI` is unset (or MongoDB is disconnected), `storageStore.js` transparently uses an isolated in-memory store for local development and tests.
- **Passwords & tokens:** Passwords are hashed with `scrypt` and random 16-byte salts (`server/services/authService.js`). Session tokens are HMAC-SHA256 signed using `JWT_SECRET` (auto-generated randomly per server boot if unset).
- **Cloud save flag:** Circuit CRUD routes (`/api/circuits/*`) are mounted **only when `ENABLE_CLOUD_SAVE=true`**. All mutating and private routes enforce `requireAuth`, scoped strictly to `req.user.id`. Only circuits explicitly shared via `POST /api/circuits/:id/share` are readable publicly at `GET /api/circuits/share/:shareId`.

### Relevant Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/firebase-config` | Public | Returns Firebase web client config when configured. |
| `GET` / `POST` | `/api/auth/guest` | Public | Reads or starts a 1h / 24h guest session. |
| `POST` | `/api/auth/register`, `/login` | Public | Creates or verifies a server-side account; returns signed token. |
| `GET` | `/api/auth/me` | Bearer | Returns the signed-in user summary. |
| `GET` / `PUT` | `/api/learn/progress` | Bearer | Fetches or stores Learn progress for the signed-in user. |
| `GET` / `POST` | `/api/circuits` | Bearer | Lists or saves owner-scoped circuits (`ENABLE_CLOUD_SAVE=true`). |
| `GET` / `DELETE` | `/api/circuits/:id` | Bearer | Loads or deletes an owned circuit (`ENABLE_CLOUD_SAVE=true`). |
| `POST` | `/api/circuits/:id/share` | Bearer | Generates a public read-only `shareId` (`ENABLE_CLOUD_SAVE=true`). |
| `GET` | `/api/circuits/share/:shareId` | Public | Fetches a publicly shared circuit (`ENABLE_CLOUD_SAVE=true`). |

<p align="right"><a href="#top">⬆️ Back to top</a></p>
