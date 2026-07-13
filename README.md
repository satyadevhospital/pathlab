# Hospital Lab/Consultation Report App

Two-role system: **Admin** (hospital staff) upload patient reports as images; **Patient**
logs in with their mobile number to view and download their own reports.

## Tech stack (confirmed / adjusted from the brief)

| Layer | Choice | Why |
|---|---|---|
| Mobile app | **React Native + Expo, TypeScript** | As requested. Expo gives managed camera/gallery/file-system/secure-store APIs without native build setup, and EAS Build handles Android-first / iOS-later later without ejecting. |
| Backend | **Node.js + Express** | As requested. Simple, well understood, easy to deploy anywhere (Render/Railway/EC2). |
| Database | **PostgreSQL, via Prisma ORM** (not Firestore) | The data model is relational (User → Reports → ReportImages, with FKs and a hard uniqueness constraint on `mobile_number`). Postgres enforces that at the DB level; Firestore doesn't have real unique constraints or joins, which would push that logic into application code and make "group reports by category" queries clunkier. Prisma keeps migrations and setup fast, so we don't lose much of Firestore's "less ops" advantage. |
| Image storage | **Cloudinary** (not raw S3) | Built-in on-upload transformations mean compression/resizing is one API parameter instead of a separate pipeline, and the free tier + SDK setup is faster to scaffold than provisioning an S3 bucket + IAM policy. We still resize/re-encode server-side with `sharp` before upload, so bandwidth to Cloudinary is also minimized. Swapping to S3 later only touches `src/services/image.service.js`. |
| Auth | **JWT**, admin = username/password (bcrypt), patient = mobile number + OTP | As requested. OTP delivery is behind a provider interface (`src/services/otp.service.js`) with a console-log stub — see TODOs. |

## Repo layout

This is a **two-folder repo, not an npm workspace monorepo** — the backend and mobile
app have almost no shared code (different runtimes, different package ecosystems), so a
shared workspace would add tooling complexity for little benefit. Each has its own
`package.json` and is installed/run independently.

```
backend/                Node + Express REST API
  prisma/
    schema.prisma        Data model (Admin, User, Category, Report, ReportImage, OtpCode)
    seed.js               Seeds default categories + one admin user
  src/
    config/               env, Prisma client, Cloudinary client
    middleware/            auth (JWT), validation (zod), multer upload, error handler
    controllers/           request handlers
    routes/                 route wiring, split by admin/patient/shared
    services/               otp.service.js, image.service.js (compress + upload)
    utils/                  ApiError, asyncHandler, jwt helpers, zod schemas
  .env.example

mobile/                  Expo (React Native + TypeScript) app
  src/
    api/                    axios client + typed API calls
    context/AuthContext.tsx  role/session state, backed by expo-secure-store
    navigation/              Auth / Admin / Patient navigators (role-based root switch)
    screens/admin/           patient search, create, detail, upload report
    screens/patient/         report categories, report list, report viewer, profile
    components/               shared UI (buttons, text fields, cards, loading states)
  App.tsx
  .env.example
```

## Data model

See [backend/prisma/schema.prisma](backend/prisma/schema.prisma). Matches the brief's
draft with one addition: an `OtpCode` table (short-lived hashed codes, not stored in
`User`) so multiple OTP requests/attempts don't stomp on each other and old codes expire
cleanly. `mobile_number` is `@unique` on `User` at the DB level.

Categories are a table, not an enum — seeded with Lab Report / Consultation / Medicines /
Other (`backend/prisma/seed.js`), and admins can add more via `POST /api/admin/categories`.

## Quick check (already set up in this workspace)

Both servers have been installed, migrated/seeded, and are runnable locally with **no
external accounts required**:

- **Database**: SQLite (`backend/prisma/dev.db`) instead of Postgres, so there's nothing
  to install. See the DEV NOTE at the top of `schema.prisma` for switching to Postgres later.
- **Image storage**: Cloudinary credentials are still placeholders, so uploads
  automatically fall back to local disk (`backend/uploads/`, served at `/uploads`) — see
  `isCloudinaryConfigured()` in `src/services/image.service.js`. Once you drop in real
  Cloudinary keys, it switches over automatically.
- **OTP**: `OTP_PROVIDER=console` logs the code to the backend terminal instead of
  sending a real SMS — watch the `npm run dev` output for a line like
  `[OTP] 9876543210 -> 027907` after requesting one.
- **Seeded admin**: username `admin`, password `ChangeMe123!` (from `SEED_ADMIN_*` in `.env`).

