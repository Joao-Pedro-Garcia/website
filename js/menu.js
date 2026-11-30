/* =========================================================
   PIZZARIA DOM FORNELLI — menu.js
   Painel "Nossos Sabores", abas, cards do cardápio e
   cards da Black Friday encerrada
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, formatBRL, env, escapeHTML, menu, featured, imgOf, thumbOf } = PP;
  const byId = Object.fromEntries(menu.map((p) => [p.id, p]));

  const priceHTML = (v) => {
    const [int, cents] = v.toFixed(2).split(".");
    return `<small>R$</small>${int}<small>,${cents}</small>`;
  };

  /* ---------- Sabores (hero) ---------- */
  function renderFlavors() {
    const list = $("[data-flavors]");
    if (!list) return;
    list.innerHTML = featured.map((id, i) => {
      const p = byId[id];
      return `
        <li class="flavor" style="--i:${i}">
          <span class="flavor__thumb"><img src="${thumbOf(p)}" alt="Pizza de ${escapeHTML(p.name)}" width="58" height="58" loading="lazy" decoding="async" /></span>
          <span class="flavor__info">
            <span class="flavor__name">${escapeHTML(p.name)}</span>
            <span class="flavor__desc">${escapeHTML(p.desc)}</span>
            <span class="flavor__price">${p.price != null ? formatBRL(p.price) : "Consulte"}</span>
          </span>
          <button class="flavor__add" type="button" data-add="${id}" aria-label="Adicionar ${escapeHTML(p.name)} ao pedido">
            <svg class="ico"><use href="#i-plus"/></svg>
          </button>
        </li>`;
    }).join("");
  }

  /* ---------- Cards ---------- */
  function cardHTML(p, i) {
    const badge = p.badge ? `<span class="card__badge ${p.gold ? "card__badge--gold" : ""}">${escapeHTML(p.badge)}</span>` : "";
    const hasPrice = p.price != null;
    const action = hasPrice
      ? `<button class="btn btn--primary btn--sm card__add" type="button" data-add="${p.id}" aria-label="Adicionar ${escapeHTML(p.name)}">
           <svg class="ico ico-plus"><use href="#i-plus"/></svg><svg class="ico ico-check"><use href="#i-check"/></svg>
           <span class="btn__label">Adicionar</span>
         </button>`
      : `<button class="btn btn--ghost btn--sm card__ask" type="button" data-add="${p.id}" aria-label="Consultar preço de ${escapeHTML(p.name)} no WhatsApp">
           <svg class="ico"><use href="#i-whatsapp"/></svg><span class="btn__label">Consultar</span>
         </button>`;
    return `
      <article class="card is-entering" style="--i:${i}">
        <div class="card__media ${p.img ? "" : "is-placeholder"}">
          ${badge}
          <img src="${imgOf(p)}" alt="${p.img ? "Pizza " + escapeHTML(p.name) : ""}" loading="lazy" decoding="async" width="640" height="420" />
          ${p.img ? "" : '<span class="card__soon">Foto em breve</span>'}
        </div>
        <div class="card__body">
          <h3 class="card__title">${escapeHTML(p.name)}</h3>
          <p class="card__desc">${escapeHTML(p.desc)}</p>
          <div class="card__foot">
            <span class="card__price ${hasPrice ? "" : "card__price--ask"}">${hasPrice ? priceHTML(p.price) : "Preço no WhatsApp"}</span>
            ${action}
          </div>
        </div>
      </article>`;
  }

  const grid = $("[data-menu-grid]");
  let current = null;
  let busy = false;
  let gridVisible = false, pendingReveal = null;

  function showCategory(cat, animate = true) {
    if (cat === current || busy) return;
    current = cat;
    const items = menu.filter((p) => cat === "todas" || p.cat === cat);
    const paint = () => {
      grid.classList.remove("is-leaving");
      grid.innerHTML = items.map(cardHTML).join("");
      const cards = $$(".card", grid);
      cards.forEach((c) => PP.effects && PP.effects.bindTilt(c, 7));
      const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((c) => {
        c.classList.add("is-in");
        c.classList.remove("is-entering");
        setTimeout(() => c.classList.remove("is-in"), 1400 + (parseInt(c.style.getPropertyValue("--i"), 10) || 0) * 80);
      })));
      if (env.reduced) cards.forEach((c) => c.classList.remove("is-entering"));
      else if (gridVisible) reveal();
      else pendingReveal = reveal;
      busy = false;
    };
    if (animate && grid.children.length && !env.reduced) {
      busy = true;
      grid.classList.add("is-leaving");
      setTimeout(paint, 380);
    } else paint();
  }

  if (grid) {
    new IntersectionObserver(([e]) => {
      gridVisible = e.isIntersecting;
      if (gridVisible && pendingReveal) { pendingReveal(); pendingReveal = null; }
    }, { threshold: 0.08 }).observe(grid);
  }

  /* ---------- Abas com indicador deslizante ---------- */
  function initTabs() {
    const tabs = $(".tabs");
    if (!tabs) return;
    const indicator = $(".tabs__indicator", tabs);
    const btns = $$(".tabs__btn", tabs);
    const move = (btn) => {
      indicator.style.setProperty("--x", `${btn.offsetLeft}px`);
      indicator.style.setProperty("--w", `${btn.offsetWidth}px`);
    };
    btns.forEach((btn) => btn.addEventListener("click", () => {
      btns.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", b === btn); });
      move(btn);
      showCategory(btn.dataset.cat);
    }));
    tabs.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const i = btns.findIndex((b) => b.classList.contains("is-active"));
      const next = btns[(i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length];
      next.focus(); next.click();
    });
    const sync = () => move($(".tabs__btn.is-active", tabs));
    window.addEventListener("resize", sync);
    document.fonts && document.fonts.ready.then(sync);
    sync();
  }

  /* ---------- Black Friday (encerrada) ---------- */
  function renderPastOffers() {
    const box = $("[data-past-offers]");
    if (!box) return;
    box.innerHTML = menu.filter((p) => p.blackFriday).map((p) => `
      <article class="past-offer">
        <div class="past-offer__media"><img src="${imgOf(p)}" alt="Pizza ${escapeHTML(p.name)}" loading="lazy" decoding="async" width="640" height="420" /><span class="past-offer__tag">Encerrada</span></div>
        <div class="past-offer__body">
          <h4>${escapeHTML(p.name)}</h4>
          <p><s>${formatBRL(p.price)}</s> <b>${formatBRL(p.blackFriday)}</b></p>
        </div>
      </article>`).join("");
  }

  /* Feedback visual no botão "Adicionar" / "+" (só itens com preço) */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".card__add, .flavor__add");
    if (!btn || byId[btn.dataset.add]?.price == null) return;
    const isCard = btn.classList.contains("card__add");
    const cls = isCard ? "is-success" : "is-added";
    btn.classList.add(cls);
    const label = btn.querySelector(".btn__label");
    if (label) label.textContent = "Adicionado!";
    if (!isCard) btn.innerHTML = '<svg class="ico"><use href="#i-check"/></svg>';
    clearTimeout(btn._t);
    btn._t = setTimeout(() => {
      btn.classList.remove(cls);
      if (label) label.textContent = "Adicionar";
      if (!isCard) btn.innerHTML = '<svg class="ico"><use href="#i-plus"/></svg>';
    }, 1600);
  });

  PP.menuUI = {
    init() {
      renderFlavors();
      renderPastOffers();
      initTabs();
      showCategory("todas", false);
    },
  };
})();
