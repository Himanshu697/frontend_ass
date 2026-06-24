/**
 * carousel.js
 * Task 1 – Exclusive Privileges carousel
 *
 * Approach: Pure CSS transform-based sliding.
 * Why not scroll-based? transform gives us exact control over
 * easing and position, and avoids layout reflow on scroll.
 *
 * Why not a library (Swiper/Slick)?
 * Assignment explicitly forbids external libs.
 */

(function () {
  'use strict';

  const track     = document.getElementById('cardsTrack');
  const prevBtn   = document.getElementById('prevBtn');
  const nextBtn   = document.getElementById('nextBtn');
  const dotsWrap  = document.getElementById('carouselDots');

  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.privilege-card'));
  const totalCards = cards.length;

  // How many cards visible at once depends on viewport width
  function getVisible() {
    if (window.innerWidth <= 480) return 1;
    if (window.innerWidth <= 768) return 2;
    return 3;
  }

  let currentIndex = 0; // index of leftmost visible card

  // ── Build dots ──────────────────────────────────────────
  function buildDots() {
    dotsWrap.innerHTML = '';
    const pageCount = totalCards - getVisible() + 1;
    for (let i = 0; i < pageCount; i++) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  // ── Update dots ──────────────────────────────────────────
  function updateDots() {
    const dots = dotsWrap.querySelectorAll('.dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  }

  // ── Calculate card width + gap ───────────────────────────
  function getCardStep() {
    if (!cards[0]) return 0;
    const card  = cards[0];
    const style = window.getComputedStyle(track);
    const gap   = parseFloat(style.gap) || parseFloat(style.columnGap) || 20;
    return card.getBoundingClientRect().width + gap;
  }

  // ── Move to index ────────────────────────────────────────
  function goTo(index) {
    const maxIndex = totalCards - getVisible();
    currentIndex = Math.max(0, Math.min(index, maxIndex));

    const step = getCardStep();
    track.style.transform = `translateX(-${currentIndex * step}px)`;

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex >= maxIndex;

    updateDots();
  }

  // ── Button handlers ──────────────────────────────────────
  prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  // ── Keyboard support ────────────────────────────────────
  document.addEventListener('keydown', (e) => {
    // Only when Task 1 section is in view
    const section = document.getElementById('task1');
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top > window.innerHeight || rect.bottom < 0) return;

    if (e.key === 'ArrowLeft')  goTo(currentIndex - 1);
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
  });

  // ── Touch/swipe support ──────────────────────────────────
  let touchStartX = null;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? goTo(currentIndex + 1) : goTo(currentIndex - 1);
    }
    touchStartX = null;
  });

  // ── Recalculate on resize ────────────────────────────────
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildDots();
      goTo(currentIndex); // recalculate pixel offset
    }, 150);
  });

  // ── Init ─────────────────────────────────────────────────
  buildDots();
  goTo(0);
})();