To run it yourself:
```bash
# Terminal 1 - backend
cd backend && npm run dev            # http://localhost:4000

# Terminal 2 - mobile, in the browser (fastest way to click around)
cd mobile && npm run web             # http://localhost:8081

# Terminal 2 alternative - on your phone via Expo Go
cd mobile && npm start               # scan the QR code
# (set EXPO_PUBLIC_API_URL in mobile/.env to your machine's LAN IP first, not localhost)
```
The web build is for quick iteration only — camera capture isn't available in a browser
(the upload screen shows an alert and falls back to Gallery/file picker), and it's
missing Expo Go's native polish. For the real experience, run it on a device/emulator.

### Backend (from scratch)
```bash
cd backend
npm install
cp .env.example .env        # SQLite + local storage by default; fill in Postgres/Cloudinary/OTP vars when ready for production
npm run prisma:migrate      # creates tables from schema.prisma
npm run seed                # seeds categories + a default admin (see SEED_ADMIN_* in .env)
npm run dev                 # http://localhost:4000
```

### Mobile (from scratch)
```bash
cd mobile
npm install
npx expo install --fix      # aligns native package versions to your installed Expo SDK
cp .env.example .env        # set EXPO_PUBLIC_API_URL (use your machine's LAN IP for a physical device)
npx expo start
```

The mobile app has no app icon/splash image checked in yet — Expo will use its defaults
until you add `assets/icon.png` etc. and reference them in `mobile/app.json`.

## Key flows implemented

1. **Admin auth + create patient** — `POST /api/admin/auth/login`, `POST /api/admin/patients`
2. **Admin upload flow** — pick patient → `UploadReportScreen` (category chips, camera/gallery via `expo-image-picker`, multi-image) → `POST /api/admin/patients/:patientId/reports` (multipart) → server resizes/compresses with `sharp` and uploads to Cloudinary
3. **Patient OTP login** — `POST /api/auth/otp/request` → `POST /api/auth/otp/verify` → JWT
4. **Patient home** — reports grouped by category (`GET /api/patient/reports`), tap through to a swipeable full-image viewer with per-page download (saves to gallery via `expo-media-library`, falls back to the share sheet)

## Authorization notes

- `requireAdmin` / `requirePatient` middleware (`backend/src/middleware/auth.js`) verify the JWT and attach `req.admin` / `req.patient`.
- Every patient-facing report route scopes the Prisma query to `req.patient.id` (see `getOwnReport`, `listOwnReportsGrouped` in `report.controller.js`) — a patient JWT can never fetch another patient's report by guessing an ID.
- Admin routes are staff-only; there's currently one admin role tier (`SUPER_ADMIN`/`STAFF` exists in the schema for future permission splitting, but both currently pass the same `requireAdmin` check — see TODO below).

## TODOs left for you (business decisions, not scaffolding gaps)

- **OTP provider**: `backend/src/services/otp.service.js` has a `console` stub that logs the code instead of sending an SMS. Wire up Twilio Verify or MSG91 (env vars are already stubbed in `.env.example`) before this goes near real patients.
- **Mobile number format**: validators assume 10-digit Indian numbers (`backend/src/utils/validators.js`, `mobile/src/screens/auth/PatientLoginScreen.tsx`). Adjust if the hospital serves other countries.
- **Exact report categories**: seeded with Lab Report / Consultation / Medicines / Other per the brief. Add/rename via `POST /api/admin/categories` or edit `prisma/seed.js`.
- **Admin account provisioning**: there's no "create admin" UI/endpoint yet — the only way to create one today is `npm run seed` (one admin) or a direct DB insert. Decide whether you want a super-admin screen for this or to keep it manual.
- **Report edit UI**: the API supports `PATCH /api/admin/reports/:id`, but the mobile app currently only exposes delete from the patient detail screen's report menu (see TODO comment in `PatientDetailScreen.tsx`). Add an edit form if staff need to fix typos in title/doctor/date after upload without deleting and re-uploading.
- **Admin role tiers**: `AdminRole` (`SUPER_ADMIN`/`STAFF`) exists in the schema but every admin currently has equal API access. Add permission checks if you want to restrict e.g. patient deletion to super admins.
- **Rate limiting / abuse protection**: only the OTP endpoints have `express-rate-limit` applied. Consider adding it more broadly before production.
- **Tests**: none included yet — the scaffold prioritized getting the full flow wired end-to-end first.
