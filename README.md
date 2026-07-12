# 🏥 Smart Medical Clinics System

> A professional full-stack intelligent medical clinic management and online appointment booking system — built as a graduation project.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Technologies](#technologies)
- [User Roles](#user-roles)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Schema (ERD)](#database-schema)
- [API Endpoints](#api-endpoints)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Test Accounts](#test-accounts)

---

## 🌟 Overview

Smart Medical Clinics System is a comprehensive healthcare platform that allows patients to search for clinics and doctors, book appointments online, request emergency care, receive AI-powered medical guidance, and pay for services — all in one smart system.

---

## 🛠 Technologies

### Frontend
| Technology | Purpose |
|-----------|---------|
| React.js 18 | UI Framework |
| Tailwind CSS | Styling |
| React Router v6 | Navigation |
| Axios | HTTP Client |
| Socket.io-client | Real-time notifications |
| React Hot Toast | Notifications |
| Lucide React | Icons |
| date-fns | Date formatting |

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js | Runtime |
| Express.js | Web framework |
| JWT | Authentication |
| Bcrypt.js | Password hashing |
| Socket.io | Real-time communication |
| Nodemailer | Email service |
| Multer | File uploads |
| Morgan | HTTP logging |

### Database
| Technology | Purpose |
|-----------|---------|
| MongoDB | NoSQL Database |
| Mongoose | ODM |

### Third-party Services
| Service | Purpose |
|---------|---------|
| OpenAI GPT-3.5 | AI symptom analysis & chat |
| Stripe | Online payment processing |
| Google Maps API | Location & navigation |
| Gmail SMTP | Email notifications |

---

## 👥 User Roles

| Role | Description |
|------|-------------|
| **Patient** | Book appointments, pay online, request emergencies, use AI assistant |
| **Doctor** | View schedule, approve/reject appointments, add medical notes |
| **Clinic Manager** | Manage clinic, handle emergency requests, view statistics |
| **Admin** | Full system control — users, clinics, doctors, categories, stats |

---

## ✨ Features

### 🔐 Authentication
- Register with: First Name, Last Name, National ID, Email, Phone, Date of Birth, Password
- Login with JWT tokens
- Email verification
- Forgot / Reset password
- Role-based access control

### 👤 Patient Features
- Browse all clinics with search & filters
- Search by specialty / category
- Search by location (city, near me)
- View doctor profiles with ratings & reviews
- Book appointments with live time slot picker
- Cancel / view appointment history
- Pay online with credit card (Stripe)
- View payment history & download invoices
- Emergency request with unique ER number
- AI symptom analysis (specialty recommendation)
- AI chat assistant
- Real-time notifications (Socket.io + email)

### 👨‍⚕️ Doctor Features
- Personal dashboard with today's schedule
- View, confirm, reject appointments
- Add medical notes, diagnosis, prescription
- Profile management (working hours, fees)

### 🏥 Clinic Manager Features
- Clinic dashboard with revenue & stats
- Manage appointments (approve/reject)
- Handle emergency requests in real-time
- Edit clinic settings & working hours

### 🔧 Admin Features
- Complete statistics dashboard with charts
- User management (activate/deactivate)
- Clinic management
- Doctor account creation
- Category management (add new specialties)

### 🤖 AI Features
- Symptom analysis → specialty recommendation
- Urgency level assessment (Emergency / Urgent / Soon / Routine)
- Clinic recommendations based on specialty
- AI chat assistant for health queries

### 🗺 Maps Features
- View clinic location on Google Maps
- Open navigation directions
- Location-based clinic search

### 💳 Payment Features
- Stripe-powered secure payment
- Appointment payment flow
- Invoice generation
- Payment history

### 🚨 Emergency System
- One-click emergency request
- Unique emergency number (e.g., ER-58214)
- Real-time Socket.io notification to clinic
- Email alert to clinic manager
- Status tracking (pending → acknowledged → in_progress → resolved)

### 📧 Notification System
- Email: confirmation, reminders, cancellation, emergency alerts
- In-app: real-time via Socket.io
- Notification bell with unread count

---

## 📁 Project Structure

```
smart-medical-clinics/
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── appointmentController.js
│   │   ├── clinicController.js
│   │   ├── emergencyController.js
│   │   ├── paymentController.js
│   │   ├── aiController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js           (JWT protect + authorize)
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   ├── Clinic.js
│   │   ├── Category.js
│   │   ├── Appointment.js
│   │   ├── EmergencyRequest.js
│   │   ├── Payment.js
│   │   ├── Notification.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── clinics.js
│   │   ├── doctors.js
│   │   ├── appointments.js
│   │   ├── emergency.js
│   │   ├── payments.js
│   │   ├── categories.js
│   │   ├── notifications.js
│   │   ├── reviews.js
│   │   ├── ai.js
│   │   └── admin.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── utils/
│   │   ├── sendEmail.js
│   │   └── seeder.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── layout/
    │   │       ├── MainLayout.js
    │   │       └── DashboardLayout.js
    │   ├── context/
    │   │   ├── AuthContext.js
    │   │   └── SocketContext.js
    │   ├── pages/
    │   │   ├── HomePage.js
    │   │   ├── auth/
    │   │   │   ├── LoginPage.js
    │   │   │   ├── RegisterPage.js
    │   │   │   ├── ForgotPasswordPage.js
    │   │   │   ├── ResetPasswordPage.js
    │   │   │   └── VerifyEmailPage.js
    │   │   ├── patient/
    │   │   │   ├── PatientDashboard.js
    │   │   │   ├── ClinicsPage.js
    │   │   │   ├── ClinicDetailPage.js
    │   │   │   ├── DoctorsPage.js
    │   │   │   ├── DoctorDetailPage.js
    │   │   │   ├── BookAppointmentPage.js
    │   │   │   ├── MyAppointmentsPage.js
    │   │   │   ├── PaymentPage.js
    │   │   │   ├── PaymentHistoryPage.js
    │   │   │   ├── EmergencyPage.js
    │   │   │   ├── AIAssistantPage.js
    │   │   │   └── ProfilePage.js
    │   │   ├── doctor/
    │   │   │   ├── DoctorDashboard.js
    │   │   │   ├── DoctorAppointmentsPage.js
    │   │   │   └── DoctorProfilePage.js
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.js
    │   │   │   ├── AdminUsersPage.js
    │   │   │   ├── AdminClinicsPage.js
    │   │   │   ├── AdminCategoriesPage.js
    │   │   │   └── AdminDoctorsPage.js
    │   │   └── clinic/
    │   │       ├── ClinicManagerDashboard.js
    │   │       ├── ClinicAppointmentsPage.js
    │   │       ├── ClinicEmergencyPage.js
    │   │       └── ClinicSettingsPage.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── .env.example
    ├── package.json
    └── tailwind.config.js
```

---

## 🗄 Database Schema (ERD)

### Collections & Relationships

```
Users ─────────────────────────────────────────────────────────
│  _id, firstName, lastName, nationalId, email, phone,
│  dateOfBirth, password(hashed), role, avatar,
│  isEmailVerified, isActive, resetPasswordToken,
│  emailVerificationToken, lastLogin
│
├──► Doctors (user: ref→Users)
│      _id, user, specialty(ref→Categories), clinic(ref→Clinics),
│      bio, experience, workingHours[], appointmentDuration,
│      consultationFee, rating, reviewCount, isVerified
│
├──► Clinics (manager: ref→Users)
│      _id, name, description, image, manager,
│      categories[], doctors[], location{address, coordinates},
│      workingHours[], phone, email, rating, totalRevenue
│
├──► Appointments
│      _id, appointmentNumber(AP-XXXXX), patient(ref→Users),
│      doctor(ref→Doctors), clinic(ref→Clinics), date,
│      timeSlot{startTime, endTime}, status, symptoms,
│      medicalNotes, diagnosis, prescription, isPaid, paymentAmount
│
├──► EmergencyRequests
│      _id, emergencyNumber(ER-XXXXX), patient(ref→Users),
│      clinic(ref→Clinics), description, symptoms[], severity,
│      status, assignedDoctor, responseTime
│
├──► Payments
│      _id, invoiceNumber, patient(ref→Users),
│      appointment(ref→Appointments), clinic(ref→Clinics),
│      amount, currency, status, method, stripePaymentIntentId
│
├──► Notifications
│      _id, recipient(ref→Users), title, message, type,
│      isRead, data, readAt
│
├──► Reviews
│      _id, patient(ref→Users), doctor(ref→Doctors),
│      clinic(ref→Clinics), appointment(ref→Appointments),
│      rating(1-5), comment, isVerified
│
└──► Categories
       _id, name, nameAr, description, icon, color, isActive
```

---

## 🔌 API Endpoints

### Auth  `/api/auth`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new patient | Public |
| POST | `/login` | Login | Public |
| GET | `/me` | Get current user | 🔒 |
| POST | `/forgot-password` | Send reset email | Public |
| PUT | `/reset-password/:token` | Reset password | Public |
| GET | `/verify-email/:token` | Verify email | Public |
| PUT | `/update-password` | Change password | 🔒 |
| POST | `/logout` | Logout | 🔒 |

### Clinics  `/api/clinics`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all clinics (with filters) | Public |
| GET | `/:id` | Get clinic details | Public |
| POST | `/` | Create clinic | 🔒 Manager/Admin |
| PUT | `/:id` | Update clinic | 🔒 Manager/Admin |
| DELETE | `/:id` | Delete clinic | 🔒 Admin |
| GET | `/:id/stats` | Clinic statistics | 🔒 Manager/Admin |

### Appointments  `/api/appointments`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/slots/:doctorId` | Get available slots | 🔒 |
| POST | `/` | Book appointment | 🔒 Patient |
| GET | `/my` | Get my appointments | 🔒 Patient |
| GET | `/doctor` | Doctor's appointments | 🔒 Doctor |
| GET | `/:id` | Single appointment | 🔒 |
| PUT | `/:id/status` | Update status | 🔒 Doctor/Admin |
| PUT | `/:id/cancel` | Cancel appointment | 🔒 Patient |

### Emergency  `/api/emergency`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Create emergency request | 🔒 Patient |
| GET | `/my` | Patient emergency history | 🔒 Patient |
| GET | `/clinic/:clinicId` | Clinic emergencies | 🔒 Manager/Admin |
| PUT | `/:id/status` | Update status | 🔒 Manager/Admin |

### Payments  `/api/payments`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/create-intent` | Create Stripe payment intent | 🔒 Patient |
| POST | `/confirm` | Confirm payment | 🔒 Patient |
| GET | `/my` | Payment history | 🔒 Patient |
| GET | `/:id/invoice` | Get invoice | 🔒 |

### AI  `/api/ai`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/analyze-symptoms` | AI symptom analysis | 🔒 |
| POST | `/chat` | AI chat assistant | 🔒 |

### Admin  `/api/admin`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/stats` | Dashboard statistics | 🔒 Admin |
| GET | `/users` | All users | 🔒 Admin |
| PUT | `/users/:id/toggle-status` | Activate/deactivate user | 🔒 Admin |
| POST | `/doctors` | Create doctor account | 🔒 Admin |

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js >= 18.x
- MongoDB >= 6.x (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your values

# Frontend
cd frontend
cp .env.example .env
# Edit .env with your values
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

### 4. Start Development

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm start
```

### 5. Access the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

---

## ⚙️ Environment Variables

### Backend `.env`

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/smart_medical_clinics

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=30d

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@smartmedical.com
EMAIL_FROM_NAME=Smart Medical Clinics

# URLs
CLIENT_URL=http://localhost:3000

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxx

# OpenAI
OPENAI_API_KEY=sk-xxxxxxxxxxxx

# Google Maps
GOOGLE_MAPS_API_KEY=AIzaxxxxxxxxxxxx
```

### Frontend `.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_KEY=AIzaxxxxxxxxxxxx
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_xxxxxxxxxxxx
```

---

## 🔑 Test Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smartmedical.com | Admin@123456 |
| Clinic Manager | manager@smartmedical.com | Manager@123456 |
| Doctor (Cardiology) | doctor1@smartmedical.com | Doctor@123456 |
| Doctor (Pediatrics) | doctor2@smartmedical.com | Doctor@123456 |
| Doctor (General) | doctor3@smartmedical.com | Doctor@123456 |
| Patient | patient@smartmedical.com | Patient@123456 |

---

## 🏥 Medical Categories

| Category | Arabic | Color |
|----------|--------|-------|
| Pediatrics | طب الأطفال | #f59e0b |
| Orthopedics | العظام | #8b5cf6 |
| Dental | الأسنان | #06b6d4 |
| Cardiology | القلب | #ef4444 |
| Dermatology | الجلدية | #ec4899 |
| Ophthalmology | العيون | #14b8a6 |
| Neurology | الأعصاب | #6366f1 |
| ENT | أنف وأذن وحنجرة | #f97316 |
| Gynecology | النساء والتوليد | #d946ef |
| General Medicine | الطب العام | #2563eb |

---

## 🔒 Security Features

- **JWT Authentication** with expiry and refresh
- **Password Hashing** using bcrypt (12 salt rounds)
- **Role-Based Access Control** (patient / doctor / clinic_manager / admin)
- **Input Validation** via express-validator
- **Protected Routes** (frontend + backend)
- **Email Verification** before account activation
- **Rate Limiting** (configurable)
- **Mongoose sanitization** against injection

---

## 📱 UI Design System

| Token | Value |
|-------|-------|
| Primary Blue | #2563EB |
| Light Background | #F8FAFC |
| Card Shadow | `0 2px 15px rgba(0,0,0,0.07)` |
| Border Radius | 16px (cards), 12px (inputs) |
| Font | Inter |

---

## 📞 Contact

Smart Medical Clinics System — Graduation Project 2024

Built with ❤️ for better healthcare management.
