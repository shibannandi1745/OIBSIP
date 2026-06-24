/* ================================================================
   DASHBOARD.JS — Premium Dashboard Logic
   ================================================================ */

// ── Helpers ───────────────────────────────────────────────────────

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function showToast(message, type = 'info', duration = 3800) {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;

  const icons = {
    success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    info:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    error:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  };

  const el = document.createElement('div');
  el.className = `toast-item ${type}`;
  el.innerHTML = `<div class="toast-icon-wrap">${icons[type] || icons.info}</div><div class="toast-text">${message}</div>`;
  stack.appendChild(el);

  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, duration);
}

// ── Canvas Particles ──────────────────────────────────────────────

function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticle() {
    return {
      x:       Math.random() * W,
      y:       Math.random() * H,
      r:       Math.random() * 1.5 + 0.3,
      vx:      (Math.random() - 0.5) * 0.25,
      vy:      -(Math.random() * 0.35 + 0.08),
      alpha:   Math.random() * 0.45 + 0.1,
      life:    0,
      maxLife: Math.random() * 300 + 150,
      color:   Math.random() > 0.5 ? '124,58,237' : '6,182,212',
    };
  }

  function init() { particles = Array.from({ length: 70 }, makeParticle); }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy; p.life++;
      const t = p.life / p.maxLife;
      const fade = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha * fade})`;
      ctx.fill();
      if (p.life >= p.maxLife || p.y < -10) { particles[i] = makeParticle(); particles[i].y = H + 10; }
    });
    requestAnimationFrame(draw);
  }

  resize(); init(); draw();
  window.addEventListener('resize', () => { resize(); init(); });
}

// ── Cursor glow ───────────────────────────────────────────────────

function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;
  let mx = innerWidth/2, my = innerHeight/2, cx = mx, cy = my;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  function tick() {
    cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
    glow.style.left = cx + 'px'; glow.style.top = cy + 'px';
    requestAnimationFrame(tick);
  }
  tick();
}

// ── Session guard ─────────────────────────────────────────────────

function getSession() {
  const raw = sessionStorage.getItem('av_session') || localStorage.getItem('av_session');
  if (!raw) { window.location.href = 'login.html'; return null; }
  return JSON.parse(raw);
}

// ── Avatar initials ───────────────────────────────────────────────

function nameToInitials(name) {
  const p = (name || '').trim().split(' ');
  if (p.length >= 2) return (p[0][0] + p[1][0]).toUpperCase();
  return (name || 'U').slice(0, 2).toUpperCase();
}

// ── Live clock ────────────────────────────────────────────────────

function initClock() {
  const el = document.getElementById('meta-time');
  if (!el) return;
  function tick() {
    el.textContent = new Date().toLocaleTimeString('en-US', { hour12: false });
  }
  tick();
  setInterval(tick, 1000);
}

// ── Region mock ───────────────────────────────────────────────────

function initRegion() {
  const el = document.getElementById('meta-region');
  if (!el) return;

  let loc = localStorage.getItem('av_location');
  if (!loc) {
    const regions = ['Mumbai · IN', 'London · UK', 'San Francisco · US', 'Frankfurt · DE', 'Tokyo · JP', 'Singapore · SG'];
    loc = regions[Math.floor(Math.random() * regions.length)];
    localStorage.setItem('av_location', loc);
  }
  el.innerHTML = `
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
    ${loc}
  `;
}

// ── Timeline ──────────────────────────────────────────────────────

function renderTimeline(logs) {
  const container = document.getElementById('timeline');
  const countEl   = document.getElementById('timeline-count');
  if (!container) return;

  const line = container.querySelector('.timeline-line') || (() => {
    const l = document.createElement('div'); l.className = 'timeline-line'; container.appendChild(l); return l;
  })();

  // Remove old nodes
  container.querySelectorAll('.tl-item').forEach(n => n.remove());

  const reversed = [...logs].reverse();
  countEl && (countEl.textContent = `${reversed.length} event${reversed.length !== 1 ? 's' : ''}`);

  reversed.forEach(log => {
    const node = document.createElement('div');
    node.className = 'tl-item';
    node.innerHTML = `
      <div class="tl-dot-wrap"><div class="tl-dot ${log.type}"></div></div>
      <div class="tl-content">
        <div class="tl-title">${log.title}</div>
        <div class="tl-desc">${log.desc}</div>
      </div>
      <div class="tl-time">${log.time}</div>
    `;
    container.appendChild(node);
  });
}

// ── Security ring animate ────────────────────────────────────────

function animateRing() {
  const ring = document.getElementById('ring-fill');
  if (!ring) return;
  const circumference = 2 * Math.PI * 55; // r=55
  ring.style.strokeDasharray = circumference;
  ring.style.strokeDashoffset = circumference;

  const score = 98;
  setTimeout(() => {
    const offset = circumference - (score / 100) * circumference;
    ring.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(0.16,1,0.3,1)';
    ring.style.strokeDashoffset = offset;
  }, 600);
}

// ── Notifications ─────────────────────────────────────────────────

function initNotifications() {
  const bellBtn  = document.getElementById('bell-btn');
  const dropdown = document.getElementById('notif-dropdown');
  const clearBtn = document.getElementById('notif-clear-btn');
  const badge    = document.getElementById('alert-badge');
  const list     = document.getElementById('notif-list');
  if (!bellBtn || !dropdown) return;

  bellBtn.addEventListener('click', e => {
    e.stopPropagation();
    dropdown.classList.toggle('open');
  });

  document.addEventListener('click', e => {
    if (!dropdown.contains(e.target) && e.target !== bellBtn) {
      dropdown.classList.remove('open');
    }
  });

  let alerts = JSON.parse(localStorage.getItem('av_alerts') || '[]');
  if (!alerts.length && !localStorage.getItem('av_alerts_cleared')) {
    alerts = [
      { type: 'success', text: 'MFA profile configured successfully',    time: '2 min ago' },
      { type: 'info',    text: 'New login session from verified region', time: '15 min ago' },
      { type: 'warning', text: 'Unrecognized device fingerprint blocked', time: '1 hr ago' },
      { type: 'info',    text: 'Backup vault keys synchronized',          time: '3 hr ago' },
    ];
    localStorage.setItem('av_alerts', JSON.stringify(alerts));
  }

  renderAlerts(alerts);

  clearBtn && clearBtn.addEventListener('click', () => {
    localStorage.setItem('av_alerts', '[]');
    localStorage.setItem('av_alerts_cleared', 'true');
    renderAlerts([]);
    showToast('All notifications cleared', 'info');
  });

  function renderAlerts(items) {
    if (!list) return;
    badge && (badge.style.display = items.length ? 'block' : 'none');

    if (!items.length) {
      list.innerHTML = `<div class="notif-empty">No new alerts</div>`;
      return;
    }

    const iconMap = {
      success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
      info:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
      warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/></svg>`,
    };

    list.innerHTML = items.map(a => `
      <div class="notif-item ${a.type}">
        <div class="notif-icon ${a.type}">${iconMap[a.type] || iconMap.info}</div>
        <div class="notif-content">
          <p>${a.text}</p>
          <span class="notif-time">${a.time}</span>
        </div>
      </div>
    `).join('');
  }
}

