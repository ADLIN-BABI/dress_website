/* ==========================================================================
   NOIRÉ MEN — Core Frontend Logic (Nav, Search, Wishlist, Bag, Toast)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    WISHLIST: 'noire_wishlist_v1',
    BAG: 'noire_bag_v1'
  };

  /* ---------- State Helpers ---------- */
  window.NoireStore = {
    getWishlist() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.WISHLIST)) || [];
      } catch {
        return [];
      }
    },
    toggleWishlist(productId) {
      const list = this.getWishlist();
      const idx = list.indexOf(productId);
      let added = false;
      if (idx === -1) {
        list.push(productId);
        added = true;
      } else {
        list.splice(idx, 1);
      }
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(list));
      updateNavBadges();
      return added;
    },
    isWishlisted(productId) {
      return this.getWishlist().includes(productId);
    },
    getBag() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.BAG)) || [];
      } catch {
        return [];
      }
    },
    addToBag(productId, size = 'M', qty = 1) {
      const bag = this.getBag();
      const existing = bag.find((item) => item.id === productId && item.size === size);
      if (existing) {
        existing.qty += qty;
      } else {
        bag.push({ id: productId, size, qty });
      }
      localStorage.setItem(STORAGE_KEYS.BAG, JSON.stringify(bag));
      updateNavBadges();
    },
    removeFromBag(productId, size) {
      const bag = this.getBag().filter((item) => !(item.id === productId && item.size === size));
      localStorage.setItem(STORAGE_KEYS.BAG, JSON.stringify(bag));
      updateNavBadges();
    },
    updateBagQty(productId, size, delta) {
      const bag = this.getBag();
      const item = bag.find((i) => i.id === productId && i.size === size);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        this.removeFromBag(productId, size);
        return;
      }
      localStorage.setItem(STORAGE_KEYS.BAG, JSON.stringify(bag));
      updateNavBadges();
    }
  };

  /* ---------- Toast ---------- */
  window.showToast = function (message) {
    let toast = document.getElementById('noire-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'noire-toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  };

  /* ---------- Badges ---------- */
  function updateNavBadges() {
    const wishCount = window.NoireStore.getWishlist().length;
    const bagCount = window.NoireStore.getBag().reduce((sum, item) => sum + item.qty, 0);

    document.querySelectorAll('[data-wishlist-badge]').forEach((el) => {
      el.textContent = wishCount;
      el.setAttribute('data-count', wishCount);
    });

    document.querySelectorAll('[data-bag-badge]').forEach((el) => {
      el.textContent = bagCount;
      el.setAttribute('data-count', bagCount);
    });
  }

  /* ---------- Product Card Renderer ---------- */
  window.renderProductCard = function (product) {
    const isWished = window.NoireStore.isWishlisted(product.id);
    const swatchesHtml = product.colors
      .map((c) => `<span class="swatch" style="background-color:${c};"></span>`)
      .join('');

    return `
      <article class="product-card reveal-fade">
        <div class="product-card__media">
          <a href="product.html?id=${product.id}" aria-label="${product.name}">
            <img class="product-card__img" src="${product.image}" alt="${product.name}" loading="lazy" />
          </a>
          <button
            class="product-card__wishlist ${isWished ? 'is-active' : ''}"
            data-wishlist-btn="${product.id}"
            aria-label="Toggle wishlist for ${product.name}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
        <a href="product.html?id=${product.id}" class="product-card__info">
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__price">${window.formatINR(product.price)}</p>
          <div class="product-card__swatches">${swatchesHtml}</div>
        </a>
      </article>
    `;
  };

  /* ---------- Global Event Delegation ---------- */
  document.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('[data-wishlist-btn]');
    if (wishBtn) {
      e.preventDefault();
      const id = wishBtn.getAttribute('data-wishlist-btn');
      const added = window.NoireStore.toggleWishlist(id);
      wishBtn.classList.toggle('is-active', added);
      const svg = wishBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
      window.showToast(added ? 'Added to Wishlist' : 'Removed from Wishlist');
    }
  });

  /* ---------- Header Scroll Behaviour ---------- */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 48) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile Drawer ---------- */
  function initMobileDrawer() {
    const openBtn = document.querySelector('[data-drawer-open]');
    const closeBtn = document.querySelector('[data-drawer-close]');
    const drawer = document.getElementById('mobile-drawer');
    if (!openBtn || !drawer) return;

    const toggle = (open) => {
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('no-scroll', open);
    };

    openBtn.addEventListener('click', () => toggle(true));
    if (closeBtn) closeBtn.addEventListener('click', () => toggle(false));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)));
  }

  /* ---------- Search Overlay ---------- */
  function initSearchOverlay() {
    const openBtns = document.querySelectorAll('[data-search-open]');
    const closeBtn = document.querySelector('[data-search-close]');
    const overlay = document.getElementById('search-overlay');
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    if (!overlay || !input || !results) return;

    const setOpen = (open) => {
      overlay.classList.toggle('is-open', open);
      document.body.classList.toggle('no-scroll', open);
      if (open) setTimeout(() => input.focus(), 120);
    };

    openBtns.forEach((b) => b.addEventListener('click', () => setOpen(true)));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) setOpen(false);
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        results.innerHTML = '';
        return;
      }
      const matches = (window.NOIRE_PRODUCTS || []).filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
      if (!matches.length) {
        results.innerHTML = '<p style="color:rgba(255,255,255,0.6);">No pieces found matching your query.</p>';
        return;
      }
      results.innerHTML = matches
        .slice(0, 8)
        .map(
          (p) => `
        <a href="product.html?id=${p.id}" style="display:block;">
          <div style="aspect-ratio:3/4;overflow:hidden;margin-bottom:0.65rem;background:#1a1a1a;">
            <img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <p style="font-size:0.82rem;color:#fff;">${p.name}</p>
          <p style="font-size:0.76rem;color:rgba(255,255,255,0.6);">${window.formatINR(p.price)}</p>
        </a>
      `
        )
        .join('');
    });
  }

  /* ---------- Newsletter Validation ---------- */
  function initNewsletter() {
    const form = document.getElementById('newsletter-form');
    const input = document.getElementById('newsletter-email');
    const msg = document.getElementById('newsletter-msg');
    if (!form || !input || !msg) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      if (!valid) {
        msg.textContent = 'Please enter a valid email address.';
        msg.style.color = '#e57373';
        return;
      }
      msg.textContent = 'Welcome to NOIRÉ MEN. You are subscribed to private releases.';
      msg.style.color = '#EAE5DC';
      input.value = '';
    });
  }

  /* ---------- Page Loader ---------- */
  function initPageLoader() {
    const loader = document.getElementById('page-loader');
    if (!loader) return;
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('is-hidden'), 280);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPageLoader();
    initHeader();
    initMobileDrawer();
    initSearchOverlay();
    initNewsletter();
    updateNavBadges();
  });
})();
