/* =========================================================
   app.js — Shared logic loaded on EVERY page
   - Fetch API / async-await: loads product data once, caches it
   - LocalStorage: persists the shopping cart between visits
   - DOM manipulation + event handling: header, nav, cart drawer
   ========================================================= */

const DATA_URL =
  "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/public/data.json";

const ASSETS_BASE =
  "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src";

const CART_KEY = "audiophile_cart";

/* ---------------------------------------------------------
   1. DATA LAYER — Fetch API + async/await
   Caches the result in sessionStorage so we don't re-fetch
   on every page (each HTML page is a separate load).
--------------------------------------------------------- */
async function getProducts() {
  const cached = sessionStorage.getItem("audiophile_products");
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      /* fall through to network fetch if cache is corrupt */
    }
  }

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Network response was not ok (status ${response.status})`);
    }
    const data = await response.json();
    sessionStorage.setItem("audiophile_products", JSON.stringify(data));
    return data;
  } catch (err) {
    console.error("Failed to fetch product data:", err);
    return [];
  }
}

/* Resolve an image object {mobile, tablet, desktop} to one URL,
   falling back to a generated placeholder if assets aren't reachable. */
function resolveImage(imgObj, fallbackText) {
  if (!imgObj) return placeholderImg(fallbackText);
  const path = imgObj.desktop || imgObj.tablet || imgObj.mobile;
  if (!path) return placeholderImg(fallbackText);
  if (path.startsWith("./") || path.startsWith("/assets")) {
    return ASSETS_BASE + path.replace(/^\./, "");
  }
  return path;
}

function placeholderImg(text) {
  const label = encodeURIComponent(text || "Audiophile");
  return `https://placehold.co/600x600/1d1d1d/d87d4a?text=${label}`;
}

/* Swap any broken <img> for the placeholder automatically */
function attachImageFallback(imgEl, label) {
  imgEl.addEventListener(
    "error",
    () => {
      imgEl.src = placeholderImg(label);
    },
    { once: true }
  );
}

/* ---------------------------------------------------------
   2. CART STATE — LocalStorage (Web Storage)
--------------------------------------------------------- */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

function addToCart(product, qty) {
  const cart = getCart();
  const existing = cart.find((item) => item.slug === product.slug);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: resolveImage(product.image, product.name),
      qty: qty,
    });
  }

  saveCart(cart);
  showToast(`${product.name} added to cart`);
}

function updateCartQty(slug, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.slug === slug);
  if (!item) return;

  item.qty += delta;
  const filtered = item.qty <= 0 ? cart.filter((i) => i.slug !== slug) : cart;
  saveCart(filtered);
}

function clearCart() {
  saveCart([]);
}

function cartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function formatPrice(num) {
  return "$ " + num.toLocaleString("en-US");
}

/* ---------------------------------------------------------
   3. TOAST — small DOM-manipulation feedback element
--------------------------------------------------------- */
let toastTimer = null;
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------------------------------------------------------
   4. CART DRAWER RENDERING — DOM manipulation
--------------------------------------------------------- */
function renderCart() {
  const countEls = document.querySelectorAll(".cart-count");
  countEls.forEach((el) => (el.textContent = cartCount()));

  const itemsContainer = document.querySelector(".cart-items");
  const emptyMsg = document.querySelector(".cart-empty");
  const totalAmountEl = document.querySelector(".total-amount");
  const headerCountEl = document.querySelector(".cart-drawer-count");

  if (!itemsContainer) return; // cart drawer not on this page yet

  const cart = getCart();

  if (headerCountEl) headerCountEl.textContent = `Cart (${cartCount()})`;
  if (totalAmountEl) totalAmountEl.textContent = formatPrice(cartTotal());

  itemsContainer.innerHTML = "";

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.classList.remove("hidden");
    itemsContainer.classList.add("hidden");
    return;
  }

  if (emptyMsg) emptyMsg.classList.add("hidden");
  itemsContainer.classList.remove("hidden");

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-item-left">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
        </div>
      </div>
      <div class="cart-item-qty-controls">
        <button type="button" data-action="decrease" data-slug="${item.slug}" aria-label="Decrease quantity">−</button>
        <span>${item.qty}</span>
        <button type="button" data-action="increase" data-slug="${item.slug}" aria-label="Increase quantity">+</button>
      </div>
    `;
    itemsContainer.appendChild(row);
  });
}

/* Event delegation for the +/- buttons inside the cart drawer */
function bindCartItemEvents() {
  const itemsContainer = document.querySelector(".cart-items");
  if (!itemsContainer) return;

  itemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, slug } = btn.dataset;
    updateCartQty(slug, action === "increase" ? 1 : -1);
  });
}

/* ---------------------------------------------------------
   5. HEADER / NAV / CART DRAWER — Event handling
--------------------------------------------------------- */
function bindHeaderEvents() {
  const hamburger = document.querySelector(".hamburger-btn");
  const mobileNav = document.querySelector(".mobile-nav");
  const overlay = document.querySelector(".nav-overlay");
  const cartBtn = document.querySelector(".cart-btn");
  const cartDrawer = document.querySelector(".cart-drawer");
  const clearBtn = document.querySelector(".cart-clear-btn");

  if (hamburger && mobileNav && overlay) {
    hamburger.addEventListener("click", () => {
      mobileNav.classList.toggle("open");
      overlay.classList.toggle("open");
    });
    overlay.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      overlay.classList.remove("open");
      cartDrawer?.classList.remove("open");
    });
  }

  if (cartBtn && cartDrawer) {
    cartBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cartDrawer.classList.toggle("open");
    });

    document.addEventListener("click", (e) => {
      if (!cartDrawer.contains(e.target) && e.target !== cartBtn && !cartBtn.contains(e.target)) {
        cartDrawer.classList.remove("open");
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", clearCart);
  }
}

/* Highlight the active nav link based on current page filename */
function highlightActiveNav() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a, .mobile-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current) {
      link.classList.add("active");
    }
  });
}

/* ---------------------------------------------------------
   6. DARK MODE
--------------------------------------------------------- */
const THEME_KEY = "audiophile_theme";

function loadTheme() {
  if (localStorage.getItem(THEME_KEY) === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem(THEME_KEY, "light");
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem(THEME_KEY, "dark");
  }
  updateThemeIcon();
}

function updateThemeIcon() {
  const btn = document.querySelector(".theme-toggle-btn");
  if (!btn) return;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  btn.innerHTML = isDark
    ? `<svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 4a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0V5a1 1 0 0 1 1-1zm0 13a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1zm9-5a1 1 0 0 1-1 1h-1a1 1 0 0 1 0-2h1a1 1 0 0 1 1 1zM4 12a1 1 0 0 1-1 1H2a1 1 0 0 1 0-2h1a1 1 0 0 1 1 1zm13.657-5.657a1 1 0 0 1 0 1.414l-.707.707a1 1 0 0 1-1.414-1.414l.707-.707a1 1 0 0 1 1.414 0zM7.05 16.95a1 1 0 0 1 0 1.414l-.707.707a1 1 0 0 1-1.414-1.414l.707-.707a1 1 0 0 1 1.414 0zm9.9 0a1 1 0 0 1 1.414 0l.707.707a1 1 0 0 1-1.414 1.414l-.707-.707a1 1 0 0 1 0-1.414zM5.636 7.757a1 1 0 0 1-1.414 0L3.515 7.05A1 1 0 0 1 4.929 5.636l.707.707a1 1 0 0 1 0 1.414zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
}

