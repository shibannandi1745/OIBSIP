/* ============================================================
   DR. A. P. J. ABDUL KALAM — TRIBUTE PAGE
   JavaScript — v2.0
   OIBSIP — Oasis Infobyte Web Development Internship
   Level 2 · Task 2
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     UTILITY: Throttle
     Prevents scroll handlers from firing too frequently
  ============================================================ */
  function throttle(fn, wait = 16) {
    let lastTime = 0;
    return function (...args) {
      const now = Date.now();
      if (now - lastTime >= wait) {
        lastTime = now;
        fn.apply(this, args);
      }
    };
  }

  /* ============================================================
     UTILITY: Check prefers-reduced-motion
  ============================================================ */
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ============================================================
     1. STAR FIELD GENERATOR
  ============================================================ */
  function createStars(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Use DocumentFragment for a single DOM update
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      const size = Math.random() * 2.2 + 0.4;
      star.style.cssText = [
        `width:${size}px`,
        `height:${size}px`,
        `top:${Math.random() * 100}%`,
        `left:${Math.random() * 100}%`,
        `animation-duration:${Math.random() * 4 + 2}s`,
        `animation-delay:${Math.random() * 5}s`,
        `opacity:${Math.random() * 0.6 + 0.1}`,
      ].join(';');
      fragment.appendChild(star);
    }

    container.appendChild(fragment);
  }

  if (!prefersReducedMotion) {
    createStars('stars', 200);
    createStars('footer-stars', 70);
  }

  /* ============================================================
     2. NAVBAR — scroll state, mobile toggle, active links
  ============================================================ */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks  = document.getElementById('nav-links');
  const sections  = Array.from(document.querySelectorAll('section[id]'));
  const navLinkEls = Array.from(document.querySelectorAll('.nav-link'));

  // Set scrolled class + active link (throttled)
  function onNavScroll() {
    // Toggle scrolled style
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Update active nav link based on viewport position
    const threshold = Math.max(window.innerHeight * 0.35, 120);
    let current = '';

    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= threshold) {
        current = sec.id;
      }
    }

    for (const link of navLinkEls) {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
    }
  }

  window.addEventListener('scroll', throttle(onNavScroll, 60), { passive: true });
  onNavScroll(); // run once on load

  // Mobile menu toggle
  function openMenu() {
    navLinks.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close navigation menu');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close on nav-link click or Escape key
  navLinkEls.forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu();
      navToggle.focus();
    }
  });

  // Close if clicking outside the menu on mobile
  navLinks.addEventListener('click', e => {
    if (e.target === navLinks) closeMenu();
  });

  /* ============================================================
     3. SCROLL REVEAL
     Uses a single IntersectionObserver for all reveal elements
  ============================================================ */
  const revealTargets = document.querySelectorAll(
    '.stat-card, .achievement-card, .legacy-card, .gallery-item, .legacy-quote-box, .ignited-pill, .ignited-float-card, .js-reveal'
  );

  if (!prefersReducedMotion) {
    // Set initial hidden state via JS so non-JS users see content
    revealTargets.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(28px)';
      el.style.transition = 'opacity 0.65s ease, transform 0.65s ease';
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay) || 0;
          const el = entry.target;
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }, delay);
          revealObserver.unobserve(el);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach(el => revealObserver.observe(el));

    /* ------ Timeline items (slide-in from sides) ------ */
    const timelineItems = document.querySelectorAll('.timeline-item');
    const tlObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            tlObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    timelineItems.forEach(item => tlObserver.observe(item));
  } else {
    // Reduced motion: show everything immediately
    revealTargets.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
    document.querySelectorAll('.timeline-item').forEach(el => el.classList.add('visible'));
  }

  /* ============================================================
     4. QUOTES CAROUSEL
     Fixed: clean state machine, proper ARIA updates
  ============================================================ */
  const slides    = Array.from(document.querySelectorAll('.quote-slide'));
  const dots      = Array.from(document.querySelectorAll('.dot'));
  const prevBtn   = document.getElementById('quote-prev');
  const nextBtn   = document.getElementById('quote-next');
  const carousel  = document.getElementById('quotes-carousel');

  let currentQuote = 0;
  let autoPlayId   = null;

  function goToQuote(index) {
    const next = ((index % slides.length) + slides.length) % slides.length;
    if (next === currentQuote) return;

    // Deactivate current
    slides[currentQuote].classList.remove('active');
    slides[currentQuote].setAttribute('aria-hidden', 'true');
    dots[currentQuote].classList.remove('active');
    dots[currentQuote].setAttribute('aria-pressed', 'false');

    // Activate next
    currentQuote = next;
    slides[currentQuote].classList.add('active');
    slides[currentQuote].setAttribute('aria-hidden', 'false');
    dots[currentQuote].classList.add('active');
    dots[currentQuote].setAttribute('aria-pressed', 'true');
  }

  function startAutoPlay() {
    if (prefersReducedMotion) return;
    stopAutoPlay();
    autoPlayId = setInterval(() => goToQuote(currentQuote + 1), 5500);
  }

  function stopAutoPlay() {
    if (autoPlayId !== null) {
      clearInterval(autoPlayId);
      autoPlayId = null;
    }
  }

  prevBtn.addEventListener('click', () => { goToQuote(currentQuote - 1); startAutoPlay(); });
  nextBtn.addEventListener('click', () => { goToQuote(currentQuote + 1); startAutoPlay(); });

  dots.forEach(dot => {
    dot.addEventListener('click', () => { goToQuote(Number(dot.dataset.index)); startAutoPlay(); });
  });

  // Keyboard navigation in carousel
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goToQuote(currentQuote - 1); startAutoPlay(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { goToQuote(currentQuote + 1); startAutoPlay(); e.preventDefault(); }
  });

  // Pause on hover/focus
  carousel.addEventListener('mouseenter', stopAutoPlay);
  carousel.addEventListener('focusin',    stopAutoPlay);
  carousel.addEventListener('mouseleave', startAutoPlay);
  carousel.addEventListener('focusout', e => {
    if (!carousel.contains(e.relatedTarget)) startAutoPlay();
  });

  // Touch / swipe support for mobile
  let touchStartX = 0;
  carousel.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      goToQuote(currentQuote + (dx < 0 ? 1 : -1));
      startAutoPlay();
    }
  });

  startAutoPlay();

  /* ============================================================
     5. COUNTER ANIMATION (stat cards)
     Fixed: reliable start timestamp using a flag
  ============================================================ */
  function animateCounter(el) {
    const originalText = el.textContent.trim();
    const num = parseInt(originalText, 10);
    const suffix = originalText.replace(/[0-9]/g, '');

    if (isNaN(num) || prefersReducedMotion) return;

    const duration = 1800;
    let startTs = null;

    function step(ts) {
      if (startTs === null) startTs = ts; // Fixed: use null check, not falsy
      const elapsed  = Math.min(ts - startTs, duration);
      const progress = elapsed / duration;
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * num) + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = originalText; // restore exact original
      }
    }

    requestAnimationFrame(step);
  }

  const statNumbers = document.querySelectorAll('.stat-number');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  statNumbers.forEach(el => counterObserver.observe(el));

  /* ============================================================
     6. HERO PARALLAX — content fades & floats up on scroll
        (bg image zoom is handled purely in CSS)
  ============================================================ */
  const heroContent = document.querySelector('.hero-content');
  const heroSection = document.getElementById('hero');

  function onHeroScroll() {
    if (!heroContent || !heroSection) return;
    const scrollY = window.scrollY;
    const heroH   = heroSection.offsetHeight;

    if (scrollY < heroH) {
      const progress = scrollY / heroH;
      // Subtle upward drift on content only, not the bg (handled by CSS)
      heroContent.style.transform = `translateY(${scrollY * 0.18}px)`;
      heroContent.style.opacity   = `${Math.max(0, 1 - progress * 1.5)}`;
    } else {
      // Reset when scrolled past hero
      heroContent.style.transform = '';
      heroContent.style.opacity   = '';
    }
  }

  if (!prefersReducedMotion) {
    window.addEventListener('scroll', throttle(onHeroScroll, 16), { passive: true });
  }

  /* ============================================================
     7. GALLERY KEYBOARD SUPPORT
     Allow Enter/Space to "activate" (focus-visible already shows overlay via CSS)
  ============================================================ */
  document.querySelectorAll('.gallery-item[tabindex]').forEach(item => {
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        item.querySelector('.gallery-overlay').style.opacity = '1';
        setTimeout(() => {
          item.querySelector('.gallery-overlay').style.opacity = '';
        }, 2000);
      }
    });
  });

  /* ============================================================
     8. SMOOTH SCROLL for anchor links (for browsers without native support)
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ============================================================
     9. LOGO ACCESSIBLE CLICK — go to top
  ============================================================ */
  document.querySelector('.nav-logo')?.addEventListener('click', e => {
    if (window.scrollY === 0) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================================
     10. FOCUS TRAP in mobile menu (accessibility)
  ============================================================ */
  navLinks.addEventListener('keydown', e => {
    if (!navLinks.classList.contains('open')) return;
    if (e.key !== 'Tab') return;

    const focusable = Array.from(navLinks.querySelectorAll('a'));
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ============================================================
     11. DYNAMIC YEAR in footer (future-proof)
  ============================================================ */
  const yearEl = document.querySelector('.footer-years');
  // already static — no change needed, but log it for clarity
  console.info('[Kalam Tribute] Initialised successfully ✓');

});
