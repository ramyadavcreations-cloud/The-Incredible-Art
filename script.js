(() => {
  // Add the company's real enquiry email here before publishing.
  // Example: const CONTACT_EMAIL = "hello@yourcompany.com";
  const CONTACT_EMAIL = "ramyadavcreations@gmail.com";

  const body = document.body;
  const nav = document.querySelector('.glass-nav');
  const searchTrigger = document.querySelector('.search-trigger');
  const searchPanel = document.querySelector('.search-panel');
  const searchInput = document.querySelector('#project-search');
  const clearSearch = document.querySelector('.clear-search');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const projectCards = [...document.querySelectorAll('.project-card')];
  const visibleCount = document.querySelector('#visible-count');
  const noResults = document.querySelector('#no-results');
  const lightbox = document.querySelector('#lightbox');
  const lightboxImage = document.querySelector('#lightbox-image');
  const lightboxCaption = document.querySelector('#lightbox-caption');
  const form = document.querySelector('#contact-form');
  const formNote = document.querySelector('#form-note');
  let activeImageIndex = 0;
  let lastFocus = null;

  // The navbar appears as a small glass search orb, pops into view, then expands.
  const root = document.documentElement;
  function startSite() {
    root.classList.add('hero-go');
    window.setTimeout(() => body.classList.add('nav-pop'), 180);
    window.setTimeout(() => body.classList.add('nav-expanded'), 520);
  }
  // Opening animation: the name is written out in a signature font, then fades into the site (once per visit).
  if (root.classList.contains('intro-on')) {
    const finish = () => {
      if (root.classList.contains('intro-done')) return;
      root.classList.add('intro-done');
      try { sessionStorage.setItem('ia-intro', '1'); } catch (e) {}
      window.setTimeout(startSite, 350);
    };
    const begin = () => { root.classList.add('intro-run'); window.setTimeout(finish, 3300); };
    Promise.race([document.fonts.load('100px "Mrs Saint Delafield"'), new Promise(r => window.setTimeout(r, 1500))]).then(begin, begin);
    document.querySelector('.intro-screen').addEventListener('click', finish);
  } else {
    root.classList.add('intro-done');
    startSite();
  }
  // Fallback for pages restored from the browser's back-forward cache.
  window.addEventListener('pageshow', event => {
    if (!event.persisted || body.classList.contains('nav-expanded')) return;
    window.setTimeout(() => body.classList.add('nav-pop'), 100);
    window.setTimeout(() => body.classList.add('nav-expanded'), 380);
  });

  function closeSearch() {
    searchPanel.classList.remove('is-open');
    searchPanel.setAttribute('aria-hidden', 'true');
    searchTrigger.setAttribute('aria-expanded', 'false');
  }
  function closeMenu() {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }
  searchTrigger.addEventListener('click', () => {
    const open = !searchPanel.classList.contains('is-open');
    closeMenu();
    searchPanel.classList.toggle('is-open', open);
    searchPanel.setAttribute('aria-hidden', String(!open));
    searchTrigger.setAttribute('aria-expanded', String(open));
    if (open) window.setTimeout(() => searchInput.focus(), 180);
  });
  menuToggle.addEventListener('click', () => {
    const open = !mobileMenu.classList.contains('is-open');
    closeSearch();
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-positioner')) {
      closeSearch();
      closeMenu();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeSearch();
      closeMenu();
      closeLightbox();
    }
  });

  // Search filters the on-page project gallery; it never sends data anywhere.
  function filterProjects() {
    const query = searchInput.value.trim().toLowerCase();
    let count = 0;
    projectCards.forEach(card => {
      const searchable = `${card.dataset.title} ${card.dataset.category}`.toLowerCase();
      const match = !query || searchable.includes(query);
      card.hidden = !match;
      if (match) count += 1;
    });
    visibleCount.textContent = String(count).padStart(2, '0');
    noResults.hidden = count !== 0;
  }
  searchInput.addEventListener('input', filterProjects);
  clearSearch.addEventListener('click', () => {
    searchInput.value = '';
    filterProjects();
    searchInput.focus();
  });
  document.querySelectorAll('.desktop-links a').forEach(link => link.addEventListener('click', closeSearch));

  // Lightbox gallery with previous/next controls and keyboard support.
  const visibleCards = () => projectCards.filter(card => !card.hidden);
  function openLightbox(card) {
    const cards = visibleCards();
    lastFocus = document.activeElement;
    activeImageIndex = cards.indexOf(card);
    showLightboxImage(cards[activeImageIndex]);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    body.classList.add('modal-open');
    document.querySelector('.lightbox-close').focus();
  }
  function showLightboxImage(card) {
    if (!card) return;
    lightboxImage.src = card.dataset.image;
    lightboxImage.alt = card.querySelector('img').alt;
    lightboxCaption.textContent = card.dataset.title;
  }
  function closeLightbox() {
    if (!lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }
  function moveLightbox(direction) {
    const cards = visibleCards();
    if (!cards.length) return;
    activeImageIndex = (activeImageIndex + direction + cards.length) % cards.length;
    showLightboxImage(cards[activeImageIndex]);
  }
  projectCards.forEach(card => card.addEventListener('click', () => openLightbox(card)));
  document.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  document.querySelector('.lightbox-prev').addEventListener('click', () => moveLightbox(-1));
  document.querySelector('.lightbox-next').addEventListener('click', () => moveLightbox(1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'ArrowLeft') moveLightbox(-1);
    if (event.key === 'ArrowRight') moveLightbox(1);
  });

  // Reveal sections as they enter the viewport.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          const el = entry.target;
          window.setTimeout(() => { el.style.transitionDelay = ''; }, 1400);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // The static site can prepare an email enquiry once CONTACT_EMAIL is filled in.
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const subject = `Project enquiry from ${data.get('name')}`;
    const message = [
      `Name: ${data.get('name')}`,
      `Email: ${data.get('email')}`,
      `Project type: ${data.get('projectType')}`,
      '',
      'Idea / project details:',
      data.get('message')
    ].join('\n');
    if (!CONTACT_EMAIL || CONTACT_EMAIL.includes('YOUR_EMAIL')) {
      formNote.textContent = 'The form is ready, but it needs the company email address. Add it to CONTACT_EMAIL at the top of script.js before publishing.';
      formNote.classList.add('form-note-warning');
      return;
    }
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    formNote.textContent = 'Your email app should open with your details filled in. If nothing opens, email ramyadavcreations@gmail.com directly.';
    formNote.classList.remove('form-note-warning');
  });

  // Slight stagger when cards in a grid appear together.
  document.querySelectorAll('.category-grid, .project-grid, .process-list').forEach(grid => {
    [...grid.children].forEach((child, i) => { child.style.transitionDelay = `${(i % 3) * 90}ms`; });
  });

  // Gentle parallax on the two large photographs.
  const layers = [...document.querySelectorAll('.hero-image, .statement-image')];
  if (layers.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let queued = false;
    const move = () => {
      queued = false;
      layers.forEach(layer => {
        const r = layer.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        layer.style.setProperty('--py', `${((r.top + r.height / 2 - window.innerHeight / 2) * -0.08).toFixed(1)}px`);
      });
    };
    window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }

  // Copy-email button (for visitors without a mail app).
  const copyBtn = document.querySelector('.email-copy');
  const copyStatus = document.querySelector('#copy-status');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(copyBtn.dataset.email); } catch (e) { ok = false; }
    copyBtn.textContent = ok ? 'Copied' : 'Copy failed';
    copyStatus.textContent = ok ? 'Email address copied' : 'Could not copy. Use the email link instead.';
    window.setTimeout(() => { copyBtn.textContent = 'Copy email'; copyStatus.textContent = ''; }, 2200);
  });

  document.querySelector('#year').textContent = new Date().getFullYear();
})();
