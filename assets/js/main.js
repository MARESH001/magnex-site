/* =========================================================
   MAGNEX — shared shell: nav, search, footer, reveal, FAQ
   ========================================================= */

const LOGO_SVG = `
<svg class="brand__mark" viewBox="0 0 100 55.53" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><linearGradient id="mgx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#45d4fe"/><stop offset="1" stop-color="#1a8fd4"/></linearGradient></defs>
  <path d="M99.9 55.2 L82.6 38.9 L82.1 47.9 L74.6 47.8 L74.5 0.0 L50.4 25.0 L49.8 3.0 L0.0 55.2 L21.6 55.3 L34.3 42.3 L34.5 55.3 L49.9 55.3 L50.1 48.1 L58.7 39.0 L59.5 55.4 Z" fill="url(#mgx)"/>
</svg>`;

function catLink(cid) { return `category.html?cat=${cid}`; }

function buildNav() {
  const cats = Object.entries(CATALOG);
  const el = document.createElement("header");
  el.className = "nav";
  el.innerHTML = `
  <div class="nav__inner">
    <a class="brand" href="index.html" aria-label="Magnex home">
      ${LOGO_SVG}
      <span class="brand__txt">
        <span class="brand__name">${SITE.name}</span><br>
        <span class="brand__sub">${SITE.sub}</span>
      </span>
    </a>
    <div class="nav__spacer"></div>
    <div class="search">
      <input type="text" id="siteSearch" placeholder="Search products..." autocomplete="off" aria-label="Search products">
      <svg class="search__ico" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5.5 5.5"/></svg>
      <div class="search__out" id="searchOut"></div>
    </div>
    <nav class="nav__links" aria-label="Primary">
      <div class="nav__item">
        <a class="nav__link" href="products.html">Products <i class="chev"></i></a>
        <div class="mega">
          <div class="mega__title">Export Portfolio</div>
          ${cats.map(([cid, c]) => `<a href="${catLink(cid)}">${c.name}</a>`).join("")}
          <a href="products.html" style="color:var(--gold)">View all →</a>
        </div>
      </div>
      <a class="nav__link" href="about.html">Why Us</a>
      <a class="nav__link" href="index.html#presence">Presence</a>
      <a class="nav__link" href="index.html#faq">FAQ</a>
    </nav>
    <a class="btn btn--solid btn--sm nav__cta" href="contact.html">Contact Us</a>
    <button class="theme-btn" id="themeBtn" aria-label="Switch between white and gold theme" title="White / gold">
      <svg class="ico-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
      <svg class="ico-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
    </button>
    <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button>
  </div>`;
  const here = location.pathname.split("/").pop() || "index.html";
  el.querySelectorAll(".nav__link, .nav__cta").forEach(a => { if (a.getAttribute("href") === here) a.classList.add("is-active"); });
  document.body.prepend(el);

  // mobile drawer
  const m = document.createElement("div");
  m.className = "mnav"; m.id = "mnav";
  m.innerHTML = `
    <h4>Products</h4>
    ${cats.map(([cid, c]) => `<a href="${catLink(cid)}">${c.name}</a>`).join("")}
    <h4>Company</h4>
    <a href="about.html">Why Us</a>
    <a href="index.html#presence">Presence</a>
    <a href="index.html#faq">FAQ</a>
    <a href="contact.html">Contact Us</a>
    <div style="margin-top:28px"><a class="btn btn--solid" href="contact.html" style="width:100%">Contact Us</a></div>
`;
  document.body.appendChild(m);

  // theme toggle: white (light) <-> gold; ?theme=gold|light in the URL also sets it
  el.querySelector("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "gold" ? "light" : "gold";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("magnex-theme", next); } catch (err) {}
    paintAllTextures();
  });


  const burger = el.querySelector("#burger");
  burger.addEventListener("click", () => {
    burger.classList.toggle("is-open");
    m.classList.toggle("is-open");
    document.body.style.overflow = m.classList.contains("is-open") ? "hidden" : "";
  });

  // sticky state
  const onScroll = () => el.classList.toggle("is-stuck", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // search
  const input = el.querySelector("#siteSearch");
  const out = el.querySelector("#searchOut");
  const idx = allProducts();
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { out.classList.remove("is-open"); return; }
    const hits = idx.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.catName.toLowerCase().includes(q) ||
      (p.varieties || []).some(v => (v.name || v).toLowerCase().includes(q))
    ).slice(0, 8);
    out.innerHTML = hits.length
      ? hits.map(p => `<a href="product.html?id=${p.id}">${p.name}<span class="s-cat">${p.catName} · ${p.groupName}</span></a>`).join("")
      : `<div class="s-empty">No products match “${input.value}”.</div>`;
    out.classList.add("is-open");
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(".search")) out.classList.remove("is-open");
  });
}

