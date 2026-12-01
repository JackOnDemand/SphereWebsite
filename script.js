const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

const siteHeader = document.querySelector('.site-header');
const hero = document.querySelector('.hero');

if (siteHeader && hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let pointerY = window.innerHeight;
  let headerHideTimeout;
  const revealZone = 64;
  let heroIdleExpired = false;

  const isHeroVisible = () => hero.getBoundingClientRect().bottom > 0;

  const updateHeaderVisibility = () => {
    const heroVisible = isHeroVisible();
    const shouldShow =
      pointerY <= revealZone ||
      siteHeader.matches(':hover') ||
      siteHeader.contains(document.activeElement) ||
      (heroVisible && !heroIdleExpired) ||
      (!heroVisible && window.scrollY === 0);

    siteHeader.classList.toggle('is-hidden', !shouldShow);
  };

  const stopHeroHide = () => {
    window.clearTimeout(headerHideTimeout);
  };

  const scheduleHeroHide = () => {
    stopHeroHide();
    headerHideTimeout = window.setTimeout(() => {
      if (siteHeader.matches(':hover') || siteHeader.contains(document.activeElement)) {
        return;
      }

      heroIdleExpired = true;
      updateHeaderVisibility();
    }, 3000);
  };

  window.addEventListener('scroll', updateHeaderVisibility, { passive: true });
  document.addEventListener('mousemove', (event) => {
    pointerY = event.clientY;

    if (isHeroVisible() && pointerY <= revealZone) {
      heroIdleExpired = false;
      scheduleHeroHide();
    }

    updateHeaderVisibility();
  });
  siteHeader.addEventListener('mouseenter', stopHeroHide);
  siteHeader.addEventListener('mouseleave', scheduleHeroHide);
  siteHeader.addEventListener('focusin', () => {
    stopHeroHide();
    updateHeaderVisibility();
  });
  siteHeader.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      updateHeaderVisibility();
      scheduleHeroHide();
    });
  });

  scheduleHeroHide();
}

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
}

const revealTargets = [
  ...document.querySelectorAll(
    'main > .hero .hero-inner, main > .film-statement > .container, main > .section:not(.work-overlay) > .container',
  ),
];

if ('IntersectionObserver' in window && revealTargets.length) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.querySelector('.section-reveal-target')?.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  revealTargets.forEach((target) => {
    target.classList.add('section-reveal-target');
    target.closest('section')?.classList.add('section-reveal-pending');
    revealObserver.observe(target.closest('section'));
  });
}

const workItems = [...document.querySelectorAll('.work-item')];
const workOverlay = document.querySelector('#work-overlay');
const workClose = workOverlay?.querySelector('.work-close');
const workTitle = workOverlay?.querySelector('#work-detail-title');
const workDescription = workOverlay?.querySelector('#work-detail-description');
const workVideo = workOverlay?.querySelector('.work-video');
const workVideoPlaceholder = workOverlay?.querySelector('.work-video-placeholder');
const workVideoPoster = workOverlay?.querySelector('.work-video-poster');
let workTrigger = null;

if (
  workItems.length &&
  workOverlay &&
  workClose &&
  workTitle &&
  workDescription &&
  workVideo &&
  workVideoPlaceholder &&
  workVideoPoster
) {
  const closeWork = () => {
    workOverlay.hidden = true;
    document.body.classList.remove('work-open');
    workVideo.removeAttribute('src');
    workVideo.title = '';
    workTrigger?.focus();
    workTrigger = null;
  };

  workItems.forEach((item) => {
    item.addEventListener('click', () => {
      const title = item.querySelector('.work-caption')?.textContent?.trim();
      const image = item.querySelector('img');

      if (!title || !image) {
        return;
      }

      workTrigger = item;
      workTitle.textContent = title;
      workDescription.textContent = item.dataset.description || '';
      workVideoPoster.src = image.src;

      if (item.dataset.videoSrc) {
        workVideo.src = item.dataset.videoSrc;
        workVideo.title = `${title} video`;
        workVideo.hidden = false;
        workVideoPlaceholder.hidden = true;
      } else {
        workVideo.removeAttribute('src');
        workVideo.hidden = true;
        workVideoPlaceholder.hidden = false;
      }

      workOverlay.hidden = false;
      document.body.classList.add('work-open');
      workClose.focus();
    });
  });

  workClose.addEventListener('click', closeWork);

  workOverlay.addEventListener('click', (event) => {
    if (event.target === workOverlay) {
      closeWork();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (workOverlay.hidden) {
      return;
    }

    if (event.key === 'Escape') {
      closeWork();
      return;
    }

    if (event.key === 'Tab') {
      const focusableElements = workVideo.hidden
        ? [workClose]
        : [workClose, workVideo];
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  });
}

const serviceCarousel = document.querySelector('#service-carousel');

if (serviceCarousel) {
  const serviceTrack = serviceCarousel.querySelector('.service-track');
  const serviceSlides = [...serviceCarousel.querySelectorAll('.service-slide')];
  const serviceDots = [...serviceCarousel.querySelectorAll('.carousel-dot')];
  let activeService = 0;

  const showService = (index) => {
    activeService = (index + serviceSlides.length) % serviceSlides.length;
    serviceTrack.style.transform = `translateX(-${activeService * 100}%)`;

    serviceSlides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeService;
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.inert = !isActive;
    });

    serviceDots.forEach((dot, dotIndex) => {
      if (dotIndex === activeService) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  serviceCarousel.querySelector('[data-service-prev]').addEventListener('click', () => {
    showService(activeService - 1);
  });

  serviceCarousel.querySelector('[data-service-next]').addEventListener('click', () => {
    showService(activeService + 1);
  });

  serviceDots.forEach((dot, index) => {
    dot.addEventListener('click', () => showService(index));
  });

  showService(activeService);
}
