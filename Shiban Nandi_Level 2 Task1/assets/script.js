/* =====================================================
   OIBSIP Calculator — Vanilla JS Logic
   - Expression building with live display
   - Safe evaluation (no eval) via tokenizer + shunting yard
   - Keyboard support, history, theme toggle, error handling
   ===================================================== */

(() => {
  const expressionEl = document.getElementById("expression");
  const resultEl = document.getElementById("result");
  const keysEl = document.getElementById("keys");
  const historyListEl = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistory");
  const themeToggleBtn = document.getElementById("themeToggle");

  let expression = "";   // raw expression string (uses *, /, %)
  let lastResult = "0";  // most recent computed value
  let history = loadHistory();

  renderHistory();
  restoreTheme();

  // ---------- Display ----------
  function prettify(expr) {
    // Convert raw operators to nicer symbols for display only
    return expr
      .replace(/\*/g, " × ")
      .replace(/\//g, " ÷ ")
      .replace(/-/g, " − ")
      .replace(/\+/g, " + ");
  }

  function updateDisplay(previewResult = true) {
    expressionEl.textContent = expression ? prettify(expression) : "0";
    if (!expression) {
      resultEl.textContent = lastResult;
      return;
    }
    if (previewResult) {
      const preview = safeEvaluate(expression, true);
      resultEl.textContent = preview === null ? lastResult : formatNumber(preview);
    }
  }

  function formatNumber(n) {
    if (!isFinite(n)) return "Error";
    // Trim very long decimals while keeping precision
    const abs = Math.abs(n);
    if (abs !== 0 && (abs < 1e-6 || abs >= 1e12)) return n.toExponential(6);
    const rounded = Math.round(n * 1e10) / 1e10;
    return rounded.toString();
  }

  // ---------- Input handling ----------
  function insert(value) {
    // Prevent two operators in a row (except minus as a sign)
    const lastChar = expression.slice(-1);
    const operators = "+-*/";
    if (operators.includes(value) && operators.includes(lastChar)) {
      // Replace previous operator, but allow "(-"
      if (value === "-" && (lastChar === "(" || expression === "")) {
        expression += value;
      } else {
        expression = expression.slice(0, -1) + value;
      }
    } else if (value === "." ) {
      // Avoid multiple decimals in one number segment
      const segments = expression.split(/[+\-*/()%]/);
      const current = segments[segments.length - 1];
      if (!current.includes(".")) expression += current === "" ? "0." : ".";
    } else {
      expression += value;
    }
    updateDisplay();
  }

  function clearAll() {
    expression = "";
    lastResult = "0";
    updateDisplay();
  }

  // Backspace function
  function backspace() {
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function equals() {
    if (!expression) return;
    const value = safeEvaluate(expression, false);
    if (value === null || !isFinite(value)) {
      showError(value === null ? "Invalid expression" : "Cannot divide by zero");
      return;
    }
    const formatted = formatNumber(value);
    pushHistory(expression, formatted);
    lastResult = formatted;
    expression = formatted;
    expressionEl.textContent = prettify(expression);
    resultEl.textContent = formatted;
    resultEl.classList.remove("error");
    resultEl.classList.add("pop");
    setTimeout(() => resultEl.classList.remove("pop"), 150);
  }

  function showError(message) {
    resultEl.textContent = message;
    resultEl.classList.add("error");
    setTimeout(() => resultEl.classList.remove("error"), 1500);
  }

  // ---------- Safe evaluator (tokenizer + shunting yard) ----------
  // `preview` mode returns null on any parse error silently (used for live preview)
  function safeEvaluate(expr, preview) {
    try {
      const tokens = tokenize(expr);
      if (!tokens.length) return null;
      const rpn = toRPN(tokens);
      const value = evalRPN(rpn);
      return value;
    } catch (e) {
      return preview ? null : null;
    }
  }

  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    while (i < expr.length) {
      const c = expr[i];
      if (c === " ") { i++; continue; }
      if (/[0-9.]/.test(c)) {
        let num = "";
        while (i < expr.length && /[0-9.]/.test(expr[i])) { num += expr[i++]; }
        tokens.push({ type: "num", value: parseFloat(num) });
        continue;
      }
      if ("+-*/%()".includes(c)) {
        // Detect unary minus: at start, after operator, or after '('
        if (c === "-" || c === "+") {
          const prev = tokens[tokens.length - 1];
          if (!prev || prev.type === "op" || prev.value === "(") {
            tokens.push({ type: "num", value: 0 }); // turn unary into binary
          }
        }
        tokens.push({ type: c === "(" || c === ")" ? "paren" : "op", value: c });
        i++;
        continue;
      }
      throw new Error("Unknown char: " + c);
    }
    return tokens;
  }

  // Shunting-yard algorithm — converts infix tokens to Reverse Polish Notation
  function toRPN(tokens) {
    const out = [];
    const stack = [];
    const prec = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2 };
    for (const t of tokens) {
      if (t.type === "num") out.push(t);
      else if (t.type === "op") {
        while (stack.length) {
          const top = stack[stack.length - 1];
          if (top.type === "op" && prec[top.value] >= prec[t.value]) out.push(stack.pop());
          else break;
        }
        stack.push(t);
      } else if (t.value === "(") stack.push(t);
      else if (t.value === ")") {
        while (stack.length && stack[stack.length - 1].value !== "(") out.push(stack.pop());
        if (!stack.length) throw new Error("Mismatched parens");
        stack.pop();
      }
    }
    while (stack.length) {
      const t = stack.pop();
      if (t.value === "(" || t.value === ")") throw new Error("Mismatched parens");
      out.push(t);
    }
    return out;
  }

  function evalRPN(rpn) {
    const stack = [];
    for (const t of rpn) {
      if (t.type === "num") stack.push(t.value);
      else {
        const b = stack.pop();
        const a = stack.pop();
        if (a === undefined || b === undefined) throw new Error("Bad expression");
        switch (t.value) {
          case "+": stack.push(a + b); break;
          case "-": stack.push(a - b); break;
          case "*": stack.push(a * b); break;
          case "/":
            if (b === 0) return Infinity; // signal division-by-zero
            stack.push(a / b); break;
          case "%": stack.push(a * (b / 100)); break; // percentage of a
        }
      }
    }
    if (stack.length !== 1) throw new Error("Bad expression");
    return stack[0];
  }

  // ---------- History ----------
  function pushHistory(expr, result) {
    history.unshift({ expr, result, t: Date.now() });
    history = history.slice(0, 20);
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    if (!history.length) {
      historyListEl.innerHTML = `<li class="history-empty">No calculations yet</li>`;
      return;
    }
    historyListEl.innerHTML = history.map((h, idx) => `
      <li class="history-item" data-idx="${idx}">
        <div class="h-expr">${escapeHtml(prettify(h.expr))} =</div>
        <div class="h-res">${escapeHtml(h.result)}</div>
      </li>
    `).join("");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function saveHistory() {
    try { localStorage.setItem("oibsip_calc_history", JSON.stringify(history)); } catch (e) {}
  }
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem("oibsip_calc_history") || "[]"); }
    catch (e) { return []; }
  }

  // ---------- Theme ----------
  // theme sync and toggle
  function restoreTheme() {
    const saved = localStorage.getItem("oibsip_calc_theme");
    if (saved === "light") document.body.classList.add("light");
    syncThemeIcon();
  }
  function syncThemeIcon() {
    const icon = themeToggleBtn.querySelector(".theme-icon");
    icon.textContent = document.body.classList.contains("light") ? "☀️" : "🌙";
  }

  // ---------- Event wiring ----------
  keysEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button.key");
    if (!btn) return;
    if (btn.dataset.insert !== undefined) insert(btn.dataset.insert);
    else if (btn.dataset.action === "clear") clearAll();
    else if (btn.dataset.action === "del") backspace();
    else if (btn.dataset.action === "equals") equals();
  });

  clearHistoryBtn.addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
  });

  historyListEl.addEventListener("click", (e) => {
    const item = e.target.closest(".history-item");
    if (!item) return;
    const h = history[parseInt(item.dataset.idx, 10)];
    if (!h) return;
    expression = h.result;
    updateDisplay();
  });

  themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    localStorage.setItem("oibsip_calc_theme",
      document.body.classList.contains("light") ? "light" : "dark");
    syncThemeIcon();
  });

  // Keyboard support — mirrors button input and adds visual press feedback
  window.addEventListener("keydown", (e) => {
    const k = e.key;
    let handledSelector = null;

    if (/^[0-9]$/.test(k)) { insert(k); handledSelector = `[data-insert="${k}"]`; }
    else if (k === ".") { insert("."); handledSelector = `[data-insert="."]`; }
    else if (["+", "-", "*", "/", "%"].includes(k)) { insert(k); handledSelector = `[data-insert="${k}"]`; }
    else if (k === "(" || k === ")") { insert(k); handledSelector = `[data-insert="${k}"]`; }
    else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); handledSelector = `[data-action="equals"]`; }
    else if (k === "Backspace") { backspace(); handledSelector = `[data-action="del"]`; }
    else if (k === "Escape") { clearAll(); handledSelector = `[data-action="clear"]`; }

    if (handledSelector) {
      const btn = keysEl.querySelector(handledSelector);
      if (btn) {
        btn.classList.add("pressed");
        setTimeout(() => btn.classList.remove("pressed"), 100);
      }
    }
  });

  updateDisplay();
})();
