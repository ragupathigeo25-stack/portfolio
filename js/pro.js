// PRO 3D + TOUCH + TERMINAL. Delete this file's line in index.html to undo.
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector("header");
  const el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls || "" });

  const style = el("style");
  style.textContent = `
    #cloud { display:none; }
    header { touch-action:pan-y; cursor:grab; overflow:hidden; } header:active { cursor:grabbing; }
    .scan { position:absolute; inset:0; width:100%; height:100%; }
    .hint { position:absolute; left:0; right:0; bottom:14px; text-align:center; font:14px Consolas,monospace; color:var(--green); pointer-events:none; }
    .term { background:#08131d; border:1px solid rgba(95,208,160,.4); border-radius:12px; overflow:hidden;
      box-shadow:0 30px 60px rgba(0,0,0,.5), 0 0 40px rgba(95,208,160,.12); font:15px/1.7 Consolas,"Courier New",monospace; }
    .term-top { padding:10px 16px; background:#16303F; color:var(--brown); }
    .term pre { margin:0; padding:18px; height:240px; overflow:auto; white-space:pre-wrap; font:inherit; color:#E8EEF0; }
    .term-keys { display:flex; flex-wrap:wrap; gap:8px; padding:0 18px 18px; }
    .term-keys button { font:inherit; background:none; color:var(--green); border:1px solid var(--green); border-radius:6px; padding:8px 14px; cursor:pointer; }
    .term-keys button:hover { background:var(--green); color:#08131d; }
    .card, .btn, .term-keys button, #contact a { position:relative; overflow:hidden; -webkit-tap-highlight-color:transparent; }
    .ripple { position:absolute; width:20px; height:20px; margin:-10px; border-radius:50%; background:rgba(95,208,160,.5); pointer-events:none; }
  `;
  document.head.append(style);

  // 1) 3D LiDAR scene: drag to rotate, tap to send a wave
  const canvas = el("canvas", "scan"), pen = canvas.getContext("2d");
  const hint = el("div", "hint");
  hint.textContent = "drag to rotate, tap to scan";
  header.prepend(canvas);
  header.append(hint);

  const points = [], SIZE = 46;
  for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) {
    const x = (i / (SIZE - 1) - .5) * 20, z = (j / (SIZE - 1) - .5) * 20;
    points.push({ x, z, y: Math.sin(x * .55) * Math.cos(z * .5) * 1.4 + Math.sin((x + z) * 1.1) * .35 });
  }
  let angle = .6, speed = 0, tilt = .45, last = null, start = null, waves = [], visible = true, w, h;

  function size() {
    const ratio = Math.min(devicePixelRatio, 2);
    w = header.clientWidth; h = header.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(0);
  }
  function draw(time) {
    pen.clearRect(0, 0, w, h);
    const cos = Math.cos(angle), sin = Math.sin(angle), focal = Math.max(w, 600) * .8;
    const sweep = (time / 300) % 28 - 14;
    waves = waves.filter(wave => time - wave.t < 2500);
    points.forEach(p => {
      const x = p.x * cos - p.z * sin, z = p.x * sin + p.z * cos;
      let lift = p.y, glow = Math.max(0, 1 - Math.abs(p.x - sweep));
      waves.forEach(wave => {
        const gap = Math.abs(Math.hypot(p.x, p.z) - (time - wave.t) / 150);
        if (gap < 1.5) { lift += (1.5 - gap) * .9; glow = 1; }
      });
      const depth = z * Math.cos(tilt) + 18, scale = focal / depth;
      const sx = w / 2 + x * scale, sy = h * .85 + (z * Math.sin(tilt) * .6 - lift) * scale * .55;
      pen.globalAlpha = Math.min(1, Math.max(.15, 1.4 - depth / 24)) * (.5 + glow * .5);
      pen.fillStyle = glow > .2 ? "#E8FFF5" : p.y > .5 ? "#E0B27A" : "#5FD0A0";
      const dot = Math.max(1, scale * .035) + glow;
      pen.fillRect(sx, sy, dot, dot);
    });
    pen.globalAlpha = 1;
  }
  function frame(time) {
    if (visible) {
      if (last === null) { angle += .0016 + speed; speed *= .94; }
      draw(time);
    }
    requestAnimationFrame(frame);
  }
  header.addEventListener("pointerdown", e => { if (!e.target.closest("a")) { last = e.clientX; start = e.clientX; } });
  addEventListener("pointermove", e => {
    if (last === null) return;
    speed = (e.clientX - last) * .006; angle += speed; last = e.clientX;
    if (still) draw(0);
  });
  addEventListener("pointerup", e => {
    if (last !== null && Math.abs(e.clientX - start) < 6 && !still) waves.push({ t: performance.now() });
    last = null;
  });
  addEventListener("pointercancel", () => last = null);
  new IntersectionObserver(items => visible = items[0].isIntersecting).observe(header);
  addEventListener("resize", size);
  size();
  if (!still) requestAnimationFrame(frame);

  // 2) Terminal: reads your own data files
  const commands = {
    whoami: () => `${profile.name}\n${profile.headline}`,
    skills: () => Object.entries(skills).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n"),
    experience: () => experience.map(j => `${j.role} @ ${j.company} (${j.dates})`).join("\n"),
    projects: () => projects.map(p => `${p.title}${p.status ? " [" + p.status + "]" : ""}`).join("\n"),
    contact: () => [contact.email, contact.linkedin].filter(Boolean).join("\n")
  };
  const section = el("section");
  section.innerHTML = `<h2>Ask my terminal</h2><div class="term"><div class="term-top">ragupathi@gis: ~</div><pre aria-live="polite"></pre><div class="term-keys"></div></div>`;
  document.getElementById("skills").before(section);
  const screen = section.querySelector("pre");
  let timer;
  function run(name) {
    clearInterval(timer);
    const text = `$ ${name}\n${commands[name]()}`;
    let n = still ? text.length : 0;
    screen.textContent = text.slice(0, n);
    timer = setInterval(() => {
      screen.textContent = text.slice(0, n += 3);
      screen.scrollTop = screen.scrollHeight;
      if (n >= text.length) clearInterval(timer);
    }, 16);
  }
  Object.keys(commands).forEach(name => {
    const button = el("button");
    button.textContent = name;
    button.onclick = () => run(name);
    section.querySelector(".term-keys").append(button);
  });
  run("whoami");

  // 3) Touch and click response: ripple + 3D press
  addEventListener("pointerdown", e => {
    const box = e.target.closest(".card, .btn, .term-keys button, #contact a");
    if (!box || still) return;
    const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const dot = el("span", "ripple");
    dot.style.left = x + "px"; dot.style.top = y + "px";
    box.append(dot);
    dot.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(18)", opacity: 0 }], 600).onfinish = () => dot.remove();
    box.animate([{ transform: "perspective(700px) rotateX(0) rotateY(0)" },
      { transform: `perspective(700px) rotateX(${(.5 - y / r.height) * 14}deg) rotateY(${(x / r.width - .5) * 14}deg) scale(.97)` },
      { transform: "perspective(700px) rotateX(0) rotateY(0)" }], { duration: 450, easing: "ease-out" });
  });
})();
