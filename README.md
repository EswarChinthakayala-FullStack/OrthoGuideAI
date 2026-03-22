# OrthoGuide AI - Comprehensive Orthodontic Care Solution

OrthoGuide is a multi-platform health-tech ecosystem designed to optimize orthodontic treatment workflows for both clinicians and patients. It integrates AI-driven assistance, automated patient monitoring, and real-time communication into a unified digital experience.

---

## 🏗 System Architecture

The project consists of three primary modules:
1.  **Backend:** Flask-based REST API serving as the central orchestration layer.
2.  **Frontend:** A modern web dashboard for patients and administrators built with React and TailwindCSS.
3.  **MobileApp:** A native Android application (Kotlin) for patient management and real-time monitoring.

---

## 🛠 Tech Stack

### 🔹 Backend
- **Core:** [Python 3.10+](https://www.python.org/) / [Flask](https://flask.palletsprojects.com/)
- **Database:** [MySQL](https://www.mysql.com/) with [Flask-SQLAlchemy](https://flask-sqlalchemy.palletsprojects.com/)
- **Security:** Flask-Bcrypt (Hashing) & JWT-based logic
- **Task Scheduling:** [APScheduler](https://apscheduler.readthedocs.io/) (Automated reminders and cleanup)
- **AI Engine:** [Ollama](https://ollama.ai/) Integration for intelligent chatbot diagnostics
- **Communication:** SMTP (Gmail) for professional OTP verification

### 🔹 Frontend (Web)
- **Framework:** [React 19](https://react.dev/) / [Vite 8](https://vitejs.dev/)
- **Styling:** [TailwindCSS 4](https://tailwindcss.com/) / [Framer Motion](https://www.framer.com/motion/) (Animations)
- **UI Components:** [Radix UI](https://www.radix-ui.com/) (Headless) / [Lucide React](https://lucide.dev/) (Icons)
- **State & Routing:** [React Router 7](https://reactrouter.com/) / [Axios](https://axios-http.com/)
- **Visuals:** [Recharts](https://recharts.org/) (Treatment progress charts) / [Sonner](https://sonner.emilkowal.ski/) (Toasts)

### 🔹 MobileApp (Android)
- **Language:** [Kotlin](https://kotlinlang.org/)
- **Networking:** [Retrofit 2](https://square.github.io/retrofit/) with OkHttp3
- **Serialization:** Gson
- **UI Architecture:** Material Design 3 / ViewBinding
- **State Management:** LiveData & ViewModel (MVVM)

---

## 🚀 Getting Started

### 1. Database Setup
1. Ensure MySQL is running on your machine.
2. Create a database named `orthoguide`.
3. Import the provided schema:
   ```bash
   mysql -u root -p orthoguide < orthoguide.sql
   ```

### 2. Backend Initialization
1. Navigate to the Backend directory:
   ```bash
   cd Backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure SMTP in `app.py`:
   - Set `sender_email` and `app_password` in the `send_email_otp` function.
5. Launch the server:
   ```bash
   python app.py
   ```
   *The API will be available at `http://localhost:5001`.*

### 3. Frontend Web Dashboard
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Update API Endpoint:
   - Configure `baseURL` in `src/api/index.js` to match your local server IP.
4. Run the development server:
   ```bash
   npm run dev
   ```

### 4. Mobile Application
1. Open the `MobileApp` directory in **Android Studio**.
2. Sync Project with Gradle Files.
3. Update `RetrofitClient.kt`:
   - Ensure `BASE_URL` points to your machine's local network IP (e.g., `http://10.110.80.71:5001/`).
4. Build and Run on an Emulator or Physical Device.

---

## 🔑 Key Features
- **Smart AI Assistant:** Real-time patient support powered by local LLMs via Ollama.
- **Automated Reminders:** Patient compliance tracking with scheduled notifications.
- **Clinician Dashboard:** Comprehensive tools for bonding, tray management, and detailing phases.
- **Secure Authentication:** Multi-factor OTP verification for password resets and signups.
- **Treatment Tracking:** Visual progress monitoring with stages from "Pre-treatment" to "Retention".

---

## 📄 License
This project is proprietary software. All rights reserved.

---

**OrthoGuide** - *Empowering Smiles with Intelligent Orthodontic Technology.*
