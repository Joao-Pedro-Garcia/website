/* =========================================================
   PIZZARIA DOM FORNELLI — utils.js
   Helpers compartilhados
   ========================================================= */
(function () {
  "use strict";
  const PP = (window.PizzaPrime = window.PizzaPrime || {});

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const formatBRL = (v) => money.format(v);

  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const conn = navigator.connection || {};
  const lite = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || conn.saveData === true || /2g/.test(conn.effectiveType || "");

  const env = {
    get reduced() { return mqReduce.matches; },
    get finePointer() { return mqFine.matches; },
    lite,
  };

  /* localStorage seguro (modo privado, bloqueios etc.) */
  const store = {
    get(key, def) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignora */ } },
  };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Imagem de um item do cardápio (logo quando ainda não há foto) */
  const LOGO = "assets/img/logo-dom-fornelli.webp";
  const imgOf = (p) => p.img || LOGO;
  const thumbOf = (p) => p.thumb || p.img || LOGO;

  /* Link do WhatsApp com mensagem pronta */
  const waLink = (text) => `https://wa.me/${(window.PizzaPrime.config || {}).whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

  /* Toasts */
  function toast(html, ms = 2600) {
    const stack = $(".toast-stack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span class="toast__icon"><svg class="ico"><use href="#i-check"/></svg></span><span>${html}</span>`;
    stack.appendChild(el);
    while (stack.children.length > 3) stack.firstElementChild.remove();
    setTimeout(() => { el.classList.add("is-out"); el.addEventListener("animationend", () => el.remove(), { once: true }); }, ms);
  }

  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  Object.assign(PP, { $, $$, formatBRL, env, store, clamp, lerp, imgOf, thumbOf, waLink, LOGO, toast, escapeHTML });
})();
