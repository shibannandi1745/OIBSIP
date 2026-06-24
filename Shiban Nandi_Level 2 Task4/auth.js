/* ================================================================
   AUTH.JS — Premium Interactions & Logic
   ================================================================ */

// ── Shared Utilities ────────────────────────────────────────────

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
  el.innerHTML = `
    <div class="toast-icon-wrap">${icons[type] || icons.info}</div>
    <div class="toast-text">${message}</div>
  `;
  stack.appendChild(el);

  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, duration);
}

// ── Canvas Particles ─────────────────────────────────────────────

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
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      alpha: Math.random() * 0.5 + 0.1,
      life: 0,
      maxLife: Math.random() * 300 + 150,
      color: Math.random() > 0.5 ? '124,58,237' : '6,182,212',
    };
  }

  function initParticlesArr() {
    particles = Array.from({ length: 80 }, makeParticle);
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach((p, i) => {
      p.x  += p.vx;
      p.y  += p.vy;
      p.life++;

      const progress = p.life / p.maxLife;
      const fade = progress < 0.2 ? progress / 0.2 : progress > 0.8 ? (1 - progress) / 0.2 : 1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha * fade})`;
      ctx.fill();

      if (p.life >= p.maxLife || p.y < -10) {
        particles[i] = makeParticle();
        particles[i].y = H + 10;
      }
    });

    requestAnimationFrame(drawFrame);
  }

  resize();
  initParticlesArr();
  drawFrame();
  window.addEventListener('resize', () => { resize(); initParticlesArr(); });
}

// ── Mouse cursor glow ─────────────────────────────────────────────

function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX, curY = mouseY;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateCursor() {
    curX += (mouseX - curX) * 0.06;
    curY += (mouseY - curY) * 0.06;
    glow.style.left = curX + 'px';
    glow.style.top  = curY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
}

// ── Card tilt effect ──────────────────────────────────────────────

function initCardTilt() {
  const card = document.getElementById('auth-card-inner');
  if (!card) return;

  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `perspective(1000px) rotateY(${dx * 4}deg) rotateX(${-dy * 3}deg) scale(1.005)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
}

// ── Telemetry counters ────────────────────────────────────────────

function initTelemetry() {
  const counters = [
    { id: 'stat-users',    from: 12800000, to: 12842903, suffix: '+',   int: true,  delay: 200 },
    { id: 'stat-rate',     from: 98.5,     to: 99.98,    suffix: '%',   int: false, delay: 400 },
    { id: 'stat-sessions', from: 23000,    to: 24198,    suffix: '',    int: true,  delay: 600 },
  ];

  counters.forEach(cfg => {
    const el = document.getElementById(cfg.id);
    if (!el) return;
    setTimeout(() => {
      const duration = 1600;
      const start    = performance.now();
      function tick(now) {
        const t   = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = cfg.from + (cfg.to - cfg.from) * eased;
        el.textContent = cfg.int
          ? Math.floor(val).toLocaleString() + cfg.suffix
          : val.toFixed(2) + cfg.suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }, cfg.delay);
  });

  // Security grade fade-in
  const scoreEl = document.getElementById('stat-score');
  if (scoreEl) {
    setTimeout(() => {
      scoreEl.style.transition = 'opacity 0.8s ease';
      scoreEl.style.opacity = '0';
      setTimeout(() => {
        scoreEl.textContent = 'A+';
        scoreEl.style.opacity = '1';
      }, 50);
    }, 800);
  }

  // Live session drift
  setInterval(() => {
    const el = document.getElementById('stat-sessions');
    if (!el) return;
    const cur = parseInt(el.textContent.replace(/,/g, ''));
    if (!isNaN(cur)) el.textContent = (cur + Math.floor(Math.random() * 11) - 5).toLocaleString();
  }, 3000);
}

// ── Tab Switcher ──────────────────────────────────────────────────

function initTabs() {
  const loginBtn  = document.getElementById('tab-login-btn');
  const signupBtn = document.getElementById('tab-signup-btn');
  const pill      = document.getElementById('tab-pill');
  const slider    = document.getElementById('views-slider');
  const viewLogin  = document.getElementById('view-login');
  const viewSignup = document.getElementById('view-signup');

  if (!loginBtn) return;

  loginBtn.addEventListener('click', () => {
    loginBtn.classList.add('active');
    signupBtn.classList.remove('active');
    pill.classList.remove('right');
    slider.style.transform = 'translateX(0)';
  });

  signupBtn.addEventListener('click', () => {
    signupBtn.classList.add('active');
    loginBtn.classList.remove('active');
    pill.classList.add('right');
    slider.style.transform = 'translateX(-50%)';
  });
}

// ── Floating labels & focus class ─────────────────────────────────

function initFloatingLabels() {
  document.querySelectorAll('.field-input').forEach(input => {
    const wrapper = input.closest('.field-inner');
    if (!wrapper) return;

    function update() {
      if (input.value) wrapper.classList.add('has-value');
      else             wrapper.classList.remove('has-value');
    }

    input.addEventListener('focus', () => {
      wrapper.classList.add('focused');
      const card = document.getElementById('auth-card-inner');
      if (card) card.classList.add('focused');
    });

    input.addEventListener('blur',  () => {
      wrapper.classList.remove('focused');
      update();
    });

    input.addEventListener('input', update);
    update();
  });
}

// ── Password visibility toggle ────────────────────────────────────

function initPasswordToggles() {
  document.querySelectorAll('.field-end-btn[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle');
      const input    = document.getElementById(targetId);
      if (!input) return;

      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';

      btn.innerHTML = isHidden
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    });
  });
}

