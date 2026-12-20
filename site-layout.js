/* IDNET.MY.ID — shared layout loader
   Loads reusable site components and page-specific hero slides. */
(async () => {
  'use strict';

  const page = document.body.dataset.page || 'home';

  async function loadText(path) {
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load ${path}: ${response.status}`);
    return response.text();
  }

  async function loadComponent(selector, path) {
    const target = document.querySelector(selector);
    if (!target) return;
    target.innerHTML = await loadText(path);
  }

  function renderHeroSlides(slides) {
    const slider = document.getElementById('idSlider');
    const dots = document.getElementById('idDots');
    if (!slider || !dots || !Array.isArray(slides) || slides.length === 0) return;

    slider.innerHTML = slides.map((slide, index) => `
      <article class="id-slide${index === 0 ? ' active' : ''}">
        <img src="${slide.image}" alt="${slide.alt || ''}"
          ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
        <div class="id-slide-caption">
          <strong>${slide.title || ''}</strong>
          <span>${slide.description || ''}</span>
        </div>
      </article>
    `).join('');

    dots.innerHTML = slides.map((slide, index) =>
      `<button class="id-dot${index === 0 ? ' active' : ''}" type="button"
        aria-label="Banner ${index + 1}"></button>`
    ).join('');
  }

  try {
    await Promise.all([
      loadComponent('[data-site-header]', 'components/header.html'),
      loadComponent('[data-site-footer]', 'components/footer.html')
    ]);

    // Use a smaller navigation menu on the services page.
    if (page === 'layanan-internet') {
      const navLinks = document.getElementById('idNavLinks');
      if (navLinks) {
        navLinks.innerHTML = `
          <a href="https://www.idnet.my.id/">Home</a>
          <a href="#services">Service</a>
          <a href="#coverage">Coverage</a>
        `;
      }
      document.querySelector('.id-nav-cta')?.remove();
    }

    const pageConfig = JSON.parse(await loadText(`pages/${page}.json`));
    renderHeroSlides(pageConfig.heroSlides);

    // Load interactions only after the shared markup is ready.
    const script = document.createElement('script');
    script.src = 'script.js';
    script.defer = true;
    document.body.appendChild(script);
  } catch (error) {
    console.error('IDNET page layout could not be initialized:', error);
  }
})();
