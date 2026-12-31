(async () => {
  const layout = document.getElementById("cart-layout");
  const cart = NOVA.getCart();
  const ids = Object.keys(cart);
  if (!ids.length) {
    layout.innerHTML = '<div class="empty-state"><h2>Your cart is empty</h2><p>Explore the collection and add something you love.</p><a class="btn primary" href="products.html">Browse products</a></div>';
    return;
  }
  try {
    const products = await NOVA.api("/api/products");
    const selected = products.filter(p => cart[p.id]);
    let subtotal = 0;
    const rows = selected.map(p => {
      const qty = cart[p.id]; subtotal += p.price * qty;
      return `<article class="cart-item"><img src="${p.image}" alt="${p.name}"><div><p>${p.category}</p><h3>${p.name}</h3><strong>${NOVA.money(p.price)}</strong></div><div class="qty-control"><button data-dec="${p.id}">−</button><span>${qty}</span><button data-inc="${p.id}">+</button></div><button class="remove-btn" data-remove="${p.id}">Remove</button></article>`;
    }).join("");
    layout.innerHTML = `<div class="cart-items">${rows}</div><aside class="summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>${NOVA.money(subtotal)}</strong></div><div><span>Shipping</span><strong>Calculated later</strong></div><hr><div class="summary-total"><span>Total</span><strong>${NOVA.money(subtotal)}</strong></div><p>Demo checkout only. No payment will be processed.</p><button class="btn primary" disabled>Checkout unavailable</button></aside>`;
    document.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => { NOVA.setQty(b.dataset.inc, cart[b.dataset.inc] + 1); location.reload(); }));
    document.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => { NOVA.setQty(b.dataset.dec, cart[b.dataset.dec] - 1); location.reload(); }));
    document.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => { NOVA.remove(b.dataset.remove); location.reload(); }));
  } catch (error) {
    layout.innerHTML = `<div class="error-state">${error.message}</div>`;
  }
})();
