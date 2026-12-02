// Brew Guide coffee scenes. Plain SVG, no libraries.
// BrewScene.svg(kind) draws a scene. BrewScene.set(root, state) moves it.
// kind: pour | aiden | frenchpress | aeropress | espresso
// state: { pour, drip, bloom, water (0-1), cup (0-1), plunge (0-1) }
(function () {
  const C = { ink: "#3a2a20", coffee: "#5a3420", crema: "#c58b4f", glass: "#fffaf3", line: "#e2d3bf", accent: "#b8532f", turq: "#1f8a86", gold: "#d9a441", steel: "#8f8579", paper: "#f3e7d3" };
  let uid = 0;
  const steam = (x, y) => `<g class="sc-steam" transform="translate(${x} ${y})">
    <path d="M0 0c-6-8 6-14 0-22s6-14 0-22"/><path d="M12 4c-6-8 6-14 0-22s6-14 0-22"/><path d="M-12 4c-6-8 6-14 0-22s6-14 0-22"/></g>`;
  const shadow = `<ellipse cx="160" cy="206" rx="96" ry="7" fill="#3a2a20" opacity=".08"/>`;
  // a fill rect that rises from y0 (empty) to y1 (full)
  const fill = (cls, x, w, y0, y1, color, clip) => `<rect class="${cls}" data-y0="${y0}" data-y1="${y1}" x="${x}" y="${y0}" width="${w}" height="0" fill="${color}"${clip ? ` clip-path="url(#${clip})"` : ""}/>`;
  // Gooseneck kettle, spout on the right. Rotates around its body when pouring.
  const kettle = () => `<g class="sc-kettle" style="transform-origin:45px 66px"><g transform="translate(14 16)">
      <path d="M8 26h46l-4 40a8 8 0 0 1-8 7H20a8 8 0 0 1-8-7z" fill="${C.ink}"/>
      <rect x="6" y="20" width="50" height="9" rx="3" fill="${C.ink}"/><rect x="26" y="12" width="10" height="9" rx="3" fill="${C.ink}"/>
      <path d="M8 32c-12 0-14 8-14 18" stroke="${C.ink}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M54 40c14-2 22-12 30-26" stroke="${C.ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <rect x="14" y="40" width="34" height="4" rx="2" fill="${C.accent}"/></g></g>`;
  const drips = (x, y1, y2, n = 3) => `<g class="sc-drips">${Array.from({ length: n }, (_, i) => `<circle cx="${x + (i - (n - 1) / 2) * 3}" cy="${y1}" r="2.2" fill="${C.coffee}" style="--d:${y2 - y1}px;animation-delay:${i * .28}s"/>`).join("")}</g>`;

  function pour(id) {
    return `<defs><clipPath id="cone${id}"><path d="M118 96h84l-28 44h-28z"/></clipPath><clipPath id="mug${id}"><rect x="126" y="150" width="68" height="50" rx="10"/></clipPath></defs>
      ${shadow}
      <rect x="126" y="150" width="68" height="52" rx="12" fill="${C.glass}" stroke="${C.line}" stroke-width="3"/>
      <path d="M194 162c18 0 18 26 0 26" stroke="${C.line}" stroke-width="6" fill="none"/>
      ${fill("sc-cup", 126, 68, 202, 158, C.coffee, "mug" + id)}
      ${drips(160, 150, 190)}
      <rect x="140" y="140" width="40" height="10" rx="3" fill="${C.accent}"/>
      <path d="M112 92h96l-32 50h-32z" fill="${C.accent}"/>
      <path d="M118 96h84l-28 44h-28z" fill="${C.paper}"/>
      <g clip-path="url(#cone${id})">${fill("sc-water", 110, 100, 140, 104, "#8b5a3c")}<rect class="sc-bed" x="110" y="124" width="100" height="20" fill="${C.coffee}"/></g>
      <path class="sc-stream" d="M108 51C122 56 152 72 160 112" fill="none" stroke="#c9a27e" stroke-width="3.5" stroke-linecap="round"/>
      ${kettle()}
      ${steam(160, 86)}`;
  }
  function aiden(id) {
    return `<defs><clipPath id="carafe${id}"><path d="M120 140h80l-6 58h-68z"/></clipPath></defs>
      ${shadow}
      <rect x="88" y="14" width="144" height="34" rx="12" fill="${C.ink}"/>
      <rect x="208" y="14" width="24" height="190" rx="10" fill="${C.ink}"/>
      <circle cx="220" cy="34" r="5" fill="${C.gold}" class="sc-led"/>
      <rect x="132" y="46" width="56" height="8" rx="3" fill="#5b4636"/>
      <g class="sc-shower">${[140, 150, 160, 170, 180].map((x, i) => `<line x1="${x}" y1="56" x2="${x}" y2="90" style="animation-delay:${i * .12}s"/>`).join("")}</g>
      <path d="M124 90h72l-22 36h-28z" fill="${C.accent}"/>
      <path d="M130 93h60l-18 30h-24z" fill="${C.paper}"/>
      <rect class="sc-bed" x="140" y="110" width="40" height="13" rx="3" fill="${C.coffee}"/>
      ${drips(160, 128, 186)}
      <path d="M120 140h80l-6 58h-68z" fill="${C.glass}" stroke="${C.line}" stroke-width="3"/>
      ${fill("sc-cup", 114, 92, 200, 146, C.coffee, "carafe" + id)}
      <rect x="112" y="134" width="96" height="8" rx="3" fill="${C.ink}"/>
      ${steam(160, 132)}`;
  }
  function frenchpress(id) {
    return `<defs><clipPath id="fp${id}"><rect x="122" y="66" width="76" height="132" rx="6"/></clipPath></defs>
      ${shadow}
      <rect x="120" y="62" width="80" height="140" rx="8" fill="${C.glass}" stroke="${C.line}" stroke-width="3"/>
      <path d="M200 84h14a6 6 0 0 1 6 6v70a6 6 0 0 1-6 6h-14" stroke="${C.ink}" stroke-width="7" fill="none"/>
      ${fill("sc-cup", 122, 76, 198, 82, C.coffee, "fp" + id)}
      <rect class="sc-crust" x="124" y="80" width="72" height="8" rx="3" fill="#7a4a2c" clip-path="url(#fp${id})"/>
      <rect x="116" y="194" width="88" height="10" rx="4" fill="${C.ink}"/>
      <g class="sc-plunger" data-dy="104"><rect x="157" y="24" width="6" height="58" fill="${C.steel}"/><circle cx="160" cy="22" r="7" fill="${C.ink}"/><rect x="124" y="80" width="72" height="5" rx="2" fill="${C.steel}"/></g>
      <rect x="114" y="54" width="92" height="12" rx="5" fill="${C.ink}"/>
      <path class="sc-stream" d="M108 51C124 56 150 62 156 80" fill="none" stroke="#c9a27e" stroke-width="3.5" stroke-linecap="round"/>
      ${kettle()}
      ${steam(160, 50)}`;
  }
  function aeropress(id) {
    return `<defs><clipPath id="ap${id}"><rect x="136" y="72" width="48" height="84"/></clipPath><clipPath id="apm${id}"><rect x="118" y="160" width="84" height="42" rx="10"/></clipPath></defs>
      ${shadow}
      <rect x="118" y="160" width="84" height="44" rx="12" fill="${C.glass}" stroke="${C.line}" stroke-width="3"/>
      <path d="M202 170c16 0 16 22 0 22" stroke="${C.line}" stroke-width="6" fill="none"/>
      ${fill("sc-cup", 118, 84, 204, 168, C.coffee, "apm" + id)}
      ${drips(160, 158, 190)}
      <rect x="130" y="152" width="60" height="9" rx="3" fill="${C.ink}"/>
      <rect x="134" y="66" width="52" height="90" rx="4" fill="${C.glass}" stroke="${C.ink}" stroke-width="3"/>
      ${fill("sc-water", 136, 48, 156, 84, "#6b3f24", "ap" + id)}
      <g class="sc-plunger" data-dy="60"><rect x="140" y="20" width="40" height="52" rx="4" fill="#5b4636"/><rect x="134" y="16" width="52" height="8" rx="3" fill="${C.ink}"/><rect x="140" y="68" width="40" height="5" fill="${C.steel}"/></g>
      `;
  }
  function espresso(id) {
    return `<defs><clipPath id="es${id}"><path d="M136 150h48l-4 40h-40z"/></clipPath></defs>
      ${shadow}
      <rect x="70" y="12" width="180" height="62" rx="14" fill="${C.ink}"/>
      <circle cx="96" cy="44" r="12" fill="#5b4636"/><path d="M96 44l7-6" stroke="${C.gold}" stroke-width="3" stroke-linecap="round" class="sc-needle"/>
      <rect x="144" y="74" width="32" height="16" rx="3" fill="${C.steel}"/>
      <rect x="132" y="90" width="56" height="14" rx="4" fill="${C.ink}"/><rect x="58" y="93" width="76" height="8" rx="4" fill="${C.ink}"/>
      <rect x="150" y="104" width="20" height="6" fill="${C.ink}"/>
      <g class="sc-shots"><line x1="155" y1="110" x2="155" y2="186"/><line x1="165" y1="110" x2="165" y2="186"/></g>
      ${drips(160, 112, 176, 2)}
      <path d="M136 150h48l-4 40h-40z" fill="${C.glass}" stroke="${C.line}" stroke-width="3"/>
      <path d="M184 160c12 0 12 18 0 18" stroke="${C.line}" stroke-width="5" fill="none"/>
      ${fill("sc-cup", 132, 56, 192, 156, C.coffee, "es" + id)}
      <rect class="sc-crema" x="132" y="0" width="56" height="5" fill="${C.crema}" clip-path="url(#es${id})"/>
      <rect x="104" y="194" width="112" height="10" rx="3" fill="${C.ink}"/>
      ${steam(160, 146)}`;
  }
  const KIND = { pour, aiden, frenchpress, aeropress, espresso };
  function svg(kind) {
    const id = ++uid, f = KIND[kind] || pour;
    return `<svg class="scene sc-${kind}" viewBox="0 0 320 214" role="img" aria-label="Illustration of the brew">${f(id)}</svg>`;
  }
  const lerpY = (el, f) => { const y0 = +el.dataset.y0, y1 = +el.dataset.y1, y = y0 - (y0 - y1) * Math.max(0, Math.min(1, f)); el.setAttribute("y", y); el.setAttribute("height", Math.max(0, y0 - y)); return y; };
  function set(root, st) {
    const s = root.querySelector ? root : document.querySelector(root); if (!s) return;
    const sv = s.matches("svg") ? s : s.querySelector("svg.scene"); if (!sv) return;
    sv.classList.toggle("is-pour", !!st.pour); sv.classList.toggle("is-drip", !!st.drip); sv.classList.toggle("is-bloom", !!st.bloom);
    const cup = sv.querySelector(".sc-cup"); let top = cup ? lerpY(cup, st.cup || 0) : 0;
    const crema = sv.querySelector(".sc-crema"); if (crema) { crema.setAttribute("y", top - 1); crema.style.opacity = (st.cup || 0) > .05 ? 1 : 0; }
    const crust = sv.querySelector(".sc-crust"); if (crust) { crust.setAttribute("y", top); crust.style.opacity = (st.cup || 0) > .3 && (st.plunge || 0) < .05 ? 1 : 0; }
    const w = sv.querySelector(".sc-water"); if (w) lerpY(w, st.water || 0);
    const p = sv.querySelector(".sc-plunger"); if (p) p.setAttribute("transform", `translate(0 ${(+p.dataset.dy) * (st.plunge || 0)})`);
  }

  // Paper cutout landscape for the page header.
  function paper() {
    const sh = 'filter="url(#pc)"';
    return `<svg class="paper" viewBox="0 0 800 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><filter id="pc" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="-2" stdDeviation="2.5" flood-color="#3a2a20" flood-opacity=".18"/></filter></defs>
      <g class="pl" data-k=".05"><circle class="sun" cx="640" cy="96" r="28" fill="${C.gold}" ${sh}/></g>
      <g class="cloud c1"><path d="M0 0h70a14 14 0 0 0-14-14 18 18 0 0 0-32-6 12 12 0 0 0-24 8z" fill="#fffaf3" ${sh} transform="translate(130 74)"/></g>
      <g class="cloud c2"><path d="M0 0h54a11 11 0 0 0-11-11 14 14 0 0 0-25-5 10 10 0 0 0-18 6z" fill="#fffaf3" ${sh} transform="translate(470 62)"/></g>
      <path class="bird" d="M0 0q6-6 12 0q6-6 12 0" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>
      <g class="pl" data-k=".08"><path d="M0 128 60 112 92 112 104 96 168 96 180 112 300 116 360 100 384 84 440 84 456 100 540 108 620 92 660 92 676 108 800 112 800 200 0 200z" fill="#c9b79c" ${sh}/></g>
      <g class="pl" data-k=".14"><path d="M0 150c60-14 110-22 180-14s130 18 210 6 150-30 230-20 130 18 180 12v66H0z" fill="#8aa08a" ${sh}/></g>
      <g class="pl" data-k=".22"><path d="M0 172c80-10 150-4 230-12s150-22 240-10 160 20 330 6v44H0z" fill="${C.accent}" ${sh}/>
        <path d="M120 168v-22M120 156h-8v-8M120 152h8v-10" stroke="#5c7a5c" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M690 172v-26M690 158h-9v-9M690 154h9v-12" stroke="#5c7a5c" stroke-width="5" stroke-linecap="round" fill="none"/></g>
      <path d="M0 190c120-6 260-2 400-6s280-8 400-2v18H0z" style="fill:var(--bg)" ${sh}/>
    </svg>`;
  }
  function parallax(root) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = [...root.querySelectorAll(".pl")]; let ticking = false;
    const go = () => { ticking = false; const y = Math.min(window.scrollY, 600); layers.forEach(l => l.style.transform = `translateY(${(y * +l.dataset.k).toFixed(1)}px)`); };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(go); } }, { passive: true });
  }
  // Beans that drop into a dosing cup and settle. n = grams, capped.
  function beans(cv, n, instant) {
    const ctx = cv.getContext("2d"), dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const r = 5.2, cx = W / 2, cw = Math.min(110, W * .62), L = cx - cw / 2 + 6, R = cx + cw / 2 - 6, floor = H - 12;
    n = Math.max(6, Math.min(40, Math.round(n)));
    const B = Array.from({ length: n }, (_, i) => ({ x: L + r + Math.random() * (R - L - 2 * r), y: -20 - i * 14 - Math.random() * 10, vx: 0, vy: 0, a: Math.random() * 6.3 }));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let frames = 0;
    function cup() {
      ctx.fillStyle = "#e2d3bf"; ctx.beginPath(); ctx.ellipse(cx, floor + 8, cw / 2 + 14, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#8f8579"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(L - 6, floor - 52); ctx.lineTo(L - 2, floor + 2); ctx.quadraticCurveTo(L, floor + 4, L + 6, floor + 4); ctx.lineTo(R - 6, floor + 4); ctx.quadraticCurveTo(R, floor + 4, R + 2, floor + 2); ctx.lineTo(R + 6, floor - 52); ctx.stroke();
    }
    function bean(b) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = "#6b3f24"; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.05, r * .78, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#3a2a20"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * .8, 0); ctx.quadraticCurveTo(0, r * .35, r * .8, 0); ctx.stroke(); ctx.restore();
    }
    function step() {
      for (const b of B) { b.vy += .45; b.x += b.vx; b.y += b.vy; b.vx *= .98; b.a += b.vx * .05; }
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const a = B[i], c = B[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .01, m = 2 * r - d;
          if (m > 0) { const ux = dx / d, uy = dy / d; a.x -= ux * m / 2; a.y -= uy * m / 2; c.x += ux * m / 2; c.y += uy * m / 2;
            const rv = (c.vx - a.vx) * ux + (c.vy - a.vy) * uy; if (rv < 0) { const k = rv * .6; a.vx += ux * k; a.vy += uy * k; c.vx -= ux * k; c.vy -= uy * k; } }
        }
        for (const b of B) { if (b.y > floor - r) { b.y = floor - r; b.vy *= -.25; b.vx *= .8; } if (b.x < L + r) { b.x = L + r; b.vx *= -.4; } if (b.x > R - r) { b.x = R - r; b.vx *= -.4; } }
      }
    }
    function draw() { ctx.clearRect(0, 0, W, H); cup(); B.forEach(bean); }
    if (calm || instant) { for (let i = 0; i < 400; i++) step(); draw(); return; }
    cancelAnimationFrame(cv._raf);
    (function f() { step(); draw(); if (++frames < 360 && cv.isConnected) cv._raf = requestAnimationFrame(f); })();
  }
  // A looping demo for the page header.
  const LOOPS = {
    pour: [[0, { pour: 1, bloom: 1, water: .3 }], [1.6, { water: .2, drip: 1, bloom: 1 }], [2.6, { pour: 1, water: .9, drip: 1 }], [5, { water: .4, drip: 1 }], [7.5, { water: 0, drip: 0 }]],
    aiden: [[0, { pour: 1, bloom: 1 }], [1.4, { drip: 1, bloom: 1 }], [2.4, { pour: 1, drip: 1 }], [3.6, { drip: 1 }], [4.4, { pour: 1, drip: 1 }], [5.6, { drip: 1 }], [7.5, {}]],
    frenchpress: [[0, { pour: 1 }], [2, {}], [5, { press: 1 }], [7.5, {}]],
    aeropress: [[0, { pour: 0 }], [2.5, { press: 1, drip: 1 }], [6, {}], [7.5, {}]],
    espresso: [[0, { drip: 1 }], [1.2, { pour: 1 }], [5.2, {}], [7.5, {}]],
  };
  function loop(el, kind) {
    const L = LOOPS[kind] || LOOPS.pour, T = 7.5, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) { set(el, { cup: .7, water: .3, plunge: kind === "frenchpress" || kind === "aeropress" ? 1 : 0 }); return; }
    const t0 = performance.now();
    (function f(now) {
      if (!el.isConnected) return;
      const t = ((now - t0) / 1000) % (T + 1.5), k = Math.min(1, t / T);
      let cur = L[0][1]; L.forEach(([at, v]) => { if (t >= at) cur = v; });
      const st = { ...cur };
      if (kind === "frenchpress") { st.cup = Math.min(1, t / 2); const pf = (t - 5) / 2; st.plunge = t < 5 ? 0 : Math.min(1, pf); }
      else if (kind === "aeropress") { st.water = t < 2.5 ? Math.min(1, t / 1.2) : Math.max(0, 1 - (t - 2.5) / 3.5); st.plunge = t < 2.5 ? 0 : Math.min(1, (t - 2.5) / 3.5); st.cup = t < 2.5 ? 0 : Math.min(1, (t - 2.5) / 3.5); }
      else if (kind === "espresso") st.cup = t < 1.2 ? 0 : Math.min(1, (t - 1.2) / 4);
      else st.cup = Math.min(1, Math.max(0, (t - 1) / 6.5));
      if (t > T) { st.cup = Math.max(0, 1 - (t - T) / 1.5); st.pour = st.drip = 0; }
      set(el, st);
      requestAnimationFrame(f);
    })(t0);
  }

  // Calm header: brewer at rest, steam rising, landscape moving slowly.
  const IDLE = { pour: { cup: .55, water: .12 }, aiden: { cup: .55 }, frenchpress: { cup: 1, plunge: 1 }, aeropress: { cup: .9, plunge: 1, water: 0 }, espresso: { cup: 1 } };
  function idle(el, kind) { set(el, IDLE[kind] || IDLE.pour); }
  window.BrewScene = { svg, set, loop, idle, paper, parallax, beans };
})();
