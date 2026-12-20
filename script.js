const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const year = document.getElementById('year');
if (year) {
  year.textContent = new Date().getFullYear();
}


// Three-image promotional banner carousel
const slider = document.querySelector('[data-slider]');

if (slider) {
  const slides = [...slider.querySelectorAll('.banner-slide')];
  const dots = [...slider.querySelectorAll('.banner-dot')];
  const current = slider.querySelector('[data-current]');
  const prev = slider.querySelector('.banner-prev');
  const next = slider.querySelector('.banner-next');

  if (slides.length > 0 && current && prev && next) {
    let active = 0;
    let timer;

    const show = (index) => {
      active = (index + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        const selected = i === active;
        slide.classList.toggle('is-active', selected);
        slide.setAttribute('aria-hidden', String(!selected));
      });

      dots.forEach((dot, i) => {
        const selected = i === active;
        dot.classList.toggle('is-active', selected);
        dot.setAttribute('aria-pressed', String(selected));
      });

      current.textContent = String(active + 1).padStart(2, '0');
    };

    const stop = () => clearInterval(timer);
    const start = () => {
      stop();
      timer = setInterval(() => show(active + 1), 5500);
    };

    prev.addEventListener('click', () => {
      show(active - 1);
      start();
    });

    next.addEventListener('click', () => {
      show(active + 1);
      start();
    });

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        show(i);
        start();
      });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);

    start();
  }
}
