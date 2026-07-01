/* =========================================================
   category.js — runs only on category.html
   Reads category from the URL query string, fetches matching
   products, and builds the page with DOM manipulation.
   ========================================================= */

const CATEGORY_HERO_IMGS = {
  headphones: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/home/desktop/image-hero.jpg",
  speakers: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/product-zx9-speaker/desktop/image-product.jpg",
  earphones: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/home/desktop/image-earphones-yx1.jpg",
};

const CATEGORY_ABOUT_IMGS = {
  headphones: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/shared/desktop/image-best-gear.jpg",
  speakers: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/product-zx9-speaker/desktop/image-product.jpg",
  earphones: "https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/src/assets/home/desktop/image-earphones-yx1.jpg",
};

function getCategoryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("cat") || "headphones";
}

function renderBreadcrumb(category) {
  const ol = document.querySelector(".breadcrumb-nav .breadcrumb");
  if (!ol) return;
  const label = category.charAt(0).toUpperCase() + category.slice(1);
  ol.innerHTML = `
    <li><a href="index.html">Home</a></li>
    <li aria-current="page">${label}</li>
  `;
}

async function renderCategoryPage() {
  const category = getCategoryFromUrl();
  const titleEl = document.querySelector(".category-title");
  const container = document.querySelector(".category-products");

  const label = category.charAt(0).toUpperCase() + category.slice(1);

  if (titleEl) {
    titleEl.textContent = label;
  }
  document.title = `${label} | Audiophile`;
  renderBreadcrumb(category);

  const heroImg = document.querySelector(".category-hero-img");
  if (heroImg && CATEGORY_HERO_IMGS[category]) {
    heroImg.src = CATEGORY_HERO_IMGS[category];
    heroImg.alt = label;
    heroImg.removeAttribute("aria-hidden");
    heroImg.style.display = "";
  }

  const aboutImg = document.querySelector(".about-img");
  if (aboutImg && CATEGORY_ABOUT_IMGS[category]) {
    aboutImg.src = CATEGORY_ABOUT_IMGS[category];
  }

  if (!container) return;
  container.innerHTML = `<div class="skeleton"></div>`;

  const products = await getProducts();
  const filtered = products.filter((p) => p.category === category);

  container.innerHTML = "";

  if (!filtered.length) {
    container.innerHTML = `<p class="text-center">No products found in this category.</p>`;
    return;
  }

  filtered.forEach((product) => {
    const row = document.createElement("div");
    row.className = "product-row";

    const imgUrl = resolveImage(product.image, product.name);
    const inWish = isInWishlist(product.slug);

    row.innerHTML = `
      <div class="product-img-wrap">
        <img src="${imgUrl}" alt="${product.name}">
      </div>
      <div class="product-row-text">
        ${product.new ? '<span class="new-badge">New Product</span>' : ""}
        <h2>${product.name}</h2>
        <p>${truncate(product.description, 180)}</p>
        <div class="product-row-actions">
          <a href="product.html?slug=${encodeURIComponent(product.slug)}" class="btn btn-primary">See Product</a>
          <button type="button" class="wishlist-btn ${inWish ? "in-wishlist" : ""}" data-slug="${product.slug}" aria-label="${inWish ? "Remove from wishlist" : "Add to wishlist"}">
            ${heartSVG(inWish)}
          </button>
        </div>
      </div>
    `;
    attachImageFallback(row.querySelector(".product-img-wrap img"), product.name);

    row.querySelector(".wishlist-btn").addEventListener("click", function () {
      const added = toggleWishlist(product.slug, product.name, imgUrl);
      this.classList.toggle("in-wishlist", added);
      this.setAttribute("aria-label", added ? "Remove from wishlist" : "Add to wishlist");
      this.innerHTML = heartSVG(added);
    });

    container.appendChild(row);
  });
}

function truncate(str, max) {
  if (!str) return "";
  return str.length > max ? str.slice(0, max).trim() + "…" : str;
}

document.addEventListener("DOMContentLoaded", renderCategoryPage);