/* Reusable section divider: illustrated curling ocean waves with foam, spray and bubbles.
   Returns markup; place it as the first child of a position:relative section. */
function oceanWave() {
  // A wave's life, as five outlines with identical structure so they can morph into each other:
  // flat water -> low swell -> steep peak -> curling breaker -> collapsed pile -> flat again.
  const wrap = (mid) => `M-40 164 L 0 150 ${mid} L 440 164 V 560 H -40 Z`;
  const S_FLAT  = wrap("C 50 150, 95 148, 130 147 C 155 146, 180 146, 200 146 C 222 146, 242 147, 260 147 C 267 147.5, 274 148, 280 148 C 287 148, 294 148.5, 300 148.5 C 310 149, 320 149, 330 149 C 350 150, 375 150, 400 150");
  const S_SWELL = wrap("C 50 149, 95 140, 130 132 C 155 126, 180 122, 200 123 C 222 124, 242 127, 260 131 C 267 133, 274 135, 280 137 C 287 139, 294 140, 300 141 C 310 143, 320 144, 330 145 C 350 148, 375 150, 400 150");
  const S_PEAK  = wrap("C 50 144, 110 124, 160 98 C 190 82, 220 68, 248 70 C 270 72, 286 88, 292 106 C 294 112, 296 118, 298 122 C 300 128, 303 132, 306 136 C 312 142, 322 146, 336 148 C 356 150, 380 150, 400 150");
  const S_CURL  = wrap("C 50 140, 110 110, 150 70 C 180 38, 225 22, 265 30 C 300 38, 322 62, 318 86 C 315 100, 300 104, 292 96 C 296 80, 286 66, 268 66 C 244 66, 228 90, 236 116 C 244 140, 280 152, 400 150");
  const S_PILE  = wrap("C 50 144, 120 130, 170 112 C 200 100, 240 96, 275 100 C 300 104, 325 112, 335 122 C 338 127, 336 132, 332 134 C 336 134, 342 136, 346 138 C 352 141, 358 144, 366 146 C 378 149, 390 150, 400 150");
  const S_OUT   = wrap("C 50 150, 100 148, 150 146 C 190 145, 230 144, 270 144 C 300 144, 320 145, 335 146 C 342 146, 348 147, 354 147 C 360 148, 366 148, 372 148 C 380 149, 386 149, 392 150 C 395 150, 398 150, 400 150");
  // the foam, through the same stages: nothing -> white cap on the peak -> thick cap over the lip -> whitewater pile -> thin streak
  const F_NONE = "M196 124 C 198 123.5, 199 123, 200 123 C 201 123, 202 123, 203 123 C 204 123, 205 123.5, 206 124 C 205 124, 204 124, 203 124 C 202 124, 201 124, 200 124 C 199 124, 198 124, 196 124 Z";
  const F_CAP  = "M200 90 C 212 81, 226 73, 240 70 C 246 68, 253 69, 259 73 C 268 80, 277 92, 284 102 C 275 95, 266 88, 257 84 C 249 80, 240 79, 231 81 C 220 84, 210 88, 200 90 Z";
  const F_LIP  = "M126 106 C 146 70, 184 34, 225 22 C 256 13, 292 21, 311 44 C 327 62, 331 88, 314 103 C 301 101, 301 85, 297 71 C 281 45, 241 40, 211 56 C 181 71, 160 93, 126 106 Z";
  const F_PILE = "M196 108 C 222 92, 254 88, 280 94 C 306 99, 330 106, 347 118 C 362 128, 374 138, 386 149 C 361 151, 335 149, 310 141 C 285 133, 262 125, 240 119 C 225 115, 211 111, 196 108 Z";
  const F_OUT  = "M120 147 C 170 144, 220 143, 270 143 C 310 143, 340 144, 370 146 C 380 147, 390 148, 398 150 C 380 151, 350 151, 320 150 C 270 149, 220 149, 170 149 C 150 149, 135 148, 120 147 Z";
  const KT = "0;.2;.42;.57;.64;.78;1";
  const anim = (attr, values, t, kt) => `<animate attributeName="${attr}" dur="${t.dur}s" begin="-${t.at}s" repeatCount="indefinite" values="${values}" keyTimes="${kt || KT}"/>`;
  // x: where the wave is born, sc: its size, t: {dur, at} cycle length and offset, run: how far it travels while it lives
  const wave = (x, base, sc, c, t, run) => `<g transform="translate(${x} ${base - 150 * sc}) scale(${sc})"><g>
    <animateTransform attributeName="transform" type="translate" dur="${t.dur}s" begin="-${t.at}s" repeatCount="indefinite" values="0 0;${run * .62} 0;${run} 0" keyTimes="0;.57;1"/>
    <path fill="${c.body}" d="${S_FLAT}">${anim("d", [S_FLAT, S_SWELL, S_PEAK, S_CURL, S_CURL, S_PILE, S_OUT].join(";"), t)}</path>
    <g opacity="0">${anim("opacity", "0;0;0;1;1;0;0", t, "0;.2;.47;.57;.64;.69;1")}
      <path d="M250 50 C 215 62, 200 92, 205 120 C 208 138, 225 148, 250 152 C 300 156, 350 152, 400 150 C 280 152, 244 140, 236 116 C 228 90, 244 66, 268 66 C 262 56, 256 52, 250 50 Z" fill="${c.tube}"/>
      <path d="M40 150 C 90 136, 130 112, 165 80 C 190 56, 225 44, 250 50 C 215 62, 200 92, 205 120 C 208 138, 225 148, 250 152 Z" fill="${c.face}"/>
      <path d="M90 150 C 130 138, 160 116, 185 90 C 172 118, 150 138, 120 150 Z" fill="${c.lite}"/>
      <path d="M150 150 C 175 140, 188 122, 196 104 C 194 126, 186 142, 172 150 Z" fill="${c.body}"/>
    </g>
    <path d="M20 150 C 60 146, 100 138, 132 126 C 110 140, 80 148, 50 152 Z" fill="${c.lite}" opacity="0">${anim("opacity", "0;.5;.8;0;0;0;0", t)}</path>
    <path fill="#fff" d="${F_NONE}" opacity="0">${anim("d", [F_NONE, F_NONE, F_CAP, F_LIP, F_LIP, F_PILE, F_OUT].join(";"), t)}${anim("opacity", "0;0;1;1;1;1;0", t)}</path>
    <g fill="#fff" opacity="0">${anim("opacity", "0;0;0;1;1;0;0", t, "0;.2;.5;.57;.64;.68;1")}
      <path d="M186 52 C 208 36, 240 28, 264 32 C 244 38, 222 46, 206 60 Z M298 50 C 312 62, 318 78, 313 92 C 308 80, 304 66, 298 50 Z" fill="#c4e8fb"/>
      <circle class="ow-foam" cx="312" cy="102" r="9"/><circle class="ow-foam" style="animation-delay:-.6s" cx="298" cy="107" r="6.5"/><circle class="ow-foam" style="animation-delay:-1.1s" cx="326" cy="86" r="6"/>
      <circle class="ow-spray" cx="336" cy="40" r="3.4"/><circle class="ow-spray" style="animation-delay:-.8s" cx="300" cy="14" r="3"/><circle class="ow-spray" style="animation-delay:-1.5s" cx="346" cy="72" r="2.6"/><circle class="ow-spray" style="animation-delay:-1.1s" cx="250" cy="8" r="2.4"/>
    </g>
    <g fill="#fff" opacity="0">${anim("opacity", "0;0;0;0;0;1;0", t, "0;.2;.42;.57;.66;.78;1")}
      <circle class="ow-foam" cx="262" cy="104" r="15"/><circle class="ow-foam" style="animation-delay:-.5s" cx="296" cy="108" r="17"/><circle class="ow-foam" style="animation-delay:-.9s" cx="330" cy="120" r="14"/><circle class="ow-foam" style="animation-delay:-1.3s" cx="358" cy="134" r="10"/><circle class="ow-foam" style="animation-delay:-.2s" cx="232" cy="110" r="11"/>
      <circle class="ow-spray" cx="300" cy="84" r="3.2"/><circle class="ow-spray" style="animation-delay:-.9s" cx="340" cy="98" r="2.8"/><circle class="ow-spray" style="animation-delay:-1.6s" cx="268" cy="80" r="2.4"/>
    </g>
  </g></g>`;
  const tile3 = (inner) => [0, 1200, 2400].map(x => `<g transform="translate(${x} 0)">${inner}</g>`).join("");
  const SW1 = "M0 34 C 80 54, 150 50, 230 30 S 380 6, 470 28 S 610 56, 700 36 S 840 10, 930 30 S 1100 14, 1200 34";
  const SW2 = "M0 30 C 60 10, 110 8, 170 26 S 290 52, 360 30 S 470 4, 560 24 S 700 50, 780 32 S 900 6, 980 22 S 1120 50, 1200 30";
  const base = (y) => `M0 ${y} q150 -7 300 0 t300 0 t300 0 t300 0 V 500 H 0 Z`;
  // Front swells: no outlines. The white crest is a flat shape that shows as a thin, tapering sliver
  // because the coloured body sits on top of it, nudged down and sideways (like a brush stroke).
  const tile4 = (inner) => [-1200, 0, 1200, 2400].map(x => `<g transform="translate(${x} 0)">${inner}</g>`).join("");
  const swell = (path, y, sy, fill, cls, tone) => {
    const lay = (dx, dy, attr) => tile4(`<path ${attr} d="${path} V 600 H 0 Z" transform="translate(${dx} ${dy})"/>`);
    return `<g class="ow-wash" style="animation-delay:-${y % 5}s"><g transform="translate(0 ${y}) scale(1 ${sy})">${lay(0, 0, 'fill="#fff"')}${lay(8, 2.2 / sy, `fill="${tone}"`)}${lay(26, 7 / sy, cls ? `class="${cls}"` : `fill="${fill}"`)}</g></g>`;
  };
  const FAR  = { body: "#3f9be0", face: "#74d3ea", tube: "#2a6fc4", lite: "#c1eef8" };
  const MAIN = { body: "#1668c7", face: "#21b6cc", tube: "#0c3f8f", lite: "#86e2ee" };
  const far  = `<path d="${base(116)}" fill="${FAR.body}"/>`
    + wave(-20, 116, .5, FAR, { dur: 11, at: 2 }, 300) + wave(240, 116, .42, FAR, { dur: 9.5, at: 6 }, 280)
    + wave(520, 116, .54, FAR, { dur: 12, at: 9 }, 320) + wave(790, 116, .44, FAR, { dur: 10, at: 4 }, 280) + wave(1010, 116, .5, FAR, { dur: 11.5, at: 0 }, 300);
  const main = `<path d="${base(150)}" fill="${MAIN.body}"/>`
    + wave(-80, 150, 1, MAIN, { dur: 10, at: 0 }, 260) + wave(300, 150, .78, MAIN, { dur: 8.5, at: 5 }, 300)
    + wave(610, 150, .94, MAIN, { dur: 11, at: 7.5 }, 270) + wave(920, 150, .7, MAIN, { dur: 9, at: 2.5 }, 300);
  return `<div class="oceanw" aria-hidden="true"><svg viewBox="0 0 2400 200" preserveAspectRatio="xMinYMax meet">
  <g>${tile3(far)}</g>
  <g>${tile3(main)}</g>
  <g class="ow-l ow-l--3">${swell(SW1, 136, 1, "#2fb4de", "", "#9fe3f4")}</g>
  <g class="ow-l ow-l--4">${swell(SW2, 168, .62, "", "ow-front", "#1668c7")}</g>
  </svg></div>`;
}