// ── Strength indicator ────────────────────────────────────────────

function calcStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++;
  if (/\d/.test(pwd))   score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
}

function initStrengthMeter() {
  const input   = document.getElementById('su-pass');
  const wrap    = document.getElementById('strength-wrap');
  const fill    = document.getElementById('strength-fill');
  const label   = document.getElementById('strength-label');
  const chars   = document.getElementById('strength-chars');
  if (!input || !wrap) return;

  const levels = [
    { w: '0%',   color: 'transparent',          text: '' },
    { w: '20%',  color: '#ef4444',               text: 'Too weak' },
    { w: '40%',  color: '#f97316',               text: 'Weak' },
    { w: '60%',  color: '#f59e0b',               text: 'Fair' },
    { w: '80%',  color: '#3b82f6',               text: 'Strong' },
    { w: '100%', color: '#10b981',               text: 'Excellent' },
  ];

  input.addEventListener('input', () => {
    const val   = input.value;
    const score = val ? Math.min(calcStrength(val), 5) : 0;
    const lvl   = levels[score];

    wrap.style.display = val ? 'flex' : 'none';
    fill.style.width           = lvl.w;
    fill.style.backgroundColor = lvl.color;
    label.textContent = lvl.text;
    label.style.color = lvl.color;
    chars.textContent = `${val.length} chars`;
  });
}

// ── Confirm match ─────────────────────────────────────────────────

function initConfirmMatch() {
  const pass    = document.getElementById('su-pass');
  const confirm = document.getElementById('su-confirm');
  const fb      = document.getElementById('su-confirm-fb');
  const wrap    = confirm ? confirm.closest('.field-inner') : null;
  if (!pass || !confirm || !fb) return;

  function check() {
    const p = pass.value;
    const c = confirm.value;
    if (!c) { fb.classList.remove('show', 'success', 'error'); wrap?.querySelector('input')?.classList.remove('is-valid','is-error'); return; }

    if (p === c) {
      fb.className = 'field-feedback success show';
      fb.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>Passwords match</span>`;
      confirm.classList.add('is-valid'); confirm.classList.remove('is-error');
    } else {
      fb.className = 'field-feedback error show';
      fb.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>Passwords do not match</span>`;
      confirm.classList.add('is-error'); confirm.classList.remove('is-valid');
    }
  }

  pass.addEventListener('input', check);
  confirm.addEventListener('input', check);
}

// ── Username availability ─────────────────────────────────────────

