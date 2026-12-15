# 🐾 PawCare – Pet Healthcare Management Platform

A full-stack **MERN** application where pet owners register, manage multiple pets, book veterinary appointments, view prescriptions and track each pet's medical history from a modern, responsive dashboard.

## ✨ Features

- **Authentication:** register, login, logout, forgot/reset password, JWT sessions, persistent login
- **Role-based access:** pet owners, veterinarians and admins; owners only ever see their own data
- **Pet management:** multiple pets, profile photos, allergies, conditions, microchip, edit/delete with confirmation, pet switcher
- **Appointments:** live slot availability, in-person or online, reschedule, cancel, status tracking
- **Double-booking protection:** checked in the API and enforced by a unique database index
- **Prescriptions:** read-only for owners, active/completed filters, filter by pet and date, PDF download/print
- **Medical history:** timeline of consultations, vaccinations, surgeries and lab reports, with document upload and download
- **Notifications:** confirmation, reminder, cancellation, prescription, vaccination and follow-up alerts
- **Dashboard:** stats, recent pets, upcoming appointments, recent activity and an appointment chart
- **Profile & settings:** update details, avatar, address, change password

## 🧱 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios, React Hook Form, Recharts, Lucide React, react-hot-toast |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs, Multer, Nodemailer |
| Database / storage | MongoDB Atlas, Cloudinary |
| Deployment | Vercel (frontend + serverless backend as services in one project) |

## 📁 Project Structure

```
pet-healthcare-platform/
├── frontend/
│   └── src/ components · pages · layouts · context · hooks · services · utils · assets
│        App.jsx · main.jsx
└── backend/
    ├── api/            Vercel serverless entry
    ├── config/         db + cloudinary
    ├── controllers/    request handlers
    ├── middleware/     auth, upload, errors
    ├── models/         Mongoose schemas
    ├── routes/         REST routes
    ├── services/       notifications, reminders, availability, uploads
    ├── utils/          helpers, seed script
    ├── app.js          Express app
    └── server.js       local entry
```

## 🚀 Run Locally

**Requirements:** Node.js 18+ and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env     # Windows: copy .env.example .env
```
Edit `.env` and set at least `MONGODB_URI` and `JWT_SECRET`.

Generate a secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Then:
```bash
npm run seed    # optional demo data (wipes the database!)
npm run dev     # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm run dev              # http://localhost:5173
```

### Demo accounts (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Pet owner | demo@petcare.test | Demo@12345 |
| Vet | sarah.vet@petcare.test | Vet@12345 |
| Admin | admin@petcare.test | Admin@12345 |

The web dashboard is the **owner portal**. Vet and admin accounts use the role-protected API.

## 🔐 Environment Variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Local port (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Allowed frontend origin(s), comma separated, no trailing slash |
| `TIMEZONE` | Clinic timezone, e.g. `Asia/Kolkata` |
| `MONGODB_URI` | MongoDB Atlas connection string (include the database name) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token secret and lifetime (default `7d`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Required in production for uploads |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional, for password-reset emails |
| `AUTO_CONFIRM_APPOINTMENTS` | `true` (default) confirms bookings instantly; `false` keeps them Pending |
| `CRON_SECRET` | Secures the daily reminder cron |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Optional API base URL override, ending in `/api`; defaults to `http://localhost:5000/api` in development and `/api` in production |

## ☁️ Deploy on Vercel

1. Import the repository as **one Vercel project** from its repository root. The root `vercel.json` builds the `backend` and `frontend` services together and routes `/api/*` to the backend and all other paths to the frontend.
2. Add the backend environment variables from `backend/.env.example` to the Vercel project. Set `CLIENT_URL` to the project's public URL (or custom domain); the API and frontend share that origin. Do not set `VITE_API_URL` for this deployment: the frontend uses `/api` and the public rewrite routes those requests to the backend.
3. Configure MongoDB Atlas network access for Vercel and set production credentials for the database, JWT, uploads, email, and cron as needed.
4. Deploy and check `https://<project-domain>/api/health`.
5. A fresh database has no vets. Run `npm run seed` locally against Atlas for demo data, or create `Veterinarian` documents manually.

> Environment variable changes on Vercel only take effect after a redeploy.

## 🔌 API Overview

All routes are under `/api`, JSON, with `Authorization: Bearer <token>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` · `POST /auth/forgot-password` · `POST /auth/reset-password/:token` |
| Pets (owner) | `POST/GET /pets` · `GET/PUT/DELETE /pets/:id` |
| Veterinarians | `GET /veterinarians` · `GET /veterinarians/:id/slots?date=YYYY-MM-DD` |
| Appointments | `POST/GET /appointments` · `GET/PUT/DELETE /appointments/:id` (PUT reschedules, DELETE cancels) · `PATCH /appointments/:id/status` (vet/admin) |
| Prescriptions | `GET /prescriptions` · `GET /prescriptions/:id` · `POST`, `PUT /:id` (vet/admin only) |
| Medical records | `GET /medical-records` · `GET /:id` · `POST` · `PUT /:id` (vet/admin) · `DELETE /:id` (owner's own documents) |
| Notifications | `GET /notifications` · `PUT /notifications/:id/read` · `PUT /notifications/read-all` · `DELETE /notifications/:id` |
| Profile | `GET/PUT /users/profile` · `PUT /users/password` |
| Dashboard | `GET /dashboard` |

**Example: a vet creates a prescription**
```bash
curl -X POST $API/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"sarah.vet@petcare.test","password":"Vet@12345"}'      # copy data.token

curl -X POST $API/prescriptions -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"petId":"<petId>","medicineName":"Amoxicillin","dosage":"250 mg","frequency":"Twice daily","duration":"7 days","durationDays":7,"instructions":"After food"}'
```

## 🧠 Design Notes

- **Double-booking:** a unique partial index on `Appointment.slotKey` (set only while pending or confirmed) makes simultaneous bookings fail with `409`.
- **Authorization:** owner queries are always filtered by `owner`. Prescriptions and clinical records can only be written by `vet` or `admin`. Public signup always creates an `owner`.
- **Reminders:** a daily Vercel cron (`backend/vercel.json`) plus on-demand generation when an owner opens Notifications. Duplicates are prevented by a `dedupeKey`.
- **Uploads:** max 4 MB per request (Vercel limit). Without Cloudinary, files fall back to inline data in development only.
- **PDF:** the Download button opens the browser print dialog, so choose *Save as PDF*.
- **Password reset:** needs SMTP in production. In development the reset link is shown on screen.
- **Serverless:** the first request after idle can be slow while the database connection is established.

## 🛠 Troubleshooting

| Problem | Fix |
|---|---|
| `querySrv EBADNAME` | `MONGODB_URI` still contains the `<cluster>` placeholder; paste the real Atlas string |
| `querySrv ECONNREFUSED` | DNS issue: use `require('dns').setServers(['8.8.8.8','1.1.1.1'])` locally, change system DNS, or use the non-SRV Atlas string |
| Timeout / server selection error | Add your IP in Atlas → Network Access |
| CORS error | `CLIENT_URL` must exactly match the frontend origin; redeploy the backend |
| Frontend calls `localhost` in production | Set `VITE_API_URL` and redeploy the frontend |
| Uploads fail in production | Set the `CLOUDINARY_*` variables |

## 📄 License

MIT: free to use and modify.
