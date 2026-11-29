/* =========================================================
   PIZZA PRIME — utils.js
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

  /* Ilustrações vetoriais de fallback (bebidas/sobremesas) */
  const svgUri = (s) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  const illos = {
    drink: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 200'><defs><linearGradient id='a' x1='0' x2='1'><stop offset='0' stop-color='#2a0603'/><stop offset='.35' stop-color='#6b170a'/><stop offset='1' stop-color='#1a0402'/></linearGradient><linearGradient id='b' x1='0' x2='1'><stop offset='0' stop-color='#9a0e07'/><stop offset='.5' stop-color='#ff2e1f'/><stop offset='1' stop-color='#8a0b05'/></linearGradient></defs><rect x='48' y='6' width='24' height='14' rx='3' fill='#e3170a'/><path d='M50 20h20v12c0 10 22 18 22 40v108c0 8-6 14-14 14H42c-8 0-14-6-14-14V72c0-22 22-30 22-40Z' fill='url(#a)'/><rect x='28' y='92' width='64' height='48' fill='url(#b)'/><text x='60' y='122' text-anchor='middle' font-family='cursive' font-size='18' fill='#fff'>Prime</text><path d='M38 50c-4 10-4 120 0 132' stroke='#fff' stroke-opacity='.35' stroke-width='5' fill='none'/></svg>`,
    juice: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 180'><defs><linearGradient id='j' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffd36b'/><stop offset='1' stop-color='#ff7a1a'/></linearGradient></defs><path d='M26 30h68l-8 140H34Z' fill='#ffffff' fill-opacity='.12' stroke='#fff' stroke-opacity='.4' stroke-width='2'/><path d='M30 60h60l-6 106H36Z' fill='url(#j)'/><circle cx='92' cy='32' r='18' fill='#ff9d2e' stroke='#ffd36b' stroke-width='3'/><path d='M74 32h36M92 14v36M80 20l24 24M104 20 80 44' stroke='#ffd36b' stroke-width='1.5'/><rect x='62' y='4' width='5' height='90' rx='2' fill='#e3170a' transform='rotate(12 64 50)'/></svg>`,
    beer: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 180'><defs><linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffcf5a'/><stop offset='1' stop-color='#c46a0a'/></linearGradient></defs><path d='M24 40h62v120a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10Z' fill='url(#c)'/><path d='M86 62h12a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10H86' fill='none' stroke='#fff' stroke-opacity='.5' stroke-width='7'/><path d='M20 44c0-14 10-22 22-18 6-10 22-10 28 0 12-4 22 4 20 18Z' fill='#fff6e6'/><g fill='#fff' fill-opacity='.6'><circle cx='40' cy='120' r='2'/><circle cx='60' cy='140' r='2.5'/><circle cx='52' cy='96' r='1.6'/><circle cx='70' cy='110' r='1.8'/></g></svg>`,
    water: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 200'><path d='M50 8h20v14c0 8 18 14 18 34v124c0 6-5 12-12 12H44c-7 0-12-6-12-12V56c0-20 18-26 18-34Z' fill='#7fd3ff' fill-opacity='.25' stroke='#bfe9ff' stroke-opacity='.7' stroke-width='2'/><rect x='48' y='2' width='24' height='10' rx='3' fill='#2aa8ff'/><rect x='32' y='96' width='56' height='40' fill='#2aa8ff' fill-opacity='.8'/><text x='60' y='121' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='12' fill='#fff'>ÁGUA</text></svg>`,
    dessert: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 140'><ellipse cx='80' cy='120' rx='70' ry='14' fill='#fff' fill-opacity='.15'/><path d='M30 112c0-40 20-70 50-70s50 30 50 70Z' fill='#4a1f0e'/><path d='M30 80c10 6 20-4 30 4s20-6 30 2 20-6 40 0v-8c-10-30-30-42-50-42S38 48 30 80Z' fill='#2a0f06'/><path d='M40 70c6 10 4 20 0 26M70 64c4 12 2 22-2 30M104 70c4 10 2 18-2 24' stroke='#6b2a10' stroke-width='5' stroke-linecap='round' fill='none'/><circle cx='80' cy='36' r='12' fill='#e3170a'/><path d='M80 24c-2-8 4-12 10-10' stroke='#2f8a1f' stroke-width='3' fill='none' stroke-linecap='round'/><circle cx='56' cy='52' r='3' fill='#fff' fill-opacity='.5'/></svg>`,
  };
  const illustration = (key) => svgUri(illos[key] || illos.dessert);
  const isIllustration = (f) => !!illos[f];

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

  Object.assign(PP, { $, $$, formatBRL, env, store, clamp, lerp, illustration, isIllustration, toast, escapeHTML });
})();