function buildFooter() {
  const cats = Object.entries(CATALOG);
  const pops = POPULAR.map(findProduct).filter(Boolean);
  const f = document.createElement("footer");
  f.className = "foot"; f.id = "footer";
  f.innerHTML = `
  ${oceanWave()}
  <div class="wrap">
    <div class="foot__grid">
      <div class="foot__brand">
        <a class="brand" href="index.html">${LOGO_SVG}
          <span class="brand__txt"><span class="brand__name">${SITE.name}</span><br><span class="brand__sub">${SITE.sub}</span></span>
        </a>
        <p>Exporting premium Indian agricultural commodities worldwide with a focus on quality, transparency, and reliable service.</p>
        <div class="foot__contact">
          <a href="tel:${SITE.phone.replace(/[^+\d]/g, "")}">${SITE.phone}</a>
          <a href="mailto:${SITE.email}">${SITE.email}</a>
          <span style="font-size:13.5px;color:var(--muted);display:block;margin-top:8px;line-height:1.7">${SITE.address}</span>
        </div>
      </div>
      <div>
        <h5>Quick Links</h5>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="products.html">Products</a></li>
          <li><a href="about.html">Why Us</a></li>
          <li><a href="index.html#presence">Presence</a></li>
          <li><a href="index.html#faq">FAQ</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div>
        <h5>Regions Served</h5>
        <ul>
          <li><a href="#">Americas · Europe</a></li>
          <li><a href="#">Middle East</a></li>
          <li><a href="#">Asia · Africa</a></li>
          <li><a href="#">Australia · CIS</a></li>
        </ul>
      </div>
      <div>
        <h5>Categories</h5>
        <ul>${cats.map(([cid, c]) => `<li><a href="${catLink(cid)}">${c.name}</a></li>`).join("")}</ul>
      </div>
      <div>
        <h5>Popular</h5>
        <ul>${pops.map(p => `<li><a href="product.html?id=${p.id}">${p.name}</a></li>`).join("")}</ul>
      </div>
    </div>
    <div class="foot__bottom">
      <span>© ${new Date().getFullYear()} ${SITE.legal}. All rights reserved.</span>
      <span>ISO Certified · FSSAI Compliant · APEDA Registered</span>
    </div>
  </div>`;
  document.body.appendChild(f);
  const ow = f.querySelector(".oceanw"), owSvg = ow && ow.querySelector("svg");
  if (owSvg && matchMedia("(prefers-reduced-motion: reduce)").matches) { owSvg.setCurrentTime(4); owSvg.pauseAnimations(); }
  else if (owSvg && "IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => {
    ow.classList.toggle("is-off", !e.isIntersecting);
    e.isIntersecting ? owSvg.unpauseAnimations() : owSvg.pauseAnimations();
  }), { rootMargin: "120px" }).observe(ow);

  const wa = document.createElement("a");
  wa.className = "wa"; wa.href = SITE.whatsapp; wa.target = "_blank"; wa.rel = "noopener";
  wa.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.5.5c-.1.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .2 0 .7-.2 1.3z"/></svg>
    Chat with us`;
  // pre-fill the chat at click time so a product page passes its product name
  wa.addEventListener("click", () => {
    const pn = document.getElementById("pdName");
    wa.href = SITE.whatsapp + "?text=" + encodeURIComponent(SITE.whatsappText + (pn ? pn.textContent : ""));
  });
  document.body.appendChild(wa);
}

/* scroll-reveal — fires once per element; siblings in the same parent stagger 60ms (capped) */
function initReveal() {
  // index children of grids so CSS can stagger them (--i drives --rv-delay)
  document.querySelectorAll(".why, .stats, .pgrid, .catgrid").forEach(grid =>
    [...grid.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 8))));
  // .rv siblings that share a parent rise in sequence instead of all at once
  document.querySelectorAll(".rv").forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains("rv"));
    const idx = sibs.indexOf(el);
    if (sibs.length > 1 && idx > 0 && !el.style.getPropertyValue("--rv-delay"))
      el.style.setProperty("--rv-delay", Math.min(idx, 8) * 60 + "ms");
  });
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: "0px 0px -40px" });
  document.querySelectorAll(".rv").forEach(el => io.observe(el));
  // clear the delay after the reveal so later transitions aren't held back
  document.addEventListener("transitionend", e => {
    if (e.target.classList && e.target.classList.contains("is-in")) e.target.style.removeProperty("--rv-delay");
  });
}

/* looping strips only run while on screen (and while the tab is visible) */
function initLoopGating() {
  const loops = document.querySelectorAll(".strip, .tradefeed, .voyage");
  if (!loops.length) return;
  const io = new IntersectionObserver(es =>
    es.forEach(e => e.target.classList.toggle("is-offscreen", !e.isIntersecting)), { threshold: 0 });
  loops.forEach(el => io.observe(el));
  document.addEventListener("visibilitychange", () =>
    loops.forEach(el => el.classList.toggle("is-offscreen", document.hidden)));
}

/* FAQ accordion — pass [[q,a],...] and a container */
function renderFAQ(container, faqs, openFirst = true) {
  container.innerHTML = faqs.map(([q, a], i) => `
    <div class="faq__item${openFirst && i === 0 ? " is-open" : ""}">
      <button class="faq__q">${q}<span class="faq__ico"></span></button>
      <div class="faq__a"><p>${a}</p></div>
    </div>`).join("");
  container.querySelectorAll(".faq__item").forEach(item => {
    const btn = item.querySelector(".faq__q");
    const body = item.querySelector(".faq__a");
    const sync = () => { body.style.maxHeight = item.classList.contains("is-open") ? body.scrollHeight + "px" : "0"; };
    btn.addEventListener("click", () => {
      const was = item.classList.contains("is-open");
      container.querySelectorAll(".faq__item").forEach(x => {
        x.classList.remove("is-open");
        x.querySelector(".faq__a").style.maxHeight = "0";
      });
      if (!was) { item.classList.add("is-open"); sync(); }
    });
    sync();
  });
}

/* query param */
function qp(name) { return new URLSearchParams(location.search).get(name); }

/* repaint textures on resize (debounced) */
let _rzT;
addEventListener("resize", () => {
  clearTimeout(_rzT);
  _rzT = setTimeout(() => paintAllTextures(), 220);
});

document.addEventListener("DOMContentLoaded", () => {
  buildNav();
  buildFooter();
  if (typeof pageInit === "function") pageInit();
  paintAllTextures();
  initReveal();
  initLoopGating();
});
