# AuthVerse Nexus

> **Enterprise-Grade Authentication Platform** — A premium, ultra-luxury authentication experience built with modern web technologies.

![AuthVerse Nexus](https://img.shields.io/badge/AuthVerse-Nexus-7c3aed?style=for-the-badge&logo=shield&logoColor=white)
![Google OAuth](https://img.shields.io/badge/Google-OAuth%202.0-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-Glassmorphism-264de4?style=for-the-badge&logo=css3&logoColor=white)

---

## ✨ Overview

AuthVerse Nexus is a world-class authentication experience inspired by Apple, Stripe, Linear, Vercel, and modern luxury SaaS products. It features real Google OAuth 2.0 authentication, a cinematic dark-mode interface with glassmorphism effects, animated particles, and a fully featured secure dashboard.

---

## 🚀 Features

### Authentication
- ✅ **Real Google OAuth 2.0** via Google Identity Services (GIS)
- ✅ **Email/Password Sign In** with localStorage credential persistence
- ✅ **Sign Up** with real-time validation (username availability, password strength, confirm match)
- ✅ **Forgot Password** flow with toast notification
- ✅ **Remember Me** toggle — persistent (`localStorage`) vs session-only (`sessionStorage`) login
- ✅ **Auto-login** — returning users are redirected directly to the dashboard

### Security
- ✅ **Route Guard** — direct access to `/dashboard.html` without a session redirects to login
- ✅ **Secure Logout** — clears both `localStorage` and `sessionStorage`
- ✅ **Session Expiry Handling** — invalid/missing sessions are cleared gracefully
- ✅ **OAuth Error Handling** — cancellation, network failures, and misconfigurations handled with premium toasts

### Dashboard
- ✅ **Profile Image** from Google account displayed in header avatar and profile
- ✅ **Welcome Banner** with user name, login status, region, and live clock
- ✅ **Metrics Grid** — Total Logins, Last Login, Security Score, Session Status
- ✅ **Audit Log Timeline** — chronological activity events
- ✅ **Security Rating Ring** — animated SVG score ring
- ✅ **Notifications Dropdown** — security alert feed with clear functionality
- ✅ **Edit Profile Modal** — editable name; email/username locked for OAuth users

### Design
- ✅ **Futuristic dark mode** with rich black backgrounds
- ✅ **Glassmorphism** — frosted glass panels with backdrop blur
- ✅ **Aurora orb animations** — living, breathing background
- ✅ **Canvas particle system** — floating ambient particles
- ✅ **Cursor glow** — premium magnetic glow following the mouse
- ✅ **Card tilt effect** — 3D perspective on hover
- ✅ **Count-up telemetry** — animated live statistics
- ✅ **Ripple effects** on CTA buttons
- ✅ **Toast notification stack** with slide-in/out animations
- ✅ **Fully responsive** across mobile, tablet, and desktop

---

## 📁 Project Structure

```
LOGIN PAGE/
│
├── index.html        # Entry point — redirects to login or dashboard based on session
├── login.html        # Authentication portal — Sign In, Sign Up, Google OAuth
├── dashboard.html    # Secure user dashboard
│
├── auth.js           # Authentication logic — forms, Google OAuth, validation, toasts
├── dashboard.js      # Dashboard logic — session guard, profile, notifications, logout
│
├── style.css         # Full design system — tokens, glassmorphism, animations, responsive
├── config.js         # Configuration — Google Client ID
│
└── README.md         # This file
```

---

## ⚙️ Setup & Installation

### Prerequisites
- A modern web browser (Chrome, Edge, Firefox)
- A local HTTP server (Python, Node.js, VS Code Live Server, etc.)
- A Google Cloud Console project with OAuth 2.0 credentials

---

### 1. Clone or Download the Project

```bash
git clone <your-repo-url>
cd "LOGIN PAGE"
```

---

### 2. Configure Google OAuth

Open [`config.js`](./config.js) and replace the Client ID with your own:

```javascript
const CONFIG = {
  googleClientId: "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"
};
```

> **How to get a Google Client ID:**
> 1. Go to [Google Cloud Console](https://console.cloud.google.com/)
> 2. Create a new project (or use an existing one)
> 3. Go to **APIs & Services → Credentials**
> 4. Click **Create Credentials → OAuth 2.0 Client ID**
> 5. Choose **Web Application**
> 6. Under **Authorized JavaScript Origins**, add your local server URLs:
>    - `http://localhost:8080`
>    - `http://127.0.0.1:8080`
>    - `http://localhost:5500` *(if using VS Code Live Server)*
>    - `http://127.0.0.1:5500`
> 7. Copy the generated Client ID and paste it into `config.js`

---

### 3. Start a Local Server

**Option A — Python (built-in):**
```bash
python -m http.server 8080
```
Then open: [http://localhost:8080](http://localhost:8080)

**Option B — Node.js (`http-server`):**
```bash
npx http-server . -p 8080
```

**Option C — VS Code Live Server:**
Right-click `index.html` → **Open with Live Server**

> ⚠️ **Important:** Google OAuth requires an HTTP server. Opening `index.html` directly via `file://` will not work.

---

## 🔐 Google OAuth Flow

```
User clicks "Continue with Google"
        ↓
CONFIG.googleClientId is verified
        ↓
Google Identity Services SDK initializes token client
        ↓
Google Account Chooser popup opens
        ↓
User selects their Google account
        ↓
Access token returned to browser
        ↓
Profile fetched from Google userinfo endpoint
(name, email, profile picture, Google user ID)
        ↓
Session stored in localStorage / sessionStorage
        ↓
Redirect → dashboard.html
```

---

## 🧑‍💻 Default Test Credentials

For testing without Google OAuth, use the built-in demo account:

| Field    | Value              |
|----------|--------------------|
| Email    | `test@example.com` |
| Password | `password123`      |

Or sign up with any new credentials using the **Create Account** tab.

---

## 🛡️ Session Management

| Action                        | Behavior |
|-------------------------------|----------|
| Sign in with "Keep me signed in" checked | Session saved to `localStorage` (persists after browser close) |
| Sign in without "Keep me signed in"      | Session saved to `sessionStorage` (clears on browser close) |
| Direct URL access to dashboard (no session) | Redirected to `login.html` |
| Sign out                      | Both `localStorage` and `sessionStorage` are cleared |
| Google OAuth user              | Email and Username fields are locked in the Edit Profile modal |

---

## 🎨 Design System

The full design system is defined as CSS custom properties inside `style.css`:

```css
--violet:       #7c3aed    /* Primary brand color */
--cyan:         #06b6d4    /* Accent / glow color */
--purple:       #a855f7    /* Secondary accent */
--bg-base:      #050508    /* Page background */
--glass-1:      rgba(255,255,255,0.03)  /* Glass card background */
--font-ui:      'Inter', sans-serif
--font-mono:    'JetBrains Mono', monospace
```

---

## 📦 Dependencies

| Library | Purpose | Load Method |
|---------|---------|-------------|
| [Google Identity Services](https://accounts.google.com/gsi/client) | Real Google OAuth 2.0 popup | CDN (async) |
| [Chart.js 4.4.3](https://cdn.jsdelivr.net/npm/chart.js) | Dashboard charts | CDN |

> All other code is pure **Vanilla HTML, CSS, and JavaScript** — no npm, no build tools, no frameworks required.

---

## 🖥️ Browser Support

| Browser | Support |
|---------|---------|
| Chrome 90+ | ✅ Full support |
| Edge 90+   | ✅ Full support |
| Firefox 88+ | ✅ Full support |
| Safari 14+  | ✅ Full support |
| Opera 76+  | ✅ Full support |

---

## 🐛 Troubleshooting

### `Error 400: redirect_uri_mismatch` or `origin_mismatch`
Your current domain/port is not listed in your Google Cloud Console OAuth settings.
→ Add `http://localhost:8080` and `http://127.0.0.1:8080` to **Authorized JavaScript Origins** in your credentials settings.

### Google popup doesn't open
- Make sure you're serving via HTTP (not `file://`)
- Ensure `config.js` is loaded before `auth.js` in `login.html`
- Check browser console for errors

### Dashboard redirects back to login
- Session has expired or was not set correctly
- Check that `av_session` exists in `localStorage` or `sessionStorage` via DevTools

---

## 📄 License

This project is for educational and portfolio purposes. All Google trademarks and logos belong to Google LLC.

---

<div align="center">
  <strong>Built with ❤️ — AuthVerse Nexus · Enterprise Identity Platform</strong>
</div>
