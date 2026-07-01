/* =========================================================
   product.js — runs only on product.html
   Reads slug from URL, fetches data, renders product detail,
   gallery, "in the box" list, and handles add-to-cart.
   ========================================================= */

let currentQty = 1;
let currentProduct = null;

function getSlugFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("slug");
}

function renderBreadcrumb(product) {
  const ol = document.querySelector(".breadcrumb-nav .breadcrumb");
  if (!ol) return;
  const cat = product.category.charAt(0).toUpperCase() + product.category.slice(1);
  ol.innerHTML = `
    <li><a href="index.html">Home</a></li>
    <li><a href="category.html?cat=${encodeURIComponent(product.category)}">${cat}</a></li>
    <li aria-current="page">${product.name}</li>
  `;
}

async function renderProductPage() {
  const slug = getSlugFromUrl();
  const detailSection = document.querySelector(".product-detail");
  if (!detailSection) return;

  const products = await getProducts();
  currentProduct = products.find((p) => p.slug === slug) || products[0];

  if (!currentProduct) {
    detailSection.innerHTML = `<p>Product not found.</p>`;
    return;
  }

  document.title = `${currentProduct.name} | Audiophile`;
  renderBreadcrumb(currentProduct);

  // --- Main detail block ---
  const imgUrl = resolveImage(currentProduct.image, currentProduct.name);
  const inWish = isInWishlist(currentProduct.slug);
  detailSection.innerHTML = `
    <div class="product-img-wrap">
      <img src="${imgUrl}" alt="${currentProduct.name}">
    </div>
    <div class="product-detail-info">
      ${currentProduct.new ? '<span class="new-badge">New Product</span>' : ""}
      <h1>${currentProduct.name}</h1>
      <p>${currentProduct.description || ""}</p>
      <div class="price">${formatPrice(currentProduct.price)}</div>
      <div class="product-detail-actions">
        <div class="qty-cart-row" style="flex:1;">
          <div class="qty-selector">
            <button type="button" id="qty-decrease" aria-label="Decrease quantity">−</button>
            <span id="qty-value">1</span>
            <button type="button" id="qty-increase" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="btn btn-primary" id="add-to-cart-btn">Add to Cart</button>
        </div>
        <button type="button" class="wishlist-btn ${inWish ? "in-wishlist" : ""}" id="wishlist-btn" aria-label="${inWish ? "Remove from wishlist" : "Add to wishlist"}">
          ${heartSVG(inWish)}
        </button>
      </div>
    </div>
  `;
  attachImageFallback(detailSection.querySelector(".product-img-wrap img"), currentProduct.name);

  const wishBtn = document.getElementById("wishlist-btn");
  if (wishBtn) {
    wishBtn.addEventListener("click", function () {
      const added = toggleWishlist(currentProduct.slug, currentProduct.name, imgUrl);
      this.classList.toggle("in-wishlist", added);
      this.setAttribute("aria-label", added ? "Remove from wishlist" : "Add to wishlist");
      this.innerHTML = heartSVG(added);
    });
  }

  // --- Features ---
  const featuresEl = document.querySelector(".product-features p");
  if (featuresEl) featuresEl.textContent = currentProduct.features || "";

  // --- Includes ---
  const includesList = document.querySelector(".includes-list");
  if (includesList) {
    includesList.innerHTML = "";
    (currentProduct.includes || []).forEach((inc) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="qty">${inc.quantity}x</span> <span>${inc.item}</span>`;
      includesList.appendChild(li);
    });
  }

  // --- Gallery ---
  const gallery = currentProduct.gallery;
  if (gallery) {
    setGalleryImg(".gallery-img-1 img", gallery.first, currentProduct.name);
    setGalleryImg(".gallery-img-2 img", gallery.second, currentProduct.name);
    setGalleryImg(".gallery-img-3 img", gallery.third, currentProduct.name);
  }

  // --- Related products ("others") ---
  const relatedGrid = document.querySelector(".related-grid");
  if (relatedGrid && currentProduct.others) {
    relatedGrid.innerHTML = "";
    currentProduct.others.forEach((other) => {
      const card = document.createElement("div");
      card.className = "related-card";
      const otherImg = resolveImage(other.image, other.name);
      card.innerHTML = `
        <div class="product-img-wrap product-img-wrap--sm">
          <img src="${otherImg}" alt="${other.name}">
        </div>
        <h4>${other.name}</h4>
        <a href="product.html?slug=${encodeURIComponent(other.slug)}" class="btn btn-primary">See Product</a>
      `;
      attachImageFallback(card.querySelector(".product-img-wrap img"), other.name);
      relatedGrid.appendChild(card);
    });
  }

  bindProductEvents();

  const PRODUCT_ABOUT_IMGS = {
    headphones: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/shared/desktop/image-best-gear.jpg",
    speakers: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/product-zx9-speaker/desktop/image-product.jpg",
    earphones: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/home/desktop/image-earphones-yx1.jpg",
  };
  const aboutImg = document.querySelector(".about-img");
  if (aboutImg && PRODUCT_ABOUT_IMGS[currentProduct.category]) {
    aboutImg.src = PRODUCT_ABOUT_IMGS[currentProduct.category];
  }
}

function setGalleryImg(selector, imgObj, label) {
  const el = document.querySelector(selector);
  if (!el || !imgObj) return;
  el.src = resolveImage(imgObj, label);
  attachImageFallback(el, label);
}

function bindProductEvents() {
  const decreaseBtn = document.getElementById("qty-decrease");
  const increaseBtn = document.getElementById("qty-increase");
  const qtyValueEl = document.getElementById("qty-value");
  const addBtn = document.getElementById("add-to-cart-btn");

  currentQty = 1;

  decreaseBtn.addEventListener("click", () => {
    if (currentQty > 1) {
      currentQty--;
      qtyValueEl.textContent = currentQty;
    }
  });

  increaseBtn.addEventListener("click", () => {
    currentQty++;
    qtyValueEl.textContent = currentQty;
  });

  addBtn.addEventListener("click", () => {
    addToCart(currentProduct, currentQty);
    currentQty = 1;
    qtyValueEl.textContent = currentQty;
  });
}

document.addEventListener("DOMContentLoaded", renderProductPage);