function initUsernameCheck() {
  const input = document.getElementById('su-user');
  const fb    = document.getElementById('su-user-fb');
  if (!input || !fb) return;

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const val = input.value.trim();
    fb.classList.remove('show');
    input.classList.remove('is-valid', 'is-error');

    if (val.length < 3) return;

    fb.className = 'field-feedback info show';
    fb.innerHTML = `<div class="spin" style="width:10px;height:10px;border-width:1.5px"></div><span>Checking...</span>`;

    timer = setTimeout(() => {
      fb.className = 'field-feedback success show';
      fb.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>Available</span>`;
      input.classList.add('is-valid');
    }, 700);
  });
}

// ── Email validation ──────────────────────────────────────────────

function initEmailValidation() {
  const input = document.getElementById('su-email');
  const fb    = document.getElementById('su-email-fb');
  if (!input || !fb) return;

  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  input.addEventListener('input', () => {
    const val = input.value.trim();
    if (!val) { fb.classList.remove('show'); input.classList.remove('is-valid','is-error'); return; }
    if (re.test(val)) {
      fb.classList.remove('show');
      input.classList.add('is-valid'); input.classList.remove('is-error');
    } else {
      fb.classList.add('show');
      input.classList.add('is-error'); input.classList.remove('is-valid');
    }
  });
}

// ── Ripple on btn-cta ─────────────────────────────────────────────

function initRipple() {
  document.querySelectorAll('.btn-cta').forEach(btn => {
    btn.addEventListener('click', e => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(rect.width, rect.height) * 2;
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px;`;
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
}

// ── Login form ────────────────────────────────────────────────────

function initLoginForm() {
  const form = document.getElementById('login-form');
  const cta  = document.getElementById('login-cta');
  if (!form) return;

  // Forgot password demo
  const forgotBtn = document.getElementById('forgot-btn');
  if (forgotBtn) {
    forgotBtn.addEventListener('click', e => {
      e.preventDefault();
      showToast('Password reset link sent! Check your email (demo).', 'info');
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value;
    const remember = document.getElementById('remember-me')?.checked;

    if (!user || !pass) { showToast('Please fill in all fields.', 'warning'); return; }

    // Loading state
    const origHTML = cta.innerHTML;
    cta.classList.add('loading');
    cta.innerHTML = `<div class="spin"></div><span>Authenticating...</span>`;

    await delay(1200);

    const users  = JSON.parse(localStorage.getItem('av_users') || '[]');
    const matched = users.find(u => (u.username === user || u.email === user) && u.password === pass);
    const isDemo  = (user === 'test@example.com' || user === 'testuser') && pass === 'password123';

    if (matched || isDemo) {
      const profile = matched || { name: 'Test User', username: 'testuser', email: 'test@example.com' };
      const session = { name: profile.name, username: profile.username, email: profile.email, loginTime: new Date().toISOString(), rememberMe: remember };
      localStorage.setItem('av_session', JSON.stringify(session));
      let count = parseInt(localStorage.getItem('av_login_count') || '0') + 1;
      localStorage.setItem('av_login_count', count);

      cta.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>Access granted</span>`;
      showToast('Welcome back! Redirecting to your vault…', 'success');
      await delay(700);
      window.location.href = 'dashboard.html';
    } else {
      cta.classList.remove('loading');
      cta.innerHTML = origHTML;
      showToast('Invalid credentials. Please try again.', 'error');
      document.getElementById('login-pass').classList.add('is-error');
      setTimeout(() => document.getElementById('login-pass').classList.remove('is-error'), 2000);
    }
  });
}

// ── Signup form ───────────────────────────────────────────────────

function initSignupForm() {
  const form = document.getElementById('signup-form');
  const cta  = document.getElementById('signup-cta');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name    = document.getElementById('su-name').value.trim();
    const user    = document.getElementById('su-user').value.trim();
    const email   = document.getElementById('su-email').value.trim();
    const pass    = document.getElementById('su-pass').value;
    const confirm = document.getElementById('su-confirm').value;

    if (!name || !user || !email || !pass) { showToast('Please fill in all fields.', 'warning'); return; }
    if (pass !== confirm) { showToast('Passwords do not match.', 'warning'); return; }
    if (calcStrength(pass) < 3) { showToast('Password is too weak. Add numbers, symbols & uppercase.', 'warning'); return; }

    const origHTML = cta.innerHTML;
    cta.classList.add('loading');
    cta.innerHTML = `<div class="spin"></div><span>Creating vault…</span>`;
    await delay(1500);

    const users = JSON.parse(localStorage.getItem('av_users') || '[]');
    if (users.some(u => u.username === user || u.email === email)) {
      cta.classList.remove('loading');
      cta.innerHTML = origHTML;
      showToast('Username or email already registered.', 'error');
      return;
    }

    const newUser = { name, username: user, email, password: pass, registeredAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('av_users', JSON.stringify(users));

    const session = { name, username: user, email, loginTime: new Date().toISOString(), rememberMe: true };
    localStorage.setItem('av_session', JSON.stringify(session));
    localStorage.setItem('av_login_count', '1');

    const logs = [
      { type: 'success', title: 'Account registered', desc: `Secured credentials for ${user}.`, time: new Date().toLocaleTimeString() },
      { type: 'info',    title: 'Session initialized', desc: 'Encryption keys mapped.', time: new Date().toLocaleTimeString() },
      { type: 'info',    title: 'Telemetry online', desc: 'Dashboard modules loaded.', time: new Date().toLocaleTimeString() },
    ];
    localStorage.setItem('av_timeline', JSON.stringify(logs));

    cta.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>Vault created!</span>`;
    showToast('Account created! Welcome to AuthVerse Nexus.', 'success');
    await delay(700);
    window.location.href = 'dashboard.html';
  });
}

// ── Social auth ───────────────────────────────────────────────────

window.socialAuth = async function(provider) {
  if (provider === 'Google') {
    const googleBtn = document.querySelector('button[aria-label="Sign in with Google"]');
    const origHTML = googleBtn ? googleBtn.innerHTML : '';
    
    // Check if configuration exists and is not the default placeholder
    if (typeof CONFIG === 'undefined' || !CONFIG.googleClientId || CONFIG.googleClientId === 'PASTE_YOUR_GOOGLE_CLIENT_ID_HERE') {
      showToast('Google Client ID is not configured. Please paste your Client ID in config.js.', 'warning', 4500);
      return;
    }

    // Check if Google Identity Services SDK is loaded
    if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
      showToast('Google identity services failed to load. Check your internet connection.', 'error', 4500);
      return;
    }

    // Show premium loading state on the button
    if (googleBtn) {
      googleBtn.classList.add('loading');
      googleBtn.disabled = true;
      googleBtn.innerHTML = `<div class="spin" style="width:14px;height:14px;border-width:1.5px"></div><span>Connecting…</span>`;
    }

    function resetGoogleBtn() {
      if (googleBtn) {
        googleBtn.classList.remove('loading');
        googleBtn.disabled = false;
        googleBtn.innerHTML = origHTML;
      }
    }

    try {
      showToast('Opening Google account chooser…', 'info', 2000);
      
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CONFIG.googleClientId,
        scope: 'openid profile email',
        callback: async (tokenResponse) => {
          if (tokenResponse && tokenResponse.access_token) {
            showToast('Verifying authentication token…', 'info', 2000);
            
            try {
              // Retrieve user profile information using access token
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: {
                  'Authorization': `Bearer ${tokenResponse.access_token}`
                }
              });

              if (!res.ok) {
                throw new Error('Failed to retrieve Google profile metadata.');
              }

              const userInfo = await res.json();
              const remember = document.getElementById('remember-me')?.checked || false;

              // Construct the session object containing OAuth details
              const session = {
                name: userInfo.name,
                username: userInfo.email.split('@')[0],
                email: userInfo.email,
                profileImage: userInfo.picture,
                googleUserId: userInfo.sub,
                loginTime: new Date().toISOString(),
                rememberMe: remember,
                provider: 'Google'
              };

              // Implement persistent/session-only storage
              if (remember) {
                localStorage.setItem('av_session', JSON.stringify(session));
              } else {
                sessionStorage.setItem('av_session', JSON.stringify(session));
              }

              // Set login counts
              let count = parseInt(localStorage.getItem('av_login_count') || '0') + 1;
              localStorage.setItem('av_login_count', count);

              // Inject audit logs
              const logs = [
                { type: 'info', title: 'Signed in via Google', desc: `OAuth verification complete. User ID: ${userInfo.sub}`, time: new Date().toLocaleTimeString() },
                { type: 'info', title: 'Session initialized', desc: 'Secure encryption keys mapped.', time: new Date().toLocaleTimeString() }
              ];
              localStorage.setItem('av_timeline', JSON.stringify(logs));

              if (googleBtn) {
                googleBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>Authenticated</span>`;
              }
              showToast(`Welcome back, ${userInfo.name}! Redirecting…`, 'success', 2500);
              await delay(800);
              window.location.href = 'dashboard.html';
            } catch (err) {
              console.error(err);
              showToast(`Profile fetch failed: ${err.message}`, 'error', 4000);
              resetGoogleBtn();
            }
          } else {
            showToast('Google Sign-In was cancelled or failed.', 'warning', 4000);
            resetGoogleBtn();
          }
        },
        error_callback: (err) => {
          showToast(`Google Authentication error: ${err.message || 'Popup closed'}`, 'error', 4000);
          resetGoogleBtn();
        }
      });

      // Request user access token prompting account selection
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      console.error(err);
      showToast(`Google Sign-In initialization failed: ${err.message}`, 'error', 4000);
      resetGoogleBtn();
    }
  } else {
    // Other providers disabled gracefully
    showToast(`${provider} login is currently disabled. Please use Google Sign-In.`, 'warning', 4000);
  }
};

// ── Helpers ───────────────────────────────────────────────────────

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Boot ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initCursorGlow();
  initCardTilt();
  initTelemetry();
  initTabs();
  initFloatingLabels();
  initPasswordToggles();
  initStrengthMeter();
  initConfirmMatch();
  initUsernameCheck();
  initEmailValidation();
  initRipple();
  initLoginForm();
  initSignupForm();
});
