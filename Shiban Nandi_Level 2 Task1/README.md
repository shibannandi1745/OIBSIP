# OIBSIP Level 2 Task 1 — Premium Calculator

> A premium, glassmorphic web calculator built with pure **Vanilla HTML, CSS, and JavaScript** — submitted as part of the **Oasis Infobyte Web Development Internship**.

---

## 📌 Project Overview

This project is a fully functional, visually polished **Precision Calculator** designed and developed as **Level 2, Task 1** of the Oasis Infobyte (OIBSIP) Web Development Internship program.

The calculator features a modern **glassmorphism design** with a dark (obsidian + gold) aesthetic and an optional warm light mode. It supports standard arithmetic operations, live expression preview, parentheses grouping, percentage calculations, session history, and full keyboard input — all built without any frameworks or external libraries.

---

## ✨ Features

- 🔢 **Full Arithmetic Support** — Addition, Subtraction, Multiplication, Division
- 🧮 **Parentheses Grouping** — `(` and `)` for complex expressions
- 📊 **Percentage Operator** — `%` for relative percentage calculations
- 👁️ **Live Expression Preview** — Result updates in real-time as you type
- 🔒 **Safe Evaluation Engine** — Custom tokenizer + Shunting-Yard algorithm (no `eval()`)
- 📜 **Session History** — Last 20 calculations saved; click any entry to reload its result
- 💾 **Persistent Storage** — History and theme preference saved via `localStorage`
- 🌙 **Dark / Light Theme Toggle** — Instant switch with persistent preference
- ⌨️ **Full Keyboard Support** — Numbers, operators, `Enter`/`=`, `Backspace`, and `Escape`
- ✨ **Micro-animations** — Button press feedback, result pop animation, aurora drift effects
- 📱 **Responsive Design** — Adapts gracefully to mobile and tablet screen sizes

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Semantic page structure and accessibility attributes |
| **CSS3** | Glassmorphism, CSS custom properties (variables), animations, responsive grid layout |
| **Vanilla JavaScript (ES6+)** | Expression parsing, DOM manipulation, event handling, localStorage |
| **Google Fonts** | Space Grotesk, JetBrains Mono, Inter |

> **No frameworks. No libraries. No build tools.** Pure front-end web development.

---

## 📁 Project Structure

```
CALCULATOR/
│
├── index.html          # Main application page (structure + layout)
│
└── assets/
    ├── style.css       # All styling — glassmorphism, themes, animations, responsive layout
    └── script.js       # Calculator logic — tokenizer, parser, history, keyboard, theme
```

---

## 🚀 How to Run the Project

No installation or build step is required. It runs entirely in the browser.

### Option 1 — Open directly
1. Clone or download this repository.
2. Open `index.html` directly in any modern browser (Chrome, Firefox, Edge, Safari).

### Option 2 — Live Server (recommended for development)
1. Install [VS Code](https://code.visualstudio.com/) and the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer).
2. Right-click `index.html` → **Open with Live Server**.

### Option 3 — Simple HTTP server via Node.js
```bash
npx serve .
```
Then navigate to `http://localhost:3000` in your browser.

---

## 🖼️ Screenshots

| Dark Mode (Default) | Light Mode |
|---|---|
| *(Obsidian + Gold glassmorphic theme)* | *(Warm cream paper + gold accents)* |

> Screenshots can be added here. Use the theme toggle button `◐` in the top-right corner to switch between dark and light modes.

---

## 📐 How the Calculator Works (Technical)

The calculator avoids the use of JavaScript's `eval()` for security and precision. Instead, it implements a two-phase mathematical evaluation pipeline:

1. **Tokenizer** — Parses the raw expression string into typed tokens (`num`, `op`, `paren`). Handles unary minus by injecting a leading `0`.
2. **Shunting-Yard Algorithm** — Converts infix tokens to **Reverse Polish Notation (RPN)** using operator precedence rules.
3. **RPN Evaluator** — Evaluates the RPN token stack to produce the final numeric result.

This approach correctly handles operator precedence, parentheses nesting, and decimal numbers.

---

## 🔮 Future Improvements

- [ ] Scientific functions (sin, cos, tan, log, √, x²)
- [ ] History export / download as `.txt` or `.csv`
- [ ] Currency / unit converter panel
- [ ] Haptic feedback on mobile (Vibration API)
- [ ] PWA support (installable as an app via Service Worker)
- [ ] Accessibility improvements (ARIA live regions, screen reader optimisation)

---

## 👤 Author

**Shiban Nandi**
- 🌐 GitHub: [Your GitHub Profile Link]
- 💼 LinkedIn: [Your LinkedIn Profile Link]

---

## 🏢 Internship Details

| Field | Details |
|---|---|
| **Organisation** | Oasis Infobyte (OIBSIP) |
| **Program** | Web Development Internship |
| **Task** | Level 2 — Task 1: Calculator |
| **Domain** | Front-End Web Development |
| **Stack** | Vanilla HTML · CSS · JavaScript |

---

<p align="center">
  Made with ❤️ for the <strong>Oasis Infobyte Web Development Internship</strong>
</p>
