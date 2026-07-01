/* =========================================================
   cart.js — runs only on cart.html
   Renders the full cart, validates the checkout form,
   stores orders in localStorage, and shows the confirmation modal.
   ========================================================= */

/* ---------------------------------------------------------
   BACKGROUND BLUR — product images from cart
--------------------------------------------------------- */
const BG_SVG = `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" fill="currentColor" width="100%" height="100%"><path d="M100 8C51 8 11 48 11 97v23c0 13 11 24 24 24h17c7 0 13-6 13-13v-31c0-7-6-13-13-13H35c-2 0-4 1-6 1C31 53 62 26 100 26s69 27 71 62c-2 0-4-1-6-1h-17c-7 0-13 6-13 13v31c0 7 6 13 13 13h17c13 0 24-11 24-24V97C189 48 149 8 100 8z"/></svg>`;

function renderBgBlur() {
  const container = document.querySelector('.cart-bg-blur');
  if (!container) return;

  const cart = getCart();
  container.innerHTML = '';

  [1, 2, 3, 4].forEach((pos, i) => {
    const span = document.createElement('span');
    span.className = `cart-bg-phone cart-bg-phone--${pos}`;

    if (cart.length > 0) {
      const item = cart[i % cart.length];
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = '';
      span.appendChild(img);
    } else {
      span.innerHTML = BG_SVG;
    }

    container.appendChild(span);
  });
}

/* ---------------------------------------------------------
   RENDER FULL CART
--------------------------------------------------------- */
function renderFullCart() {
  const cart = getCart();
  const listEl = document.getElementById("full-cart-list");
  const emptyEl = document.getElementById("full-cart-empty");
  const cartMainEl = document.getElementById("cart-main");
  const checkoutEl = document.getElementById("checkout-section");
  const totalEl = document.getElementById("full-cart-total");

  if (!listEl) return;
  listEl.innerHTML = "";
  renderBgBlur();

  if (cart.length === 0) {
    emptyEl.style.display = "block";
    cartMainEl.style.display = "none";
    checkoutEl.style.display = "none";
    return;
  }

  emptyEl.style.display = "none";
  cartMainEl.style.display = "block";
  checkoutEl.style.display = "block";
  totalEl.textContent = formatPrice(cartTotal());

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;gap:1rem;border-bottom:1px solid #f0f0f0;padding-bottom:1.5rem;";
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:1rem;">
        <img src="${item.image}" alt="${item.name}" style="width:64px;height:64px;border-radius:8px;object-fit:cover;background:#f1f1f1;">
        <div>
          <div style="font-weight:700;">${item.name}</div>
          <div style="color:#4c4c4c;font-size:0.9rem;">${formatPrice(item.price)}</div>
        </div>
      </div>
      <div class="cart-item-qty-controls">
        <button type="button" data-action="decrease" data-slug="${item.slug}" aria-label="Decrease quantity">−</button>
        <span>${item.qty}</span>
        <button type="button" data-action="increase" data-slug="${item.slug}" aria-label="Increase quantity">+</button>
      </div>
    `;
    listEl.appendChild(row);
  });
}

/* ---------------------------------------------------------
   CHECKOUT FORM VALIDATION
--------------------------------------------------------- */
const coRules = {
  "co-name": { fn: (v) => v.length >= 2, msg: "Please enter at least 2 characters." },
  "co-email": { fn: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: "Please enter a valid email address." },
  "co-phone": { fn: (v) => v.replace(/[\s\-\+\(\)]/g, "").length >= 7, msg: "Please enter a valid phone number." },
  "co-address": { fn: (v) => v.length >= 5, msg: "Please enter a full address." },
  "co-city": { fn: (v) => v.length >= 2, msg: "Please enter a city." },
  "co-zip": { fn: (v) => v.length >= 3, msg: "Please enter a ZIP / postal code." },
  "co-country": { fn: (v) => v.length >= 2, msg: "Please enter a country." },
};

function validateField(id) {
  const input = document.getElementById(id);
  if (!input || input.closest(".hidden")) return true;
  const rule = coRules[id];
  if (!rule) return true;
  const group = input.closest(".form-group");
  const errorEl = group && group.querySelector(".error-message");
  const valid = rule.fn(input.value.trim());
  if (group) group.classList.toggle("has-error", !valid);
  if (errorEl) errorEl.textContent = valid ? "" : rule.msg;
  return valid;
}

function validateAll() {
  const baseFields = ["co-name", "co-email", "co-phone", "co-address", "co-city", "co-zip", "co-country"];
  const results = baseFields.map(validateField);
  return results.every(Boolean);
}

/* ---------------------------------------------------------
   ORDER CONFIRMATION MODAL
--------------------------------------------------------- */
function showOrderModal(order) {
  const overlay = document.getElementById("order-modal");
  const numEl = document.getElementById("order-modal-number");
  const itemsList = document.getElementById("order-modal-items");
  const totalEl = document.getElementById("order-modal-total");

  if (numEl) numEl.textContent = order.number;
  if (totalEl) totalEl.textContent = formatPrice(order.total);

  if (itemsList) {
    itemsList.innerHTML = "";
    order.items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "order-item-row";
      li.innerHTML = `
        <div class="order-item-left">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <div class="order-item-name">${item.name}</div>
            <div class="order-item-price">${formatPrice(item.price)}</div>
          </div>
        </div>
        <div class="order-item-qty">x${item.qty}</div>
      `;
      itemsList.appendChild(li);
    });
  }

  if (overlay) {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
}

/* ---------------------------------------------------------
   PAYMENT METHOD TOGGLE
--------------------------------------------------------- */
function bindPaymentToggle() {
  const radios = document.querySelectorAll('input[name="payment"]');
  const walletInfo = document.getElementById("digital-wallet-info");
  const cashInfo = document.getElementById("cash-info");

  radios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (radio.value === "cash") {
        walletInfo && walletInfo.classList.add("hidden");
        cashInfo && cashInfo.classList.remove("hidden");
      } else {
        walletInfo && walletInfo.classList.remove("hidden");
        cashInfo && cashInfo.classList.add("hidden");
      }
    });
  });
}

/* ---------------------------------------------------------
   BIND ALL EVENTS
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  renderBgBlur();
  renderFullCart();
  bindPaymentToggle();

  const listEl = document.getElementById("full-cart-list");
  if (listEl) {
    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      updateCartQty(btn.dataset.slug, btn.dataset.action === "increase" ? 1 : -1);
      renderFullCart();
    });
  }

  const clearBtn = document.getElementById("full-clear-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      clearCart();
      renderFullCart();
    });
  }

  const form = document.getElementById("checkout-form");
  if (form) {
    Object.keys(coRules).forEach((id) => {
      const input = document.getElementById(id);
      if (input) input.addEventListener("blur", () => validateField(id));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateAll()) return;

      const cart = getCart();
      const order = {
        number: generateOrderNumber(),
        items: cart,
        total: cartTotal(),
        date: new Date().toISOString(),
      };

      saveOrder(order);
      clearCart();
      renderFullCart();
      showOrderModal(order);
    });
  }
});
