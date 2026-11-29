/* =========================================================
   PIZZA PRIME — cart.js
   Carrinho lateral: estado, persistência, animação de "voo",
   resumo de valores e finalização via WhatsApp
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, formatBRL, store, env, toast, escapeHTML, config, menu } = PP;

  const KEY = "pizzaprime:cart";
  const byId = Object.fromEntries(menu.map((p) => [p.id, p]));
  let items = store.get(KEY, []).filter((it) => byId[it.id]); // [{id, qty}]

  const el = {
    root: document.documentElement,
    drawer: $(".cart"),
    list: $("[data-cart-items]"),
    subtotal: $("[data-subtotal]"),
    delivery: $("[data-delivery]"),
    total: $("[data-total]"),
    free: $("[data-free-ship]"),
    countLabel: $("[data-cart-count-label]"),
  };
  let lastFocus = null;

  const count = () => items.reduce((n, it) => n + it.qty, 0);
  const subtotal = () => items.reduce((s, it) => s + byId[it.id].price * it.qty, 0);
  const deliveryFee = (sub) => (sub === 0 || sub >= config.freeDeliveryFrom ? 0 : config.deliveryFee);
  const imgFor = (p) => (PP.isIllustration(p.fallback) ? PP.illustration(p.fallback) : p.fallback);

  function save() { store.set(KEY, items); }

  function updateBadges(bump) {
    const n = count();
    $$("[data-cart-count]").forEach((b) => {
      b.textContent = n;
      b.toggleAttribute("data-zero", n === 0);
      if (bump) { b.classList.remove("is-bump"); void b.offsetWidth; b.classList.add("is-bump"); }
    });
    const fab = $(".fab--cart");
    if (fab) fab.classList.toggle("is-visible", n > 0);
    document.body.classList.toggle("has-cart", n > 0);
  }

  function render() {
    const sub = subtotal();
    const fee = deliveryFee(sub);
    el.drawer.classList.toggle("is-empty", items.length === 0);
    el.countLabel.textContent = items.length ? `(${count()} ${count() === 1 ? "item" : "itens"})` : "";

    el.list.innerHTML = items.map(({ id, qty }) => {
      const p = byId[id];
      const round = !PP.isIllustration(p.fallback);
      return `
        <li class="cart-item" data-id="${id}">
          <img class="cart-item__img ${round ? "is-round" : ""}" src="${imgFor(p)}" alt="" width="64" height="64" loading="lazy" />
          <div>
            <div class="cart-item__name">${escapeHTML(p.name)}</div>
            <div class="cart-item__unit">${formatBRL(p.price)} cada</div>
            <div class="qty" role="group" aria-label="Quantidade de ${escapeHTML(p.name)}">
              <button type="button" data-qty="-1" aria-label="Diminuir"><svg class="ico"><use href="#i-minus"/></svg></button>
              <output>${qty}</output>
              <button type="button" data-qty="1" aria-label="Aumentar"><svg class="ico"><use href="#i-plus"/></svg></button>
            </div>
          </div>
          <div class="cart-item__right">
            <span class="cart-item__price">${formatBRL(p.price * qty)}</span>
            <button type="button" class="cart-item__remove" data-remove aria-label="Remover ${escapeHTML(p.name)}"><svg class="ico"><use href="#i-trash"/></svg></button>
          </div>
        </li>`;
    }).join("");

    el.subtotal.textContent = formatBRL(sub);
    el.delivery.textContent = fee === 0 ? (sub ? "Grátis" : formatBRL(0)) : formatBRL(fee);
    const prevTotal = el.total.textContent;
    el.total.textContent = formatBRL(sub + fee);
    if (prevTotal !== el.total.textContent) { el.total.classList.remove("is-bump"); void el.total.offsetWidth; el.total.classList.add("is-bump"); }

    const missing = Math.max(config.freeDeliveryFrom - sub, 0);
    el.free.querySelector("p").innerHTML = missing > 0
      ? `Faltam <b>${formatBRL(missing)}</b> para ganhar <b>entrega grátis</b>`
      : `Parabéns! Você ganhou <b>entrega grátis</b> 🎉`;
    el.free.style.setProperty("--p", `${Math.min((sub / config.freeDeliveryFrom) * 100, 100)}%`);
    el.free.querySelector("i").style.width = `${Math.min((sub / config.freeDeliveryFrom) * 100, 100)}%`;
  }

  /* Animação: item voa do botão até o ícone do carrinho */
  function fly(fromEl, src) {
    if (env.reduced || !fromEl) return Promise.resolve();
    const header = $("#header");
    const target = header.classList.contains("is-hidden") ? $(".fab--cart") : $(".btn--order");
    const from = fromEl.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const img = document.createElement("img");
    img.className = "fly";
    img.src = src;
    img.alt = "";
    const sx = from.left + from.width / 2 - 35, sy = from.top + from.height / 2 - 35;
    const ex = to.left + to.width / 2 - 35, ey = to.top + to.height / 2 - 35;
    img.style.left = `${sx}px`; img.style.top = `${sy}px`;
    document.body.appendChild(img);
    const midX = (sx + ex) / 2, midY = Math.min(sy, ey) - 140;
    const anim = img.animate([
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${midX - sx}px, ${midY - sy}px) scale(1.15) rotate(180deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${ex - sx}px, ${ey - sy}px) scale(.2) rotate(360deg)`, opacity: 0.6 },
    ], { duration: 850, easing: "cubic-bezier(.5,0,.3,1)" });
    return anim.finished.then(() => {
      img.remove();
      target.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 450, easing: "cubic-bezier(.34,1.56,.64,1)" });
    }).catch(() => img.remove());
  }

  function add(id, sourceEl) {
    const p = byId[id];
    if (!p) return;
    const found = items.find((it) => it.id === id);
    if (found) found.qty += 1; else items.push({ id, qty: 1 });
    save();
    render();
    $(".fab--cart").classList.add("is-visible");
    document.body.classList.add("has-cart");
    const imgSrc = sourceEl?.closest(".card, .flavor")?.querySelector("img")?.currentSrc || imgFor(p);
    fly(sourceEl, imgSrc).then(() => updateBadges(true));
    if (env.reduced) updateBadges(true);
    toast(`<b>${escapeHTML(p.name)}</b> adicionada ao pedido!`);
  }

  function setQty(id, delta) {
    const it = items.find((x) => x.id === id);
    if (!it) return;
    it.qty += delta;
    if (it.qty <= 0) return remove(id);
    save(); render(); updateBadges(true);
  }

  function remove(id) {
    const li = el.list.querySelector(`[data-id="${CSS.escape(id)}"]`);
    const done = () => { items = items.filter((x) => x.id !== id); save(); render(); updateBadges(false); };
    if (li && !env.reduced) { li.classList.add("is-removing"); li.addEventListener("animationend", done, { once: true }); }
    else done();
  }

  function open() {
    lastFocus = document.activeElement;
    el.root.classList.add("cart-open");
    document.body.classList.add("is-locked");
    el.drawer.setAttribute("aria-hidden", "false");
    setTimeout(() => el.drawer.focus(), 50);
  }
  function close() {
    el.root.classList.remove("cart-open");
    document.body.classList.remove("is-locked");
    el.drawer.setAttribute("aria-hidden", "true");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function checkout() {
    if (!items.length) return;
    const sub = subtotal(), fee = deliveryFee(sub);
    const lines = items.map(({ id, qty }) => `• ${qty}x ${byId[id].name} — ${formatBRL(byId[id].price * qty)}`);
    const msg = [
      "Olá, Pizza Prime! 🍕 Quero fazer um pedido:",
      "",
      ...lines,
      "",
      `Subtotal: ${formatBRL(sub)}`,
      `Entrega: ${fee ? formatBRL(fee) : "Grátis"}`,
      `*Total: ${formatBRL(sub + fee)}*`,
    ].join("\n");
    window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) { e.preventDefault(); add(addBtn.dataset.add, addBtn); return; }
    if (e.target.closest("[data-open-cart]")) { e.preventDefault(); open(); return; }
    if (e.target.closest("[data-close-cart]")) { close(); return; }
    if (e.target.closest("[data-checkout]")) { checkout(); return; }
    if (e.target.closest("[data-clear-cart]")) { items = []; save(); render(); updateBadges(false); return; }
    const row = e.target.closest(".cart-item");
    if (row) {
      const q = e.target.closest("[data-qty]");
      if (q) setQty(row.dataset.id, parseInt(q.dataset.qty, 10));
      else if (e.target.closest("[data-remove]")) remove(row.dataset.id);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.root.classList.contains("cart-open")) close();
    if (e.key === "Tab" && el.root.classList.contains("cart-open")) { // foco preso no carrinho
      const f = $$("button, a[href], input", el.drawer).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  render();
  updateBadges(false);

  PP.cart = { add, open, close, count };
})();
