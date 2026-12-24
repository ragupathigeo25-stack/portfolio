// Displays your certificates. You only need to edit certificates.js.
(function () {
  if (!certificates.length) return;   // empty list: no section
  const section = document.createElement("section");
  section.id = "certificates";
  section.innerHTML = `<h2>Certificates</h2><div class="grid">${certificates.map(c => `
    <div class="card">
      ${c.image ? `<img src="${c.image}" alt="${c.title}">` : ""}
      <h3>${c.title}</h3>
      <p>${c.issuer}<br><span class="date">${c.date}</span></p>
      ${c.file ? `<a href="${c.file}" target="_blank">View</a> | <a href="${c.file}" download>Download</a>` : ""}
    </div>`).join("")}</div>`;
  document.getElementById("projects").before(section);

  const link = document.createElement("a");
  link.href = "#certificates";
  link.textContent = "Certificates";
  document.querySelector('nav a[href="#projects"]').before(link);
})();
