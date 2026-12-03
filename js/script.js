/**
 * King Balloons — Cinematic Balloon Experience (ES6+ Puro)
 * Controla cabeçalho transparente/fixo, menu responsivo, galeria editorial extensível,
 * lightbox em tela cheia, parallax sutil, animações de rolagem e horário configurável.
 */

'use strict';

/**
 * Configurações comerciais editáveis.
 * Para atualizar o horário de funcionamento no futuro, ajuste `openingHoursText`.
 */
const BUSINESS_CONFIG = {
  openingHoursText: 'Aberto até 18h',
};

/**
 * Estrutura editorial preparada para adicionar novas fotografias futuramente.
 * Basta adicionar um novo objeto ao array com `src`, `alt`, `category` e `title`.
 */
const GALLERY_ITEMS = [
  {
    src: '/assets/aistudio/Captura_de_tela_2026-12-03_104201_fb56c59b.png',
    alt: 'Equipe King Balloons diante de arco arco-íris em tons pastel sobre parede de balões azul-claro e nuvens perladas',
    category: 'Arcos e painéis',
    title: 'Arco Arco-Íris & Nuvens Perladas',
    objectPosition: 'center 20%',
  },
  {
    src: '/assets/aistudio/Captura_de_tela_2026-12-03_104222_739d8fd5.png',
    alt: 'Escultura orgânica em forma de árvore com balões verdes marmorizados e painel em tons de rosa, vermelho e azul',
    category: 'Decorações com balões',
    title: 'Escultura Orgânica & Balões Marmorizados',
    objectPosition: 'center 18%',
  },
];

document.addEventListener('DOMContentLoaded', () => {
  initConfigurableHours();
  initHeaderScroll();
  initMobileMenu();
  initGallery();
  initRevealAnimations();
  initSubtleParallax();
  initActiveSectionNav();
});

/**
 * Atualiza o horário de funcionamento exibido na seção de Contato.
 */
function initConfigurableHours() {
  const hoursEl = document.getElementById('business-hours-display');
  if (hoursEl && BUSINESS_CONFIG.openingHoursText) {
    hoursEl.textContent = BUSINESS_CONFIG.openingHoursText;
  }
}

/**
 * Transiciona o cabeçalho transparente sobre o hero para fundo claro ao rolar.
 */
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const updateHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 48);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });
}

/**
 * Controla o menu responsivo e mantém legibilidade do cabeçalho quando aberto.
 */
function initMobileMenu() {
  const header = document.getElementById('site-header');
  const toggleBtn = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  if (!toggleBtn || !mainNav) return;

  const navLinks = mainNav.querySelectorAll('a');

  const setMenuOpen = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mainNav.classList.toggle('is-open', isOpen);
    if (header) {
      header.classList.toggle('menu-open', isOpen);
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isCurrentlyOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
      setMenuOpen(false);
      toggleBtn.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      mainNav.classList.contains('is-open') &&
      !mainNav.contains(event.target) &&
      !toggleBtn.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

/**
 * Renderiza a galeria editorial a partir de GALLERY_ITEMS e conecta o Lightbox em tela cheia.
 */
function initGallery() {
  const grid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxCategory = document.getElementById('lightbox-category');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  if (!grid || !lightbox || !lightboxImage) return;

  let currentIndex = 0;
  let lastFocusedTrigger = null;

  grid.replaceChildren();
  GALLERY_ITEMS.forEach((item, index) => {
    const proportionClass = index % 2 === 0 ? 'magazine-wide' : 'magazine-tall';
    const orderNumber = String(index + 1).padStart(2, '0');

    const article = document.createElement('article');
    article.className = `magazine-card ${proportionClass} reveal is-visible`;
    article.setAttribute('role', 'listitem');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'magazine-trigger';
    trigger.dataset.galleryIndex = String(index);
    trigger.setAttribute('aria-label', `Abrir em tela cheia: ${item.title}`);

    const media = document.createElement('div');
    media.className = 'magazine-media';

    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.alt;
    img.className = 'magazine-img photo-grade';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if (item.objectPosition) {
      img.style.objectPosition = item.objectPosition;
    }

    media.append(img);

    const meta = document.createElement('div');
    meta.className = 'magazine-meta';

    const kicker = document.createElement('span');
    kicker.className = 'magazine-kicker';
    kicker.textContent = `${orderNumber} · ${item.category}`;

    const title = document.createElement('h3');
    title.className = 'magazine-title';
    title.textContent = item.title;

    meta.append(kicker, title);
    trigger.append(media, meta);
    article.append(trigger);
    grid.append(article);

    trigger.addEventListener('click', () => {
      openLightbox(index, trigger);
    });
  });

  const updateLightboxContent = (index) => {
    const total = GALLERY_ITEMS.length;
    currentIndex = ((index % total) + total) % total;
    const item = GALLERY_ITEMS[currentIndex];

    lightboxImage.src = item.src;
    lightboxImage.alt = item.alt;
    if (lightboxCategory) lightboxCategory.textContent = item.category;
    if (lightboxCaption) lightboxCaption.textContent = item.title;
    if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${total}`;
  };

  const openLightbox = (index, triggerElement) => {
    lastFocusedTrigger = triggerElement || document.activeElement;
    updateLightboxContent(index);
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  if (closeBtn) {
    closeBtn.addEventListener('click', closeLightbox);
  }

  lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      updateLightboxContent(currentIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      updateLightboxContent(currentIndex + 1);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updateLightboxContent(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      updateLightboxContent(currentIndex + 1);
    } else if (event.key === 'Tab') {
      const focusable = [closeBtn, prevBtn, nextBtn].filter(Boolean);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/**
 * Reveal vertical e fade-in progressivo via Intersection Observer.
 */
function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -24px 0px',
    }
  );

  elements.forEach((el) => observer.observe(el));
}

/**
 * Parallax muito sutil nas fotografias editoriais usando apenas transform (compositor-only).
 */
function initSubtleParallax() {
  const targets = Array.from(document.querySelectorAll('[data-parallax]'));
  if (!targets.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  let ticking = false;

  const updateParallax = () => {
    ticking = false;
    if (window.innerWidth < 860) {
      targets.forEach((el) => {
        el.style.transform = '';
      });
      return;
    }

    const viewportCenter = window.innerHeight * 0.5;
    targets.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0.05');
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const offset = (rect.top + rect.height * 0.5 - viewportCenter) * speed * -1;
      const clamped = Math.max(-18, Math.min(18, offset));
      el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    },
    { passive: true }
  );
}

/**
 * Destaca o item de menu correspondente à seção visível na tela.
 */
function initActiveSectionNav() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => {
      const targetId = link.getAttribute('href');
      return targetId && targetId.startsWith('#') ? document.querySelector(targetId) : null;
    })
    .filter(Boolean);

  if (!sections.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    },
    {
      rootMargin: '-35% 0px -55% 0px',
    }
  );

  sections.forEach((section) => observer.observe(section));
}
