# FinTrack Pro - MERN Personal Finance Advisor

FinTrack Pro is a modern, high-fidelity MERN (MongoDB, Express, React, Node.js) web application designed to help users log transactions, establish category-specific monthly spending limits, set savings goals with interactive contributions, schedule repeating bills, and chat with an AI advisor to analyze actual financial reports.

---

## 1. Project Motivation: Why We Implemented This

Tracking personal expenditures can be tedious, leading to overspending and missed savings targets. We built **FinTrack Pro** to address this with:
- **Visual Clarity**: Live dashboard summaries of Balance, Income, Expenses, and Savings.
- **Budget Bounds**: Proactive category-specific limits that alert users *before* they overspend.
- **Security Controls**: Mandatory 6-digit email OTPs to protect registration and credentials (passwords/emails).
- **Interactive Advisor**: A chatbot loaded with actual data reports to offer actionable expense-reduction suggestions.
- **Premium UX Details**: Custom animations like the interactive **Table Lamp cord toggle** for theme changes.

---

## 2. Technical Stack: What We Used & Why We Installed Them

### Backend Stack
- **Node.js**: The Javascript runtime allowing us to execute backend code outside the browser.
- **Express.js**: A minimalist, high-performance web framework for handling REST API routing.
- **MongoDB Atlas & Compass**: 
  - **Atlas** is a cloud database system that stores data securely on MongoDB servers.
  - **Compass** is a GUI desktop tool downloaded to visually inspect database collections, tables, and documents locally.
- **Mongoose**: An Object Data Modeling (ODM) library for MongoDB. We download it to declare schema rules (validation, data types, hooks) and query the database using simple Javascript objects.
- **Nodemailer**: Node.js email sending library. Installed to mail 6-digit OTP verification codes to users.
- **Bcrypt.js & JSON Web Tokens (JWT)**:
  - **Bcrypt.js** hashes user passwords before saving them in the DB.
  - **JWT** manages secure authentication. We set it as an `httpOnly` secure cookie.
- **Express-Rate-Limit**: A middleware protecting routes from spam. Modified dynamically in development to allow polling without blocking local developer IPs.
- **Nodemon**: A development utility that monitors backend source files. We use it to auto-restart the server on code modifications.

### Frontend Stack
- **Vite & React**:
  - **React** builds modular user interfaces with reactive states.
  - **Vite** is a frontend build tool that is significantly faster than standard Webpack tools.
- **Tailwind CSS**: A utility-first CSS styling tool that helps build responsive, modern interfaces.
- **Framer Motion**: An animation library for React. We use it to implement realistic pendulum cord-pull physics and smooth full-screen lighting sweeps.
- **Axios**: A Promise-based HTTP client. We use it to communicate between React and Express.
- **React Hook Form**: Form state manager. Simplifies validating password changes, email changes, and registration.
- **Lucide React**: An icon library providing clean, uniform graphic symbols.

---

## 3. How the OTP Sender Works & Why We Use It

To prevent spam accounts and unauthorized changes, we implement **two-factor OTP verification** using `nodemailer`.

### Registration & Login Flow
1. When a user registers (or logs in with an unverified account), the backend generates a random **6-digit numeric verification code**:
   ```javascript
   const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
   ```
2. For maximum security, we never store the plaintext code. Instead, we hash the OTP using **SHA-256** and save the hash with an expiration time of 10 minutes:
   ```javascript
   const hashedOtp = crypto.createHash('sha256').update(otpCode).digest('hex');
   user.otp = hashedOtp;
   user.otpExpire = Date.now() + 10 * 60 * 1000;
   await user.save();
   ```
3. The system dispatches the OTP. It prioritizes the **Resend API** (if `RESEND_API_KEY` is configured), falls back to **SMTP** (Gmail/Mailtrap), and finally falls back to logging to the console.
4. When the user inputs the code, the backend hashes the incoming code and compares it. If they match and the code is not expired, `isVerified` is set to `true` and the user gets a JWT login cookie.

### Profile Changes (High Security Area)
- If a user changes their **Password** or **Email Address** inside settings, they must click **"Request Code"** to generate an OTP.
- The user must submit this 6-digit code alongside their form data. The backend verifies the OTP before committing any modifications to these sensitive fields.

> **Note**: For local testing, generated OTP codes are also printed in the **backend node terminal console** so you do not need to check your email inbox to verify accounts.

---

## 4. Interactive Table Lamp Theme Toggle & Transitions

Instead of standard, instant toggles, theme changes are triggered by an interactive **Table Lamp cord**:
- **Pendulum Animation**: Hovering wiggles the cord. Clicking pulls it down and swings it back and forth using Framer Motion's spring physics.
- **Dark ➔ Light (Turn ON)**: A fullscreen white mask expands from the exact viewport coordinates of the lamp bulb, illuminating the screen in 1.4s.
- **Light ➔ Dark (Turn OFF)**: A solid wall of darkness rises from the bottom of the page upward, blanketing the screen in 1.4s.
- **Midpoint Theme Swap**: To prevent visual flashing, the document theme class is swapped at the animation midpoint (800ms–900ms) while the page is covered.

---

## 5. How to Setup & Run FinTrack Pro

### Backend Setup (`server/`)
1. Create a `server/.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb+srv://dasmalakarsubhamoy46_db_user:S%40258012@cluster0.p6stydb.mongodb.net/fintrack
   JWT_SECRET=your_jwt_signing_secret_here
   
   # Email Provider Option A: Resend API (Recommended Fallback)
   # Get a free key at https://resend.com (generous free tier, 3k emails/month)
   RESEND_API_KEY=re_your_resend_api_key_here

   # Email Provider Option B: SMTP credentials (Gmail/Mailtrap)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=wecareaboutyouexeneses@gmail.com
   SMTP_PASS=srovntojgpcwzsln
   FROM_EMAIL=wecareaboutyouexeneses@gmail.com
   FROM_NAME=FinTrack Pro

   # Optional: Chatbot API key (runs rule-based fallback if empty)
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
2. Navigate to `server/` and install dependencies:
   ```bash
   cd server
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup (`client/`)
1. Create a `client/.env` file:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
2. Navigate to `client/` and install dependencies:
   ```bash
   cd ../client
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```

---

## 6. Feature Guide

1. **Dashboard**: Live balances, cash-flow ratios, recent logs, active goals, and upcoming bill warnings. Includes a quick expense logger.
2. **Transactions Ledger**: Complete CRUD. Support for text searches, sorting by date/amount, filters for categories and payment methods, and pagination.
3. **Monthly Budgets**: Configure monthly limits per category. Tracks spent margins in real-time and shows warning alerts if spending exceeds limits.
4. **Savings Targets**: Create targets with deadlines. Use contribution shortcuts (`+$10`, `+$50`) to commit savings instantly.
5. **Bill Reminders**: Log recurring utilities, rent, and subscriptions. Mark items as paid/pending with status checkboxes.
6. **In-App Notifications**: The dropdown bell shows budget overruns and bill warnings. Opening the bell dispatches a `/notifications/read-all` call to automatically clear unread counts.
7. **AI Advisor Chatbot**: Scans your transactions, budgets, goals, and bills to generate personalized reports suggesting ways to reduce expenses.
