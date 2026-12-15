<<<<<<< HEAD
# 🐾 PawCare – Pet Healthcare Management Platform (MERN)

Pet owners register, manage multiple pets, book vet appointments (with double-booking protection), view prescriptions
and track medical history. Veterinary staff create prescriptions/clinical records through role-protected APIs.

```
pet-healthcare-platform/
  frontend/   React (Vite) + Tailwind + React Router + Axios + React Hook Form + Recharts + Lucide
  backend/    Node + Express + Mongoose (MongoDB Atlas) + JWT + bcrypt + Multer + Cloudinary
```

## 1. Run locally

**Requirements:** Node.js 18+, a free MongoDB Atlas cluster (Network Access → allow your IP, or `0.0.0.0/0` for testing).

```bash
# Backend
cd backend
npm install
cp .env.example .env        # then fill in MONGODB_URI and JWT_SECRET
npm run seed                # optional: demo data (development only)
npm run dev                 # http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### Seed accounts (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Pet owner | demo@petcare.test | Demo@12345 |
| Vet | sarah.vet@petcare.test (also rohan / anita / imran) | Vet@12345 |
| Admin | admin@petcare.test | Admin@12345 |

The web dashboard is the **owner portal**. Vet/admin logins work against the API (use Postman/Thunder Client) — see below.

## 2. Deploy on Vercel (two projects, one repo)

Push the whole folder to GitHub, then create **two** Vercel projects from the same repo.

### A) Backend  → Root Directory: `backend`
- Framework preset: **Other**. No build command needed.
- Environment variables (Project → Settings → Environment Variables):

| Variable | Value |
|---|---|
| `MONGODB_URI` | your Atlas connection string (include the DB name, e.g. `/pet-healthcare`) |
| `JWT_SECRET` | long random string |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | your frontend URL, e.g. `https://pawcare.vercel.app` (no trailing slash; comma-separate multiple) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | from cloudinary.com – **required** for photo/document uploads (Vercel's disk is read-only) |
| `CRON_SECRET` | random string – secures the daily reminder cron |
| `TIMEZONE` | e.g. `Asia/Kolkata` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | optional, for password-reset emails |

- Atlas → Network Access must allow Vercel (use `0.0.0.0/0`).
- Deploy, then open `https://<backend>.vercel.app/api/health` – you should see `{"status":"ok"}`.

### B) Frontend → Root Directory: `frontend`
- Framework preset: **Vite** (build `npm run build`, output `dist`).
- Environment variable: `VITE_API_URL = https://<backend>.vercel.app/api`
- Deploy. `frontend/vercel.json` already handles client-side routing (no 404 on refresh).
- Go back to the backend project and make sure `CLIENT_URL` equals the frontend URL, then redeploy the backend.

### Seeding production
Run the seed **from your computer** pointing to the Atlas DB if you want demo data:
`cd backend && NODE_ENV=development npm run seed` (with `MONGODB_URI` set in `.env`). Never seed a real production database — it wipes all collections.

## 3. API overview
All routes are under `/api`, JSON, `Authorization: Bearer <token>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` · `POST /auth/forgot-password` · `POST /auth/reset-password/:token` |
| Pets (owner) | `POST/GET /pets` · `GET/PUT/DELETE /pets/:id` (multipart, field `photo`) |
| Vets | `GET /veterinarians` · `GET /veterinarians/:id/slots?date=YYYY-MM-DD` |
| Appointments | `POST/GET /appointments` · `GET/PUT/DELETE /appointments/:id` (DELETE = cancel, PUT = reschedule) · `PATCH /appointments/:id/status` (vet/admin) |
| Prescriptions | `GET /prescriptions` (filters `pet,status,from,to`) · `GET /prescriptions/:id` · `POST` / `PUT /:id` (**vet/admin only**) |
| Medical records | `GET /medical-records` · `GET /:id` · `POST` (owners: documents only; vets/admins: full clinical records, multipart `files`) · `PUT /:id` (vet/admin) · `DELETE /:id` (owner, own documents) |
| Notifications | `GET /notifications` · `PUT /notifications/:id/read` · `PUT /notifications/read-all` · `DELETE /notifications/:id` |
| Profile | `GET/PUT /users/profile` · `PUT /users/password` |
| Dashboard | `GET /dashboard` |

### Example: vet creates a prescription
```bash
# 1) login as vet → copy data.token
curl -X POST $API/auth/login -H 'Content-Type: application/json' -d '{"email":"sarah.vet@petcare.test","password":"Vet@12345"}'
# 2) create
curl -X POST $API/prescriptions -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"petId":"<petId>","medicineName":"Amoxicillin","dosage":"250 mg","frequency":"Twice daily","duration":"7 days","durationDays":7,"instructions":"After food"}'
```

## 4. Notes on design decisions
- **Double-booking:** checked in the API *and* enforced by a unique partial index on `Appointment.slotKey` (only set while an appointment is pending/confirmed), so races return `409`.
- **Booking status:** with `AUTO_CONFIRM_APPOINTMENTS=true` (default) bookings are confirmed instantly. Set `false` to keep them *Pending* until staff call `PATCH /appointments/:id/status`.
- **Authorization:** owners only ever query documents filtered by their own `owner` id; prescriptions and clinical records can only be written by `vet`/`admin` roles. Public signup always creates `owner` accounts.
- **Reminders:** appointment (today/tomorrow), vaccination (due in 7 days) and follow-up (3 days) reminders are generated by the daily Vercel cron (`backend/vercel.json`) and also whenever the owner opens Notifications. Vercel Hobby plans allow daily cron only.
- **Uploads:** max 4 MB per request (Vercel limit ≈ 4.5 MB). Without Cloudinary configured, files fall back to inline data URIs in development only.
- **PDF download:** "Download PDF" opens the browser print dialog → choose *Save as PDF*.
- **Password reset:** needs SMTP in production. Without SMTP, in development the reset link is shown on screen / logged.
- Cold starts: first request after idle on Vercel serverless can take a few seconds (DB connection is cached afterwards).
=======
# pet-healthcare
PawCare: a full-stack MERN pet healthcare platform for managing pets, vet appointments, prescriptions and medical history.
>>>>>>> 219e30376a64f0cdcccef81a9420cf37853705ba
