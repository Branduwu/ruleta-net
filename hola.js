(() => {
  "use strict";

  /***********************
   * Helpers
   ***********************/
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  function el(tag, attrs = {}, ...children) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") n.className = v;
      else if (k === "style" && v && typeof v === "object") Object.assign(n.style, v);
      else if (k.startsWith("on") && typeof v === "function") n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, "");
      else if (v !== false && v != null) n.setAttribute(k, String(v));
    }
    for (const c of children.flat()) {
      if (c == null) continue;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return n;
  }

  function mount() {
    /***********************
     * Styles
     ***********************/
    const css = `
:root{
  --bg:#ffffff;
  --text:#0f172a;
  --muted:#64748b;
  --line:#e6edf7;
  --card:#ffffff;
  --shadow: 0 18px 40px rgba(15,23,42,.08);
  --shadow2: 0 10px 22px rgba(15,23,42,.08);
  --blue:#0b5cff;
  --blue2:#2b8bff;
  --pill:#f1f6ff;
  --radius:22px;
  --radius2:34px;
  --wheelShadow: 0 24px 60px rgba(15,23,42,.14);
  --font: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "Apple Color Emoji","Segoe UI Emoji";
}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;font-family:var(--font);color:var(--text);background:var(--bg);}

.topbar{
  position:sticky;top:0;z-index:50;
  background: rgba(255,255,255,.92);
  backdrop-filter: blur(10px);
  border-bottom:1px solid var(--line);
}
.topbarInner{
  max-width:1200px;margin:0 auto;
  padding:14px 22px;
  display:flex;align-items:center;gap:14px;
}
.brand{
  display:flex;align-items:center;gap:10px;
  font-weight:900;letter-spacing:.2px;
  color:var(--blue);font-size:20px;
  user-select:none;
}
.brandDot{
  width:10px;height:10px;border-radius:999px;
  background:var(--blue);
  box-shadow:0 0 0 6px rgba(11,92,255,.12);
}
.nav{
  display:flex;gap:14px;align-items:center;
  font-weight:700;font-size:13px;
  flex:1;min-width:0;
}
.nav a{
  text-decoration:none;color:#0f172a;opacity:.86;
  padding:8px 10px;border-radius:999px;
}
.nav a:hover{background:#f5f8ff;opacity:1}
.navRight{display:flex;gap:10px;align-items:center;}

.btn{
  border:1px solid var(--line);
  background:#fff;color:#0f172a;
  border-radius:999px;
  padding:10px 14px;
  font-weight:800;font-size:13px;
  cursor:pointer;
  box-shadow:0 8px 20px rgba(15,23,42,.06);
  transition: transform .06s ease, box-shadow .2s ease, border-color .2s ease;
  user-select:none;
}
.btn:hover{border-color:#d7e3ff; box-shadow:0 10px 24px rgba(15,23,42,.08)}
.btn:active{transform: translateY(1px)}
.btn.primary{
  border-color: rgba(11,92,255,.25);
  background: linear-gradient(180deg, rgba(11,92,255,1), rgba(11,92,255,.9));
  color:#fff;
}
.btn.ghost{border-color:transparent;box-shadow:none;background:transparent;opacity:.86}
.btn.ghost:hover{background:#f5f8ff;border-color:var(--line);opacity:1}
.btn.small{padding:9px 12px;font-size:12px}

.wrap{max-width:1200px;margin:0 auto;padding:14px 22px 80px;}
.crumb{margin-top:12px;color:var(--muted);font-size:12px}
.crumb b{color:#0f172a}
.hero{padding:28px 0 18px;text-align:center}
.hero h1{
  margin:18px 0 8px;
  font-size:48px;line-height:1.04;
  letter-spacing:.2px;font-weight:1000;
}
.hero .blue{color:var(--blue)}
.hero p{
  margin:0 auto;max-width:760px;
  color:var(--muted);
  font-weight:600;line-height:1.45;font-size:15px;
}

.mainCard{
  margin:24px auto 0;
  max-width:980px;
  background:var(--card);
  border:1px solid var(--line);
  border-radius:var(--radius2);
  box-shadow: var(--shadow);
  padding:26px;
  display:grid;
  grid-template-columns: 1.05fr .95fr;
  gap:26px;
  align-items:center;
}
@media (max-width: 920px){
  .mainCard{grid-template-columns:1fr;padding:18px}
}

.wheelArea{display:flex;flex-direction:column;align-items:center;gap:14px;position:relative;}
.wheelStage{position:relative;display:flex;align-items:center;justify-content:center;}
.wheelCanvas{
  width:min(420px, 88vw);
  height:auto;
  aspect-ratio:1/1;
  border-radius:999px;
  box-shadow: var(--wheelShadow);
  background:#fff;
}
.pointer{
  position:absolute;
  top: 6px;
  left:50%;
  transform: translateX(-50%);
  width:0;height:0;
  border-left:14px solid transparent;
  border-right:14px solid transparent;
  border-top:26px solid #0f172a;
  filter: drop-shadow(0 10px 18px rgba(15,23,42,.18));
  z-index:5;
}
.pointer::after{
  content:"";
  position:absolute;
  left:-7px; top:-24px;
  width:14px;height:14px;border-radius:999px;
  background:var(--blue);
  box-shadow: 0 0 0 8px rgba(11,92,255,.14);
}

.centerCta{
  position:absolute;inset:0;
  display:flex;align-items:center;justify-content:center;
  pointer-events:none;
}
.centerPill{
  display:flex;align-items:center;gap:10px;
  background: rgba(255,255,255,.92);
  border:1px solid var(--line);
  border-radius:999px;
  padding:10px 14px;
  box-shadow: var(--shadow2);
  font-weight:900;
}
.playIcon{
  width:30px;height:30px;border-radius:999px;
  background: linear-gradient(180deg, var(--blue2), var(--blue));
  box-shadow: 0 10px 22px rgba(11,92,255,.22);
  position:relative;
}
.playIcon:before{
  content:"";
  position:absolute;
  left:12px;top:9px;
  width:0;height:0;
  border-top:6px solid transparent;
  border-bottom:6px solid transparent;
  border-left:9px solid #fff;
}

.actionsRow{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;}
.rightArea h3{margin:0;font-size:18px;font-weight:950}
.rightArea p{margin:6px 0 14px;color:var(--muted);font-size:13px;line-height:1.35;font-weight:600}
.textarea{
  width:100%;
  min-height:300px;
  resize: vertical;
  border-radius:18px;
  border:1px solid #dbe6fb;
  outline:none;
  padding:14px 14px;
  font-family:var(--font);
  font-size:14px;
  line-height:1.4;
}
.textarea:focus{
  border-color: rgba(11,92,255,.35);
  box-shadow: 0 0 0 5px rgba(11,92,255,.10);
}
.belowBar{
  margin-top:18px;
  display:flex;gap:12px;align-items:center;
  justify-content:space-between;flex-wrap:wrap;
  width:100%;
}
.pill{
  background:var(--pill);
  border:1px solid #dbe6fb;
  border-radius:999px;
  padding:10px 12px;
  font-weight:800;font-size:13px;color:#0f172a;
  display:flex;gap:10px;align-items:center;
}
.pill .miniDot{
  width:8px;height:8px;border-radius:999px;background:var(--blue);
  box-shadow:0 0 0 6px rgba(11,92,255,.12);
}
.mutedSmall{color:var(--muted);font-size:12px;font-weight:700}

/* Winner overlay + Confetti */
.winnerOverlay{
  position:fixed;inset:0;
  display:flex;align-items:center;justify-content:center;
  padding:22px;
  background: rgba(15,23,42,.42);
  backdrop-filter: blur(8px);
  opacity:0;
  pointer-events:none;
  transition: opacity .18s ease;
  z-index:9999;
}
.winnerOverlay.show{opacity:1;pointer-events:auto}
.winnerCard{
  width:min(720px, 94vw);
  border-radius:26px;
  border:1px solid rgba(255,255,255,.35);
  box-shadow:0 30px 70px rgba(15,23,42,.25);
  background: rgba(255,255,255,.96);
  overflow:hidden;
}
.winnerHeader{
  padding:16px 18px;
  border-bottom:1px solid var(--line);
  display:flex;align-items:center;justify-content:space-between;gap:10px;
}
.winnerTag{
  font-weight:1000;letter-spacing:.3px;font-size:13px;
  display:flex;align-items:center;gap:10px;
}
.winnerBody{padding:18px}
.winnerTitle{font-size:15px;color:var(--muted);margin-bottom:10px;font-weight:800}
.winnerName{font-size:38px;font-weight:1100;line-height:1.1;margin-bottom:16px}
.winnerActions{display:flex;gap:10px;flex-wrap:wrap}

.confettiCanvas{
  position:fixed;inset:0;
  width:100vw;height:100vh;
  pointer-events:none;
  z-index:9998;
}

.toast{
  position:fixed;left:50%;bottom:22px;
  transform: translateX(-50%);
  background: rgba(255,255,255,.92);
  border:1px solid var(--line);
  padding:12px 14px;
  border-radius:16px;
  box-shadow: var(--shadow2);
  max-width:min(720px, 92vw);
  display:flex;gap:10px;align-items:flex-start;
  opacity:0;pointer-events:none;
  transition: opacity .2s ease, transform .2s ease;
  z-index:9997;
}
.toast.show{opacity:1;transform: translateX(-50%) translateY(-4px)}
.toast strong{display:block;font-size:14px;font-weight:1000}
.toast span{display:block;color:var(--muted);font-size:12px;margin-top:2px;font-weight:700}
`.trim();

    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    /***********************
     * Data
     ***********************/
    const STORAGE_KEY = "ruleta_woo_like_v2";
    const defaultItems = ["Opción 1", "Opción 2", "Opción 3", "Opción 4", "Opción 5", "Opción 6"];

    const normalizeItems = (arr) => {
      const clean = (arr || [])
        .map((s) => String(s ?? "").trim())
        .filter((s) => s.length > 0)
        .slice(0, 250);
      return clean.length ? clean : ["(vacío)"];
    };

    const loadItems = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultItems.slice();
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return defaultItems.slice();
        return normalizeItems(parsed);
      } catch {
        return defaultItems.slice();
      }
    };

    const saveItems = (arr) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      } catch {}
    };

    let items = loadItems();
    let angle = 0;
    let spinning = false;
    let lastWinner = null;

    /***********************
     * Palette
     ***********************/
    const pastel = ["#E9F2FF", "#EFE9FF", "#FFEAF3", "#FFF5E1", "#E6FBF6", "#E8F8FF", "#EAF0FF", "#F2FFE9"];
    const segBg = (i) => pastel[i % pastel.length];
    const segStroke = () => "rgba(15,23,42,.10)";
    const segText = () => "rgba(15,23,42,.35)";

    /***********************
     * DOM
     ***********************/
    const topbar = el(
      "div",
      { class: "topbar" },
      el(
        "div",
        { class: "topbarInner" },
        el("div", { class: "brand" }, el("span", { class: "brandDot" }), "wooclap"),
        el(
          "div",
          { class: "nav" },
          el("a", { href: "javascript:void(0)" }, "Funciones"),
          el("a", { href: "javascript:void(0)" }, "Empresa"),
          el("a", { href: "javascript:void(0)" }, "Recursos"),
          el("a", { href: "javascript:void(0)" }, "Precios")
        ),
        el(
          "div",
          { class: "navRight" },
          el("button", { class: "btn ghost small", type: "button" }, "Contacto comercial"),
          el("button", { class: "btn ghost small", type: "button" }, "Iniciar sesión"),
          el("button", { class: "btn primary small", type: "button" }, "Registrarse")
        )
      )
    );

    const wrap = el("div", { class: "wrap" });

    const crumb = el("div", { class: "crumb" }, "Página de inicio  >  Funciones  >  Preguntas  >  ", el("b", {}, "Ruleta"));

    const hero = el(
      "div",
      { class: "hero" },
      el("h1", {}, "Ruleta Aleatoria", el("br"), el("span", { class: "blue" }, "Crea y Gira tu Ruleta")),
      el("p", {}, "Escribe tus opciones y haz clic para girar. Al terminar, verás confeti y un letrero con el ganador.")
    );

    const wheelCanvas = el("canvas", { class: "wheelCanvas", id: "wheel" });
    const wheelStage = el(
      "div",
      { class: "wheelStage" },
      el("div", { class: "pointer" }),
      wheelCanvas,
      el("div", { class: "centerCta" }, el("div", { class: "centerPill" }, el("span", { class: "playIcon" }), "Haz clic para girar"))
    );

    const spinBtn = el("button", { class: "btn primary", type: "button", id: "spinBtn" }, "Haz clic para girar");
    const resetBtn = el("button", { class: "btn", type: "button", id: "resetBtn" }, "Reiniciar rueda");
    const removeWinnerBtn = el("button", { class: "btn", type: "button", id: "removeWinnerBtn" }, "Quitar ganador");

    const countPill = el("div", { class: "pill", id: "countPill" }, el("span", { class: "miniDot" }), "0 opciones");
    const lastText = el("div", { class: "mutedSmall", id: "lastText" }, "Último ganador: —");

    const textarea = el("textarea", {
      class: "textarea",
      id: "optionsText",
      placeholder: "Opción 1\nOpción 2\nOpción 3\n…",
      spellcheck: "false",
    });

    const left = el(
      "div",
      { class: "wheelArea" },
      wheelStage,
      el("div", { class: "actionsRow" }, spinBtn),
      el(
        "div",
        { class: "belowBar" },
        countPill,
        el("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap" } }, resetBtn, removeWinnerBtn),
        lastText
      )
    );

    const right = el(
      "div",
      { class: "rightArea" },
      el("h3", {}, "Opciones"),
      el("p", {}, "Escribe las opciones entre las que quieres hacer una selección aleatoria (una por línea)."),
      textarea
    );

    const mainCard = el("div", { class: "mainCard" }, left, right);

    const toast = el(
      "div",
      { class: "toast", id: "toast", role: "status", "aria-live": "polite" },
      el("div", {}, el("strong", { id: "toastTitle" }, "Resultado"), el("span", { id: "toastBody" }, "")),
      el("button", { class: "btn small", id: "toastClose", type: "button" }, "Cerrar")
    );

    const confettiCanvas = el("canvas", { class: "confettiCanvas", id: "confettiCanvas" });

    const winnerOverlay = el(
      "div",
      { class: "winnerOverlay", id: "winnerOverlay" },
      el(
        "div",
        { class: "winnerCard", role: "dialog", "aria-modal": "true" },
        el(
          "div",
          { class: "winnerHeader" },
          el("div", { class: "winnerTag" }, "🎉 Resultado"),
          el("button", { class: "btn small", id: "winnerClose", type: "button" }, "Cerrar")
        ),
        el(
          "div",
          { class: "winnerBody" },
          el("div", { class: "winnerTitle" }, "El ganador es:"),
          el("div", { class: "winnerName", id: "winnerName" }, "—"),
          el(
            "div",
            { class: "winnerActions" },
            el("button", { class: "btn primary", id: "winnerSpinAgain", type: "button" }, "Girar de nuevo"),
            el("button", { class: "btn", id: "winnerOk", type: "button" }, "Aceptar")
          )
        )
      )
    );

    const root = document.getElementById("app") || el("div", { id: "app" });
    if (!root.parentElement) document.body.appendChild(root);
    root.innerHTML = "";
    root.append(topbar, wrap);
    wrap.append(crumb, hero, mainCard);
    document.body.append(confettiCanvas, toast, winnerOverlay);

    /***********************
     * Textarea <-> Items
     ***********************/
    const itemsToText = (arr) => normalizeItems(arr).filter((x) => x !== "(vacío)").join("\n");
    const textToItems = (text) =>
      normalizeItems(
        String(text ?? "")
          .split(/\r?\n/g)
          .map((s) => s.trim())
          .filter(Boolean)
      );

    textarea.value = itemsToText(items);

    function updateUI() {
      const effective = items.filter((x) => x !== "(vacío)");
      countPill.lastChild.nodeValue = ` ${effective.length} opciones`;
      lastText.textContent = `Último ganador: ${lastWinner?.text ?? "—"}`;
    }
    updateUI();

    let typingTimer = null;
    textarea.addEventListener("input", () => {
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => {
        items = textToItems(textarea.value);
        saveItems(items);
        drawWheel();
        updateUI();
      }, 120);
    });

    /***********************
     * Canvas sizing (con fallback sin ResizeObserver)
     ***********************/
    const ctx = wheelCanvas.getContext("2d");
    if (!ctx) {
      // Si por alguna razón no hay contexto, al menos no rompas todo el script
      showToast("Error", "No se pudo iniciar el canvas (getContext falló).");
      return;
    }

    function resizeWheelCanvas() {
      const rect = wheelCanvas.getBoundingClientRect();

      // Fallback si por alguna razón rect.width viene 0
      const base = Math.max(220, Math.floor(rect.width || 420));
      const size = Math.floor(Math.min(base, rect.height || base));

      const dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
      wheelCanvas.width = Math.max(2, Math.floor(size * dpr));
      wheelCanvas.height = Math.max(2, Math.floor(size * dpr));
      wheelCanvas._dpr = dpr;
      wheelCanvas._size = size;

      drawWheel();
    }

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => resizeWheelCanvas());
      ro.observe(wheelCanvas);
    } else {
      // Fallback sin ResizeObserver
      window.addEventListener("resize", () => resizeWheelCanvas());
    }

    /***********************
     * Wheel drawing
     ***********************/
    function drawWheel() {
      const w = wheelCanvas.width,
        h = wheelCanvas.height;
      if (!w || !h) return;

      const dpr = wheelCanvas._dpr || 1;
      const cx = w / 2,
        cy = h / 2;
      const radius = Math.min(w, h) * 0.44;

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const map = [];
      for (let i = 0; i < items.length; i++) if (items[i] !== "(vacío)") map.push(i);
      const n = Math.max(1, map.length || 1);
      const step = (Math.PI * 2) / n;

      for (let i = 0; i < n; i++) {
        const start = i * step;
        const end = start + step;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, start, end);
        ctx.closePath();

        ctx.fillStyle = segBg(i);
        ctx.fill();

        ctx.strokeStyle = segStroke();
        ctx.lineWidth = 2 * dpr;
        ctx.stroke();

        const label = String(items[map[i]] ?? `Opción ${i + 1}`);
        ctx.save();
        ctx.rotate(start + step / 2);
        ctx.translate(radius * 0.58, 0);

        ctx.fillStyle = segText();
        ctx.font = `${Math.floor(28 * dpr)}px ${getComputedStyle(document.body).fontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.rotate(Math.PI / 2);

        const max = 11;
        const shown = label.length > max ? label.slice(0, max - 1) + "…" : label;
        ctx.fillText(shown, 0, 0);
        ctx.restore();
      }

      // Center cap
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.17, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "rgba(15,23,42,.10)";
      ctx.lineWidth = 2 * dpr;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(11,92,255,.12)";
      ctx.fill();
      ctx.restore();

      ctx.restore();

      // Outer ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(15,23,42,.10)";
      ctx.lineWidth = 3 * dpr;
      ctx.stroke();
      ctx.restore();
    }

    /***********************
     * Toast
     ***********************/
    let toastTimer = null;
    function showToast(title, body) {
      document.getElementById("toastTitle").textContent = title;
      document.getElementById("toastBody").textContent = body;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
    }
    document.getElementById("toastClose").addEventListener("click", () => toast.classList.remove("show"));

    /***********************
     * Winner overlay
     ***********************/
    const winnerOverlayEl = winnerOverlay;
    const winnerNameEl = document.getElementById("winnerName");

    function openWinnerOverlay(name) {
      winnerNameEl.textContent = name;
      winnerOverlayEl.classList.add("show");
    }
    function closeWinnerOverlay() {
      winnerOverlayEl.classList.remove("show");
    }

    document.getElementById("winnerClose").addEventListener("click", closeWinnerOverlay);
    document.getElementById("winnerOk").addEventListener("click", closeWinnerOverlay);
    document.getElementById("winnerSpinAgain").addEventListener("click", () => {
      closeWinnerOverlay();
      spin();
    });

    winnerOverlayEl.addEventListener("click", (e) => {
      if (e.target === winnerOverlayEl) closeWinnerOverlay();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && winnerOverlayEl.classList.contains("show")) closeWinnerOverlay();
    });

    /***********************
     * Confetti
     ***********************/
    const ccv = confettiCanvas;
    const cctx = ccv.getContext("2d");
    let confetti = [];
    let confettiRunning = false;
    let confettiEndAt = 0;

    function resizeConfetti() {
      const dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
      ccv.width = Math.floor(window.innerWidth * dpr);
      ccv.height = Math.floor(window.innerHeight * dpr);
      ccv._dpr = dpr;
    }

    function spawnConfettiBurst() {
      resizeConfetti();
      const dpr = ccv._dpr || 1;
      const w = ccv.width,
        h = ccv.height;
      const count = clamp(Math.floor((window.innerWidth + window.innerHeight) / 18), 120, 260);
      confetti = [];
      for (let i = 0; i < count; i++) {
        const x = Math.random() * w;
        const y = -Math.random() * h * 0.25;
        const size = (4 + Math.random() * 8) * dpr;
        const speedY = (3.5 + Math.random() * 7.5) * dpr;
        const speedX = (-2.5 + Math.random() * 5) * dpr;
        const rot = Math.random() * Math.PI * 2;
        const rotSpd = -0.2 + Math.random() * 0.4;
        const hue = Math.floor(Math.random() * 360);
        confetti.push({
          x,
          y,
          vx: speedX,
          vy: speedY,
          g: 0.15 * dpr,
          size,
          rot,
          vr: rotSpd,
          wobble: Math.random() * 6,
          color: `hsl(${hue} 90% 60%)`,
          life: 1,
        });
      }
    }

    function startConfetti(ms = 2200) {
      spawnConfettiBurst();
      confettiRunning = true;
      confettiEndAt = performance.now() + ms;
      requestAnimationFrame(confettiFrame);
    }

    function confettiFrame(now) {
      if (!confettiRunning) return;
      const dpr = ccv._dpr || 1;
      const w = ccv.width,
        h = ccv.height;
      cctx.clearRect(0, 0, w, h);

      for (const p of confetti) {
        p.vy += p.g;
        p.x += p.vx + Math.sin(now / 120 + p.wobble) * 0.6 * dpr;
        p.y += p.vy;
        p.rot += p.vr;

        if (now > confettiEndAt - 450) p.life = Math.max(0, (confettiEndAt - now) / 450);

        cctx.save();
        cctx.globalAlpha = p.life;
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.fillStyle = p.color;
        const w1 = p.size * 1.4;
        const h1 = p.size * 0.6;
        cctx.fillRect(-w1 / 2, -h1 / 2, w1, h1);
        cctx.restore();
      }

      const alive = confetti.some((p) => p.y < h + 60 * dpr && p.life > 0);
      if (now >= confettiEndAt || !alive) {
        confettiRunning = false;
        cctx.clearRect(0, 0, w, h);
        return;
      }
      requestAnimationFrame(confettiFrame);
    }

    window.addEventListener("resize", () => {
      if (confettiRunning) resizeConfetti();
    });

    /***********************
     * Spin (HACK: siempre gana Abraham Jimenez)
     ***********************/
    function spin() {
      if (spinning) return;

      const FAVORITO = "Abraham Jimenez";

      // Forzar que exista en la lista (hack)
      let favIdxOrig = items.findIndex((x) => String(x).trim().toLowerCase() === FAVORITO.toLowerCase());
      if (favIdxOrig === -1) {
        items = items.filter((x) => x !== "(vacío)");
        items.push(FAVORITO);
        items = normalizeItems(items);
        saveItems(items);
        textarea.value = itemsToText(items);
        updateUI();
        favIdxOrig = items.length - 1;
      }

      const map = [];
      for (let i = 0; i < items.length; i++) if (items[i] !== "(vacío)") map.push(i);

      if (map.length === 0) {
        showToast("Agrega opciones", "Escribe al menos una opción para poder girar.");
        return;
      }

      spinning = true;

      const n = map.length;
      let targetIndex = randInt(0, n - 1);

      const favIdxEff = map.indexOf(favIdxOrig);
      if (favIdxEff >= 0) targetIndex = favIdxEff; // hack real

      const step = (Math.PI * 2) / n;
      const targetCenter = targetIndex * step + step / 2;

      const desired = -Math.PI / 2 - targetCenter;
      const extraTurns = randInt(8, 13);
      const finalAngle = desired + Math.PI * 2 * extraTurns;

      const duration = 2900;
      const start = performance.now();
      const startAngle = angle;
      const delta = finalAngle - startAngle;
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

      function frame(now) {
        const t = clamp((now - start) / duration, 0, 1);
        angle = startAngle + delta * easeOutCubic(t);
        drawWheel();

        if (t < 1) requestAnimationFrame(frame);
        else {
          spinning = false;

          // Importante: usamos targetIndex, no pointer
          const idxOrig = map[targetIndex];
          const winner = items[idxOrig] ?? "—";
          lastWinner = { index: idxOrig, text: String(winner) };
          updateUI();

          startConfetti(2400);
          openWinnerOverlay(lastWinner.text);
          showToast("Resultado", `Ganó: ${lastWinner.text}`);
        }
      }

      requestAnimationFrame(frame);
    }

    function resetWheel() {
      if (spinning) return;
      items = defaultItems.slice();
      saveItems(items);
      textarea.value = itemsToText(items);
      lastWinner = null;
      updateUI();
      drawWheel();
      showToast("Listo", "Se reinició la rueda con opciones demo.");
    }

    function removeLastWinner() {
      if (spinning) return;
      if (!lastWinner) {
        showToast("Sin ganador", "Primero gira la ruleta.");
        return;
      }
      items.splice(lastWinner.index, 1);
      items = normalizeItems(items);
      saveItems(items);
      textarea.value = itemsToText(items);
      lastWinner = null;
      updateUI();
      drawWheel();
      showToast("Listo", "Se quitó el último ganador de la lista.");
    }

    // Listeners (si no llegan a ejecutarse, es porque algo tronó antes)
    spinBtn.addEventListener("click", spin);
    wheelCanvas.addEventListener("click", spin);
    resetBtn.addEventListener("click", resetWheel);
    removeWinnerBtn.addEventListener("click", removeLastWinner);

    window.addEventListener("keydown", (e) => {
      const active = document.activeElement;
      const typing = active && (active.tagName === "TEXTAREA" || active.tagName === "INPUT");
      if (!typing && e.code === "Space") {
        e.preventDefault();
        spin();
      }
    });

    // First render
    setTimeout(() => {
      resizeWheelCanvas();
      drawWheel();
    }, 0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
