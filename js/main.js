(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */

  const themeToggle = document.getElementById('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const storageKey = 'theme';

  function readStoredTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;

    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#0b1210' : '#f6f3ec');
    }

    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      themeToggle.setAttribute('aria-pressed', String(isDark));
    }

    if (persist) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch (error) {
        /* Storage can be unavailable in private browsing. */
      }
    }
  }

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  if (themeMedia && typeof themeMedia.addEventListener === 'function') {
    themeMedia.addEventListener('change', (event) => {
      if (!readStoredTheme()) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */

  const siteHeader = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const navLinks = siteNav ? Array.from(siteNav.querySelectorAll('a')) : [];
  const mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;

  function setNavOpen(open, moveFocus) {
    if (!navToggle || !siteNav) return;

    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    siteNav.classList.toggle('is-open', open);

    if (siteHeader) {
      siteHeader.classList.toggle('is-nav-open', open);
    }

    if (open && moveFocus) {
      const firstLink = siteNav.querySelector('a');
      if (firstLink) {
        window.setTimeout(() => firstLink.focus(), 40);
      }
    }
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') !== 'true';
      setNavOpen(open, open);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setNavOpen(false, false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNavOpen(false, false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (navToggle.getAttribute('aria-expanded') !== 'true') return;
      if (siteHeader && !siteHeader.contains(event.target)) {
        setNavOpen(false, false);
      }
    });

    if (mobileQuery && typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', (event) => {
        if (!event.matches) setNavOpen(false, false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Header state, active section and back-to-top
     ------------------------------------------------------------------------ */

  const backToTop = document.getElementById('back-to-top');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const primaryLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  let scrollTicking = false;

  function headerHeight() {
    const value = parseInt(getComputedStyle(root).getPropertyValue('--header-height'), 10);
    return Number.isFinite(value) ? value : 76;
  }

  function updateScrollState() {
    const y = window.scrollY || window.pageYOffset || 0;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 8);
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', y > 700);
    }

    const offset = y + headerHeight() + 24;
    let current = '';

    sections.forEach((section) => {
      if (section.offsetTop <= offset) current = section.id;
    });

    primaryLinks.forEach((link) => {
      const active = link.getAttribute('href') === '#' + current;
      link.classList.toggle('is-active', active);

      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScrollState();

  /* ------------------------------------------------------------------------
     Project filters
     ------------------------------------------------------------------------ */

  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const filterStatus = document.getElementById('filter-status');
  const filterEmpty = document.getElementById('filter-empty');

  function applyFilter(filter, announce) {
    let visible = 0;

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || '').split(/\s+/);
      const show = filter === 'all' || categories.includes(filter);

      card.classList.toggle('is-hidden', !show);

      if (show) {
        visible += 1;
        card.classList.add('is-visible');
      }
    });

    if (filterEmpty) {
      filterEmpty.hidden = visible !== 0;
    }

    if (announce && filterStatus) {
      const label =
        filter === 'all'
          ? 'projects'
          : filter === 'ai'
            ? 'AI and ML projects'
            : filter + ' projects';

      filterStatus.textContent = 'Showing ' + visible + ' ' + label + '.';
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter || 'all';

      filterButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle('is-active', active);
        candidate.setAttribute('aria-pressed', String(active));
      });

      applyFilter(filter, true);
    });
  });

  applyFilter('all', false);

  /* ------------------------------------------------------------------------
     Project details dialog
     ------------------------------------------------------------------------ */

  const projectData = {
    dbwaggle: {
      kicker: 'Internship · dbwaggle · 2026',
      title: 'dbwaggle social commerce platform',
      summary:
        'A social commerce platform made of a Flutter mobile app and a web app. I worked on the existing codebase across mobile architecture and seller-facing features.',
      highlights: [
        'Redesigned and refactored a social commerce platform comprising a Flutter mobile application and a web application.',
        'Restructured the mobile architecture using GetX to improve separation of concerns, maintainability and scalability of the codebase.',
        'Developed and improved features related to products, orders, dashboards and seller interfaces, integrating REST APIs.',
        'Collaborated through GitLab on an existing codebase.'
      ],
      stack: ['Flutter', 'GetX', 'REST APIs', 'GitLab'],
      context: 'Engineering internship at dbwaggle, June – September 2026 (3.5 months). The codebase is private.',
      links: [
        {
          label: 'Ask about this project',
          href: 'mailto:hattabiyouness@gmail.com?subject=' + encodeURIComponent('dbwaggle project'),
          external: false
        }
      ]
    },
    'cis-audit': {
      kicker: 'Internship · HISNEO · 2025',
      title: 'CIS Benchmarks audit tool',
      summary:
        'A desktop application that automates security compliance audits based on CIS Benchmarks and turns configuration findings into corrective reports.',
      highlights: [
        'Developed a desktop application automating security audits based on CIS Benchmarks.',
        'Analyzed system configurations, detected non-compliance issues and generated reports with corrective recommendations.'
      ],
      stack: ['Security', 'Compliance', 'Desktop'],
      context: 'Development and cybersecurity internship at HISNEO, August – September 2025 (1 month). The codebase is private.',
      links: [
        {
          label: 'Ask about this project',
          href: 'mailto:hattabiyouness@gmail.com?subject=' + encodeURIComponent('CIS Benchmarks audit tool'),
          external: false
        }
      ]
    },
    ebank: {
      kicker: 'Project · Spring Boot · JWT',
      title: 'E-Bank microservices',
      summary: 'A Spring Boot microservices banking project with JWT-based security.',
      highlights: [
        'Built a banking backend as Spring Boot microservices.',
        'Secured the APIs with JWT-based authentication.'
      ],
      stack: ['Java', 'Spring Boot', 'JWT', 'Microservices'],
      context: 'Independent project. The public repository is available on GitHub.',
      links: [
        {
          label: 'Open GitHub repo',
          href: 'https://github.com/Youness1194/ebanking-ms',
          external: true
        }
      ]
    },
    pricing: {
      kicker: 'Project · Angular + Spring Boot',
      title: 'Pricing Tracking Tool',
      summary:
        'A full-stack application for managing and tracking prices, with a REST API and analytical dashboards.',
      highlights: [
        'Developed a full-stack application for managing and tracking prices, with a REST API and analytical dashboards.'
      ],
      stack: ['Angular', 'Spring Boot', 'REST API', 'Dashboards'],
      context: 'Project work. The code is available on request.',
      links: [
        {
          label: 'Ask about this project',
          href: 'mailto:hattabiyouness@gmail.com?subject=' + encodeURIComponent('Pricing Tracking Tool'),
          external: false
        }
      ]
    },
    'llm-cli': {
      kicker: 'Project · Go · LLM',
      title: 'LLM-powered code analysis CLI',
      summary:
        'A command-line tool that analyzes software projects with large language models, flags maintainability and architecture issues and suggests refactorings.',
      highlights: [
        'Built a command-line tool that automatically analyzes software projects using large language models.',
        'Identified maintainability, code quality and architecture issues, and generated refactoring recommendations.'
      ],
      stack: ['Go', 'LLM', 'API'],
      context: 'Project work. The code is available on request.',
      links: [
        {
          label: 'Ask about this project',
          href: 'mailto:hattabiyouness@gmail.com?subject=' + encodeURIComponent('LLM-powered code analysis CLI'),
          external: false
        }
      ]
    },
    chatbot: {
      kicker: 'Project · Python · Django',
      title: 'Intelligent educational chatbot',
      summary:
        'A chatbot using semantic processing to deliver context-aware educational interactions.',
      highlights: [
        'Designed a chatbot using semantic processing to deliver context-aware educational interactions.',
        'Built with Python, Django and Sentence Transformers.'
      ],
      stack: ['Python', 'Django', 'Sentence Transformers'],
      context: 'Project work. The code is available on request.',
      links: [
        {
          label: 'Ask about this project',
          href: 'mailto:hattabiyouness@gmail.com?subject=' + encodeURIComponent('Intelligent educational chatbot'),
          external: false
        }
      ]
    }
  };

  const projectDialog = document.getElementById('project-dialog');
  const dialogClose = document.getElementById('dialog-close');
  const dialogKicker = document.getElementById('dialog-kicker');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogSummary = document.getElementById('dialog-summary');
  const dialogHighlights = document.getElementById('dialog-highlights');
  const dialogStack = document.getElementById('dialog-stack');
  const dialogContext = document.getElementById('dialog-context');
  const dialogActions = document.getElementById('dialog-actions');
  let lastDialogTrigger = null;

  function openProject(projectId, trigger) {
    const project = projectData[projectId];
    if (!project || !projectDialog) return;

    lastDialogTrigger = trigger || null;

    if (dialogKicker) dialogKicker.textContent = project.kicker;
    if (dialogTitle) dialogTitle.textContent = project.title;
    if (dialogSummary) dialogSummary.textContent = project.summary;
    if (dialogContext) dialogContext.textContent = project.context;

    if (dialogHighlights) {
      dialogHighlights.replaceChildren(
        ...project.highlights.map((text) => {
          const item = document.createElement('li');
          item.textContent = text;
          return item;
        })
      );
    }

    if (dialogStack) {
      dialogStack.replaceChildren(
        ...project.stack.map((text) => {
          const item = document.createElement('li');
          item.textContent = text;
          return item;
        })
      );
    }

    if (dialogActions) {
      dialogActions.replaceChildren(
        ...project.links.map((link) => {
          const anchor = document.createElement('a');
          anchor.className = 'btn ' + (link.external ? 'btn-primary' : 'btn-ghost');
          anchor.href = link.href;
          anchor.textContent = link.label;

          if (link.external) {
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
          }

          return anchor;
        })
      );
    }

    if (typeof projectDialog.showModal === 'function') {
      if (!projectDialog.open) projectDialog.showModal();
    } else {
      projectDialog.setAttribute('open', '');
    }

    body.classList.add('dialog-open');
    window.setTimeout(() => {
      if (dialogClose) dialogClose.focus();
    }, 40);
  }

  function closeProject() {
    if (!projectDialog) return;

    if (typeof projectDialog.close === 'function' && projectDialog.open) {
      projectDialog.close();
    } else {
      projectDialog.removeAttribute('open');
      body.classList.remove('dialog-open');
      if (lastDialogTrigger) lastDialogTrigger.focus();
      lastDialogTrigger = null;
    }
  }

  document.querySelectorAll('[data-project]').forEach((button) => {
    button.addEventListener('click', () => openProject(button.dataset.project, button));
  });

  if (dialogClose) {
    dialogClose.addEventListener('click', closeProject);
  }

  if (projectDialog) {
    projectDialog.addEventListener('click', (event) => {
      if (event.target === projectDialog) closeProject();
    });

    projectDialog.addEventListener('close', () => {
      body.classList.remove('dialog-open');
      if (lastDialogTrigger) lastDialogTrigger.focus();
      lastDialogTrigger = null;
    });
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */

  const copyEmailButton = document.getElementById('copy-email');
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    textarea.remove();
    return copied;
  }

  if (copyEmailButton) {
    copyEmailButton.addEventListener('click', async () => {
      const email = copyEmailButton.dataset.copy || 'hattabiyouness@gmail.com';

      try {
        const copied = await copyText(email);
        showToast(copied ? 'Email copied to clipboard.' : 'Copy failed — email: ' + email);
      } catch (error) {
        showToast('Copy failed — email: ' + email);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------------ */

  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const reducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* ------------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------------ */

  const year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  window.__portfolioReady = true;
})();
