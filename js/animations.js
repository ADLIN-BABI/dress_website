/* ==========================================================================
   NOIRÉ MEN — GSAP + ScrollTrigger & Intersection Observer Animations
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initIntersectionReveals() {
    const targets = document.querySelectorAll('.reveal-fade, .clip-reveal');
    if (!targets.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initGSAPAnimations() {
    if (prefersReduced || typeof window.gsap === 'undefined') return;

    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero Cinematic Entrance
    const heroImg = document.querySelector('.hero__img');
    const heroLines = document.querySelectorAll('.hero__title .line-inner');
    const heroSubtitle = document.querySelector('.hero__subtitle');
    const heroBtn = document.querySelector('.hero__cta');
    const heroEyebrow = document.querySelector('.hero__eyebrow');

    if (heroImg) {
      gsap.fromTo(
        heroImg,
        { scale: 1.14 },
        { scale: 1.02, duration: 2.2, ease: 'power3.out' }
      );

      if (window.ScrollTrigger) {
        gsap.to(heroImg, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }
    }

    const tl = gsap.timeline({ delay: 0.25 });
    if (heroEyebrow) {
      tl.from(heroEyebrow, { opacity: 0, y: 16, duration: 0.8, ease: 'power3.out' });
    }
    if (heroLines.length) {
      tl.from(
        heroLines,
        { yPercent: 110, duration: 1.0, stagger: 0.14, ease: 'power4.out' },
        '-=0.45'
      );
    }
    if (heroSubtitle) {
      tl.from(heroSubtitle, { opacity: 0, y: 20, duration: 0.85, ease: 'power3.out' }, '-=0.55');
    }
    if (heroBtn) {
      tl.from(heroBtn, { opacity: 0, y: 22, duration: 0.8, ease: 'power3.out' }, '-=0.55');
    }

    // Story Split Parallax
    const storyImg = document.querySelector('.story-split__img');
    if (storyImg && window.ScrollTrigger) {
      gsap.fromTo(
        storyImg,
        { scale: 1.08, yPercent: -5 },
        {
          scale: 1,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.story-split',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }
  }

  function initHeroSlideshow() {
    const slides = document.querySelectorAll('#hero-slideshow .hero__slide');
    const dots = document.querySelectorAll('#hero-dots .hero__dot');
    if (slides.length < 2) return;

    let current = 0;
    let timer = null;

    function goToSlide(index) {
      slides[current].classList.remove('is-active');
      if (dots[current]) dots[current].classList.remove('is-active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      if (dots[current]) dots[current].classList.add('is-active');
    }

    function startAuto() {
      clearInterval(timer);
      timer = setInterval(() => goToSlide(current + 1), 4800);
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.dataset.heroDot));
        startAuto();
      });
    });

    if (!prefersReduced) startAuto();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initIntersectionReveals();
    initGSAPAnimations();
    initHeroSlideshow();
  });
})();