/* ---------------------------------------------------------
   7. SEARCH
--------------------------------------------------------- */
async function bindSearch() {
  const searchBtn = document.querySelector(".search-btn");
  const searchPanel = document.querySelector(".search-panel");
  const searchInput = document.querySelector(".search-input");
  const searchResults = document.querySelector(".search-results");

  if (!searchBtn || !searchPanel || !searchInput || !searchResults) return;

  let allProducts = [];

  searchBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    const opening = !searchPanel.classList.contains("open");
    searchPanel.classList.toggle("open");
    if (opening) {
      searchInput.focus();
      if (!allProducts.length) allProducts = await getProducts();
    }
  });

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    searchResults.innerHTML = "";
    if (!query) return;

    const matches = allProducts
      .filter((p) => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query))
      .slice(0, 5);

    if (!matches.length) {
      searchResults.innerHTML = `<li class="search-no-results">No products found</li>`;
      return;
    }

    matches.forEach((p) => {
      const li = document.createElement("li");
      li.innerHTML = `<a href="product.html?slug=${encodeURIComponent(p.slug)}">
        <span class="search-result-name">${p.name}</span>
        <span class="search-result-cat">${p.category}</span>
      </a>`;
      searchResults.appendChild(li);
    });
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchPanel.classList.remove("open");
      searchInput.value = "";
      searchResults.innerHTML = "";
    }
  });

  document.addEventListener("click", (e) => {
    if (!searchPanel.contains(e.target) && e.target !== searchBtn && !searchBtn.contains(e.target)) {
      searchPanel.classList.remove("open");
      searchInput.value = "";
      searchResults.innerHTML = "";
    }
  });
}

/* ---------------------------------------------------------
   8. WISHLIST — LocalStorage (second independent storage key)
--------------------------------------------------------- */
const WISHLIST_KEY = "audiophile_wishlist";

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveWishlist(list) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
}

function toggleWishlist(slug, name, image) {
  const list = getWishlist();
  const idx = list.findIndex((i) => i.slug === slug);
  if (idx > -1) {
    list.splice(idx, 1);
    showToast(`${name} removed from wishlist`);
  } else {
    list.push({ slug, name, image });
    showToast(`${name} added to wishlist`);
  }
  saveWishlist(list);
  return idx === -1; // true = just added
}

function isInWishlist(slug) {
  return getWishlist().some((i) => i.slug === slug);
}

function heartSVG(filled) {
  return filled
    ? `<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
}

/* ---------------------------------------------------------
   9. ORDERS
--------------------------------------------------------- */
const ORDERS_KEY = "audiophile_orders";

function saveOrder(order) {
  const orders = getOrders();
  orders.unshift(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function generateOrderNumber() {
  return "ORD-" + Date.now().toString(36).toUpperCase();
}

/* ---------------------------------------------------------
   10. INIT — runs on every page
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  bindHeaderEvents();
  bindCartItemEvents();
  highlightActiveNav();
  renderCart();
  updateThemeIcon();
  bindSearch();

  const themeBtn = document.querySelector(".theme-toggle-btn");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
});
