// Draws the map. You only need to edit places.js.
(function () {
  if (!window.L) return;   // no internet: skip the map
  const section = document.createElement("section");
  section.id = "map";
  section.innerHTML = `<h2>Interactive map: Tenkasi</h2>
    <p>Zoom, click a point, or switch layers on and off.</p>
    <div id="map-box" style="height:460px;border-radius:12px;position:relative;z-index:0;color:#14324A"></div>`;
  document.getElementById("services").before(section);

  const link = document.createElement("a");
  link.href = "#map";
  link.textContent = "Map";
  document.querySelector('nav a[href="#contact"]').before(link);

  const map = L.map("map-box", { scrollWheelZoom: false }).setView([8.95, 77.3], 12);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  const colours = ["#B03526", "#2F6B4F", "#14324A", "#80552F"];
  const layers = {};
  places.forEach(p => {
    if (!layers[p.type]) layers[p.type] = L.layerGroup().addTo(map);
    const colour = colours[Object.keys(layers).indexOf(p.type) % colours.length];
    L.circleMarker([p.lat, p.lng], { radius: 9, color: "#fff", weight: 2, fillColor: colour, fillOpacity: 1 })
      .bindPopup(`<b>${p.name}</b><br>${p.note}`)
      .addTo(layers[p.type]);
  });
  L.control.layers(null, layers, { collapsed: false }).addTo(map);
})();
