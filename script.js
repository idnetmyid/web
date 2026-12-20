/* IDNET.MY.ID — shared site interactions */
(() => {
  'use strict';

  // Homepage hero carousel
  const slider = document.getElementById('idSlider');
  if (slider) {
    const slides = Array.from(slider.querySelectorAll('.id-slide'));
    const dots = Array.from(document.querySelectorAll('#idDots .id-dot'));
    const counter = document.getElementById('idCounter');
    const prev = document.getElementById('idPrev');
    const next = document.getElementById('idNext');

    if (slides.length) {
      let current = 0;
      let timer = null;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const show = (index) => {
        current = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
          const active = i === current;
          slide.classList.toggle('active', active);
          slide.setAttribute('aria-hidden', String(!active));
        });
        dots.forEach((dot, i) => {
          const active = i === current;
          dot.classList.toggle('active', active);
          dot.setAttribute('aria-pressed', String(active));
        });
        if (counter) {
          counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        }
      };

      const stop = () => {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
      };
      const start = () => {
        stop();
        if (!reduceMotion && slides.length > 1) {
          timer = window.setInterval(() => show(current + 1), 5500);
        }
      };

      prev?.addEventListener('click', () => { show(current - 1); start(); });
      next?.addEventListener('click', () => { show(current + 1); start(); });
      dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); start(); }));

      slider.addEventListener('mouseenter', stop);
      slider.addEventListener('mouseleave', start);
      slider.addEventListener('focusin', stop);
      slider.addEventListener('focusout', (event) => {
        if (!slider.contains(event.relatedTarget)) start();
      });

      let touchStartX = null;
      slider.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0]?.clientX ?? null;
      }, { passive: true });
      slider.addEventListener('touchend', (event) => {
        if (touchStartX === null) return;
        const touchEndX = event.changedTouches[0]?.clientX ?? touchStartX;
        const delta = touchEndX - touchStartX;
        touchStartX = null;
        if (Math.abs(delta) > 45) {
          show(current + (delta < 0 ? 1 : -1));
          start();
        }
      }, { passive: true });

      show(0);
      start();
    }
  }

  // Mobile navigation
  const menuButton = document.getElementById('idMenuBtn');
  const navLinks = document.getElementById('idNavLinks');
  if (menuButton && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.textContent = '☰';
    };

    menuButton.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.textContent = open ? '✕' : '☰';
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Contact email: decode only after the visitor clicks, avoiding a /cdn-cgi/ email-protection URL.
  const contactEmail = document.getElementById('idContactEmail');
  if (contactEmail) {
    contactEmail.addEventListener('click', (event) => {
      event.preventDefault();
      const encoded = contactEmail.dataset.emailCode || '';
      if (encoded.length < 4 || encoded.length % 2 !== 0) return;
      const key = Number.parseInt(encoded.slice(0, 2), 16);
      let address = '';
      for (let i = 2; i < encoded.length; i += 2) {
        address += String.fromCharCode(Number.parseInt(encoded.slice(i, i + 2), 16) ^ key);
      }
      if (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(address)) {
        window.location.href = 'mailto:' + address;
      }
    });
  }

  // Dynamic copyright year (both pages)
  const year = document.getElementById('idYear') || document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
