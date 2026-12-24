// WHOLE-PAGE POLISH. Edit the two lists below. Keep the quotes and commas.
(function () {
  const roles = ["GIS Analyst", "LiDAR Annotator", "QGIS Mapping"];
  const stats = [            // [number, text after number, label]
    [1, " year", "GIS experience"],
    [95, "%", "annotation accuracy"],
    [10, "", "frames/tiles per day"]
  ];

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = s => document.querySelectorAll(s);
  const make = (tag, cls, html = "") => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });

  // 1) Extra styling
  document.head.append(make("style", "", `
    nav { background:color-mix(in srgb, var(--bg) 75%, transparent); backdrop-filter:blur(10px); }
    nav a { padding:2px 4px; border-bottom:2px solid transparent; }
    nav a.active { color:var(--green); border-color:var(--green); }
    h2 { border:0; font-size:2rem; }
    h2::after { content:""; display:block; width:70px; height:4px; margin-top:8px; background:var(--green); }
    .card { border-radius:12px; border:1px solid rgba(127,160,170,.25); border-top:4px solid var(--green);
      background-image:radial-gradient(circle at var(--mx,-50%) var(--my,-50%), rgba(95,208,160,.18), transparent 55%); }
    .btn { border-radius:30px; transition:translate .2s, box-shadow .2s; }
    .btn:hover { translate:0 -3px; box-shadow:0 8px 24px rgba(95,208,160,.35); }
    .photo { box-shadow:0 0 0 8px rgba(95,208,160,.15), 0 0 50px rgba(95,208,160,.3); }
    .role { color:var(--green); font:800 1.3rem Overpass,sans-serif; min-height:2.2rem; margin-top:10px; }
    .stats { text-align:center; } .stats b { display:block; font:800 2.6rem Overpass,sans-serif; color:var(--green); }
    .route h3 { position:relative; }
    .route h3::before { content:""; position:absolute; left:-31px; top:4px; width:14px; height:14px; border-radius:50%; background:var(--green); }
    .bar { position:fixed; top:0; left:0; height:4px; z-index:5; background:var(--green); }
    .up { position:fixed; right:18px; bottom:18px; z-index:5; width:46px; height:46px; border-radius:50%; border:0;
      background:var(--green); color:var(--bg); font-size:22px; cursor:pointer; }
  `));

  // 2) Typing job titles under your name
  const role = make("div", "role");
  document.getElementById("name").after(role);
  let word = 0, n = 0, step = 1;
  (function type() {
    if (still) { role.textContent = roles.join(" | "); return; }
    n += step;
    role.textContent = roles[word].slice(0, n) + "▌";
    let wait = step > 0 ? 90 : 45;
    if (n === roles[word].length) { step = -1; wait = 1500; }
    else if (n === 0) { step = 1; word = (word + 1) % roles.length; }
    setTimeout(type, wait);
  })();

  // 3) Number highlights
  const row = make("section", "grid stats", stats.map(s => `<div class="card"><b>${s[0]}${s[1]}</b>${s[2]}</div>`).join(""));
  document.getElementById("about").before(row);

  // 4) Progress bar, back-to-top button, highlighted menu
  const bar = make("div", "bar"), up = make("button", "up", "↑");
  up.setAttribute("aria-label", "Back to top");
  up.onclick = () => scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  document.body.append(bar, up);
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    up.hidden = scrollY < 500;
    let current = "home";
    all("header, section[id]").forEach(s => { if (s.getBoundingClientRect().top < innerHeight / 3) current = s.id; });
    if (max > 0 && scrollY >= max - 2) current = "contact";
    all("nav a").forEach(a => a.classList.toggle("active", a.hash === "#" + current));
  }
  addEventListener("scroll", onScroll);
  onScroll();

  // 5) Light follows the mouse across cards
  all(".card").forEach(c => c.addEventListener("mousemove", e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  if (still) return;   // no movement below for reduced-motion users

  // 6) Items rise in one after another, numbers count up
  const watcher = new IntersectionObserver(items => items.forEach(item => {
    if (!item.isIntersecting) return;
    const el = item.target;
    const order = [...el.parentElement.children].indexOf(el);
    el.animate([{ opacity: 0, translate: "0 60px", rotate: "x 30deg" }, { opacity: 1, translate: "0 0", rotate: "x 0deg" }],
      { duration: 700, delay: (order % 4) * 120, easing: "ease-out", fill: "backwards" });
    const num = el.querySelector("b");
    if (num && el.closest(".stats")) {
      const s = stats[order], start = performance.now();
      (function count(now) {
        const t = Math.min(1, Math.max(0, now - start) / 1400);
        num.textContent = Math.round(s[0] * t) + s[1];
        if (t < 1) requestAnimationFrame(count);
      })(start);
    }
    watcher.unobserve(el);
  }), { threshold: 0.15 });
  all("section h2, .card, .route h3, .route p, .route ul").forEach(el => watcher.observe(el));

  // 7) Floating photo and depth in the top section
  document.querySelector(".photo").animate([{ translate: "0 0" }, { translate: "0 -14px" }],
    { duration: 2500, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
  const header = document.querySelector("header"), words = document.querySelector(".hero > div");
  words.style.transition = "translate .2s";
  header.addEventListener("mousemove", e => {
    words.style.translate = `${(e.clientX / innerWidth - .5) * -18}px ${(e.clientY / innerHeight - .5) * -12}px`;
  });
  header.addEventListener("mouseleave", () => words.style.translate = "");
})();
