/**
 * Portfolio Interactive Controller
 * Handles theme switching, responsive navigation, scroll animations,
 * hero particle canvas, role typing, filtering, modal details, and form validation.
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. Theme Switcher (Dark / Light)
  // =========================================================================
  const rootEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('portfolio-theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    rootEl.setAttribute('data-theme', savedTheme);
  }

  themeToggle?.addEventListener('click', () => {
    const current = rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    rootEl.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
    showToast(`Switched to ${next} mode`);
  });

  // =========================================================================
  // 2. Mobile Navigation Drawer
  // =========================================================================
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle('open', isOpen);
    mobileMenu.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = !mobileMenu.classList.contains('open');
    setMobileMenuOpen(isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  // =========================================================================
  // 3. Scroll Progress, Sticky Header & Active Section Link Highlighting
  // =========================================================================
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');
  const sections = document.querySelectorAll('main section[id]');
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 24);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          allNavLinks.forEach((link) => {
            link.classList.toggle('active', link.dataset.section === id);
          });
        });
      },
      { rootMargin: '-42% 0px -48% 0px' }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  // =========================================================================
  // 4. Typing Role Animation
  // =========================================================================
  const typedRoleEl = document.getElementById('typedRole');
  const roles = [
    'Full-Stack Developer',
    'UI/UX Engineer',
    'Design Systems Architect',
    'Creative Technologist'
  ];

  if (typedRoleEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = true;

    function tickTyping() {
      const currentRole = roles[roleIdx];
      if (isDeleting) {
        charIdx--;
      } else {
        charIdx++;
      }

      typedRoleEl.textContent = currentRole.slice(0, charIdx);

      let delay = isDeleting ? 45 : 85;
      if (!isDeleting && charIdx === currentRole.length) {
        delay = 1900;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        delay = 360;
      }

      window.setTimeout(tickTyping, delay);
    }

    window.setTimeout(tickTyping, 2000);
  }

  // =========================================================================
  // 5. Scroll Reveal, Skill Bars & Stat Counters
  // =========================================================================
  const revealEls = document.querySelectorAll('[data-reveal]');
  const progressFills = document.querySelectorAll('.progress-fill');
  const statValues = document.querySelectorAll('.stat-value[data-count]');

  function animateCounter(el) {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';

    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    function step(now) {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (elapsed < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);
          window.setTimeout(() => {
            el.classList.add('revealed');
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const fill = entry.target;
          fill.style.width = `${fill.dataset.width || 0}%`;
          observer.unobserve(fill);
        });
      },
      { threshold: 0.2 }
    );

    progressFills.forEach((fill) => skillObserver.observe(fill));

    const statObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    statValues.forEach((stat) => statObserver.observe(stat));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
    progressFills.forEach((fill) => {
      fill.style.width = `${fill.dataset.width || 0}%`;
    });
    statValues.forEach(animateCounter);
  }

  // =========================================================================
  // 6. About Section Experience / Education Tabs
  // =========================================================================
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      tabPanels.forEach((panel) => {
        const isMatch = panel.id === `tab-${targetTab}`;
        panel.classList.toggle('active', isMatch);
        panel.hidden = !isMatch;
      });
    });
  });

  // =========================================================================
  // 7. Project Category Filtering
  // =========================================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));

      projectCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden-card', !matches);
        if (matches) {
          card.classList.add('revealed');
        }
      });
    });
  });

  // =========================================================================
  // 8. Subtle 3D Card Tilt Effect (Pointer Devices)
  // =========================================================================
  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // =========================================================================
  // 9. Project Case Study Modal
  // =========================================================================
  const projectDetails = {
    pulsemetrics: {
      category: 'Web Application',
      title: 'PulseMetrics Analytics',
      summary:
        'A real-time observability and product telemetry dashboard engineered to render 50k+ live events per second without dropping a frame.',
      highlights: [
        'Implemented WebSocket batching and canvas-accelerated sparklines for 60fps updates.',
        'Reduced initial bundle size by 42% through route-level code splitting.',
        'Full keyboard navigation and ARIA live announcements for threshold alerts.'
      ],
      tags: ['React 19', 'TypeScript', 'WebSockets', 'Canvas API']
    },
    aurora: {
      category: 'UI / Design System',
      title: 'Aurora Design System',
      summary:
        'A multi-theme design system unifying 6 product squads with consistent spacing, accessible contrast tokens, and zero-runtime CSS theming.',
      highlights: [
        'Authored 45+ accessible primitives verified with automated Playwright + axe-core checks.',
        'Automated Figma-to-CSS variable token sync in CI/CD.',
        'Adopted across 4 production apps, cutting new feature UI build time in half.'
      ],
      tags: ['Design Tokens', 'Figma', 'CSS Custom Properties', 'WCAG AA']
    },
    flowboard: {
      category: 'Full-Stack Web App',
      title: 'FlowBoard Workspace',
      summary:
        'Collaborative project planning platform built for distributed engineering teams with instant optimistic mutations and offline resilience.',
      highlights: [
        'Custom accessible drag-and-drop board supporting pointer and keyboard reordering.',
        'IndexedDB offline queue with automatic conflict resolution on reconnect.',
        'PostgreSQL row-level security and sub-40ms API P95 latency.'
      ],
      tags: ['Next.js', 'Node.js', 'PostgreSQL', 'IndexedDB']
    },
    motionkit: {
      category: 'Open Source Library',
      title: 'MotionKit Primitives',
      summary:
        'A lightweight 3KB vanilla JavaScript animation utility built around the Web Animations API and IntersectionObserver.',
      highlights: [
        'Zero external runtime dependencies and tree-shakeable ES module exports.',
        'First-class prefers-reduced-motion fallback baked into every primitive.',
        '2.4k+ GitHub stars and comprehensive TypeScript definitions.'
      ],
      tags: ['Vanilla JS', 'WAAPI', 'TypeScript', 'Open Source']
    }
  };

  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalDismiss = document.getElementById('modalDismiss');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalList = document.getElementById('modalList');
  const modalTags = document.getElementById('modalTags');

  function openProjectModal(key) {
    const data = projectDetails[key];
    if (!data || !modal) return;

    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalList.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join('');
    modalTags.innerHTML = data.tags.map((tag) => `<span>${tag}</span>`).join('');

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.open-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
  });

  modalClose?.addEventListener('click', closeProjectModal);
  modalDismiss?.addEventListener('click', closeProjectModal);
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeProjectModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeProjectModal();
      setMobileMenuOpen(false);
    }
  });

  // =========================================================================
  // 10. Copy Email & Toast Notification
  // =========================================================================
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const toastEl = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  copyEmailBtn?.addEventListener('click', async () => {
    const email = 'alex@alexmercer.dev';
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email copied to clipboard!');
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  // =========================================================================
  // 11. Contact Form Validation & Submission Feedback
  // =========================================================================
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  function setFieldError(inputEl, errorEl, message) {
    const group = inputEl?.closest('.form-group');
    if (group) group.classList.toggle('invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message;
  }

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const subjectVal = subjectInput.value.trim();
    const messageVal = messageInput.value.trim();

    let isValid = true;

    if (nameVal.length < 2) {
      setFieldError(nameInput, document.getElementById('nameError'), 'Please enter your name (at least 2 characters).');
      isValid = false;
    } else {
      setFieldError(nameInput, document.getElementById('nameError'), '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      setFieldError(emailInput, document.getElementById('emailError'), 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, document.getElementById('emailError'), '');
    }

    if (subjectVal.length < 3) {
      setFieldError(subjectInput, document.getElementById('subjectError'), 'Please add a brief subject.');
      isValid = false;
    } else {
      setFieldError(subjectInput, document.getElementById('subjectError'), '');
    }

    if (messageVal.length < 10) {
      setFieldError(messageInput, document.getElementById('messageError'), 'Please write at least 10 characters.');
      isValid = false;
    } else {
      setFieldError(messageInput, document.getElementById('messageError'), '');
    }

    if (!isValid) return;

    const btnLabel = submitBtn?.querySelector('.btn-label');
    if (submitBtn) submitBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Sending...';
    if (formStatus) {
      formStatus.textContent = '';
      formStatus.className = 'form-status';
    }

    window.setTimeout(() => {
      if (submitBtn) submitBtn.disabled = false;
      if (btnLabel) btnLabel.textContent = 'Send Message';
      contactForm.reset();
      if (formStatus) {
        formStatus.textContent = `Thanks, ${nameVal}! Your message has been queued—Alex will respond shortly.`;
        formStatus.classList.add('success');
      }
      showToast('Message sent successfully!');
    }, 750);
  });

  // =========================================================================
  // 12. Hero Interactive Particle Constellation Canvas
  // =========================================================================
  const canvas = document.getElementById('heroCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const pointer = { x: null, y: null };

    function resizeCanvas() {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 24 : 46;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.8 + 1.1
      }));
    }

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });

    resizeCanvas();

    function renderParticles() {
      ctx.clearRect(0, 0, width, height);
      const isLight = rootEl.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(79, 70, 229, 0.42)' : 'rgba(56, 189, 248, 0.5)';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 130) {
            const alpha = (1 - dist / 130) * (isLight ? 0.14 : 0.18);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = isLight ? `rgba(79, 70, 229, ${alpha})` : `rgba(129, 140, 248, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.x !== null && pointer.y !== null) {
          const pd = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (pd < 150) {
            const alpha = (1 - pd / 150) * 0.25;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(renderParticles);
    }

    renderParticles();
  }

  // Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
