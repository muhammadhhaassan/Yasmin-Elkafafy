/* ==========================================================================
   Yasmin Elkafafy (@yasminelkafafy7) — Lightweight 60fps Interactions
   ========================================================================== */

(() => {
  'use strict';

  const CREATOR_EMAIL = 'hello@yasminelkafafy.com';
  const FALLBACK_IMAGE = 'images/fallback.svg';
  const THEME_STORAGE_KEY = 'yasmin-theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SUN_ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="4.93" y1="4.93" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.07" y2="19.07"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="4.93" y1="19.07" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.07" y2="4.93"/></svg>';

  const MOON_ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const modal = document.getElementById('glass-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalMediaWrap = document.getElementById('modal-media-wrap');
  const modalImg = document.getElementById('modal-img');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalActions = document.getElementById('modal-actions');
  const toastEl = document.getElementById('toast');

  let lastFocusedEl = null;
  let toastTimer = null;

  /**
   * Show a lightweight Liquid Glass toast message.
   */
  function showToast(message) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => {
      toastEl.classList.add('is-visible');
    });
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      window.setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, 2400);
  }

  /**
   * Copy text to clipboard with fallback and toast feedback.
   */
  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {
      // Fall through to legacy copy path
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast(text);
    }
    document.body.removeChild(helper);
  }

  /**
   * Reveal sections smoothly on scroll using transform + opacity only.
   */
  function initScrollReveal() {
    const revealItems = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!revealItems.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          target.style.willChange = 'transform, opacity';
          requestAnimationFrame(() => {
            target.classList.add('is-visible');
          });
          target.addEventListener(
            'transitionend',
            () => {
              target.style.willChange = 'auto';
            },
            { once: true }
          );
          obs.unobserve(target);
        });
      },
      {
        rootMargin: '0px 0px -36px 0px',
        threshold: 0.08,
      }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /**
   * Smoothly scroll internal anchor links into view.
   */
  function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        const hash = link.getAttribute('href');
        if (!hash || hash === '#') return;
        const target = document.querySelector(hash);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });
  }

  /**
   * Create an action button or link inside the modal footer.
   */
  function createModalAction({ label, href, onClick, isExternal = false }) {
    const el = document.createElement(href ? 'a' : 'button');
    el.className = 'glass-pill primary-cta-btn';
    el.textContent = label;
    if (href) {
      el.href = href;
      if (isExternal) {
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      }
    } else {
      el.type = 'button';
      el.addEventListener('click', onClick);
    }
    return el;
  }

  /**
   * Open the Liquid Glass modal sheet with dynamic content.
   */
  function openModal({ title, subtitle, description, image, actions }) {
    if (!modal) return;
    lastFocusedEl = document.activeElement;

    modalSubtitle.textContent = subtitle || '';
    modalTitle.textContent = title || '';
    modalDesc.textContent = description || '';

    if (image) {
      modalImg.src = image;
      modalImg.alt = title || '';
      if (modalMediaWrap) modalMediaWrap.hidden = false;
    } else {
      if (modalMediaWrap) modalMediaWrap.hidden = true;
      modalImg.src = FALLBACK_IMAGE;
    }

    modalActions.replaceChildren(...actions.map(createModalAction));

    modal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      modalCloseBtn.focus();
    });
  }

  /**
   * Close the Liquid Glass modal sheet and restore focus.
   */
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');

    const finishClose = () => {
      modal.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    };

    if (prefersReducedMotion) {
      finishClose();
    } else {
      window.setTimeout(finishClose, 240);
    }
  }

  /**
   * Bind interactive triggers for videos, blog cards, and rate card button.
   */
  function initModals() {
    const detailTriggers = document.querySelectorAll('[data-modal-type], .video-card');
    detailTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const type = trigger.dataset.modalType;
        const title = trigger.dataset.title || '';
        const subtitle = trigger.dataset.subtitle || '';
        const description = trigger.dataset.description || '';
        const image = trigger.dataset.image || '';
        const url = trigger.dataset.url || '';

        const actions = [];
        if (type === 'video' && url) {
          actions.push({
            label: 'Watch Full Clip',
            href: url,
            isExternal: true,
          });
        }
        actions.push({
          label: 'Done',
          onClick: closeModal,
        });

        openModal({ title, subtitle, description, image, actions });
      });
    });

    const requestRateBtn = document.getElementById('request-rate-btn');
    if (requestRateBtn) {
      requestRateBtn.addEventListener('click', () => {
        openModal({
          title: 'Request Rate Card',
          subtitle: 'Brand Collaborations & Partnerships',
          description: `Our updated media kit and rate card are currently being refreshed. Reach out directly at ${CREATOR_EMAIL} or via Instagram DM with your campaign details and timeline.`,
          image: '',
          actions: [
            {
              label: 'Email Collaboration Inquiry',
              href: `mailto:${CREATOR_EMAIL}?subject=Rate%20Card%20%26%20Collaboration%20Inquiry`,
            },
            {
              label: 'Copy Email Address',
              onClick: () => copyToClipboard(CREATOR_EMAIL, 'Email copied to clipboard'),
            },
          ],
        });
      });
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    if (modal) {
      modal.addEventListener('click', (event) => {
        if (event.target === modal) {
          closeModal();
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal && !modal.hidden) {
        closeModal();
      }
    });
  }

  /**
   * Attach graceful offline/broken-image fallback to all <img> elements.
   */
  function initImageFallbacks() {
    const images = document.querySelectorAll('img');
    images.forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          if (!img.dataset.fallbackApplied) {
            img.dataset.fallbackApplied = 'true';
            img.src = FALLBACK_IMAGE;
          }
        },
        { once: true }
      );
    });
  }

  /**
   * Initialize light/dark theme toggle with localStorage and system fallback.
   */
  function initThemeToggle() {
    const pageShell = document.querySelector('.page-shell');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.id = 'theme-toggle';
    toggleBtn.className = 'theme-toggle glass-surface';

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      toggleBtn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      if (themeMeta) {
        themeMeta.setAttribute('content', isDark ? '#121212' : '#f7f5f1');
      }
    }

    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      savedTheme = null;
    }

    const initialTheme =
      savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : systemDarkQuery.matches
          ? 'dark'
          : 'light';

    applyTheme(initialTheme);

    if (pageShell) {
      pageShell.prepend(toggleBtn);
    }

    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in private browsing
      }
    });

    const handleSystemChange = (event) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        // Proceed with system update
      }
      applyTheme(event.matches ? 'dark' : 'light');
    };

    if (typeof systemDarkQuery.addEventListener === 'function') {
      systemDarkQuery.addEventListener('change', handleSystemChange);
    }
  }

  initThemeToggle();
  initScrollReveal();
  initSmoothScroll();
  initModals();
  initImageFallbacks();
})();
