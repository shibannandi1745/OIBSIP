# FocusBoard AI 🚀

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![LocalStorage](https://img.shields.io/badge/LocalStorage-Persistent-6366f1?style=for-the-badge)

> **Plan Better. Focus Deeper. Achieve Faster.**

A premium, fully functional dark-themed productivity task manager built with pure vanilla HTML, CSS, and JavaScript. Features glassmorphism UI, real-time search, due dates, intelligent filtering, and full Local Storage persistence — zero dependencies, zero build tools.

---

## ✨ Features

### 📋 Task Management
- **Quick Add Bar** — Add tasks instantly from the top bar with title, priority, category, and due date
- **Full Edit Modal** — Edit all task fields (title, description, priority, category, due date) via a glassmorphism modal dialog
- **Mark Complete / Restore** — Move tasks between Pending and Completed sections with animated transitions
- **Delete with Animation** — Smooth slide-out animation before removal, with a danger toast notification

### 📅 Due Date System
- Set a due date when creating or editing any task
- Displayed on every task card in the format: `14 Jun 2026`
- Shows `No due date` when no date is selected
- Fully persistent in Local Storage — survives page refresh
- **Sort by Due Date Closest First** — prioritize what's coming up soonest

### 🔍 Real-Time Search
- Searches across **title**, **description**, **category**, and **priority** simultaneously
- Case-insensitive, partial-word matching
- Filters tasks as you type — zero delay
- **Clear button (✕)** appears in the search bar when a query is active
- Professional **"No matching tasks found"** empty state with animated search icon and "clear the search" inline action

### 🎛️ Filter & Sort System
| Filter / Sort | Options |
|---|---|
| **Category** | All · Work · Study · Personal · Health · Other |
| **Priority** | All · High · Medium · Low |
| **Sort** | Newest First · Oldest First · High Priority First · Low Priority First · Due Date Closest First |

All filters, search, and sort compose together — combine any combination for precise results.

### 📊 Analytics Dashboard
- **Total tasks**, **Pending**, **Completed** — animated live counters
- **Productivity Score** — circular ring chart showing completion percentage
- **Hero progress bar** with motivational message that updates with your progress

### 💾 Full Local Storage Persistence
Every field is saved and restored on refresh:

| Field | Saved |
|---|---|
| Title | ✅ |
| Description | ✅ |
| Category | ✅ |
| Priority | ✅ |
| Due Date | ✅ |
| Created Date | ✅ |
| Completion Date | ✅ |
| Task Status (pending / done) | ✅ |

---

## 🎨 Design System

| Element | Detail |
|---|---|
| **Theme** | Dark glassmorphism |
| **Background** | Layered radial gradients with animated ambient orbs |
| **Cards** | Frosted glass panels with priority color accent strips |
| **Typography** | Space Grotesk (display) + Inter (body) via Google Fonts |
| **Animations** | `rise`, `pop`, `leave`, `float`, `spin`, `slideIn` keyframes |
| **Colors** | Indigo/violet primary · Cyan accent · Emerald success · Rose danger |

---

## 📂 Project Structure

```
Asset manager/
│
├── index.html      ← Semantic HTML5 markup, modal, quick-add bar, filter toolbar
├── app.css         ← Full design system — tokens, glass, cards, animations, responsive
├── app.js          ← State management, rendering, filters, sorting, Local Storage
└── README.md       ← Project documentation (this file)
```

---

## ▶️ How To Run

No server, no build step, no dependencies required.

### Option 1 — Open directly in browser
Double-click `index.html` **or** right-click → *Open with* → Chrome / Edge / Firefox.

### Option 2 — Local development server (recommended for full CSS feature support)
```bash
# Python (built-in)
python -m http.server 8000

# Then open: http://localhost:8000/index.html
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl / Cmd + K` | Focus the search bar |
| `Ctrl / Cmd + N` | Open the New Task modal |
| `Escape` | Close the open modal |
| `Enter` (in quick-add bar) | Submit and create the task |

---

## 🗂️ Task Card Anatomy

```
┌─────────────────────────────────────────┐
│ ║ Task Title                            │  ← colored priority strip
│   Description text (if any)            │
│                                         │
│  [HIGH]  [WORK]  [✓ DONE]              │  ← priority + category + status badges
│                                         │
│  📅 Created: 14 Jun 2026               │
│  🗓 Due: 16 Jun 2026                   │
│  ✅ Completed: 14 Jun 2026 · 11:32 AM  │  (completed tasks only)
│                                         │
│              [✎] [✓] [🗑]             │  ← Edit · Complete · Delete
└─────────────────────────────────────────┘
```

---

## 📋 Sample Tasks & Due Dates

The application seeds the following sample tasks on first launch, showcasing how due dates are handled:

| Task Title | Category | Priority | Status | Due Date | Created Date |
|---|---|---|---|---|---|
| **Welcome to FocusBoard AI** | Personal | Medium | Pending | `25 Jun 2026` | `14 Jun 2026` |
| **Plan your week** | Work | High | Pending | `16 Jun 2026` | `14 Jun 2026` |
| **Review onboarding flow** | Study | Low | Completed | `No due date` | `13 Jun 2026` |

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Semantic structure — `article`, `form`, `dialog`, `label`, `nav`, `footer` |
| **CSS3** | Custom properties, Grid, Flexbox, `backdrop-filter`, keyframe animations |
| **Vanilla JavaScript** | State management, DOM rendering, event delegation, Local Storage API |
| **Google Fonts** | Space Grotesk + Inter for premium typography |

> No external frameworks. No build tools. No npm. Pure web platform.

---

## 👤 Author

**Shiban Nandi**

[![GitHub](https://img.shields.io/badge/GitHub-shibannandi1745-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/shibannandi1745)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Shiban%20Nandi-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/shiban-nandi-78456a353/)

---

<p align="center">Made with ❤️ — FocusBoard AI · Plan Better. Focus Deeper. Achieve Faster.</p>
