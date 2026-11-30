/* =========================================================
   PIZZARIA DOM FORNELLI — main.js
   Inicialização: preloader, header, navegação, scrollspy,
   botões flutuantes
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, env } = PP;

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

  /* ---------- Aberto / fechado agora (horário de Araguaína, UTC-3) ---------- */
  function initOpenStatus() {
    const el = $("[data-open-status]");
    const hours = PP.config.hours;
    if (!el || !hours) return;
    const now = new Date(Date.now() - 3 * 3600 * 1000); // Araguaína não tem horário de verão
    const range = hours[now.getUTCDay()];
    const h = now.getUTCHours() + now.getUTCMinutes() / 60;
    const open = range && h >= range[0] && h < range[1];
    el.textContent = open ? "Aberto agora" : "Fechado agora";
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
    setTimeout(() => {
      document.body.classList.add("is-ready");
      PP.effects.reveal();
    }, env.reduced ? 0 : 350);
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("[data-year]").textContent = new Date().getFullYear();
    PP.menuUI.init();
    PP.effects.init();
    initHeader();
    initNav();
    initScrollSpy();
    initWaHint();
    initOpenStatus();

    const heroImg = $(".pizza__img");
    let done = false;
    const go = () => { if (!done) { done = true; finishLoading(); } };
    if (heroImg.complete) setTimeout(go, 500);
    else { heroImg.addEventListener("load", () => setTimeout(go, 300), { once: true }); heroImg.addEventListener("error", go, { once: true }); }
    setTimeout(go, 2500); // nunca segura o usuário por mais de 2,5s
  });
})();
