(() => {
  const root = document.getElementById("chat-root");
  root.innerHTML = `<button class="chat-fab" aria-label="Open Nova AI">✦</button><aside class="chat-panel" aria-label="Nova AI shopping assistant"><div class="chat-head"><div><strong>Nova AI</strong><span>Catalogue shopping assistant</span></div><button class="chat-close" aria-label="Close">×</button></div><div class="chat-messages"><div class="chat-bubble assistant">Hi! Ask me for recommendations, comparisons, availability, or products within your budget.</div></div><form class="chat-form"><input maxlength="1000" placeholder="Ask Nova..." aria-label="Message"><button>Send</button></form></aside>`;
  const panel = root.querySelector(".chat-panel"), fab = root.querySelector(".chat-fab"), close = root.querySelector(".chat-close");
  const messages = root.querySelector(".chat-messages"), form = root.querySelector(".chat-form"), input = form.querySelector("input");
  let history = [];
  const open = () => { panel.classList.add("open"); fab.classList.add("hidden"); input.focus(); };
  const closePanel = () => { panel.classList.remove("open"); fab.classList.remove("hidden"); };
  fab.addEventListener("click", open); close.addEventListener("click", closePanel);
  document.addEventListener("nova-open-chat", open);
  const add = (text, role) => { const el = document.createElement("div"); el.className = `chat-bubble ${role}`; el.textContent = text; messages.appendChild(el); messages.scrollTop = messages.scrollHeight; };
  form.addEventListener("submit", async event => {
    event.preventDefault(); const message = input.value.trim(); if (!message) return;
    add(message, "user"); input.value = ""; add("Thinking...", "assistant loading");
    const loading = messages.lastElementChild;
    try {
      const response = await NOVA.api("/api/ai/chat", {method:"POST", body:JSON.stringify({message, history})});
      loading.remove(); add(response.message, "assistant");
      if (response.products?.length) {
        const links = response.products.map(p => `<a href="products.html?product=${encodeURIComponent(p.id)}">ID ${p.id}: ${p.name} — ${NOVA.money(p.price)}</a>`).join("");
        const el = document.createElement("div"); el.className = "chat-bubble assistant product-links"; el.innerHTML = links; messages.appendChild(el);
      }
      history.push({role:"user",content:message},{role:"assistant",content:response.message});
      history = history.slice(-6);
    } catch (error) {
      loading.remove(); add(error.message || "AI service unavailable.", "assistant error");
    }
  });
})();
