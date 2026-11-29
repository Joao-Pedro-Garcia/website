/* =========================================================
   PIZZA PRIME — main.js
   Inicialização: preloader, header, navegação, scrollspy,
   avaliações, newsletter, contagem regressiva, flutuantes
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, env, escapeHTML, reviews, config } = PP;

  /* ---------- Header: estado ao rolar + esconder ao descer ---------- */
  function initHeader() {
    const header = $("#header");
    const toTop = $("[data-to-top]");
    let lastY = window.scrollY, ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 30);
      const navOpen = $("#nav").classList.contains("is-open");
      header.classList.toggle("is-hidden", !navOpen && y > 700 && y > lastY + 4);
      if (y < lastY - 4 || y < 700) header.classList.remove("is-hidden");
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      toTop.style.setProperty("--progress", max > 0 ? (y / max).toFixed(3) : 0);
      toTop.classList.toggle("is-visible", y > 600);
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: env.reduced ? "auto" : "smooth" }));
  }

  /* ---------- Menu mobile (hamburger) ---------- */
  function initNav() {
    const nav = $("#nav");
    const burger = $(".burger");
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      document.body.classList.toggle("is-locked", open);
    };
    burger.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth > 1024 && nav.classList.contains("is-open")) setOpen(false); });
  }

  /* ---------- Scrollspy ---------- */
  function initScrollSpy() {
    const links = $$(".nav__link");
    const map = new Map(links.map((l) => [l.getAttribute("href").slice(1), l]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.remove("is-active"));
        map.get(e.target.id)?.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Avaliações (marquee em duas linhas) ---------- */
  function initReviews() {
    const colors = ["linear-gradient(135deg,#ff3b22,#a80f05)", "linear-gradient(135deg,#f7b733,#d9771c)", "linear-gradient(135deg,#ff7a1a,#b3160b)", "linear-gradient(135deg,#c2410c,#7c2d12)"];
    const card = (r, i) => {
      const initials = r.name.split(" ").map((n) => n[0]).join("").slice(0, 2);
      return `
        <article class="review">
          <div class="review__head">
            <span class="review__avatar" style="--av:${colors[i % colors.length]}">${escapeHTML(initials)}</span>
            <div><div class="review__name">${escapeHTML(r.name)}</div><div class="review__meta">${escapeHTML(r.meta)}</div></div>
          </div>
          <div class="review__stars" aria-label="5 de 5 estrelas">${'<svg class="ico"><use href="#i-star-fill"/></svg>'.repeat(5)}</div>
          <p>“${escapeHTML(r.text)}”</p>
        </article>`;
    };
    const half = Math.ceil(reviews.length / 2);
    const rows = [reviews.slice(0, half), reviews.slice(half)];
    $$("[data-reviews] .marquee__row").forEach((row, idx) => {
      const html = rows[idx].map((r, i) => card(r, i + idx)).join("");
      // conteúdo duplicado para loop contínuo (oculto para leitores de tela)
      row.innerHTML = `<div style="display:contents">${html}</div><div style="display:contents" aria-hidden="true">${html}</div>`;
    });
  }

  /* ---------- Newsletter ---------- */
  function initNewsletter() {
    const form = $("[data-newsletter]");
    if (!form) return;
    const box = form.closest(".newsletter");
    const input = form.querySelector("input");
    const msg = form.querySelector(".newsletter__msg");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      if (!ok) {
        msg.textContent = "Digite um e-mail válido, por favor.";
        form.classList.remove("is-error"); void form.offsetWidth; form.classList.add("is-error");
        input.focus();
        return;
      }
      msg.textContent = "";
      form.classList.add("is-loading");
      // Simula envio. Integre aqui seu serviço de e-mail (fetch para sua API).
      setTimeout(() => {
        form.classList.remove("is-loading");
        box.classList.add("is-done");
        PP.store.set("pizzaprime:newsletter", input.value.trim());
        PP.toast("Inscrição confirmada! Cupom <b>PRIME10</b> enviado.");
      }, 900);
    });
    input.addEventListener("input", () => { msg.textContent = ""; form.classList.remove("is-error"); });
  }

  /* ---------- Contagem regressiva da promoção (até 23:59 de hoje) ---------- */
  function initCountdown() {
    const box = $("[data-countdown]");
    if (!box) return;
    const h = $("[data-h]", box), m = $("[data-m]", box), s = $("[data-s]", box);
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const now = new Date();
      const end = new Date(now); end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end - now);
      h.textContent = pad(Math.floor(diff / 3.6e6));
      m.textContent = pad(Math.floor((diff % 3.6e6) / 6e4));
      s.textContent = pad(Math.floor((diff % 6e4) / 1000));
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Aberto / fechado agora ---------- */
  function initOpenStatus() {
    const el = $("[data-open-status]");
    if (!el) return;
    const now = new Date();
    const range = config.hours[now.getDay()];
    const hour = now.getHours() + now.getMinutes() / 60;
    const open = range && hour >= range[0] && hour < range[1];
    el.textContent = open ? "Aberto agora" : "Fechado agora · abrimos às 18h";
    el.classList.add(open ? "is-open" : "is-closed");
  }

  /* ---------- Dica do WhatsApp ---------- */
  function initWaHint() {
    const fab = $(".fab--wa");
    if (!fab) return;
    setTimeout(() => { fab.classList.add("is-hinting"); setTimeout(() => fab.classList.remove("is-hinting"), 3500); }, 6000);
  }

  /* ---------- Preloader ---------- */
  function finishLoading() {
    document.documentElement.classList.add("is-loaded");
    document.body.classList.remove("is-loading");
    // pequena espera para a cortina abrir antes das animações de entrada
    setTimeout(() => {
      document.body.classList.add("is-ready");
      PP.effects.reveal();
    }, env.reduced ? 0 : 350);
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("[data-year]").textContent = new Date().getFullYear();
    PP.menuUI.init();
    initReviews();
    PP.effects.init();
    initHeader();
    initNav();
    initScrollSpy();
    initNewsletter();
    initCountdown();
    initOpenStatus();
    initWaHint();

    const heroImg = $(".pizza__img");
    let done = false;
    const go = () => { if (!done) { done = true; finishLoading(); } };
    if (heroImg.complete) setTimeout(go, 500);
    else { heroImg.addEventListener("load", () => setTimeout(go, 300), { once: true }); heroImg.addEventListener("error", go, { once: true }); }
    setTimeout(go, 2500); // nunca segura o usuário por mais de 2,5s
  });
})();
