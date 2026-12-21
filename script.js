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

  // Recent projects carousel
  const projectTrack = document.getElementById('idProjectTrack');
  if (projectTrack) {
    fetch('pages/recentproject.json', { cache: 'no-cache' })
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load recent projects');
        return response.json();
      })
      .then(({ projects = [] }) => {
        if (!projects.length) return;
        projectTrack.innerHTML = projects.map((project, index) => `
          <article class="id-project-card">
            <div class="id-project-image">
              <button type="button" class="id-project-image-trigger" aria-label="Lihat detail project: ${project.name}">
                <img src="${project.image}" alt="${project.imageAlt || project.name}" loading="lazy">
                <span class="id-project-image-hint">Lihat detail project <span aria-hidden="true">↗</span></span>
              </button>
              <span class="id-project-image-placeholder" aria-hidden="true">Project image<br>coming soon</span>
            </div>
            <div class="id-project-content">
              <span class="id-project-category">${project.category}</span>
              <h3>${project.name}</h3>
              <p class="id-project-description">${project.description}</p>
              <p class="id-project-location"><span aria-hidden="true">⌖</span> ${project.location}</p>
            </div>
          </article>`).join('');

        // Project detail popup
        const modal = document.createElement('div');
        modal.className = 'id-project-modal';
        modal.hidden = true;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'idProjectModalTitle');
        modal.innerHTML = `
          <div class="id-project-modal-backdrop" data-project-modal-close></div>
          <div class="id-project-modal-panel" role="document">
            <button type="button" class="id-project-modal-close" aria-label="Tutup detail project" data-project-modal-close>×</button>
            <div class="id-project-modal-image-wrap"><img class="id-project-modal-image" alt=""></div>
            <div class="id-project-modal-content">
              <span class="id-project-category" id="idProjectModalCategory"></span>
              <h2 id="idProjectModalTitle"></h2>
              <p class="id-project-modal-description"></p>
              <p class="id-project-modal-location"></p>
            </div>
          </div>`;
        document.body.appendChild(modal);
        const modalImage = modal.querySelector('.id-project-modal-image');
        const modalCategory = modal.querySelector('#idProjectModalCategory');
        const modalTitle = modal.querySelector('#idProjectModalTitle');
        const modalDescription = modal.querySelector('.id-project-modal-description');
        const modalLocation = modal.querySelector('.id-project-modal-location');
        const closeModal = () => {
          modal.hidden = true;
          document.body.classList.remove('id-project-modal-open');
        };
        const openModal = (project, trigger) => {
          modalImage.src = project.image || '';
          modalImage.alt = project.imageAlt || project.name || '';
          modalCategory.textContent = project.category || '';
          modalTitle.textContent = project.name || '';
          modalDescription.textContent = project.description || '';
          modalLocation.textContent = project.location ? '⌖  ' + project.location : '';
          modal.hidden = false;
          document.body.classList.add('id-project-modal-open');
          modal.querySelector('.id-project-modal-close').focus();
          modal.dataset.returnFocus = trigger ? 'true' : 'false';
        };
        projectTrack.querySelectorAll('.id-project-image-trigger').forEach((trigger, projectIndex) => {
          trigger.addEventListener('click', () => openModal(projects[projectIndex], trigger));
        });
        modal.querySelectorAll('[data-project-modal-close]').forEach((element) => {
          element.addEventListener('click', closeModal);
        });
        modal.addEventListener('click', (event) => {
          if (event.target === modal) closeModal();
        });
        document.addEventListener('keydown', (event) => {
          if (!modal.hidden && event.key === 'Escape') closeModal();
        });

        projectTrack.querySelectorAll('.id-project-image img').forEach((image) => {
          image.addEventListener('error', () => {
            image.hidden = true;
            image.closest('.id-project-image')?.classList.add('is-empty');
          });
          image.addEventListener('load', () => {
            image.closest('.id-project-image')?.classList.remove('is-empty');
          });
          if (image.complete && image.naturalWidth === 0) {
            image.hidden = true;
            image.parentElement.classList.add('is-empty');
          }
        });

        const previous = document.getElementById('idProjectPrev');
        const following = document.getElementById('idProjectNext');
        const counter = document.getElementById('idProjectCounter');
        let index = 0;
        let timer = null;
        const visibleCount = () => window.matchMedia('(max-width: 700px)').matches ? 1 : window.matchMedia('(max-width: 900px)').matches ? 2 : 3;
        const maxIndex = () => Math.max(0, projects.length - visibleCount());
        const render = () => {
          index = Math.min(index, maxIndex());
          const card = projectTrack.querySelector('.id-project-card');
          const gap = Number.parseFloat(getComputedStyle(projectTrack).columnGap) || 0;
          if (card) projectTrack.style.transform = `translateX(-${index * (card.getBoundingClientRect().width + gap)}px)`;
          if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
          if (previous) previous.disabled = projects.length <= visibleCount();
          if (following) following.disabled = projects.length <= visibleCount();
        };
        const move = (step) => {
          index = index >= maxIndex() && step > 0 ? 0 : index <= 0 && step < 0 ? maxIndex() : Math.max(0, Math.min(maxIndex(), index + step));
          render();
        };
        const stop = () => { if (timer) window.clearInterval(timer); timer = null; };
        const start = () => {
          stop();
          if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && projects.length > visibleCount()) {
            timer = window.setInterval(() => move(1), 5000);
          }
        };
        previous?.addEventListener('click', () => { move(-1); start(); });
        following?.addEventListener('click', () => { move(1); start(); });
        projectTrack.parentElement.addEventListener('mouseenter', stop);
        projectTrack.parentElement.addEventListener('mouseleave', start);
        projectTrack.parentElement.addEventListener('focusin', stop);
        projectTrack.parentElement.addEventListener('focusout', (event) => {
          if (!projectTrack.parentElement.contains(event.relatedTarget)) start();
        });
        let touchStart = null;
        projectTrack.parentElement.addEventListener('touchstart', (event) => {
          touchStart = event.changedTouches[0]?.clientX ?? null;
        }, { passive: true });
        projectTrack.parentElement.addEventListener('touchend', (event) => {
          if (touchStart === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? touchStart) - touchStart;
          touchStart = null;
          if (Math.abs(delta) > 45) { move(delta < 0 ? 1 : -1); start(); }
        }, { passive: true });
        window.addEventListener('resize', render);
        render();
        start();
      })
      .catch((error) => console.error('Recent projects could not be loaded:', error));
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
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        window.location.href = 'mailto:' + address;
      }
    });
  }

  // Dynamic copyright year (both pages)
  const year = document.getElementById('idYear') || document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