// ── Profile modal ─────────────────────────────────────────────────

function initProfileModal() {
  const editBtn    = document.getElementById('edit-profile-btn');
  const modal      = document.getElementById('edit-modal');
  const closeBtn   = document.getElementById('modal-close-btn');
  const cancelBtn  = document.getElementById('modal-cancel-btn');
  const form       = document.getElementById('edit-form');
  const saveBtn    = document.getElementById('save-profile-btn');

  if (!editBtn || !modal) return;

  function openModal() {
    const session = getSession();
    if (!session) return;
    const nameInput  = document.getElementById('edit-name');
    const userInput  = document.getElementById('edit-username');
    const emailInput = document.getElementById('edit-email');

    nameInput.value  = session.name     || '';
    userInput.value  = session.username || '';
    emailInput.value = session.email    || '';

    // If signed in via OAuth (e.g. Google), lock username and email editing
    [userInput, emailInput].forEach(inp => {
      const wrap = inp.closest('.field-inner');
      if (session.provider) {
        inp.disabled = true;
        wrap?.classList.add('disabled-lock');
        if (wrap) {
          wrap.title = `Managed by ${session.provider}`;
        }
      } else {
        inp.disabled = false;
        wrap?.classList.remove('disabled-lock');
        if (wrap) {
          wrap.title = "";
        }
      }
    });

    // Trigger floating label state
    [nameInput, userInput, emailInput].forEach(inp => {
      const wrap = inp.closest('.field-inner');
      if (inp.value) wrap?.classList.add('has-value');
    });

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    // Reset field state
    document.querySelectorAll('#edit-form .field-inner').forEach(w => w.classList.remove('has-value', 'focused'));
  }

  editBtn.addEventListener('click', openModal);
  closeBtn && closeBtn.addEventListener('click', closeModal);
  cancelBtn && cancelBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  // Floating labels inside modal
  modal.querySelectorAll('.field-input').forEach(input => {
    const wrap = input.closest('.field-inner');
    input.addEventListener('focus', () => {
      if (!input.disabled) wrap?.classList.add('focused');
    });
    input.addEventListener('blur',  () => {
      wrap?.classList.remove('focused');
      if (input.value) wrap?.classList.add('has-value');
      else wrap?.classList.remove('has-value');
    });
    input.addEventListener('input', () => {
      if (input.value) wrap?.classList.add('has-value');
      else wrap?.classList.remove('has-value');
    });
  });

  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const session  = getSession();
    if (!session) return;

    const newName  = document.getElementById('edit-name').value.trim();
    const newUser  = document.getElementById('edit-username').value.trim();
    const newEmail = document.getElementById('edit-email').value.trim();

    const origHTML = saveBtn.innerHTML;
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = `<div class="spin" style="width:14px;height:14px"></div><span>Saving…</span>`;
    await delay(900);

    let updated;
    if (session.provider) {
      // For OAuth users, only allow name updates in session (no local db change)
      updated = { ...session, name: newName };
    } else {
      updated = { ...session, name: newName, username: newUser, email: newEmail };
      
      // Update local database records
      const users = JSON.parse(localStorage.getItem('av_users') || '[]');
      const idx = users.findIndex(u => u.username === session.username || u.email === session.email);
      if (idx !== -1) {
        users[idx].name = newName;
        users[idx].username = newUser;
        users[idx].email = newEmail;
        localStorage.setItem('av_users', JSON.stringify(users));
      }
    }

    // Save updated session to appropriate store
    if (session.rememberMe) {
      localStorage.setItem('av_session', JSON.stringify(updated));
    } else {
      sessionStorage.setItem('av_session', JSON.stringify(updated));
    }

    // Add timeline log
    const logs = JSON.parse(localStorage.getItem('av_timeline') || '[]');
    logs.push({
      type: 'success',
      title: 'Profile updated',
      desc: session.provider ? `Profile name updated for ${session.provider} account.` : `Name, username & email modified.`,
      time: new Date().toLocaleTimeString()
    });
    localStorage.setItem('av_timeline', JSON.stringify(logs));
    renderTimeline(logs);

    // Update UI
    const greetEl = document.getElementById('greeting-name');
    if (greetEl) greetEl.textContent = newName;
    
    const avatarEl = document.getElementById('user-avatar');
    if (avatarEl) {
      if (session.profileImage) {
        avatarEl.innerHTML = `<img src="${session.profileImage}" alt="${newName}" />`;
      } else {
        avatarEl.textContent = nameToInitials(newName);
      }
    }

    // Add alert
    const alerts = JSON.parse(localStorage.getItem('av_alerts') || '[]');
    alerts.unshift({ type: 'success', text: 'Profile credentials updated successfully', time: 'Just now' });
    localStorage.setItem('av_alerts', JSON.stringify(alerts));
    initNotifications();

    saveBtn.classList.remove('loading');
    saveBtn.innerHTML = origHTML;
    closeModal();
    showToast('Profile updated successfully', 'success');
  });
}

