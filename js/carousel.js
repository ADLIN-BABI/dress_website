/* ==========================================================================
   NOIRÉ MEN — Interactive Center-Focus Product Carousel & Lookbook Drag
   ========================================================================== */

(function () {
  'use strict';

  function initEditorialCarousel() {
    const viewport = document.getElementById('editorial-carousel-viewport');
    const track = document.getElementById('editorial-carousel-track');
    const detailsBox = document.getElementById('editorial-carousel-details');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');

    if (!viewport || !track || !detailsBox || !window.NOIRE_PRODUCTS) return;

    const items = window.NOIRE_PRODUCTS.filter((p) => p.carousel);
    let activeIndex = 1; // Start with second item centered

    track.innerHTML = items
      .map(
        (p, idx) => `
      <div class="editorial-carousel__slide" data-index="${idx}">
        <div class="editorial-carousel__img-wrap">
          <img class="editorial-carousel__img" src="${p.image}" alt="${p.name}" draggable="false" />
        </div>
      </div>
    `
      )
      .join('');

    const slides = Array.from(track.querySelectorAll('.editorial-carousel__slide'));

    function updateDetails(product) {
      detailsBox.innerHTML = `
        <div class="detail-swap">
          <h3 class="editorial-carousel__title">${product.name}</h3>
          <p class="editorial-carousel__price">${window.formatINR(product.price)}</p>
          <p class="editorial-carousel__desc">${product.description}</p>
          <a href="product.html?id=${product.id}" class="btn btn-outline-dark">View Piece</a>
        </div>
      `;
    }

    function goTo(index) {
      if (index < 0) index = items.length - 1;
      if (index >= items.length) index = 0;
      activeIndex = index;

      slides.forEach((s, i) => s.classList.toggle('is-active', i === activeIndex));

      const activeSlide = slides[activeIndex];
      const viewportWidth = viewport.offsetWidth;
      const slideCenter = activeSlide.offsetLeft + activeSlide.offsetWidth / 2;
      const translateX = viewportWidth / 2 - slideCenter;

      track.style.transform = `translate3d(${translateX}px, 0, 0)`;
      updateDetails(items[activeIndex]);
    }

    slides.forEach((slide) => {
      slide.addEventListener('click', () => {
        const idx = Number(slide.getAttribute('data-index'));
        if (idx !== activeIndex) {
          goTo(idx);
        }
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

    // Mouse & Touch Drag Support
    let isDragging = false;
    let startX = 0;
    let deltaX = 0;

    const onStart = (clientX) => {
      isDragging = true;
      startX = clientX;
      deltaX = 0;
    };

    const onMove = (clientX) => {
      if (!isDragging) return;
      deltaX = clientX - startX;
    };

    const onEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      if (deltaX > 50) goTo(activeIndex - 1);
      else if (deltaX < -50) goTo(activeIndex + 1);
    };

    viewport.addEventListener('mousedown', (e) => onStart(e.clientX));
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', onEnd);

    viewport.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchend', onEnd);

    window.addEventListener('resize', () => goTo(activeIndex));
    goTo(activeIndex);
  }

  function initLookbookCarousel() {
    const track = document.getElementById('lookbook-track');
    const prevBtn = document.getElementById('lookbook-prev');
    const nextBtn = document.getElementById('lookbook-next');
    if (!track) return;

    const step = () => Math.min(track.clientWidth * 0.65, 460);
    if (prevBtn) prevBtn.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    if (nextBtn) nextBtn.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });
    window.addEventListener('mouseup', () => (isDown = false));
    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      track.scrollLeft = scrollLeft - (x - startX) * 1.4;
    });
  }

  function initRackShowcase() {
    const railWrap = document.getElementById('rack-rail-wrap');
    const itemsEl = document.getElementById('rack-items');
    const spotlightEl = document.getElementById('rack-spotlight');
    const tabs = document.querySelectorAll('[data-rack-tab]');
    if (!railWrap || !itemsEl || !spotlightEl || !window.NOIRE_PRODUCTS) return;

    let currentTab = 'showcase';

    function getProducts() {
      const all = window.NOIRE_PRODUCTS;
      return currentTab === 'showcase' ? all.slice(0, 5) : all.slice(5, 10);
    }

    function renderRail() {
      const list = getProducts();
      spotlightEl.classList.remove('is-open');
      railWrap.style.display = 'block';

      itemsEl.innerHTML = list
        .map(
          (p, idx) => `
        <div class="rack-item" data-rack-idx="${idx}">
          <div class="rack-hanger-hook"></div>
          <div class="rack-price-tag">${window.formatINR(p.price)}</div>
          <div class="rack-garment-wrap">
            <img class="rack-garment-img" src="${p.image}" alt="${p.name}" loading="lazy" />
          </div>
        </div>
      `
        )
        .join('');

      itemsEl.querySelectorAll('.rack-item').forEach((el) => {
        el.addEventListener('click', () => openSpotlight(Number(el.dataset.rackIdx)));
      });
    }

    function openSpotlight(idx) {
      const list = getProducts();
      const p = list[idx];
      if (!p) return;

      let selectedSize = p.sizes[0] || 'M';
      railWrap.style.display = 'none';
      spotlightEl.classList.add('is-open');

      spotlightEl.innerHTML = `
        <div class="rack-spotlight__media">
          <div class="rack-hanger-hook"></div>
          <div class="rack-spotlight__img-wrap">
            <img id="rack-spotlight-img" src="${p.image}" alt="${p.name}" />
          </div>
        </div>
        <div>
          <p class="rack-spotlight__index">0${idx + 1} / 0${list.length}</p>
          <h3 class="rack-spotlight__title">${p.name}</h3>
          <p class="rack-spotlight__price">${window.formatINR(p.price)}</p>
          <div class="rack-spotlight__views">
            <button class="rack-view-btn is-active" data-view="front">Front</button>
            <button class="rack-view-btn" data-view="back">Back</button>
          </div>
          <p style="font-size:0.75rem;color:var(--color-mid-grey);">Color</p>
          <div class="rack-pill-row">
            <span class="rack-pill is-active">Signature Noir</span>
          </div>
          <p style="font-size:0.75rem;color:var(--color-mid-grey);">Size</p>
          <div class="rack-pill-row" id="rack-size-pills">
            ${p.sizes.map((s, i) => `<button class="rack-pill ${i === 0 ? 'is-active' : ''}" data-size="${s}">${s}</button>`).join('')}
          </div>
          <button id="rack-add-bag" class="rack-spotlight__cta">Add to cart</button>
          <div class="rack-spotlight__links">
            <button id="rack-back-btn" style="text-decoration:underline;">← Back to Rack</button>
            <a href="product.html?id=${p.id}" style="text-decoration:underline;">View product</a>
          </div>
        </div>
      `;

      spotlightEl.querySelectorAll('#rack-size-pills .rack-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          spotlightEl.querySelectorAll('#rack-size-pills .rack-pill').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          selectedSize = btn.dataset.size;
        });
      });

      spotlightEl.querySelectorAll('.rack-view-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          spotlightEl.querySelectorAll('.rack-view-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const img = document.getElementById('rack-spotlight-img');
          if (img) img.style.transform = btn.dataset.view === 'back' ? 'scale(1.06)' : 'scale(1)';
        });
      });

      document.getElementById('rack-add-bag').addEventListener('click', () => {
        window.NoireStore.addToBag(p.id, selectedSize, 1);
        window.showToast(`${p.name} (${selectedSize}) added to Bag`);
      });

      document.getElementById('rack-back-btn').addEventListener('click', renderRail);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        currentTab = tab.dataset.rackTab;
        renderRail();
      });
    });

    renderRail();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initRackShowcase();
    initEditorialCarousel();
    initLookbookCarousel();
  });
})();
