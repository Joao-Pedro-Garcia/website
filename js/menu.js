/* =========================================================
   PIZZA PRIME — menu.js
   Painel "Nossos Sabores", abas e cards do cardápio
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, formatBRL, env, escapeHTML, menu, featured } = PP;
  const byId = Object.fromEntries(menu.map((p) => [p.id, p]));

  /* Imagem com fallback: se a URL externa falhar, usa a imagem local
     ou a ilustração vetorial da categoria. */
  window.ppImgFallback = function (img) {
    const p = byId[img.dataset.id];
    if (!p || img.dataset.failed) return;
    img.dataset.failed = "1";
    img.src = PP.isIllustration(p.fallback) ? PP.illustration(p.fallback) : p.fallback;
    img.closest(".card__media")?.classList.add("is-fallback");
  };

  /* ---------- Sabores (hero) ---------- */
  function renderFlavors() {
    const list = $("[data-flavors]");
    if (!list) return;
    list.innerHTML = featured.map((id, i) => {
      const p = byId[id];
      return `
        <li class="flavor" style="--i:${i}">
          <span class="flavor__thumb"><img src="${p.fallback}" alt="Pizza de ${escapeHTML(p.name)}" width="58" height="58" loading="lazy" decoding="async" /></span>
          <span class="flavor__info">
            <span class="flavor__name">${escapeHTML(p.name)}</span>
            <span class="flavor__desc">${escapeHTML(p.short || p.desc)}</span>
            <span class="flavor__price">${formatBRL(p.price)}</span>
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
    const [int, cents] = p.price.toFixed(2).split(".");
    return `
      <article class="card is-entering" style="--i:${i}">
        <div class="card__media">
          ${badge}
          <img src="${p.img}" alt="${escapeHTML(p.name)}" loading="lazy" decoding="async" width="640" height="480" data-id="${p.id}" onerror="ppImgFallback(this)" />
        </div>
        <div class="card__body">
          <h3 class="card__title">${escapeHTML(p.name)}</h3>
          <p class="card__desc">${escapeHTML(p.desc)}</p>
          <div class="card__foot">
            <span class="card__price"><small>R$</small>${int}<small>,${cents}</small></span>
            <button class="btn btn--primary btn--sm card__add" type="button" data-add="${p.id}" aria-label="Adicionar ${escapeHTML(p.name)}">
              <svg class="ico ico-plus"><use href="#i-plus"/></svg><svg class="ico ico-check"><use href="#i-check"/></svg>
              <span class="btn__label">Adicionar</span>
            </button>
          </div>
        </div>
      </article>`;
  }

  const grid = $("[data-menu-grid]");
  let current = null;
  let busy = false;

  function showCategory(cat, animate = true) {
    if (cat === current || busy) return;
    current = cat;
    const items = menu.filter((p) => p.cat === cat);
    const paint = () => {
      grid.classList.remove("is-leaving");
      grid.innerHTML = items.map(cardHTML).join("");
      const cards = $$(".card", grid);
      cards.forEach((c) => PP.effects && PP.effects.bindTilt(c, 7));
      // revela os cards em sequência quando a grade estiver visível
      const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((c) => {
        c.classList.add("is-in");
        c.classList.remove("is-entering");
        setTimeout(() => { c.classList.remove("is-in"); }, 1400 + (parseInt(c.style.getPropertyValue("--i"), 10) || 0) * 80);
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

  let gridVisible = false, pendingReveal = null;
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
      btn.scrollIntoView({ behavior: env.reduced ? "auto" : "smooth", block: "nearest", inline: "center" });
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

  /* Feedback visual no botão "Adicionar" / "+" */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".card__add, .flavor__add");
    if (!btn) return;
    const cls = btn.classList.contains("card__add") ? "is-success" : "is-added";
    btn.classList.add(cls);
    const label = btn.querySelector(".btn__label");
    if (label) label.textContent = "Adicionado!";
    if (btn.classList.contains("flavor__add")) btn.innerHTML = '<svg class="ico"><use href="#i-check"/></svg>';
    clearTimeout(btn._t);
    btn._t = setTimeout(() => {
      btn.classList.remove(cls);
      if (label) label.textContent = "Adicionar";
      if (btn.classList.contains("flavor__add")) btn.innerHTML = '<svg class="ico"><use href="#i-plus"/></svg>';
    }, 1600);
  });

  PP.menuUI = {
    init() {
      renderFlavors();
      initTabs();
      showCategory("pizzas", false);
    },
  };
})();