// ── Logout ────────────────────────────────────────────────────────

function initLogout() {
  const btn = document.getElementById('logout-btn');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    showToast('Signing out securely…', 'warning');
    await delay(700);
    localStorage.removeItem('av_session');
    sessionStorage.removeItem('av_session');
    localStorage.removeItem('av_location');
    window.location.href = 'login.html';
  });
}

// ── Nav link hover ────────────────────────────────────────────────

function initNavLinks() {
  document.querySelectorAll('.nav-link:not(.active)').forEach(link => {
    link.addEventListener('click', () => showToast('This section is coming soon.', 'info', 2200));
  });
}

// ── Boot ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const session = getSession();
  if (!session) return;

  // Background FX
  initParticles();
  initCursorGlow();

  // Header
  const greetEl  = document.getElementById('greeting-name');
  const avatarEl = document.getElementById('user-avatar');
  if (greetEl)  greetEl.textContent  = session.name;
  if (avatarEl) {
    if (session.profileImage) {
      avatarEl.innerHTML = `<img src="${session.profileImage}" alt="${session.name}" />`;
      avatarEl.style.padding = '0';
      avatarEl.style.overflow = 'hidden';
      avatarEl.title = `Signed in as ${session.name} via ${session.provider || 'Google'}`;
    } else {
      avatarEl.textContent = nameToInitials(session.name);
    }
  }

  // Welcome banner provider indicator (Login status)
  if (session.provider) {
    const bannerMeta = document.querySelector('.welcome-meta');
    if (bannerMeta) {
      const chip = document.createElement('div');
      chip.className = 'welcome-meta-chip';
      chip.innerHTML = `
        <span class="live-dot" style="background:var(--cyan);box-shadow:0 0 6px var(--cyan)"></span>
        via ${session.provider}
      `;
      bannerMeta.appendChild(chip);
    }
  }

  // Metrics
  const loginsEl    = document.getElementById('m-logins');
  const lastLoginEl = document.getElementById('m-last-login');
  if (loginsEl)    loginsEl.textContent    = localStorage.getItem('av_login_count') || '1';
  if (lastLoginEl) {
    const d = new Date(session.loginTime);
    lastLoginEl.textContent = d.toLocaleString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:false });
  }

  // Live elements
  initClock();
  initRegion();

  // Timeline
  let logs = JSON.parse(localStorage.getItem('av_timeline') || '[]');
  if (!logs.length) {
    logs = [
      { type: 'info',    title: 'Session initialized', desc: 'Encryption keys mapped to profile.', time: new Date().toLocaleTimeString() },
      { type: 'success', title: 'Identity verified',   desc: 'Credentials authenticated securely.', time: new Date().toLocaleTimeString() },
    ];
    localStorage.setItem('av_timeline', JSON.stringify(logs));
  }
  renderTimeline(logs);

  // Visuals
  animateRing();
  initNotifications();
  initProfileModal();
  initLogout();
  initNavLinks();
});
