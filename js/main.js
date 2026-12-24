// This file displays your data. You don't need to edit it.
const get = id => document.getElementById(id);
const card = html => `<div class="card">${html}</div>`;

get("name").textContent = profile.name;
get("headline").textContent = profile.headline;
get("about-text").textContent = profile.about;
get("initials").textContent = profile.name.slice(0, 2).toUpperCase();
get("photo").onerror = e => e.target.remove();   // no photo yet: show initials
get("photo").src = profile.photo;
if (profile.background) document.querySelector("header").style.backgroundImage =
  `linear-gradient(#E8EEF0e6,#E8EEF0e6), url("${profile.background}")`;
if (contact.resume) get("resume").href = contact.resume; else get("resume").remove();

Object.entries(skills).forEach(([group, list]) => {
  const box = document.createElement("div");
  box.className = "card";
  box.innerHTML = `<h3>${group}</h3>${list.join("<br>")}`;
  get("skill-list").append(box);
  const label = document.createElement("label");
  label.innerHTML = `<input type="checkbox" checked> ${group}`;
  label.firstChild.onchange = e => box.hidden = !e.target.checked;
  get("toggles").append(label);
});

get("jobs").innerHTML = experience.map(j =>
  `<h3>${j.role}, ${j.company}</h3><div class="date">${j.dates}</div><ul>${j.points.map(p => `<li>${p}</li>`).join("")}</ul>`).join("");
get("schools").innerHTML = education.map(s =>
  `<h3>${s.title}</h3><p>${s.place}<br><span class="date">${s.detail}</span></p>`).join("");
get("project-list").innerHTML = projects.map(p => card(
  (p.image ? `<img src="${p.image}" alt="${p.title}">` : "") +
  `<h3>${p.title}</h3><p>${p.text}</p>` +
  (p.status ? `<p class="tag">${p.status}</p>` : "") +
  (p.file ? `<a href="${p.file}" target="_blank">View</a> | <a href="${p.file}" download>Download</a>` : ""))).join("");
get("service-list").innerHTML = services.map(s => card(`<h3>${s.title}</h3><p>${s.text}</p>`)).join("");
get("activity-list").innerHTML = activities.map(a => `<p>${a}</p>`).join("");
get("contact-links").innerHTML = `<a href="mailto:${contact.email}">${contact.email}</a>` +
  (contact.linkedin ? ` | <a href="${contact.linkedin}" target="_blank">LinkedIn</a>` : "");

// LiDAR animation: scattered dots settle into hills
const canvas = get("cloud"), pen = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dots = Array.from({ length: 900 }, (_, i) => ({ x: Math.random(), y: Math.random(), row: i % 6 }));
let step = still ? 1 : 0;
function draw() {
  const w = canvas.width = canvas.offsetWidth, h = canvas.height = canvas.offsetHeight;
  dots.forEach(d => {
    const hill = h - 120 + d.row * 18 + Math.sin(d.x * 9 + d.row / 3) * 30;
    pen.fillStyle = d.row % 2 ? "#2F6B4F" : "#80552F";
    pen.fillRect(d.x * w, d.y * h + (hill - d.y * h) * step, 3, 3);
  });
  if (step < 1) { step = Math.min(1, step + 0.01); requestAnimationFrame(draw); }
}
draw();
addEventListener("resize", () => { if (step === 1) draw(); });
