/* ==========================================================
   Maa Durga Property — Site Script
   Header scroll state · Mobile nav · Scroll reveal ·
   Animated counters · FAQ accordion · Listings filter ·
   Contact form validation · Newsletter · Back-to-top ·
   Footer year
   ========================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    setFooterYear();
    initHeaderScroll();
    initMobileNav();
    initRevealOnScroll();
    initLedgerCounters();
    initFaqAccordion();
    initListingsFilter();
    initContactForm();
    initNewsletterForm();
    initChatbotLauncher();
  }

  /* ---------------------------------------------------------
     Footer year
  --------------------------------------------------------- */
  function setFooterYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     Header: add "scrolled" state past a small threshold
  --------------------------------------------------------- */
  function initHeaderScroll() {
    const header = document.getElementById('siteHeader');
    if (!header) return;

    const THRESHOLD = 12;
    let ticking = false;

    function update() {
      header.classList.toggle('scrolled', window.scrollY > THRESHOLD);
      ticking = false;
    }

    update();

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     Mobile nav toggle
  --------------------------------------------------------- */
  function initMobileNav() {
    const toggle = document.getElementById('navToggle');
    const nav = document.getElementById('mainNav');
    if (!toggle || !nav) return;

    const MOBILE_BREAKPOINT = 860;

    function closeNav() {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }

    function openNav() {
      nav.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
    }

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = nav.classList.contains('open');
      isOpen ? closeNav() : openNav();
    });

    // Close on link click (mobile)
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      const isOpen = nav.classList.contains('open');
      if (!isOpen) return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });

    // Close automatically if resized back to desktop width
    window.addEventListener('resize', () => {
      if (window.innerWidth > MOBILE_BREAKPOINT) closeNav();
    });
  }

  /* ---------------------------------------------------------
     Scroll reveal: fade + rise elements with .reveal class
  --------------------------------------------------------- */
  function initRevealOnScroll() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // slight stagger for siblings entering together
            const delay = Number(entry.target.dataset.revealDelay || 0);
            setTimeout(() => entry.target.classList.add('is-visible'), delay);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    // Add a tiny stagger to items that share a parent grid, so groups
    // (service cards, listing cards, etc.) animate in sequence.
    const groups = new Map();
    items.forEach((el) => {
      const parent = el.parentElement;
      const list = groups.get(parent) || [];
      list.push(el);
      groups.set(parent, list);
    });
    groups.forEach((list) => {
      if (list.length > 1) {
        list.forEach((el, i) => {
          el.dataset.revealDelay = String(Math.min(i * 70, 420));
        });
      }
    });

    items.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------
     Ledger stat counters: animate 0 -> data-count on reveal
  --------------------------------------------------------- */
  function initLedgerCounters() {
    const stats = document.querySelectorAll('.ledger-stat[data-count]');
    if (!stats.length) return;

    function animateCount(el) {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || '';
      const numEl = el.querySelector('.ledger-num');
      if (!numEl) return;

      if (prefersReducedMotion) {
        numEl.textContent = target + suffix;
        return;
      }

      const duration = 1400;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        // ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        numEl.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      stats.forEach(animateCount);
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    stats.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------
     FAQ accordion
  --------------------------------------------------------- */
  function initFaqAccordion() {
    const items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    items.forEach((item) => {
      const btn = item.querySelector('.faq-q');
      const icon = item.querySelector('.faq-icon');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        // Close all others (single-open accordion)
        items.forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-open');
            const otherBtn = other.querySelector('.faq-q');
            const otherIcon = other.querySelector('.faq-icon');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            if (otherIcon) otherIcon.textContent = '+';
          }
        });

        item.classList.toggle('is-open', !isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
        if (icon) icon.textContent = !isOpen ? '−' : '+';
      });
    });
  }

  /* ---------------------------------------------------------
     Listings filter — driven by hero search form
     (Location / Property Type / Budget)
  --------------------------------------------------------- */
  function initListingsFilter() {
    const form = document.getElementById('searchForm');
    const grid = document.getElementById('listingsGrid');
    const emptyMsg = document.getElementById('listingsEmpty');
    if (!form || !grid) return;

    const cards = Array.from(grid.querySelectorAll('.listing-card'));

    const BUDGET_RANGES = {
      'Under ₹15L': [0, 1500000],
      '₹15L – ₹40L': [1500000, 4000000],
      '₹40L – ₹70L': [4000000, 7000000],
      '₹70L+': [7000000, Infinity],
    };

    function parsePrice(card) {
      const priceEl = card.querySelector('.price');
      if (!priceEl) return null;
      // e.g. "₹ 18.5 L" or "₹ 12 L" (per acre — still filtered as a number)
      const match = priceEl.textContent.match(/([\d.]+)\s*L/i);
      if (!match) return null;
      return parseFloat(match[1]) * 100000;
    }

    function applyFilters(e) {
      if (e) e.preventDefault();

      const loc = form.elements.loc ? form.elements.loc.value : '';
      const ptype = form.elements.ptype ? form.elements.ptype.value : '';
      const budget = form.elements.budget ? form.elements.budget.value : '';
      const range = BUDGET_RANGES[budget];

      let visibleCount = 0;

      cards.forEach((card) => {
        const cardType = card.dataset.type || '';
        const locText = (card.querySelector('.listing-loc')?.textContent || '');
        const price = parsePrice(card);

        const matchesLoc = !loc || locText.includes(loc);
        const matchesType = !ptype || cardType === ptype;
        const matchesBudget = !range || (price !== null && price >= range[0] && price < range[1]);

        const isMatch = matchesLoc && matchesType && matchesBudget;
        card.style.display = isMatch ? '' : 'none';
        if (isMatch) visibleCount += 1;
      });

      if (emptyMsg) emptyMsg.hidden = visibleCount !== 0;

      // Scroll to listings so the user sees the filtered results
      if (e) {
        document.getElementById('properties')?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }

    form.addEventListener('submit', applyFilters);
  }

  /* ---------------------------------------------------------
     Contact form: lightweight client-side validation
  --------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    const successMsg = document.getElementById('formSuccess');
    if (!form) return;

    const validators = {
      name: (v) => v.trim().length > 1,
      phone: (v) => /^[0-9+\-\s]{7,15}$/.test(v.trim()),
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: (v) => v.trim().length > 3,
    };

    function fieldWrapper(input) {
      return input.closest('.field');
    }

    function validateField(input) {
      const validator = validators[input.name];
      if (!validator) return true;
      const wrapper = fieldWrapper(input);
      const valid = validator(input.value);
      if (wrapper) wrapper.classList.toggle('invalid', !valid);
      return valid;
    }

    // Validate on blur for instant feedback
    Object.keys(validators).forEach((name) => {
      const input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        const wrapper = fieldWrapper(input);
        if (wrapper && wrapper.classList.contains('invalid')) validateField(input);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let allValid = true;
      Object.keys(validators).forEach((name) => {
        const input = form.elements[name];
        if (!input) return;
        const valid = validateField(input);
        if (!valid) allValid = false;
      });

      if (!allValid) {
        if (successMsg) successMsg.hidden = true;
        const firstInvalid = form.querySelector('.field.invalid input, .field.invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // No backend wired up — simulate a successful submission.
      if (successMsg) successMsg.hidden = false;
      form.reset();
      form.querySelectorAll('.field.invalid').forEach((el) => el.classList.remove('invalid'));

      if (successMsg) {
        setTimeout(() => { successMsg.hidden = true; }, 6000);
      }
    });
  }

  /* ---------------------------------------------------------
     Newsletter form (footer)
  --------------------------------------------------------- */
  function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    const successMsg = document.getElementById('newsletterSuccess');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const isValid = input && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());

      if (!isValid) {
        input?.focus();
        return;
      }

      if (successMsg) {
        successMsg.hidden = false;
        setTimeout(() => { successMsg.hidden = true; }, 5000);
      }
      form.reset();
    });
  }

  /* ---------------------------------------------------------
     Chatbot launcher button
  --------------------------------------------------------- */
  function initChatbotLauncher() {
    const btn = document.getElementById('chatbotFloat');
    if (!btn) return;

    btn.addEventListener('click', () => {
      if (window.chatwootSDK && typeof window.chatwootSDK.toggle === 'function') {
        window.chatwootSDK.toggle();
        return;
      }

      if (window.chatwootSDK && typeof window.chatwootSDK.open === 'function') {
        window.chatwootSDK.open();
        return;
      }

      window.open('https://wa.me/918085477655', '_blank', 'noopener');
    });
  }
})();
