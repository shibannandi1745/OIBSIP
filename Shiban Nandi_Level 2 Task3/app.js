/* =========================================================
   FocusBoard AI · script.js
   Vanilla JS — state, rendering, filters, storage
   ========================================================= */

(function () {
  "use strict";

  // ---------- Storage ----------
  const STORAGE_KEY = "focusboard.tasks.v1";
  const loadTasks = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  };
  const saveTasks = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));

  // ---------- State ----------
  const state = {
    tasks: loadTasks(),
    filters: { category: "all", priority: "all", search: "" },
    sort: "newest",
    editingId: null,
    selectedPriority: "medium",
  };

  // Seed sample tasks on first load
  if (state.tasks.length === 0 && !localStorage.getItem(STORAGE_KEY + ".seeded")) {
    const now = Date.now();
    state.tasks = [
      { id: uid(), title: "Welcome to FocusBoard AI", description: "Use the elegant quick add bar to capture work. Try editing or completing this task.", priority: "medium", category: "personal", dueDate: "2026-06-25", createdAt: now - 1000 * 60 * 60 * 2, completed: false },
      { id: uid(), title: "Plan your week", description: "Outline 3 deep-work blocks for tomorrow morning.", priority: "high", category: "work", dueDate: "2026-06-16", createdAt: now - 1000 * 60 * 30, completed: false },
      { id: uid(), title: "Review onboarding flow", description: "", priority: "low", category: "study", dueDate: "", createdAt: now - 1000 * 60 * 60 * 24, completed: true, completedAt: now - 1000 * 60 * 60 * 2 },
    ];
    localStorage.setItem(STORAGE_KEY + ".seeded", "1");
    saveTasks();
  }

  // ---------- Helpers ----------
  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

  function fmtDate(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    const day = d.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  }
  function fmtDueDate(dateStr) {
    if (!dateStr) return "No due date";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return "No due date";
    const day = d.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  }
  function fmtTime(ts) {
    if (!ts) return "";
    return new Date(ts).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  // Rank priority: high=0, medium=1, low=2
  function priorityRank(p) { return p === "high" ? 0 : p === "medium" ? 1 : 2; }

  function escapeHTML(s = "") {
    return s.replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  // ---------- Elements ----------
  const el = {
    pendingList: document.getElementById("pendingList"),
    completedList: document.getElementById("completedList"),
    pendingEmpty: document.getElementById("pendingEmpty"),
    completedEmpty: document.getElementById("completedEmpty"),
    pendingCount: document.getElementById("pendingCount"),
    completedCount: document.getElementById("completedCount"),

    // stats
    statTotal:     document.querySelector('.stat[data-key="total"] .stat__value'),
    statPending:   document.querySelector('.stat[data-key="pending"] .stat__value'),
    statCompleted: document.querySelector('.stat[data-key="completed"] .stat__value'),
    statScore:     document.querySelector('.stat[data-key="score"] .stat__value'),
    ringFill:      document.getElementById("ringFill"),

    // hero
    heroPending: document.getElementById("heroPending"),
    heroPct: document.getElementById("heroPct"),
    heroBarFill: document.getElementById("heroBarFill"),
    heroMessage: document.getElementById("heroMessage"),
    todayDateLabel: document.getElementById("todayDateLabel"),

    // search/filters
    search: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    searchKbd: document.getElementById("searchKbd"),
    categoryFilters: document.getElementById("categoryFilters"),
    priorityFilter: document.getElementById("priorityFilter"),
    sortBy: document.getElementById("sortBy"),

    // modal
    modal: document.getElementById("taskModal"),
    modalTitle: document.getElementById("modalTitle"),
    form: document.getElementById("taskForm"),
    fieldId: document.getElementById("taskId"),
    fieldTitle: document.getElementById("taskTitle"),
    fieldDesc: document.getElementById("taskDescription"),
    fieldCategory: document.getElementById("taskCategory"),
    fieldDueDate: document.getElementById("taskDueDate"),
    saveBtn: document.getElementById("saveTaskBtn"),
    errTitle: document.getElementById("errTitle"),

    // buttons
    emptyNewTaskBtn: document.getElementById("emptyNewTaskBtn"),

    // quick add
    quickAddForm: document.getElementById("quickAddForm"),
    quickAddInput: document.getElementById("quickAddInput"),
    quickAddPriority: document.getElementById("quickAddPriority"),
    quickAddCategory: document.getElementById("quickAddCategory"),
    quickAddDueDate: document.getElementById("quickAddDueDate"),

    // toasts
    toasts: document.getElementById("toasts"),
  };

  // ---------- Toast ----------
  function toast(message, type = "success") {
    const t = document.createElement("div");
    t.className = "toast" + (type === "danger" ? " is-danger" : type === "info" ? " is-info" : "");
    t.innerHTML = `<span class="dot"></span><span>${escapeHTML(message)}</span>`;
    el.toasts.appendChild(t);
    setTimeout(() => {
      t.classList.add("is-leaving");
      t.addEventListener("animationend", () => t.remove(), { once: true });
    }, 2200);
  }

  // ---------- Filtering / Sorting ----------
  function getVisible(tasks) {
    const { category, priority, search } = state.filters;
    const term = search.trim().toLowerCase();
    let out = tasks.filter(t => {
      if (category !== "all" && t.category !== category) return false;
      if (priority !== "all" && t.priority !== priority) return false;
      if (term) {
        const hay = `${t.title} ${t.description || ""} ${t.category} ${t.priority}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    if (state.sort === "newest") out.sort((a, b) => b.createdAt - a.createdAt);
    else if (state.sort === "oldest") out.sort((a, b) => a.createdAt - b.createdAt);
    else if (state.sort === "priority-high") out.sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));
    else if (state.sort === "priority-low") out.sort((a, b) => priorityRank(b.priority) - priorityRank(a.priority));
    else if (state.sort === "due-date") {
      out.sort((a, b) => {
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt - a.createdAt;
      });
    }
    return out;
  }

  // ---------- Rendering ----------
  function taskCard(task) {
    const isDone = !!task.completed;
    const pCls = `task--${task.priority}`;
    const doneCls = isDone ? " task--completed" : "";
    const completedBadge = isDone
      ? `<span class="tag tag--done">✓ Done</span>` : "";
    const completedMeta = isDone && task.completedAt
      ? `<span title="Completed Date"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>Completed: ${fmtDate(task.completedAt)} · ${fmtTime(task.completedAt)}</span>` : "";

    return `
      <article class="task ${pCls}${doneCls}" data-id="${task.id}">
        <div class="task__top">
          <h3 class="task__title">${escapeHTML(task.title)}</h3>
        </div>
        ${task.description ? `<p class="task__desc">${escapeHTML(task.description)}</p>` : ""}
        <div class="task__badges">
          <span class="tag tag--${task.priority}">${task.priority}</span>
          <span class="tag tag--cat">${task.category}</span>
          ${completedBadge}
        </div>
        <div class="task__meta">
          <span title="Created Date">
            <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3 9h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Created: ${fmtDate(task.createdAt)}
          </span>
          <span title="Due Date">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Due: ${fmtDueDate(task.dueDate)}
          </span>
          ${completedMeta}
        </div>
        <div class="task__actions">
          ${isDone ? `
            <button class="icon-btn is-success" data-action="restore" title="Restore">
              <svg viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M3 4v4h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
          ` : `
            <button class="icon-btn" data-action="edit" title="Edit">
              <svg viewBox="0 0 24 24" fill="none"><path d="M14 4l6 6L8 22H2v-6L14 4z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
            </button>
            <button class="icon-btn is-success" data-action="complete" title="Mark complete">
              <svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          `}
          <button class="icon-btn is-danger" data-action="delete" title="Delete">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </article>
    `;
  }

  function updateSearchUI() {
    const hasQuery = !!el.search.value.trim();
    if (el.searchClearBtn) el.searchClearBtn.classList.toggle("hidden", !hasQuery);
    if (el.searchKbd) el.searchKbd.classList.toggle("hidden", hasQuery);
  }

  function render() {
    const pending = state.tasks.filter(t => !t.completed);
    const completed = state.tasks.filter(t => t.completed);

    const vPending = getVisible(pending);
    const vCompleted = getVisible(completed);

    el.pendingList.innerHTML = vPending.map(taskCard).join("");
    el.completedList.innerHTML = vCompleted.map(taskCard).join("");

    const isSearchActive = !!state.filters.search.trim();

    if (isSearchActive) {
      const searchEmptyHTML = `
        <div class="empty__art">
          <svg viewBox="0 0 24 24" fill="none" class="empty__search-icon"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          <div class="empty__ring"></div>
        </div>
        <div>
          <strong>No matching tasks found</strong>
          <span class="muted">Try a different keyword or <button type="button" class="btn-link" data-action="clear-search">clear the search</button>.</span>
        </div>
      `;
      
      el.pendingEmpty.innerHTML = searchEmptyHTML;
      el.pendingEmpty.className = "empty empty--search";
      
      el.completedEmpty.innerHTML = searchEmptyHTML;
      el.completedEmpty.className = "empty empty--search";
    } else {
      el.pendingEmpty.innerHTML = `
        <span class="empty__check" aria-hidden="true">✓</span>
        <div>
          <strong>All clear.</strong>
          <span class="muted"> Add your next task above to keep momentum.</span>
        </div>
      `;
      el.pendingEmpty.className = "empty empty--sm";
      
      el.completedEmpty.innerHTML = `
        <span class="empty__check empty__check--muted" aria-hidden="true">○</span>
        <div>
          <strong>No wins logged yet.</strong>
          <span class="muted"> Finish a task and it'll land here with a timestamp.</span>
        </div>
      `;
      el.completedEmpty.className = "empty empty--sm";
    }

    el.pendingEmpty.classList.toggle("hidden", vPending.length > 0);
    el.completedEmpty.classList.toggle("hidden", vCompleted.length > 0);

    el.pendingCount.textContent = vPending.length;
    el.completedCount.textContent = vCompleted.length;

    updateSearchUI();
    updateStats(pending.length, completed.length);
  }

  // ---------- Stats / Insights ----------
  function animateCount(node, to, suffix = "") {
    const from = parseInt(node.getAttribute("data-count") || "0", 10);
    const start = performance.now();
    const dur = 600;
    function step(now) {
      const k = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      const val = Math.round(from + (to - from) * eased);
      node.textContent = val + suffix;
      if (k < 1) requestAnimationFrame(step);
      else node.setAttribute("data-count", String(to));
    }
    requestAnimationFrame(step);
  }

  function updateStats(pendingN, completedN) {
    const total = pendingN + completedN;
    const score = total === 0 ? 0 : Math.round((completedN / total) * 100);

    animateCount(el.statTotal, total);
    animateCount(el.statPending, pendingN);
    animateCount(el.statCompleted, completedN);
    animateCount(el.statScore, score, "%");

    // ring
    const C = 2 * Math.PI * 26;
    const offset = C - (C * score) / 100;
    el.ringFill.setAttribute("stroke-dashoffset", String(offset));

    // hero panel
    el.heroPending.textContent = pendingN;
    el.heroPct.textContent = score + "%";
    el.heroBarFill.style.width = score + "%";
    el.heroMessage.textContent = motivationalMessage(score, total);
    el.todayDateLabel.textContent = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  }

  function motivationalMessage(score, total) {
    if (total === 0) return "Ready when you are. Capture the first idea.";
    if (score === 100) return "Excellent progress today — inbox zero achieved.";
    if (score >= 75) return "Productivity streak active. Keep the pace.";
    if (score >= 40) return "Keep going, you're almost there.";
    if (score >= 1)  return "Momentum building — one task at a time.";
    return "Pick the highest-priority task and start a focus block.";
  }

  // ---------- Mutations ----------
  function addTask(data) {
    state.tasks.unshift({
      id: uid(),
      title: data.title.trim(),
      description: data.description.trim(),
      priority: data.priority,
      category: data.category,
      dueDate: data.dueDate || "",
      createdAt: Date.now(),
      completed: false,
    });
    saveTasks(); render();
    toast("Task created");
  }

  function updateTask(id, data) {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    Object.assign(t, {
      title: data.title.trim(),
      description: data.description.trim(),
      priority: data.priority,
      category: data.category,
      dueDate: data.dueDate || "",
    });
    saveTasks(); render();
    toast("Task updated", "info");
  }

  function completeTask(id) {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    t.completed = true; t.completedAt = Date.now();
    saveTasks(); render();
    toast("Marked as complete");
  }

  function restoreTask(id) {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    t.completed = false; delete t.completedAt;
    saveTasks(); render();
    toast("Restored to pending", "info");
  }

  function deleteTask(id) {
    const card = document.querySelector(`.task[data-id="${id}"]`);
    const finish = () => {
      state.tasks = state.tasks.filter(x => x.id !== id);
      saveTasks(); render();
      toast("Task deleted", "danger");
    };
    if (card) {
      card.classList.add("task--leaving");
      card.addEventListener("animationend", finish, { once: true });
      setTimeout(finish, 500); // failsafe
    } else finish();
  }

  // ---------- Modal ----------
  function openModal(task) {
    state.editingId = task ? task.id : null;
    el.modalTitle.textContent = task ? "Edit task" : "New task";
    el.saveBtn.textContent = task ? "Save changes" : "Create task";
    el.fieldId.value = task ? task.id : "";
    el.fieldTitle.value = task ? task.title : "";
    el.fieldDesc.value = task ? task.description || "" : "";
    el.fieldCategory.value = task ? task.category : "personal";
    el.fieldDueDate.value = task ? task.dueDate || "" : "";
    setPriority(task ? task.priority : "medium");
    el.form.querySelector(".field.has-error")?.classList.remove("has-error");

    el.modal.classList.add("is-open");
    el.modal.setAttribute("aria-hidden", "false");
    setTimeout(() => el.fieldTitle.focus(), 60);
  }

  function closeModal() {
    el.modal.classList.remove("is-open");
    el.modal.setAttribute("aria-hidden", "true");
    state.editingId = null;
  }

  function setPriority(p) {
    state.selectedPriority = p;
    el.form.querySelectorAll(".seg__opt").forEach(b => {
      b.classList.toggle("is-active", b.dataset.priority === p);
    });
  }

  // ---------- Events ----------
  function bind() {
    // Open modal
    el.emptyNewTaskBtn?.addEventListener("click", () => openModal());

    // Quick add (inline)
    el.quickAddForm?.addEventListener("submit", e => {
      e.preventDefault();
      const title = el.quickAddInput.value.trim();
      if (!title) { el.quickAddInput.focus(); return; }
      addTask({
        title,
        description: "",
        priority: el.quickAddPriority.value,
        category: el.quickAddCategory.value,
        dueDate: el.quickAddDueDate.value,
      });
      el.quickAddInput.value = "";
      el.quickAddDueDate.value = "";
      el.quickAddInput.focus();
    });

    // Modal close
    el.modal.addEventListener("click", e => {
      if (e.target.matches("[data-close], .modal__scrim")) closeModal();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && el.modal.classList.contains("is-open")) closeModal();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); el.search.focus(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") { e.preventDefault(); openModal(); }
    });

    // Priority segmented control
    el.form.querySelectorAll(".seg__opt").forEach(b => {
      b.addEventListener("click", () => setPriority(b.dataset.priority));
    });

    // Form submit
    el.form.addEventListener("submit", e => {
      e.preventDefault();
      const title = el.fieldTitle.value.trim();
      const fieldTitleWrap = el.fieldTitle.closest(".field");
      if (!title) {
        fieldTitleWrap.classList.add("has-error");
        el.fieldTitle.focus();
        return;
      }
      fieldTitleWrap.classList.remove("has-error");
      const payload = {
        title,
        description: el.fieldDesc.value,
        priority: state.selectedPriority,
        category: el.fieldCategory.value,
        dueDate: el.fieldDueDate.value,
      };
      if (state.editingId) updateTask(state.editingId, payload);
      else addTask(payload);
      closeModal();
    });

    el.fieldTitle.addEventListener("input", () => {
      el.fieldTitle.closest(".field").classList.remove("has-error");
    });

    // Card actions (event delegation)
    document.addEventListener("click", e => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      
      const action = btn.dataset.action;
      if (action === "clear-search") {
        el.search.value = "";
        state.filters.search = "";
        updateSearchUI();
        render();
        el.search.focus();
        return;
      }

      const card = btn.closest(".task");
      if (!card) return;
      const id = card.dataset.id;
      const task = state.tasks.find(t => t.id === id);
      if (!task) return;
      
      if (action === "edit") openModal(task);
      if (action === "complete") completeTask(id);
      if (action === "restore") restoreTask(id);
      if (action === "delete") deleteTask(id);
    });

    // Search
    el.search.addEventListener("input", () => {
      state.filters.search = el.search.value;
      updateSearchUI();
      render();
    });

    // Search clear button
    el.searchClearBtn?.addEventListener("click", () => {
      el.search.value = "";
      state.filters.search = "";
      updateSearchUI();
      render();
      el.search.focus();
    });

    // Category chips
    el.categoryFilters.addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      el.categoryFilters.querySelectorAll(".chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      state.filters.category = chip.dataset.value;
      render();
    });

    // Priority + sort selects
    el.priorityFilter.addEventListener("change", () => {
      state.filters.priority = el.priorityFilter.value;
      render();
    });
    el.sortBy.addEventListener("change", () => {
      state.sort = el.sortBy.value;
      render();
    });
  }

  // ---------- Init ----------
  document.addEventListener("DOMContentLoaded", () => {
    bind();
    render();
  });
})();
