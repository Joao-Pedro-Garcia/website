/* =========================================================
   PIZZARIA DOM FORNELLI — effects.js
   Split text, revelação no scroll, parallax (mouse + scroll),
   tilt, botões magnéticos, ripple, brasas em canvas, contadores
   ========================================================= */
(function () {
  "use strict";
  const PP = window.PizzaPrime;
  const { $, $$, env, clamp, lerp } = PP;

  /* ---------------- Split text ---------------- */
  function splitText(el) {
    if (el.dataset.splitDone) return;
    const mode = el.dataset.split; // "chars" | "words"
    let i = 0;
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());

    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = "word";
            w.setAttribute("aria-hidden", "true");
            if (mode === "chars") {
              Array.from(part).forEach((ch) => {
                const c = document.createElement("span");
                c.className = "char";
                c.textContent = ch;
                c.style.setProperty("--i", i++);
                w.appendChild(c);
              });
            } else {
              w.textContent = part;
              w.style.setProperty("--i", i++);
            }
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    walk(el);
    el.dataset.splitDone = "1";
  }

  /* ---------------- Revelação no scroll ---------------- */
  /* Ao terminar a entrada, remove as classes de revelação para que
     hovers/transforms próprios dos componentes voltem a funcionar. */
  function finish(el) {
    el.classList.add("is-visible");
    if (!el.hasAttribute("data-split")) el.classList.remove("reveal", "reveal-group", "is-visible");
  }

  function initReveal() {
    $$("[data-split]").forEach(splitText);
    $$(".reveal-group").forEach((g) => Array.from(g.children).forEach((c, i) => c.style.setProperty("--i", i)));

    const targets = $$(".reveal, .reveal-group, [data-split]");
    if (env.reduced || !("IntersectionObserver" in window)) {
      targets.forEach(finish);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("is-visible");
        io.unobserve(el);
        setTimeout(() => finish(el), 2000);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((t) => io.observe(t));
  }

  /* ---------------- Ripple em botões ---------------- */
  function initRipple() {
    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".btn, .flavor__add, .tabs__btn, .fab, .icon-btn");
      if (!btn || env.reduced) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`;
      if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
      btn.style.overflow = "hidden";
      btn.appendChild(s);
      s.addEventListener("animationend", () => s.remove(), { once: true });
    }, { passive: true });
  }

  /* ---------------- Botões magnéticos ---------------- */
  function initMagnetic() {
    if (!env.finePointer || env.reduced) return;
    $$(".btn--magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.setProperty("--mx-btn", `${x * 12}px`);
        btn.style.setProperty("--my-btn", `${y * 10}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--mx-btn", "0px");
        btn.style.setProperty("--my-btn", "0px");
      });
    });
  }

  /* ---------------- Tilt 3D (cards e mídia) ---------------- */
  function bindTilt(el, max = 6) {
    if (!env.finePointer || env.reduced) return;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", `${(px - 0.5) * max}deg`);
      el.style.setProperty("--rx", `${(0.5 - py) * max}deg`);
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------------- Parallax do hero (mouse + scroll) ---------------- */
  function initHeroParallax() {
    const hero = $("[data-hero]");
    if (!hero || env.reduced) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, visible = true, raf = 0, t0 = performance.now();
    let pointerActive = false;

    if (env.finePointer) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        pointerActive = true;
        hero.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
        hero.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
      });
      hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; pointerActive = false; });
    }

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      hero.classList.toggle("is-offscreen", !visible);
      if (visible && !raf) raf = requestAnimationFrame(tick);
    }).observe(hero);

    function tick(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (!pointerActive) { // deriva suave automática (toque / sem mouse)
        const t = (now - t0) / 1000;
        tx = Math.sin(t * 0.5) * 0.35;
        ty = Math.cos(t * 0.4) * 0.25;
      }
      cx = lerp(cx, tx, 0.06);
      cy = lerp(cy, ty, 0.06);
      hero.style.setProperty("--mx", cx.toFixed(4));
      hero.style.setProperty("--my", cy.toFixed(4));
      hero.style.setProperty("--scroll", Math.min(window.scrollY, 1200).toFixed(1));
      raf = requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(tick); });
    raf = requestAnimationFrame(tick);
  }

  /* ---------------- Parallax por scroll ([data-speed]) ---------------- */
  function initScrollParallax() {
    if (env.reduced) return;
    const items = $$("[data-speed]");
    if (!items.length) return;
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      items.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const center = r.top + r.height / 2 - vh / 2;
        el.style.setProperty("--py", `${(center * parseFloat(el.dataset.speed)).toFixed(1)}px`);
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Parallax por mouse em um container (promo) */
  function initMouseContainers() {
    if (!env.finePointer || env.reduced) return;
    $$("[data-parallax-mouse]").forEach((el) => {
      const host = el.closest("article, section") || el;
      host.addEventListener("pointermove", (e) => {
        const r = host.getBoundingClientRect();
        el.style.setProperty("--pmx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--pmy", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      host.addEventListener("pointerleave", () => { el.style.setProperty("--pmx", 0); el.style.setProperty("--pmy", 0); });
    });
  }

  /* ---------------- Partículas (brasas) em canvas ---------------- */
  function particles(canvas, opts) {
    if (!canvas || env.reduced) return;
    const ctx = canvas.getContext("2d");
    const host = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, env.lite ? 1 : 1.5);
    let w = 0, h = 0, list = [], visible = false, raf = 0, last = 0;

    const spawn = (initial) => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: Math.random() * opts.size + 0.6,
      vy: -(Math.random() * opts.speed + 0.25),
      vx: (Math.random() - 0.5) * 0.4,
      life: 0,
      max: 200 + Math.random() * 300,
      hue: opts.hue + Math.random() * 25,
      wob: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const r = host.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(clamp((w * h) / opts.density, 12, opts.max) * (env.lite ? 0.45 : 1));
      list = Array.from({ length: count }, () => spawn(true));
    };

    const draw = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min((now - last) / 16.67, 3); last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        p.life += dt;
        p.wob += 0.03 * dt;
        p.x += (p.vx + Math.sin(p.wob) * 0.25) * dt;
        p.y += p.vy * dt;
        const a = Math.sin((p.life / p.max) * Math.PI);
        if (p.life > p.max || p.y < -20) { list[i] = spawn(false); continue; }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `hsla(${p.hue}, 100%, 70%, ${a})`);
        g.addColorStop(0.4, `hsla(${p.hue - 10}, 100%, 50%, ${a * 0.45})`);
        g.addColorStop(1, `hsla(${p.hue - 15}, 100%, 40%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(host);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) start(); });
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
    resize();
  }

  /* ---------------- Contadores ---------------- */
  function initCounters() {
    const els = $$("[data-count]");
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || "0", 10);
      const suffix = el.dataset.suffix || "";
      if (env.reduced) { el.textContent = target.toFixed(dec).replace(".", ",") + suffix; return; }
      const dur = 1800, t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = (target * eased).toFixed(dec).replace(".", ",") + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }

  /* Pausa animações CSS de seções fora da tela */
  function initOffscreenPause() {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting)), { rootMargin: "100px" });
    $$(".promo, .marquee, .about__media").forEach((el) => io.observe(el));
  }

  PP.effects = {
    splitText,
    bindTilt,
    reveal: initReveal,
    init() {
      if (env.lite) document.documentElement.classList.add("lite");
      initRipple();
      initMagnetic();
      initHeroParallax();
      initScrollParallax();
      initMouseContainers();
      initCounters();
      initOffscreenPause();
      $$("[data-tilt]").forEach((el) => bindTilt(el, 8));
      particles($(".hero__embers"), { size: 1.6, speed: 1.1, hue: 18, density: 9000, max: 140 });
      particles($(".promo__sparks"), { size: 1.2, speed: 0.8, hue: 25, density: 7000, max: 70 });
    },
  };
})();
