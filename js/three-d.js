// 3D EFFECTS. To remove them, delete the two lines you added in index.html.
(function () {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1) Cards tilt towards the mouse
  if (!still && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card, .photo").forEach(el => {
      el.style.transition = "transform .15s, box-shadow .15s";
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) scale(1.03)`;
        el.style.boxShadow = "0 18px 35px rgba(0,0,0,.4)";
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; el.style.boxShadow = ""; });
    });
  }

  // 2) 3D terrain made of points and lines
  if (!window.THREE) return;              // no internet: keep the old dots
  const header = document.querySelector("header");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
  catch (e) { return; }                   // old device: keep the old dots
  document.getElementById("cloud").style.display = "none";
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  header.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 6, 17);
  camera.lookAt(0, 0, 0);

  const shape = new THREE.PlaneGeometry(36, 36, 60, 60);
  const pos = shape.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 0.45) * Math.cos(y * 0.4) * 1.6 + Math.sin((x + y) * 0.9) * 0.4);
  }
  shape.rotateX(-Math.PI / 2);

  const land = new THREE.Group();
  land.add(new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: 0x5fd0a0, wireframe: true, transparent: true, opacity: 0.14 })));
  land.add(new THREE.Points(shape, new THREE.PointsMaterial({ color: 0xe0b27a, size: 0.09 })));
  land.position.y = -5;
  scene.add(land);

  function resize() {
    const w = header.clientWidth, h = header.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  addEventListener("resize", resize);
  resize();

  function spin() {
    land.rotation.y += 0.0015;            // bigger number = faster
    renderer.render(scene, camera);
    requestAnimationFrame(spin);
  }
  if (!still) spin();
})();
