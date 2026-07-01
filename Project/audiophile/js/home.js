/* =========================================================
   home.js — runs only on index.html
   Demonstrates: Fetch API, async/await, DOM manipulation
   ========================================================= */

const CATEGORY_META = {
  headphones: { label: "Headphones", icon: "🎧" },
  speakers: { label: "Speakers", icon: "🔊" },
  earphones: { label: "Earphones", icon: "🎵" },
};

async function renderCategoryCards() {
  const grid = document.querySelector(".category-grid");
  if (!grid) return;

  grid.innerHTML = `
    <div class="skeleton"></div>
    <div class="skeleton"></div>
    <div class="skeleton"></div>
  `;

  const products = await getProducts();

  if (!products.length) {
    grid.innerHTML = `<p class="text-center">Could not load categories right now. Please refresh.</p>`;
    return;
  }

  // Build a unique list of categories present in the fetched data
  const categories = [...new Set(products.map((p) => p.category))];

  grid.innerHTML = "";

  categories.forEach((cat) => {
    const meta = CATEGORY_META[cat] || { label: cat, icon: "🎧" };
    const sample = products.find((p) => p.category === cat);
    const imgUrl = resolveImage(sample?.categoryImage, meta.label);

    const card = document.createElement("a");
    card.href = `category.html?cat=${encodeURIComponent(cat)}`;
    card.className = "category-card";
    card.innerHTML = `
      <img src="${imgUrl}" alt="${meta.label}">
      <h4>${meta.label}</h4>
      <span class="category-link">
        Shop
        <svg width="8" height="12" viewBox="0 0 8 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1L6 6L1 11" stroke="#D87D4A" stroke-width="2"/>
        </svg>
      </span>
    `;
    attachImageFallback(card.querySelector("img"), meta.label);
    grid.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", renderCategoryCards);
