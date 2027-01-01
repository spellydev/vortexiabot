/* Vortexia fully-3D pizza — procedural Three.js model, no emblem in center.
   Drag / touch to spin (with inertia), auto-rotates + floats continuously. */
(function () {
  const canvas = document.getElementById('pizza3d');
  if (!canvas) return;
  const fallback = document.querySelector('.pizza-fallback');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
    .then(init)
    .catch(() => { canvas.style.display = 'none'; if (fallback) fallback.style.display = ''; });

  function init(THREE) {
    if (fallback) fallback.style.display = 'none';
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 1.6, 8.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffe0b3, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.PointLight(0xff7a00, 30, 20); rim.position.set(-5, 2, -3); scene.add(rim);
    const fill = new THREE.PointLight(0xffd23f, 12, 18); fill.position.set(0, -3, 5); scene.add(fill);

    const mat = (color, rough = 0.55, extra = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05, ...extra });

    const tilt = new THREE.Group();          // drag up/down tilts this
    const spin = new THREE.Group();          // drag left/right + auto-rotate
    tilt.add(spin); scene.add(tilt);
    tilt.rotation.x = 0.98;

    // --- crust base + puffy golden edge ---
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.05, 0.34, 72), mat(0xc97a2b, 0.8));
    base.castShadow = base.receiveShadow = true; spin.add(base);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.30, 24, 90), mat(0xe09a3e, 0.65));
    edge.rotation.x = Math.PI / 2; edge.position.y = 0.16;
    edge.castShadow = true; spin.add(edge);
    // toasted spots on crust edge
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.1;
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 4) * 0.02, 12, 12), mat(0xa85a17, 0.9));
      spot.scale.y = 0.45;
      spot.position.set(Math.cos(a) * 2.02, 0.40, Math.sin(a) * 2.02);
      spin.add(spot);
    }

    // --- sauce + molten cheese ---
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 0.10, 72), mat(0xb93a12, 0.5));
    sauce.position.y = 0.20; spin.add(sauce);
    const cheese = new THREE.Mesh(
      new THREE.CylinderGeometry(1.90, 1.94, 0.13, 72),
      mat(0xffb300, 0.32, { emissive: 0xcc6600, emissiveIntensity: 0.18 })
    );
    cheese.position.y = 0.27; cheese.receiveShadow = true; spin.add(cheese);
    // cheese blobs + drips over the edge
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + Math.sin(i * 7) * 0.12;
      const drip = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.05, 16, 16),
        mat(0xffc21f, 0.3, { emissive: 0xcc6600, emissiveIntensity: 0.15 }));
      drip.scale.set(1, 1.7 + (i % 4) * 0.35, 1);
      drip.position.set(Math.cos(a) * 1.92, 0.16, Math.sin(a) * 1.92);
      spin.add(drip);
    }
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4, r = 0.35 + (i % 7) * 0.21;
      const blob = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 3) * 0.05, 14, 14), mat(0xffc93f, 0.35));
      blob.scale.y = 0.35;
      blob.position.set(Math.cos(a) * r, 0.35, Math.sin(a) * r);
      spin.add(blob);
    }

    // --- pepperoni (center is a pepperoni — NO emblem) ---
    const pepPos = [[0, 0], [0.95, -0.55], [-0.9, -0.6], [0.55, 0.85], [-0.6, 0.8],
                    [1.35, 0.45], [-1.35, 0.35], [0.15, -1.3], [-0.25, 1.35]];
    pepPos.forEach(([px, pz], i) => {
      const g = new THREE.Group();
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.08, 36), mat(0xb32318, 0.45));
      cup.castShadow = true; g.add(cup);
      const rimP = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.055, 12, 36), mat(0x8f1a10, 0.5));
      rimP.rotation.x = Math.PI / 2; rimP.position.y = 0.045; g.add(rimP);
      const shine = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 28), mat(0xd63a26, 0.25));
      shine.position.y = 0.05; g.add(shine);
      g.position.set(px, 0.38, pz);
      g.rotation.y = i * 1.3;
      spin.add(g);
    });

    // --- basil leaves ---
    [[0.7, 0.15], [-0.45, -1.05], [1.15, -1.05], [-1.15, -0.15], [0.35, 1.15], [-0.95, 1.15]].forEach(([px, pz], i) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 12), mat(0x2e9e44, 0.5));
      leaf.scale.set(1.25, 0.22, 0.65);
      leaf.position.set(px, 0.40, pz);
      leaf.rotation.y = i * 1.05;
      leaf.castShadow = true;
      spin.add(leaf);
    });

    // --- onion rings + chili flakes ---
    [[-0.15, -0.75], [1.0, 0.95], [-1.05, 0.75]].forEach(([px, pz]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.035, 10, 32), mat(0xf3e5ff, 0.4));
      ring.rotation.x = Math.PI / 2; ring.position.set(px, 0.42, pz); spin.add(ring);
    });
    for (let i = 0; i < 40; i++) {
      const a = i * 2.7, r = 0.25 + (i % 9) * 0.18;
      const flake = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.035), mat(i % 3 ? 0xd43d00 : 0x3d7a1e, 0.7));
      flake.position.set(Math.cos(a) * r, 0.42, Math.sin(a) * r);
      flake.rotation.y = a * 3;
      spin.add(flake);
    }

    // --- soft shadow catcher ---
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(2.5, 48),
      new THREE.ShadowMaterial({ opacity: 0.35 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.15; shadow.receiveShadow = true;
    scene.add(shadow);

    // --- steam + sparkle particles ---
    function points(n, color, size, spread, yBase) {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spread;
        pos[i * 3 + 1] = yBase + Math.random() * 2.6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * spread;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({
        color, size, transparent: true, opacity: 0.55, depthWrite: false }));
      scene.add(pts); return pts;
    }
    const steam = points(70, 0xffffff, 0.055, 3.4, 0.7);
    const sparks = points(90, 0xffd23f, 0.05, 6.4, -1.4);

    // --- floating ingredient orbs around the pizza ---
    const orbs = [];
    [[-3.1, 1.3, 0xd63a26], [3.15, 0.9, 0x2e9e44], [-2.9, -1.2, 0xffb300], [3.0, -1.5, 0xff7a00]]
      .forEach(([ox, oy, col], i) => {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20),
          mat(col, 0.3, { emissive: col, emissiveIntensity: 0.25 }));
        orb.position.set(ox, oy, -0.6); scene.add(orb); orbs.push({ orb, oy, i });
      });

    // --- touch / drag rotate with inertia ---
    let dragging = false, lastX = 0, lastY = 0, vel = 0, tiltTarget = 0.98, interacted = false;
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Interactive 3D pizza — drag or touch to spin');
    canvas.addEventListener('pointerdown', e => {
      dragging = true; interacted = true; lastX = e.clientX; lastY = e.clientY; vel = 0;
      canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing';
      document.querySelector('.drag-hint')?.classList.add('hide');
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      spin.rotation.y += dx * 0.012;
      vel = dx * 0.012;
      tiltTarget = Math.max(0.45, Math.min(1.45, tiltTarget + dy * 0.006));
    });
    const endDrag = () => { dragging = false; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

    function resize() {
      const w = canvas.clientWidth || 560, h = canvas.clientHeight || 560;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(canvas); resize();

    let running = true, t = 0, last = performance.now();
    new IntersectionObserver(e => { running = e[0].isIntersecting; }).observe(canvas);

    function frame(now) {
      requestAnimationFrame(frame);
      if (!running) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      t += dt;
      if (!dragging) {
        spin.rotation.y += vel;                 // inertia after flick
        vel *= 0.94;
        if (!reduced && Math.abs(vel) < 0.004) spin.rotation.y += dt * 0.45; // always animated
        tiltTarget += (0.98 - tiltTarget) * dt * 0.6;  // ease back to hero angle
      }
      tilt.rotation.x += (tiltTarget - tilt.rotation.x) * Math.min(1, dt * 8);
      tilt.position.y = reduced ? 0 : Math.sin(t * 1.6) * 0.14;   // float
      tilt.rotation.z = reduced ? 0 : Math.sin(t * 0.9) * 0.03;
      const sp = steam.geometry.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        let y = sp.getY(i) + dt * 0.45;
        if (y > 3.4) y = 0.7;
        sp.setY(i, y); sp.setX(i, sp.getX(i) + Math.sin(t * 2 + i) * dt * 0.08);
      }
      sp.needsUpdate = true;
      sparks.rotation.y = t * 0.12;
      orbs.forEach(({ orb, oy, i }) => {
        orb.position.y = oy + Math.sin(t * 1.8 + i * 1.7) * 0.18;
        orb.rotation.y = t * (0.6 + i * 0.2);
      });
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    canvas.dataset.ready = '1';
    window.__pizzaSpin = () => spin.rotation.y; // QA hook
  }
})();
