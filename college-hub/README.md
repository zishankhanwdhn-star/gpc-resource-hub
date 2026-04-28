# 🎓 Smart College Resource Hub
**Government Polytechnic College Waidhan — RGPV University**

> Full-stack academic resource portal — Django + React + SQLite. Branch/Semester/Subject/Unit wise study material management with admin approval system.

---

## 🗂️ Project Structure

```
college-hub/
├── backend/              ← Django (Python)
│   ├── college_hub/      ← Settings, URLs, WSGI
│   ├── api/              ← Models, Views, URLs, Serializers
│   │   └── management/commands/seed.py
│   ├── manage.py
│   ├── requirements.txt
│   ├── Procfile          ← Railway deployment
│   └── runtime.txt       ← Python 3.11
│
└── frontend/             ← React + Vite + Tailwind
    ├── src/
    │   ├── pages/        ← All pages
    │   ├── components/   ← Header, AdminLayout, UI
    │   ├── services/api.js
    │   └── context/AuthContext.jsx
    └── package.json
```

---

## ⚡ LOCAL SETUP (5 Steps)

### Backend
```bash
cd college-hub/backend

# 1. Virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

# 2. Install packages
pip install -r requirements.txt

# 3. Setup .env
cp .env.example .env

# 4. Database + seed data
python manage.py migrate
python manage.py seed

# 5. Run server
python manage.py runserver 8000
```

### Frontend
```bash
cd college-hub/frontend

npm install
npm run dev
```

**Open:** http://localhost:5173

---

## 🔑 Default Login

| Role    | Email                        | Password   |
|---------|------------------------------|------------|
| Admin   | admin@gpcwaidhan.ac.in       | Admin@123  |
| Student | Register on /register page   | Your choice|

---

## 🌍 DEPLOY ON RAILWAY + VERCEL (Free)

### Backend → Railway.app

1. **Push to GitHub first:**
```bash
git init && git add . && git commit -m "initial"
git remote add origin https://github.com/USERNAME/college-hub.git
git push -u origin main
```

2. Go to **railway.app** → New Project → Deploy from GitHub
3. Select your repo → set **Root Directory:** `backend`
4. Add **PostgreSQL** database (+ New → Database → PostgreSQL)
5. Add these **Environment Variables:**
```
SECRET_KEY        = any-long-random-string-here
DEBUG             = False
ALLOWED_HOSTS     = *
CORS_ALLOWED_ORIGINS = https://your-app.vercel.app
ADMIN_EMAIL       = admin@gpcwaidhan.ac.in
ADMIN_PASSWORD    = Admin@123
```
6. Set **Start Command:** (already in Procfile — Railway reads it automatically)
7. Click **Deploy** → Wait 3-5 min → Get your URL

> The Procfile runs: `migrate → seed → gunicorn` automatically!

---

### Frontend → Vercel.com

1. Go to **vercel.com** → New Project → Import GitHub repo
2. Set **Root Directory:** `frontend`
3. Add **Environment Variable:**
```
VITE_API_URL = https://your-railway-url.up.railway.app
```
4. Click **Deploy** → Done!

---

### Fix CORS (important!)

After Vercel deploy, add Vercel URL to Railway env:
```
CORS_ALLOWED_ORIGINS = https://your-app.vercel.app
```
Then Railway auto-redeploys.

---

## 📡 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register/ | Register student |
| POST | /api/auth/login/ | Login |
| GET  | /api/academic/branches/ | List branches |
| GET  | /api/academic/branches/{id}/semesters/ | Semesters |
| GET  | /api/academic/semesters/{id}/subjects/ | Subjects |
| GET  | /api/academic/subjects/{id}/units/ | Units |
| POST | /api/resources/upload/ | Upload file |
| GET  | /api/resources/unit/{id}/ | Get unit resources |
| GET  | /api/resources/search/?q= | Search |
| GET  | /api/resources/{id}/download/ | Download file |
| GET  | /api/admin/stats/ | Dashboard stats |
| GET  | /api/admin/pending/ | Pending approvals |
| PUT  | /api/admin/resources/{id}/approve/ | Approve/Reject |
| POST | /api/admin/academic/branch/ | Add branch |
| POST | /api/admin/academic/subjects/ | Add subject |
| POST | /api/admin/academic/units/ | Add unit |
| DELETE | /api/admin/academic/subjects/{id}/ | Delete subject |
| DELETE | /api/admin/academic/units/{id}/ | Delete unit |

---

## 🎯 Features

- ✅ Branch / Semester / Subject / Unit hierarchy
- ✅ Admin can add/delete branches, subjects, units
- ✅ File upload with drag & drop (PDF, JPG, PNG, DOC)
- ✅ Admin approval system (Approve / Reject with reason)
- ✅ Student notifications on approval/rejection
- ✅ Download & view tracking (access logs)
- ✅ Analytics dashboard (charts, top contributors)
- ✅ Search across all resources
- ✅ JWT authentication (student + admin roles)
- ✅ Duplicate file detection (SHA-256)
- ✅ Mobile responsive design
- ✅ Auto-seeds CSE branch with all subjects & units

---

## 🏫 Pre-seeded Data

| Branch | Semesters | Subjects | Units |
|--------|-----------|----------|-------|
| CSE    | 6         | 24       | 120+  |
| ME     | 6         | —        | —     |
| EE     | 6         | —        | —     |
| CE     | 6         | —        | —     |
| EC     | 6         | —        | —     |
| IT     | 6         | —        | —     |

*Other branches — admin se subjects & units add karo*

---

## 🔧 Tech Stack

| Layer    | Technology            |
|----------|-----------------------|
| Backend  | Django 4.2 + DRF      |
| Auth     | JWT (SimpleJWT)       |
| Database | SQLite (dev) / PostgreSQL (prod via Railway) |
| Frontend | React 18 + Vite       |
| Styling  | Tailwind CSS          |
| Charts   | Recharts              |
| Deploy   | Railway + Vercel      |

---

*Built for GPC Waidhan, RGPV University © 2024*
