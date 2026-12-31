(async () => {
  const grid = document.getElementById("product-grid");
  const categorySelect = document.getElementById("category-filter");
  const searchInput = document.getElementById("search");
  const count = document.getElementById("result-count");
  let all = [];
  const render = () => {
    const category = categorySelect.value;
    const query = searchInput.value.trim().toLowerCase();
    const filtered = all.filter(p =>
      (!category || p.category === category) &&
      (!query || `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(query))
    );
    count.textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
    grid.innerHTML = filtered.length ? filtered.map(NOVA.productCard).join("") : '<div class="empty-state"><h3>No products found</h3><p>Try another search or category.</p></div>';
    NOVA.bindAddButtons();
  };
  try {
    all = await NOVA.api("/api/products");
    const categories = await NOVA.api("/api/categories");
    categorySelect.insertAdjacentHTML("beforeend", categories.map(c => `<option>${c}</option>`).join(""));
    const params = new URLSearchParams(location.search);
    const requestedCategory = params.get("category");
    if (requestedCategory && categories.includes(requestedCategory)) {
      categorySelect.value = requestedCategory;
    }
    if (params.get("product")) {
      const productId = params.get("product");
      try {
        const item = await NOVA.api(`/api/products/${encodeURIComponent(productId)}`);
        grid.innerHTML = NOVA.productCard(item) + `<article class="detail-panel"><h2>${item.name}</h2><p><strong>Product ID:</strong> ${item.id}</p><p>${item.description}</p><h3>Specifications</h3>${Object.entries(item.specifications).map(([k,v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join("")}<p><strong>Availability:</strong> ${item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}</p></article>`;
      } catch {
        grid.innerHTML = '<div class="empty-state"><h3>Product not found</h3><a href="products.html">Return to products</a></div>';
      }
      NOVA.bindAddButtons();
    } else render();
  } catch (error) {
    grid.innerHTML = `<div class="error-state">${error.message}</div>`;
  }
  searchInput.addEventListener("input", render);
  categorySelect.addEventListener("change", render);
})();
