window.NOVA = (() => {
  const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const API = window.NOVA_CONFIG?.API_BASE ||
    (isLocalHost ? "http://127.0.0.1:8000" : "");
  const CART_KEY = "nova_cart";
  const LEGACY_IDS = {
    "aurora-headphones":"1","pulse-earbuds":"2","nova-smartwatch":"3","stride-fitness-band":"4",
    "vertex-laptop":"5","orbit-mini-pc":"6","frame-smartphone":"7","pixel-pocket-phone":"8",
    "ember-coffee-maker":"9","breeze-air-purifier":"10","terra-backpack":"11","halo-desk-lamp":"12"
  };
  const getCart = () => {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY)) || {};
      let changed = false;
      Object.entries(LEGACY_IDS).forEach(([legacyId, numericId]) => {
        if (cart[legacyId]) {
          cart[numericId] = (cart[numericId] || 0) + cart[legacyId];
          delete cart[legacyId];
          changed = true;
        }
      });
      if (changed) saveCart(cart);
      return cart;
    }
    catch { return {}; }
  };
  const saveCart = cart => localStorage.setItem(CART_KEY, JSON.stringify(cart));
  const cartCount = () => Object.values(getCart()).reduce((sum, qty) => sum + qty, 0);
  const updateCount = () => document.querySelectorAll(".cart-count").forEach(el => el.textContent = cartCount());
  const add = id => {
    const cart = getCart(); cart[id] = (cart[id] || 0) + 1; saveCart(cart); updateCount();
  };
  const remove = id => { const cart = getCart(); delete cart[id]; saveCart(cart); updateCount(); };
  const setQty = (id, qty) => {
    const cart = getCart(); if (qty <= 0) delete cart[id]; else cart[id] = qty; saveCart(cart); updateCount();
  };
  const money = value => new Intl.NumberFormat("en-IN", {
    style:"currency",
    currency:"INR",
    maximumFractionDigits:0
  }).format(value);
  const api = async (path, options = {}) => {
    const response = await fetch(API + path, {headers:{"Content-Type":"application/json"}, ...options});
    if (!response.ok) {
      let detail = "Request failed";
      try { detail = (await response.json()).detail || detail; } catch {}
      throw new Error(typeof detail === "string" ? detail : "Request failed");
    }
    return response.json();
  };
  const productCard = p => `<article class="product-card">
    <a class="product-image" href="products.html?product=${encodeURIComponent(p.id)}"><img src="${p.image}" alt="${p.name}" loading="lazy"><span>${p.stock > 0 ? p.category : "Out of stock"}</span></a>
    <div class="product-body"><p class="product-category">${p.category}</p><h3>${p.name}</h3><p>${p.description}</p><div class="product-bottom"><strong>${money(p.price)}</strong><button class="add-btn" data-add="${p.id}" ${p.stock === 0 ? "disabled" : ""}>${p.stock === 0 ? "Unavailable" : "Add to cart"}</button></div></div>
  </article>`;
  const bindAddButtons = () => document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
    add(button.dataset.add); button.textContent = "Added ✓"; setTimeout(() => button.textContent = "Add to cart", 900);
  }));
  document.addEventListener("DOMContentLoaded", () => {
    updateCount();
    document.querySelectorAll(".nav-toggle").forEach(toggle => toggle.addEventListener("click", () => toggle.nextElementSibling.classList.toggle("open")));
    document.querySelectorAll("[data-open-chat]").forEach(button => button.addEventListener("click", () => document.dispatchEvent(new CustomEvent("nova-open-chat"))));
    if (document.body.dataset.page === "home") {
      const categoryGrid = document.getElementById("category-grid");
      const featuredGrid = document.getElementById("featured-grid");
      Promise.all([NOVA.api("/api/categories"), NOVA.api("/api/products")]).then(([categories, products]) => {
        categoryGrid.innerHTML = categories.map(category =>
          `<a class="category-card" href="products.html?category=${encodeURIComponent(category)}">${category}</a>`
        ).join("");
        featuredGrid.innerHTML = products.filter(product => product.featured).map(NOVA.productCard).join("");
        NOVA.bindAddButtons();
      }).catch(error => {
        categoryGrid.innerHTML = `<div class="error-state">${error.message}</div>`;
        featuredGrid.innerHTML = `<div class="error-state">${error.message}</div>`;
      });
    }
  });
  return {API, getCart, saveCart, cartCount, updateCount, add, remove, setQty, money, api, productCard, bindAddButtons};
})();
