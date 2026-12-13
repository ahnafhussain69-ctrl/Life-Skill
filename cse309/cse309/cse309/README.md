# Jibon Shikkha And Dokkho (জীবন শিক্ষা ও দক্ষতা)
### An Interactive Computer Literacy & Life Skills Learning Platform
**Independent University, Bangladesh (IUB) • Department of Computer Science & Engineering**  
**Course:** CSE309 (Web Applications & Internet Technologies)

---

## 🌟 1. Project Overview
**Jibon Shikkha And Dokkho** is an interactive web application designed with a **modern Glassmorphism UI** (frosted translucent cards, `backdrop-filter` blur, aurora gradient background, and responsive desktop/mobile layout), bilingual support (**English / বাংলা**), and a **Firebase Authentication + Cloud Firestore** backend with automatic `localStorage` fallback.

---

## 🚀 2. Core Features (6 Interactive Modules)

1. **Typing Practice** — Real-time WPM speed and accuracy tracking, selectable timers (`30s`, `60s`, `120s`), live character highlighting, and completion scorecard modal.
2. **Keyboard Shortcuts** — Interactive 8-challenge shortcut trainer (`Ctrl+C`, `Ctrl+V`, `Ctrl+X`, `Ctrl+Z`, `Ctrl+S`, `Ctrl+A`, `Ctrl+F`, `Ctrl+P`) with physical keyboard detection, clickable virtual PC keyboard, and streak counter.
3. **Budget Planner** — Monthly income & expense management, dynamic SVG donut chart, smart saving tips, and printable/copyable budget statement export.
4. **CV Builder & Export** — 2-column Professional CV Layout with circular **Profile Photo upload**, live preview (Profile, Contact, Skills, Languages, Education, Work Experience, Projects, Certifications, Volunteer Experience, References), and 1-page A4 `@media print` PDF export.
5. **AI Assistant** — Interactive Q&A assistant supporting English & বাংলা queries with suggested topic pills.
6. **Progress Tracker** — Dynamic per-user tracking of overall progress (`%`), module milestones (`Not started` / `In progress` / `Completed`), skill performance scores, and completed practice tasks (`X of 12`), synced across sessions.

---

## 🔐 3. Authentication, Backend & Admin Panel

- **Firebase Backend ([js/firebase-service.js](js/firebase-service.js)):**
  - **Firebase Authentication** (`Email/Password` Sign Up & Log In).
  - **Cloud Firestore** (`users/{uid}` collection) storing user profile, CV data, Budget data, and Progress Tracker activity, with automatic `localStorage` fallback.
- **Learner Profile (`My Profile`):** Edit name, institution, language, and password.
- **Administrator Panel (`admin@example.com` / `admin123`):**
  - **Registered Students & Learner Progress:** View all registered students' names, emails, institutions, progress bars, and average scores; reset progress or remove accounts.
  - **Manage Modules:** Add new modules, edit module titles/review status, and toggle Publish/Unpublish.
- **Demo Accounts:**
  - **Learner:** `ayesha@example.com` / `password123` (or create any new account via **Sign up**)
  - **Administrator:** `admin@example.com` / `admin123`

---

## 📁 4. Project Structure

```text
cse309/
├── index.html              # Application layout, modals, and viewports
├── css/
│   └── style.css           # Glassmorphism UI, responsive layout & A4 print styles
├── js/
│   ├── firebase-service.js # Firebase config, Auth & Cloud Firestore service
│   └── app.js              # Application state, modules, progress tracking & I18N
└── README.md
```

---

## 🏃 5. How to Run

1. Open `index.html` with **VS Code Live Server** (`Go Live`) or a local PHP server (`run.bat` / `php -S 127.0.0.1:8000`).
2. Configure your Firebase Web App keys in `js/firebase-service.js` (`window.FIREBASE_CONFIG`) with **Email/Password Authentication** and **Cloud Firestore** enabled.
3. Open in your browser (e.g., `http://127.0.0.1:5500/cse309/index.html`).

---

## 🎓 Academic Attribution
* **Institution:** Independent University, Bangladesh (IUB)
* **School:** School of Engineering, Technology & Sciences (SETS)
* **Department:** Department of Computer Science and Engineering
* **Course:** CSE309 (Web Applications & Internet Technologies)
