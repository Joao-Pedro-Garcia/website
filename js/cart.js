/* =========================================================
   PIZZARIA DOM FORNELLI — cart.js
   Carrinho lateral: estado, persistência, animação de "voo",
   resumo de valores e envio do pedido pelo WhatsApp
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, formatBRL, store, env, toast, escapeHTML, menu, waLink, thumbOf } = PP;

  const KEY = "domfornelli:cart";
  const byId = Object.fromEntries(menu.map((p) => [p.id, p]));
  let items = store.get(KEY, []).filter((it) => byId[it.id]);

  const el = {
    root: document.documentElement,
    drawer: $(".cart"),
    list: $("[data-cart-items]"),
    subtotal: $("[data-subtotal]"),
    total: $("[data-total]"),
    countLabel: $("[data-cart-count-label]"),
  };
  let lastFocus = null;

  const count = () => items.reduce((n, it) => n + it.qty, 0);
  const subtotal = () => items.reduce((s, it) => s + (byId[it.id].price || 0) * it.qty, 0);
  const hasAskItems = () => items.some((it) => byId[it.id].price == null);
  const lineTotal = (p, qty) => (p.price != null ? formatBRL(p.price * qty) : "preço a consultar");

  /* Mensagem do pedido que vai pronta para o WhatsApp */
  function orderMessage() {
    const lines = items.map(({ id, qty }) => `• ${qty}x Pizza ${byId[id].name} — ${lineTotal(byId[id], qty)}`);
    return [
      "Olá, Dom Fornelli! 🍕 Quero pedir:",
      "",
      ...lines,
      "",
      `*Total dos itens: ${formatBRL(subtotal())}*${hasAskItems() ? " (+ sabores com preço a consultar)" : ""}`,
      "",
      "Entrega ou retirada: ",
      "Endereço: ",
      "Forma de pagamento: ",
    ].join("\n");
  }

  function save() { store.set(KEY, items); }

  function updateBadges(bump) {
    const n = count();
    $$("[data-cart-count]").forEach((b) => {
      b.textContent = n;
      b.toggleAttribute("data-zero", n === 0);
      if (bump) { b.classList.remove("is-bump"); void b.offsetWidth; b.classList.add("is-bump"); }
    });
    $(".fab--cart").classList.toggle("is-visible", n > 0);
    document.body.classList.toggle("has-cart", n > 0);
    const tip = $(".fab--wa .fab__tooltip");
    if (tip) tip.textContent = n > 0 ? `Enviar meu pedido (${n})` : "Peça pelo WhatsApp!";
  }

  function render() {
    const sub = subtotal();
    el.drawer.classList.toggle("is-empty", items.length === 0);
    el.countLabel.textContent = items.length ? `(${count()} ${count() === 1 ? "item" : "itens"})` : "";

    el.list.innerHTML = items.map(({ id, qty }) => {
      const p = byId[id];
      return `
        <li class="cart-item" data-id="${id}">
          <img class="cart-item__img" src="${thumbOf(p)}" alt="" width="64" height="64" loading="lazy" />
          <div>
            <div class="cart-item__name">Pizza ${escapeHTML(p.name)}</div>
            <div class="cart-item__unit">${p.price != null ? `${formatBRL(p.price)} cada` : "Preço a consultar no WhatsApp"}</div>
            <div class="qty" role="group" aria-label="Quantidade de ${escapeHTML(p.name)}">
              <button type="button" data-qty="-1" aria-label="Diminuir"><svg class="ico"><use href="#i-minus"/></svg></button>
              <output>${qty}</output>
              <button type="button" data-qty="1" aria-label="Aumentar"><svg class="ico"><use href="#i-plus"/></svg></button>
            </div>
          </div>
          <div class="cart-item__right">
            <span class="cart-item__price ${p.price != null ? "" : "is-ask"}">${p.price != null ? formatBRL(p.price * qty) : "A consultar"}</span>
            <button type="button" class="cart-item__remove" data-remove aria-label="Remover ${escapeHTML(p.name)}"><svg class="ico"><use href="#i-trash"/></svg></button>
          </div>
        </li>`;
    }).join("");

    el.subtotal.textContent = formatBRL(sub);
    const prev = el.total.textContent;
    el.total.textContent = formatBRL(sub);
    if (prev !== el.total.textContent) { el.total.classList.remove("is-bump"); void el.total.offsetWidth; el.total.classList.add("is-bump"); }
  }

  /* Animação: item voa do botão até o ícone do carrinho */
  function fly(fromEl, src) {
    if (env.reduced || !fromEl) return Promise.resolve();
    const target = $("#header").classList.contains("is-hidden") ? $(".fab--cart") : $(".btn--order");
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
    fly(sourceEl, thumbOf(p)).then(() => updateBadges(true));
    if (env.reduced) updateBadges(true);
    toast(`Pizza <b>${escapeHTML(p.name)}</b> adicionada! Envie pelo WhatsApp quando terminar.`);
  }

  function setQty(id, delta) {
    const it = items.find((x) => x.id === id);
    if (!it) return;
    it.qty += delta;
    if (it.qty <= 0) return drop(id);
    save(); render(); updateBadges(true);
  }

  function drop(id) {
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
    window.open(waLink(orderMessage()), "_blank", "noopener");
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", (e) => {
    // Com sabores escolhidos, qualquer botão de WhatsApp do site já leva o pedido escrito
    const wa = e.target.closest('a[href^="https://wa.me/"]');
    if (wa) {
      if (!wa.dataset.href) wa.dataset.href = wa.getAttribute("href");
      wa.href = items.length ? waLink(orderMessage()) : wa.dataset.href;
      return;
    }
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
      else if (e.target.closest("[data-remove]")) drop(row.dataset.id);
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
