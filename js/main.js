/* ==========================================================================
   R. SONIYA — PERSONAL DEVELOPER PORTFOLIO
   Interactive Behavior: Theme Toggle, Navigation, Filters, Modal, Form
   ========================================================================== */

(function () {
  'use strict';
  if (window.__PORTFOLIO_READY__) return;
  window.__PORTFOLIO_READY__ = true;

  const PROJECT_DETAILS = {
    symposium: {
      category: 'Web Development • Completed',
      title: 'College Symposium Registration Website',
      summary:
        'A web-based platform developed to help college students register for symposium events easily. It provides a simple and user-friendly registration process for participants.',
      challenge:
        'Make symposium event registration clear, quick, and accessible for participating college students without confusing steps.',
      solution:
        'Developed a clean web-based registration interface tailored for student participants to browse symposium details and complete registration smoothly.',
      highlights: [
        'Simple and user-friendly registration flow for participants',
        'Focused on easy navigation for college students',
        'Status: Completed'
      ],
      tech: ['Web Development', 'Event Registration', 'User-Friendly UI'],
      liveUrl: '',
      repoUrl: 'https://github.com/Soniyarass/college-symposium'
    }
  };

  const CERTIFICATES = [
    // Future certificates can be added here:
    // { title: 'Certificate Title', issuer: 'Issuing Organization', date: 'Month Year', fileUrl: 'assets/certificates/example.pdf' }
  ];

  /* -------------------- DOM REFERENCES -------------------- */
  const htmlEl = document.documentElement;
  const headerEl = document.getElementById('site-header');
  const scrollProgressEl = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeLabelEl = document.getElementById('theme-label');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const menuToggleBtn = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const desktopNavLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const typedRoleEl = document.getElementById('typed-role');
  const studioTabs = document.querySelectorAll('.studio-tab');
  const codeBlocks = document.querySelectorAll('.code-block');
  const studioLangEl = document.getElementById('studio-lang');
  const copyCodeBtn = document.getElementById('copy-code-btn');

  const skillFilterBtns = document.querySelectorAll('[data-skill-filter]');
  const skillCards = document.querySelectorAll('.skill-card');

  const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
  const projectCards = document.querySelectorAll('.project-card');
  const projectDetailBtns = document.querySelectorAll('.project-details-btn');

  const modalOverlay = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close');

  const certModalOverlay = document.getElementById('certificate-modal');
  const certModalCloseBtn = document.getElementById('cert-modal-close');
  const openCertViewerBtn = document.getElementById('open-cert-viewer-btn');

  const copyEmailBtn = document.getElementById('copy-email-btn');
  const contactEmailLink = document.getElementById('contact-email-link');
  const contactForm = document.getElementById('contact-form');
  const formStatusEl = document.getElementById('form-status');
  const toastContainer = document.getElementById('toast-container');

  let lastFocusedElement = null;

  /* -------------------- TOAST HELPER -------------------- */
  function showToast(message) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 200ms ease, transform 200ms ease';
      window.setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  /* -------------------- THEME TOGGLE -------------------- */
  function applyTheme(theme, announce = false) {
    htmlEl.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    }
    if (themeLabelEl) {
      themeLabelEl.textContent = isDark ? 'Dark' : 'Light';
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#070b14' : '#f8fafc');
    }

    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }

    if (announce) {
      showToast(isDark ? 'Switched to Dark mode' : 'Switched to Light mode');
    }
  }

  function initTheme() {
    const currentTheme = htmlEl.getAttribute('data-theme') || 'dark';
    applyTheme(currentTheme, false);

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme, true);
      });
    }
  }

  /* -------------------- MOBILE DRAWER -------------------- */
  function setMobileDrawerOpen(isOpen) {
    if (!menuToggleBtn || !mobileDrawer) return;
    menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
    menuToggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  function initMobileNav() {
    if (!menuToggleBtn || !mobileDrawer) return;

    menuToggleBtn.addEventListener('click', () => {
      const currentlyOpen = menuToggleBtn.getAttribute('aria-expanded') === 'true';
      setMobileDrawerOpen(!currentlyOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileDrawerOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) {
        setMobileDrawerOpen(false);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggleBtn.getAttribute('aria-expanded') === 'true' &&
        !mobileDrawer.contains(event.target) &&
        !menuToggleBtn.contains(event.target)
      ) {
        setMobileDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggleBtn.getAttribute('aria-expanded') === 'true') {
        setMobileDrawerOpen(false);
        menuToggleBtn.focus();
      }
    });
  }

  /* -------------------- SMOOTH SCROLL & ACTIVE NAV -------------------- */
  function updateActiveNav(sectionId) {
    desktopNavLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
    mobileNavLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  }

  function initSmoothScrollAndSpy() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        const headerOffset = headerEl ? headerEl.offsetHeight + 12 : 84;
        const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: Math.max(0, elementTop - headerOffset),
          behavior: 'smooth'
        });

        const cleanId = targetId.slice(1);
        if (cleanId) updateActiveNav(cleanId);
      });
    });

    const sections = document.querySelectorAll('main section[id]');
    if ('IntersectionObserver' in window && sections.length) {
      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              updateActiveNav(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -50% 0px',
          threshold: 0
        }
      );

      sections.forEach((sec) => spyObserver.observe(sec));
    }

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

      if (scrollProgressEl) {
        scrollProgressEl.style.width = `${progress}%`;
      }
      if (headerEl) {
        headerEl.classList.toggle('scrolled', scrollTop > 20);
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollTop > 420);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* -------------------- HERO ROLE ROTATOR & CODE STUDIO -------------------- */
  function initHeroInteractions() {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typedRoleEl && !prefersReducedMotion) {
      const roles = [
        'AI & Data Science Student | Aspiring Developer',
        'Passionate about AI, Data Science & Web Development',
        'Building Academic & Personal Projects'
      ];
      let roleIdx = 0;

      window.setInterval(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        typedRoleEl.style.opacity = '0';
        typedRoleEl.style.transition = 'opacity 220ms ease';
        window.setTimeout(() => {
          typedRoleEl.textContent = roles[roleIdx];
          typedRoleEl.style.opacity = '1';
        }, 220);
      }, 3600);
    }

    const langLabels = {
      profile: 'JavaScript',
      stack: 'JSON',
      values: 'Markdown'
    };

    studioTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.tab;
        studioTabs.forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        codeBlocks.forEach((block) => {
          const isMatch = block.id === `tab-${key}`;
          block.classList.toggle('active', isMatch);
          block.hidden = !isMatch;
        });

        if (studioLangEl && langLabels[key]) {
          studioLangEl.textContent = langLabels[key];
        }
      });
    });

    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', async () => {
        const activeBlock = document.querySelector('.code-block.active');
        if (!activeBlock) return;
        try {
          await navigator.clipboard.writeText(activeBlock.textContent.trim());
          showToast('Code snippet copied to clipboard');
        } catch (_) {
          showToast('Snippet ready to select and copy');
        }
      });
    }
  }

  /* -------------------- SCROLL REVEAL -------------------- */
  function initRevealAnimations() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------- SKILL & PROJECT FILTERS -------------------- */
  function initFilters() {
    skillFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.skillFilter;
        skillFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        skillCards.forEach((card) => {
          const categories = (card.dataset.category || '').split(/\s+/).filter(Boolean);
          const match = filter === 'all' || categories.includes(filter);
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('in-view');
          }
        });
      });
    });

    projectFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.projectFilter;
        projectFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });

        projectCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.projectCategory === filter;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('in-view');
          }
        });
      });
    });
  }

  /* -------------------- PROJECT CASE STUDY MODAL -------------------- */
  function openProjectModal(projectId) {
    const data = PROJECT_DETAILS[projectId];
    if (!data || !modalOverlay) return;

    lastFocusedElement = document.activeElement;

    document.getElementById('modal-category').textContent = data.category;
    document.getElementById('modal-title').textContent = data.title;
    document.getElementById('modal-summary').textContent = data.summary;
    document.getElementById('modal-challenge').textContent = data.challenge;
    document.getElementById('modal-solution').textContent = data.solution;

    const highlightsEl = document.getElementById('modal-highlights');
    highlightsEl.innerHTML = '';
    data.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      highlightsEl.appendChild(li);
    });

    const techEl = document.getElementById('modal-tech');
    techEl.innerHTML = '';
    data.tech.forEach((techName) => {
      const li = document.createElement('li');
      li.textContent = techName;
      techEl.appendChild(li);
    });

    const liveLinkEl = document.getElementById('modal-live-link');
    const repoLinkEl = document.getElementById('modal-repo-link');
    if (data.liveUrl) {
      liveLinkEl.hidden = false;
      liveLinkEl.href = data.liveUrl;
      if (data.liveUrl.startsWith('#')) {
        liveLinkEl.removeAttribute('target');
        liveLinkEl.removeAttribute('rel');
        liveLinkEl.onclick = () => closeProjectModal();
      } else {
        liveLinkEl.setAttribute('target', '_blank');
        liveLinkEl.setAttribute('rel', 'noopener noreferrer');
        liveLinkEl.onclick = null;
      }
    } else {
      liveLinkEl.hidden = true;
    }
    repoLinkEl.href = data.repoUrl;

    modalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modalOverlay || modalOverlay.hidden) return;
    modalOverlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function initProjectModal() {
    projectDetailBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        openProjectModal(btn.dataset.projectId);
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeProjectModal);
    }

    if (modalOverlay) {
      modalOverlay.addEventListener('click', (event) => {
        if (event.target === modalOverlay) {
          closeProjectModal();
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modalOverlay && !modalOverlay.hidden) {
        closeProjectModal();
      }
    });
  }

  /* -------------------- EXPANDABLE COURSEWORK & CORE SECTIONS -------------------- */
  function initExpandableDetails() {
    document.querySelectorAll('[data-edu-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('aria-controls');
        const panel = targetId ? document.getElementById(targetId) : null;
        if (!panel) return;
        const nextOpen = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(nextOpen));
        panel.hidden = !nextOpen;
      });
    });

    document.querySelectorAll('[data-skill-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.skill-card');
        const panel = card ? card.querySelector('.skill-details') : null;
        if (!panel) return;
        const nextOpen = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(nextOpen));
        panel.hidden = !nextOpen;
      });
    });
  }

  /* -------------------- CERTIFICATE VIEWER MODAL -------------------- */
  function openCertificateModal(certData) {
    if (!certModalOverlay) return;
    lastFocusedElement = document.activeElement;

    const titleEl = document.getElementById('cert-modal-title');
    const metaEl = document.getElementById('cert-modal-meta');
    const viewerBox = document.getElementById('cert-viewer-box');
    const downloadLink = document.getElementById('cert-download-link');

    if (certData && certData.fileUrl) {
      titleEl.textContent = certData.title;
      metaEl.textContent = `${certData.issuer} • ${certData.date}`;
      const isPdf = /\.pdf$/i.test(certData.fileUrl);
      viewerBox.innerHTML = isPdf
        ? `<iframe src="${certData.fileUrl}" title="${certData.title}"></iframe>`
        : `<img src="${certData.fileUrl}" alt="${certData.title} certificate" />`;
      if (downloadLink) {
        downloadLink.hidden = false;
        downloadLink.href = certData.fileUrl;
      }
    } else {
      titleEl.textContent = 'Certificate Viewer';
      metaEl.textContent = 'Ready for future uploads';
      viewerBox.innerHTML =
        '<p><strong>Certificates will be added soon.</strong></p><p>Once certificates are uploaded, you can view each certificate here along with its title, issuing organization, and date.</p>';
      if (downloadLink) {
        downloadLink.hidden = true;
      }
    }

    certModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (certModalCloseBtn) certModalCloseBtn.focus();
  }

  function closeCertificateModal() {
    if (!certModalOverlay || certModalOverlay.hidden) return;
    certModalOverlay.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function initCertificateViewer() {
    if (openCertViewerBtn) {
      openCertViewerBtn.addEventListener('click', () => {
        openCertificateModal(CERTIFICATES[0] || null);
      });
    }

    document.querySelectorAll('[data-cert-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.certView);
        openCertificateModal(CERTIFICATES[idx] || null);
      });
    });

    if (certModalCloseBtn) {
      certModalCloseBtn.addEventListener('click', closeCertificateModal);
    }

    if (certModalOverlay) {
      certModalOverlay.addEventListener('click', (event) => {
        if (event.target === certModalOverlay) {
          closeCertificateModal();
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && certModalOverlay && !certModalOverlay.hidden) {
        closeCertificateModal();
      }
    });
  }

  /* -------------------- RESUME & CONTACT -------------------- */
  function initResumeAndContact() {
    document.querySelectorAll('[data-resume-download]').forEach((link) => {
      link.addEventListener('click', () => {
        showToast('Downloading R-Soniya-Resume.pdf...');
      });
    });

    if (copyEmailBtn && contactEmailLink) {
      copyEmailBtn.addEventListener('click', async () => {
        const email = contactEmailLink.textContent.trim();
        try {
          await navigator.clipboard.writeText(email);
          showToast(`Copied ${email} to clipboard`);
        } catch (_) {
          showToast(`Email: ${email}`);
        }
      });
    }

    if (contactForm) {
      const nameInput = document.getElementById('sender-name');
      const emailInput = document.getElementById('sender-email');
      const subjectInput = document.getElementById('message-subject');
      const messageInput = document.getElementById('message-body');

      const setError = (input, errorId, message) => {
        const errEl = document.getElementById(errorId);
        if (errEl) errEl.textContent = message;
        input.classList.toggle('invalid', Boolean(message));
      };

      const validateForm = () => {
        let valid = true;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (nameInput.value.trim().length < 2) {
          setError(nameInput, 'error-name', 'Please enter your name (at least 2 characters).');
          valid = false;
        } else {
          setError(nameInput, 'error-name', '');
        }

        if (!emailRegex.test(emailInput.value.trim())) {
          setError(emailInput, 'error-email', 'Please enter a valid email address.');
          valid = false;
        } else {
          setError(emailInput, 'error-email', '');
        }

        if (subjectInput.value.trim().length < 3) {
          setError(subjectInput, 'error-subject', 'Please provide a brief subject.');
          valid = false;
        } else {
          setError(subjectInput, 'error-subject', '');
        }

        if (messageInput.value.trim().length < 10) {
          setError(messageInput, 'error-message', 'Please write a message (at least 10 characters).');
          valid = false;
        } else {
          setError(messageInput, 'error-message', '');
        }

        return valid;
      };

      [nameInput, emailInput, subjectInput, messageInput].forEach((field) => {
        field.addEventListener('input', () => {
          if (field.classList.contains('invalid')) {
            validateForm();
          }
        });
      });

      contactForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!validateForm()) {
          showToast('Please fix the highlighted form fields.');
          return;
        }

        const senderName = nameInput.value.trim();
        formStatusEl.hidden = false;
        formStatusEl.className = 'form-status success';
        formStatusEl.textContent = `Thanks, ${senderName}! Your message has been validated. Direct email will be connected once my contact email address is published.`;

        contactForm.reset();
        showToast('Message validated!');
      });
    }
  }

  /* -------------------- FOOTER YEAR -------------------- */
  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* -------------------- BOOTSTRAP -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileNav();
    initSmoothScrollAndSpy();
    initHeroInteractions();
    initRevealAnimations();
    initFilters();
    initExpandableDetails();
    initProjectModal();
    initCertificateViewer();
    initResumeAndContact();
    initFooterYear();
  });
})();
