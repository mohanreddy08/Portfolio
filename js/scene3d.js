(function () {
  "use strict";

  const SKILL_NODES = [
    { label: "Java", detail: "Core: OOP, Collections, Exception Handling" },
    { label: "Spring Boot", detail: "Backend: REST APIs, Spring MVC, Data JPA" },
    { label: "Hibernate ORM", detail: "Persistence: Entity Mapping & Transactions" },
    { label: "Oracle SQL", detail: "Database: Normalized Enterprise Schemas" },
    { label: "MySQL", detail: "Database: Relational Schemas & Queries" },
    { label: "React", detail: "Frontend: LARYNX-AI Clinical Interface" },
    { label: "FastAPI", detail: "AI API: Automated Lesion Inference" },
    { label: "EfficientNet-B3", detail: "Deep Learning: Feature Extraction" },
    { label: "ConvNeXt", detail: "Deep Learning: Hybrid Feature Fusion" },
    { label: "AWS Cloud", detail: "Certified Cloud Practitioner (Oct 2025)" },
    { label: "Salesforce LWC", detail: "Internship: Apex, SOQL & CRM Flows" },
    { label: "HTML5 / CSS3 / JS", detail: "Frontend: Responsive Grid, Flexbox, DOM" }
  ];

  const PALETTES = {
    dark: {
      primary: 0x38bdf8,
      secondary: 0x2dd4bf,
      accent: 0xf59e0b,
      particle: 0x7dd3fc,
      lineOpacity: 0.24,
      wireOpacity: 0.34
    },
    light: {
      primary: 0x0284c7,
      secondary: 0x0d9488,
      accent: 0xd97706,
      particle: 0x0369a1,
      lineOpacity: 0.18,
      wireOpacity: 0.26
    }
  };

  const state = {
    enabled: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    theme: document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark",
    bgController: null,
    orbitController: null
  };

  function getPalette() {
    return PALETTES[state.theme] || PALETTES.dark;
  }

  function initBackgroundScene() {
    const canvas = document.getElementById("three-bg");
    if (!canvas || typeof THREE === "undefined") return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const palette = getPalette();

    // Neural / Engineering Polyhedral Core
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const outerGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: palette.primary,
      wireframe: true,
      transparent: true,
      opacity: palette.wireOpacity
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    coreGroup.add(outerMesh);

    const innerGeo = new THREE.OctahedronGeometry(1.12, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: palette.secondary,
      wireframe: true,
      transparent: true,
      opacity: 0.36
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    const ringGeo1 = new THREE.TorusGeometry(2.85, 0.016, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: palette.primary,
      transparent: true,
      opacity: 0.28
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.18;
    coreGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.35, 0.014, 12, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: palette.secondary,
      transparent: true,
      opacity: 0.22
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.24;
    coreGroup.add(ring2);

    // Orbiting satellite nodes
    const satGroup = new THREE.Group();
    const satGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.set(Math.cos(angle) * 2.85, Math.sin(angle) * 2.85 * 0.45, Math.sin(angle) * 1.4);
      satGroup.add(sat);
    }
    coreGroup.add(satGroup);

    // Starfield / data particle cloud with wrapping Z depth
    const particleCount = 520;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cPrimary = new THREE.Color(palette.primary);
    const cSecondary = new THREE.Color(palette.secondary);
    const cAccent = new THREE.Color(palette.accent);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = Math.random() * 16 - 11;
      const pick = i % 7 === 0 ? cAccent : i % 2 === 0 ? cPrimary : cSecondary;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.78
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Undulating 3D Wireframe Horizon Wave
    const waveGeo = new THREE.PlaneGeometry(34, 22, 30, 20);
    const waveBaseZ = new Float32Array(waveGeo.attributes.position.count);
    for (let i = 0; i < waveGeo.attributes.position.count; i++) {
      waveBaseZ[i] = waveGeo.attributes.position.getZ(i);
    }
    const waveMat = new THREE.MeshBasicMaterial({
      color: palette.secondary,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.42;
    waveMesh.position.set(0, -3.55, -3.5);
    scene.add(waveMesh);

    const topWaveMat = new THREE.MeshBasicMaterial({
      color: palette.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.1
    });
    const topWaveMesh = new THREE.Mesh(waveGeo, topWaveMat);
    topWaveMesh.rotation.x = Math.PI * 0.44;
    topWaveMesh.position.set(0, 4.1, -4.2);
    scene.add(topWaveMesh);

    // Sweeping 3D Orbital Torus-Knot Ribbon in deep background
    const ribbonGeo = new THREE.TorusKnotGeometry(4.4, 0.35, 110, 14, 2, 3);
    const ribbonMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.085
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.set(-0.6, 0.2, -4.6);
    scene.add(ribbonMesh);

    // Peripheral 3D Floating Crystals visible along the page margins while scrolling
    const sideCrystals = [];
    const sideConfigs = [
      { x: -4.4, y: 1.5, z: -1.8, size: 0.68, type: "octa" },
      { x: -4.1, y: -1.6, z: -1.2, size: 0.55, type: "knot" },
      { x: 4.5, y: -1.9, z: -1.5, size: 0.72, type: "tetra" }
    ];
    const sideMatA = new THREE.MeshBasicMaterial({ color: palette.primary, wireframe: true, transparent: true, opacity: 0.28 });
    const sideMatB = new THREE.MeshBasicMaterial({ color: palette.accent, wireframe: true, transparent: true, opacity: 0.24 });

    sideConfigs.forEach((cfg, idx) => {
      const geo =
        cfg.type === "knot"
          ? new THREE.TorusKnotGeometry(cfg.size * 0.65, 0.14, 48, 8)
          : cfg.type === "tetra"
            ? new THREE.TetrahedronGeometry(cfg.size, 0)
            : new THREE.OctahedronGeometry(cfg.size, 0);
      const mesh = new THREE.Mesh(geo, idx === 1 ? sideMatB : sideMatA);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      scene.add(mesh);
      sideCrystals.push({ mesh, baseX: cfg.x, baseY: cfg.y, phase: idx * 1.9 });
    });

    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;
    let cumulativeSpin = 0;
    let smoothScrollRatio = 0;
    let rafId = null;
    const clock = new THREE.Clock();

    function getBasePlacement() {
      const wide = window.innerWidth >= 960;
      return {
        x: wide ? 2.55 : 0.4,
        y: wide ? 0.15 : 0.85,
        scale: wide ? 1 : 0.78
      };
    }

    function updateCorePlacement() {
      const base = getBasePlacement();
      const wide = window.innerWidth >= 960;
      coreGroup.position.x = base.x;
      coreGroup.position.y = base.y;
      coreGroup.scale.setScalar(base.scale);
      sideCrystals.forEach((item) => {
        item.mesh.visible = wide;
      });
    }
    updateCorePlacement();

    window.addEventListener("scroll", () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (delta !== 0) {
        const kick = Math.max(-0.35, Math.min(0.35, delta * 0.006));
        scrollImpulse = Math.max(-0.85, Math.min(0.85, scrollImpulse + kick));
      }
    }, { passive: true });

    window.addEventListener("pointermove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      updateCorePlacement();
    });

    function renderFrame() {
      if (!state.enabled) {
        rafId = null;
        return;
      }
      const elapsed = clock.getElapsedTime();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / maxScroll;

      smoothScrollRatio += (scrollRatio - smoothScrollRatio) * 0.08;
      scrollImpulse *= 0.92;
      cumulativeSpin += scrollImpulse * 0.18;

      pointerX += (targetX - pointerX) * 0.04;
      pointerY += (targetY - pointerY) * 0.04;

      const base = getBasePlacement();
      const pulse = 1 + Math.min(0.36, Math.abs(scrollImpulse) * 0.48);
      coreGroup.scale.setScalar(base.scale * pulse);
      coreGroup.position.x = base.x - Math.sin(smoothScrollRatio * Math.PI) * (window.innerWidth >= 960 ? 1.15 : 0.45);
      coreGroup.position.y = base.y + Math.sin(smoothScrollRatio * Math.PI * 2) * 0.55;
      coreGroup.position.z = Math.sin(smoothScrollRatio * Math.PI * 2) * 0.95;

      outerMesh.rotation.y = elapsed * 0.16 + pointerX * 0.45 + smoothScrollRatio * 3.4 + cumulativeSpin;
      outerMesh.rotation.x = elapsed * 0.11 - pointerY * 0.35 + smoothScrollRatio * 1.8 + scrollImpulse * 1.05;

      innerMesh.rotation.y = -elapsed * 0.28 - pointerX * 0.35 - cumulativeSpin * 1.5;
      innerMesh.rotation.z = elapsed * 0.22 + scrollImpulse * 1.2;

      ring1.rotation.z = elapsed * 0.14 + cumulativeSpin * 0.9;
      ring1.rotation.x = Math.PI * 0.36 + scrollImpulse * 0.65;
      ring2.rotation.y = -elapsed * 0.18 - cumulativeSpin * 1.0;
      ring2.rotation.z = Math.PI * 0.24 - scrollImpulse * 0.65;

      satGroup.rotation.y = elapsed * 0.25 + cumulativeSpin * 1.3;
      satGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.2 + scrollImpulse * 0.45;

      // Scroll-reactive 3D wave terrain
      const wavePos = waveGeo.attributes.position;
      for (let i = 0; i < wavePos.count; i++) {
        const wx = wavePos.getX(i);
        const wy = wavePos.getY(i);
        const waveHeight =
          Math.sin(wx * 0.35 + elapsed * 1.1 + cumulativeSpin) * 0.42 +
          Math.cos(wy * 0.45 + smoothScrollRatio * 6.0) * (0.38 + Math.abs(scrollImpulse) * 0.9);
        wavePos.setZ(i, waveBaseZ[i] + waveHeight);
      }
      wavePos.needsUpdate = true;

      // Peripheral crystals react continuously to scroll direction
      sideCrystals.forEach((item, idx) => {
        item.mesh.rotation.x = elapsed * (0.28 + idx * 0.08) + cumulativeSpin * 0.9;
        item.mesh.rotation.y = elapsed * (0.34 - idx * 0.06) - cumulativeSpin * 1.1;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 0.9 + item.phase + smoothScrollRatio * 4) * 0.45;
      });

      // Bidirectional Z-streaming particle warp
      const pAttr = particleGeo.attributes.position;
      const zStep = scrollImpulse * 0.28 + 0.004;
      for (let i = 0; i < particleCount; i++) {
        let pz = pAttr.getZ(i) + zStep;
        if (pz > 5) pz = -11;
        if (pz < -11) pz = 5;
        pAttr.setZ(i, pz);
      }
      pAttr.needsUpdate = true;
      particles.rotation.y = elapsed * 0.025 + pointerX * 0.08 + cumulativeSpin * 0.2;
      particles.rotation.x = -pointerY * 0.06 + (smoothScrollRatio - 0.5) * 0.45;

      ribbonMesh.rotation.y = elapsed * 0.08 - cumulativeSpin * 0.45;
      ribbonMesh.rotation.x = Math.sin(elapsed * 0.14) * 0.25 + smoothScrollRatio * 1.4;
      ribbonMesh.rotation.z = elapsed * 0.05 + scrollImpulse * 0.4;

      camera.position.x = pointerX * 0.48;
      camera.position.y = -pointerY * 0.38;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    }

    if (state.enabled) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      renderer.render(scene, camera);
    }

    return {
      updateTheme() {
        const p = getPalette();
        outerMat.color.setHex(p.primary);
        outerMat.opacity = p.wireOpacity;
        innerMat.color.setHex(p.secondary);
        ringMat1.color.setHex(p.primary);
        ringMat2.color.setHex(p.secondary);
        satMat.color.setHex(p.accent);
        waveMat.color.setHex(p.secondary);
        topWaveMat.color.setHex(p.primary);
        ribbonMat.color.setHex(state.theme === "light" ? 0x6366f1 : 0xa855f7);
        ribbonMat.opacity = state.theme === "light" ? 0.065 : 0.09;
        sideMatA.color.setHex(p.primary);
        sideMatB.color.setHex(p.accent);

        const cAttr = particleGeo.attributes.color;
        const p1 = new THREE.Color(p.primary);
        const p2 = new THREE.Color(p.secondary);
        const p3 = new THREE.Color(p.accent);
        for (let i = 0; i < particleCount; i++) {
          const pick = i % 7 === 0 ? p3 : i % 2 === 0 ? p1 : p2;
          cAttr.setXYZ(i, pick.r, pick.g, pick.b);
        }
        cAttr.needsUpdate = true;
        if (!state.enabled) renderer.render(scene, camera);
      },
      setEnabled(flag) {
        if (flag && !rafId) {
          clock.getDelta();
          rafId = requestAnimationFrame(renderFrame);
        }
      }
    };
  }

  function initSkillsOrbit() {
    const viewport = document.getElementById("orbit-viewport");
    const canvas = document.getElementById("skills-3d-canvas");
    const labelsHost = document.getElementById("orbit-labels");
    const activeLabel = document.getElementById("orbit-active-label");

    if (!viewport || !canvas || !labelsHost || typeof THREE === "undefined") return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return null;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, viewport.clientWidth / viewport.clientHeight, 0.1, 50);
    camera.position.z = 7.4;

    const palette = getPalette();
    const group = new THREE.Group();
    scene.add(group);

    // Central geodesic core
    const coreGeo = new THREE.DodecahedronGeometry(1.38, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: palette.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.34
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    const nodes = [];
    const linePositions = [];
    const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const nodeMatPrimary = new THREE.MeshBasicMaterial({ color: palette.primary });
    const nodeMatSecondary = new THREE.MeshBasicMaterial({ color: palette.secondary });

    const count = SKILL_NODES.length;
    const radius = 2.65;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    labelsHost.innerHTML = "";

    SKILL_NODES.forEach((item, index) => {
      const y = 1 - (index / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * index;

      const x = Math.cos(theta) * r * radius;
      const py = y * radius * 0.86;
      const z = Math.sin(theta) * r * radius;

      const mesh = new THREE.Mesh(nodeGeo, index % 2 === 0 ? nodeMatPrimary : nodeMatSecondary);
      mesh.position.set(x, py, z);
      group.add(mesh);

      linePositions.push(0, 0, 0, x, py, z);

      const labelBtn = document.createElement("button");
      labelBtn.type = "button";
      labelBtn.className = "orbit-node-label";
      labelBtn.textContent = item.label;
      labelBtn.addEventListener("mouseenter", () => {
        if (activeLabel) activeLabel.textContent = `${item.label} — ${item.detail}`;
        labelBtn.classList.add("is-highlighted");
      });
      labelBtn.addEventListener("mouseleave", () => {
        labelBtn.classList.remove("is-highlighted");
      });
      labelBtn.addEventListener("click", () => {
        if (activeLabel) activeLabel.textContent = `${item.label} — ${item.detail}`;
        window.PortfolioSFX?.play("node");
      });
      labelsHost.appendChild(labelBtn);

      nodes.push({ mesh, labelBtn });
    });

    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    const linesMat = new THREE.LineBasicMaterial({
      color: palette.secondary,
      transparent: true,
      opacity: palette.lineOpacity
    });
    const spokes = new THREE.LineSegments(linesGeo, linesMat);
    group.add(spokes);

    function resizeOrbit() {
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resizeOrbit();
    window.addEventListener("resize", resizeOrbit);

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0.0025;
    let velY = 0.0055;
    let isVisible = true;
    let rafId = null;
    let orbitLastScroll = window.scrollY;

    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      const dy = y - orbitLastScroll;
      orbitLastScroll = y;
      if (isVisible && state.enabled && dy !== 0) {
        velX += Math.max(-0.022, Math.min(0.022, dy * 0.00025));
      }
    }, { passive: true });

    viewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".orbit-node-label")) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      group.rotation.y += velY;
      group.rotation.x += velX;
    });

    window.addEventListener("pointerup", () => {
      isDragging = false;
    });

    if ("IntersectionObserver" in window) {
      const visObserver = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && state.enabled && !rafId) {
          rafId = requestAnimationFrame(renderOrbit);
        }
      }, { threshold: 0.05 });
      visObserver.observe(viewport);
    }

    const tempVec = new THREE.Vector3();

    function projectLabels() {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;

      nodes.forEach(({ mesh, labelBtn }) => {
        mesh.getWorldPosition(tempVec);
        tempVec.project(camera);

        const screenX = (tempVec.x * 0.5 + 0.5) * w;
        const screenY = (-tempVec.y * 0.5 + 0.5) * h;
        const depth = THREE.MathUtils.clamp((1 - tempVec.z) * 3.8, 0, 1);
        const scale = 0.78 + depth * 0.34;
        const opacity = 0.42 + depth * 0.58;

        labelBtn.style.transform = `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        labelBtn.style.opacity = opacity.toFixed(2);
        labelBtn.style.zIndex = String(Math.round(depth * 100));
      });
    }

    function renderOrbit() {
      if (!isVisible || !state.enabled) {
        rafId = null;
        return;
      }
      if (!isDragging) {
        group.rotation.y += velY;
        group.rotation.x += velX;
        velX *= 0.96;
        velY = velY * 0.96 + 0.0045 * 0.04;
      }
      coreMesh.rotation.y -= 0.003;
      renderer.render(scene, camera);
      projectLabels();
      rafId = requestAnimationFrame(renderOrbit);
    }

    renderer.render(scene, camera);
    projectLabels();
    if (state.enabled) {
      rafId = requestAnimationFrame(renderOrbit);
    }

    return {
      updateTheme() {
        const p = getPalette();
        coreMat.color.setHex(p.primary);
        nodeMatPrimary.color.setHex(p.primary);
        nodeMatSecondary.color.setHex(p.secondary);
        linesMat.color.setHex(p.secondary);
        linesMat.opacity = p.lineOpacity;
        renderer.render(scene, camera);
        projectLabels();
      },
      setEnabled(flag) {
        if (flag && isVisible && !rafId) {
          rafId = requestAnimationFrame(renderOrbit);
        }
      }
    };
  }

  const ARCH_PRESETS = {
    "larynx-ai": {
      colorA: 0xf43f5e,
      colorB: 0x38bdf8,
      colorC: 0x2dd4bf,
      shape: "octa",
      nodes: [
        { label: "CE-NBI Input", pos: [-2.7, 0, 0], tier: "a", role: "Normalizes & splits CE-NBI scans at patient level to prevent leakage" },
        { label: "EfficientNet-B3", pos: [-0.95, 1.05, 0.55], tier: "b", role: "Extracts multi-scale visual lesion features from CE-NBI frames" },
        { label: "ConvNeXt", pos: [-0.95, -1.05, -0.55], tier: "c", role: "Captures complementary deep spatial patterns in parallel" },
        { label: "Feature Fusion", pos: [0.55, 0, 0], tier: "a", role: "Fuses dual-backbone embeddings with Asymmetric Clinical Margin Loss" },
        { label: "FastAPI + React", pos: [1.95, 0.72, 0.35], tier: "b", role: "Uploads images, serves predictions, and renders clinical results" },
        { label: "Oracle DB", pos: [2.55, -0.78, -0.35], tier: "c", role: "Persists patient scan classification and detection history" }
      ],
      edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]]
    },
    "ecommerce-spring": {
      colorA: 0x38bdf8,
      colorB: 0x818cf8,
      colorC: 0x2dd4bf,
      shape: "box",
      nodes: [
        { label: "Client UI", pos: [-2.4, 0.9, 0.4], tier: "a", role: "HTML/CSS/JS storefront with role views for Admin, Seller, Customer" },
        { label: "Spring REST", pos: [-0.6, 0.95, -0.3], tier: "b", role: "Handles product management, order processing, and auth APIs" },
        { label: "Spring MVC", pos: [-0.6, -0.85, 0.4], tier: "c", role: "Drives category navigation, sessions, and admin dashboard" },
        { label: "Hibernate / JPA", pos: [1.05, 0.15, 0], tier: "a", role: "Maps relational entity relationships and ensures data integrity" },
        { label: "Digital Invoice", pos: [2.35, 0.95, 0.3], tier: "b", role: "Generates itemized transaction summaries per order" },
        { label: "Oracle SQL", pos: [2.45, -0.85, -0.35], tier: "c", role: "Normalized schema for Users, Products, Orders, Invoices, Categories" }
      ],
      edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]]
    },
    campussync: {
      colorA: 0x2dd4bf,
      colorB: 0x38bdf8,
      colorC: 0xf59e0b,
      shape: "dodeca",
      nodes: [
        { label: "CampusSync Core", pos: [0, 0, 0], tier: "a", role: "Centralized portal unifying club ops, fest events, and tracking" },
        { label: "Club Mgmt", pos: [-2.15, 0.95, 0.45], tier: "b", role: "Organizes college club rosters, roles, and campus activities" },
        { label: "Fest Schedules", pos: [2.15, 0.95, -0.45], tier: "c", role: "Publishes technical fest timelines and event tracks" },
        { label: "Registrations", pos: [-2.05, -0.95, -0.45], tier: "c", role: "Captures student sign-ups across multiple fest events" },
        { label: "Participant Sync", pos: [2.05, -0.95, 0.45], tier: "b", role: "Coordinates status updates between organizers and attendees" }
      ],
      edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [3, 4]]
    },
    "ecommerce-jsp": {
      colorA: 0xf59e0b,
      colorB: 0x38bdf8,
      colorC: 0x2dd4bf,
      shape: "sphere",
      nodes: [
        { label: "Browser UI", pos: [-2.35, 0, 0.4], tier: "a", role: "HTML5/CSS3/JS storefront for browsing digital electronics" },
        { label: "JSP Views", pos: [-0.85, 1.05, -0.25], tier: "b", role: "Renders dynamic product catalogs, profiles, and order history" },
        { label: "Servlets & Session", pos: [0.85, 1.0, 0.3], tier: "c", role: "Handles authentication, category routing, and server sessions" },
        { label: "Invoice Module", pos: [2.25, 0, -0.3], tier: "a", role: "Auto-generates itemized order summaries inside user portal" },
        { label: "MySQL Schema", pos: [0, -1.1, 0], tier: "b", role: "Normalized users, products, orders, and invoices tables" }
      ],
      edges: [[0, 1], [1, 2], [2, 3], [2, 4], [3, 4], [0, 4]]
    },
    "online-shopping": {
      colorA: 0xa855f7,
      colorB: 0x38bdf8,
      colorC: 0x2dd4bf,
      shape: "plane",
      nodes: [
        { label: "CSS3 Grid & Flex", pos: [-2.2, 0.85, 0.65], tier: "a", role: "Adapts catalog layout across desktop, tablet, and mobile" },
        { label: "Catalog Cards", pos: [-0.75, -0.75, 0.25], tier: "b", role: "HTML5 product cards with detailed specs and visual hierarchy" },
        { label: "JS Filter Engine", pos: [0.85, 0.85, -0.25], tier: "c", role: "Vanilla JS dynamically filters electronics in real time" },
        { label: "DOM Cart Preview", pos: [2.25, -0.65, -0.65], tier: "a", role: "Updates interactive cart previews via direct DOM manipulation" }
      ],
      edges: [[0, 1], [1, 2], [2, 3], [0, 2]]
    }
  };

  function createArchController() {
    const viewport = document.getElementById("modal-arch-viewport");
    const canvas = document.getElementById("modal-arch-canvas");
    const labelsHost = document.getElementById("modal-arch-labels");
    const detailEl = document.getElementById("arch-node-detail");
    if (!viewport || !canvas || !labelsHost || typeof THREE === "undefined") return null;

    let renderer = null;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 50);
    camera.position.set(0, 0.35, 6.9);

    const archGroup = new THREE.Group();
    scene.add(archGroup);

    let activeNodes = [];
    let activePulses = [];
    let rafId = null;
    let isOpen = false;
    let isDragging = false;
    let userDragged = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    const disposables = [];
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    function ensureRenderer() {
      if (renderer) return true;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        return true;
      } catch {
        return false;
      }
    }

    function resizeArch() {
      if (!renderer) return;
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function clearArch() {
      while (archGroup.children.length > 0) {
        archGroup.remove(archGroup.children[0]);
      }
      disposables.forEach((d) => d.dispose?.());
      disposables.length = 0;
      labelsHost.innerHTML = "";
      activeNodes = [];
      activePulses = [];
    }

    viewport.addEventListener("pointerdown", (e) => {
      isDragging = true;
      userDragged = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging || !isOpen) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.009;
      velX = dy * 0.009;
      archGroup.rotation.y += velY;
      archGroup.rotation.x += velX;
    });

    window.addEventListener("pointerup", () => {
      isDragging = false;
    });

    window.addEventListener("resize", () => {
      if (isOpen) resizeArch();
    });

    function buildProjectArch(projectKey) {
      if (!ensureRenderer()) return;
      clearArch();
      resizeArch();

      const preset = ARCH_PRESETS[projectKey] || ARCH_PRESETS["ecommerce-spring"];
      if (detailEl) {
        detailEl.textContent = "Click or drag nodes to inspect how skills connect";
      }
      archGroup.rotation.set(0.18, -0.22, 0);
      velX = 0;
      velY = 0;
      userDragged = false;

      const ringGeo = new THREE.TorusGeometry(2.75, 0.015, 10, 84);
      const ringMat = new THREE.MeshBasicMaterial({ color: preset.colorB, transparent: true, opacity: 0.2 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.42;
      archGroup.add(ring);
      disposables.push(ringGeo, ringMat);

      const mats = {
        a: new THREE.MeshBasicMaterial({ color: preset.colorA, wireframe: true }),
        b: new THREE.MeshBasicMaterial({ color: preset.colorB, wireframe: true }),
        c: new THREE.MeshBasicMaterial({ color: preset.colorC, wireframe: true })
      };
      const coreMats = {
        a: new THREE.MeshBasicMaterial({ color: preset.colorA, transparent: true, opacity: 0.85 }),
        b: new THREE.MeshBasicMaterial({ color: preset.colorB, transparent: true, opacity: 0.85 }),
        c: new THREE.MeshBasicMaterial({ color: preset.colorC, transparent: true, opacity: 0.85 })
      };
      disposables.push(mats.a, mats.b, mats.c, coreMats.a, coreMats.b, coreMats.c);

      let shellGeo;
      if (preset.shape === "box") shellGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
      else if (preset.shape === "dodeca") shellGeo = new THREE.DodecahedronGeometry(0.32, 0);
      else if (preset.shape === "octa") shellGeo = new THREE.OctahedronGeometry(0.34, 0);
      else if (preset.shape === "plane") shellGeo = new THREE.BoxGeometry(0.62, 0.36, 0.1);
      else shellGeo = new THREE.IcosahedronGeometry(0.32, 0);
      const dotGeo = new THREE.SphereGeometry(0.12, 12, 12);
      disposables.push(shellGeo, dotGeo);

      preset.nodes.forEach((n) => {
        const shell = new THREE.Mesh(shellGeo, mats[n.tier] || mats.a);
        shell.position.set(n.pos[0], n.pos[1], n.pos[2]);
        const dot = new THREE.Mesh(dotGeo, coreMats[n.tier] || coreMats.a);
        shell.add(dot);
        archGroup.add(shell);

        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "arch-node-pill";
        pill.textContent = n.label;
        const showRole = () => {
          if (detailEl && n.role) detailEl.textContent = `${n.label}: ${n.role}`;
        };
        const selectNode = () => {
          showRole();
          labelsHost.querySelectorAll(".arch-node-pill").forEach((el) => el.classList.remove("is-selected"));
          pill.classList.add("is-selected");
        };
        pill.addEventListener("mouseenter", showRole);
        pill.addEventListener("pointerdown", (event) => {
          event.stopPropagation();
          selectNode();
        });
        pill.addEventListener("click", () => {
          selectNode();
          window.PortfolioSFX?.play("node");
        });
        labelsHost.appendChild(pill);
        activeNodes.push({ mesh: shell, pill });
      });

      const lineVerts = [];
      const pulseGeo = new THREE.SphereGeometry(0.065, 10, 10);
      const pulseMat = new THREE.MeshBasicMaterial({ color: preset.colorC });
      disposables.push(pulseGeo, pulseMat);

      preset.edges.forEach(([fromIdx, toIdx], idx) => {
        const a = preset.nodes[fromIdx].pos;
        const b = preset.nodes[toIdx].pos;
        lineVerts.push(a[0], a[1], a[2], b[0], b[1], b[2]);

        const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
        archGroup.add(pulseMesh);
        activePulses.push({
          mesh: pulseMesh,
          from: new THREE.Vector3(a[0], a[1], a[2]),
          to: new THREE.Vector3(b[0], b[1], b[2]),
          offset: (idx / Math.max(1, preset.edges.length))
        });
      });

      const edgesGeo = new THREE.BufferGeometry();
      edgesGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
      const edgesMat = new THREE.LineBasicMaterial({ color: preset.colorB, transparent: true, opacity: 0.42 });
      archGroup.add(new THREE.LineSegments(edgesGeo, edgesMat));
      disposables.push(edgesGeo, edgesMat);
    }

    function updateArchLabels() {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      activeNodes.forEach(({ mesh, pill }) => {
        mesh.getWorldPosition(projVec);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const depth = THREE.MathUtils.clamp((1 - projVec.z) * 3.8, 0, 1);
        const scale = 0.8 + depth * 0.25;
        pill.style.transform = `translate3d(${sx}px, ${sy - 20}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        pill.style.opacity = (0.55 + depth * 0.45).toFixed(2);
        pill.style.zIndex = String(Math.round(depth * 100));
      });
    }

    function renderArch() {
      if (!isOpen || !renderer) {
        rafId = null;
        return;
      }
      const elapsed = clock.getElapsedTime();
      if (!isDragging) {
        if (userDragged) {
          archGroup.rotation.y += velY;
          archGroup.rotation.x += velX;
          velX *= 0.94;
          velY *= 0.94;
        } else {
          // Gentle 3/4 isometric sway keeps all 3D architecture labels well-separated
          archGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.34;
          archGroup.rotation.x = 0.16 + Math.cos(elapsed * 0.42) * 0.08;
        }
      }
      activeNodes.forEach(({ mesh }, idx) => {
        mesh.rotation.y = elapsed * (0.6 + idx * 0.08);
        mesh.rotation.x = elapsed * 0.4;
      });
      activePulses.forEach((p) => {
        const t = (elapsed * 0.55 + p.offset) % 1;
        p.mesh.position.lerpVectors(p.from, p.to, t);
      });
      renderer.render(scene, camera);
      updateArchLabels();
      rafId = requestAnimationFrame(renderArch);
    }

    return {
      open(projectKey) {
        isOpen = true;
        buildProjectArch(projectKey);
        if (renderer) {
          requestAnimationFrame(() => {
            resizeArch();
            renderer.render(scene, camera);
            updateArchLabels();
            if (!rafId) rafId = requestAnimationFrame(renderArch);
          });
        }
      },
      close() {
        isOpen = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  function createSkillFlowController() {
    const viewport = document.getElementById("modal-skill-3d-viewport");
    const canvas = document.getElementById("modal-skill-3d-canvas");
    const labelsHost = document.getElementById("modal-skill-3d-labels");
    const detailEl = document.getElementById("skill-flow-detail");
    if (!viewport || !canvas || !labelsHost || typeof THREE === "undefined") return null;

    let renderer = null;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 16 / 5, 0.1, 50);
    camera.position.set(0, 0.2, 5.5);

    const group = new THREE.Group();
    scene.add(group);

    let nodes = [];
    let pulses = [];
    let rafId = null;
    let isOpen = false;
    let isDragging = false;
    let userDragged = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    const disposables = [];
    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();

    function ensureRenderer() {
      if (renderer) return true;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        return true;
      } catch {
        return false;
      }
    }

    function resize() {
      if (!renderer) return;
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function clear() {
      while (group.children.length > 0) group.remove(group.children[0]);
      disposables.forEach((d) => d.dispose?.());
      disposables.length = 0;
      labelsHost.innerHTML = "";
      nodes = [];
      pulses = [];
    }

    viewport.addEventListener("pointerdown", (e) => {
      isDragging = true;
      userDragged = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging || !isOpen) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.009;
      velX = dy * 0.009;
      group.rotation.y += velY;
      group.rotation.x += velX;
    });

    window.addEventListener("pointerup", () => {
      isDragging = false;
    });

    window.addEventListener("resize", () => {
      if (isOpen) resize();
    });

    function buildSkillFlow(projectKey, skillFlow = []) {
      if (!ensureRenderer()) return;
      clear();
      resize();

      const preset = ARCH_PRESETS[projectKey] || ARCH_PRESETS["ecommerce-spring"];
      if (detailEl) detailEl.textContent = "Drag to orbit · Click any skill stage";
      group.rotation.set(0.14, 0, 0);
      velX = 0;
      velY = 0;
      userDragged = false;

      const steps = skillFlow.length > 0 ? skillFlow : preset.nodes.slice(0, 4).map((n) => ({ title: n.label, role: n.role || "" }));

      const ringGeo = new THREE.TorusGeometry(2.65, 0.014, 10, 84);
      const ringMat = new THREE.MeshBasicMaterial({ color: preset.colorC, transparent: true, opacity: 0.22 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.44;
      group.add(ring);
      disposables.push(ringGeo, ringMat);

      const shellGeo = new THREE.OctahedronGeometry(0.32, 0);
      const dotGeo = new THREE.SphereGeometry(0.11, 12, 12);
      const mats = [
        new THREE.MeshBasicMaterial({ color: preset.colorA, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: preset.colorB, wireframe: true }),
        new THREE.MeshBasicMaterial({ color: preset.colorC, wireframe: true })
      ];
      const dotMats = [
        new THREE.MeshBasicMaterial({ color: preset.colorA }),
        new THREE.MeshBasicMaterial({ color: preset.colorB }),
        new THREE.MeshBasicMaterial({ color: preset.colorC })
      ];
      disposables.push(shellGeo, dotGeo, ...mats, ...dotMats);

      const count = steps.length;
      const coords = steps.map((_, i) => {
        const t = count > 1 ? i / (count - 1) : 0.5;
        const x = (t - 0.5) * 6.3;
        const y = i % 2 === 0 ? 0.52 : -0.42;
        const z = (i % 2 === 0 ? 1 : -1) * 0.45;
        return new THREE.Vector3(x, y, z);
      });

      steps.forEach((step, idx) => {
        const mesh = new THREE.Mesh(shellGeo, mats[idx % mats.length]);
        mesh.position.copy(coords[idx]);
        mesh.add(new THREE.Mesh(dotGeo, dotMats[idx % dotMats.length]));
        group.add(mesh);

        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "arch-node-pill";
        pill.textContent = `${idx + 1}. ${step.title}`;

        const showStage = () => {
          if (detailEl) detailEl.textContent = `${step.title} — ${step.role}`;
        };
        const selectStage = () => {
          showStage();
          labelsHost.querySelectorAll(".arch-node-pill").forEach((el) => el.classList.remove("is-selected"));
          pill.classList.add("is-selected");
        };
        pill.addEventListener("mouseenter", showStage);
        pill.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          selectStage();
        });
        pill.addEventListener("click", () => {
          selectStage();
          window.PortfolioSFX?.play("node");
        });
        labelsHost.appendChild(pill);
        nodes.push({ mesh, pill });
      });

      const lineVerts = [];
      const pulseGeo = new THREE.SphereGeometry(0.065, 10, 10);
      const pulseMat = new THREE.MeshBasicMaterial({ color: preset.colorA });
      disposables.push(pulseGeo, pulseMat);

      for (let i = 0; i < coords.length - 1; i++) {
        const a = coords[i];
        const b = coords[i + 1];
        lineVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
        const pulse = new THREE.Mesh(pulseGeo, pulseMat);
        group.add(pulse);
        pulses.push({ mesh: pulse, from: a, to: b, offset: i / Math.max(1, coords.length - 1) });
      }

      const edgesGeo = new THREE.BufferGeometry();
      edgesGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
      const edgesMat = new THREE.LineBasicMaterial({ color: preset.colorC, transparent: true, opacity: 0.48 });
      group.add(new THREE.LineSegments(edgesGeo, edgesMat));
      disposables.push(edgesGeo, edgesMat);
    }

    function updateLabels() {
      const w = viewport.clientWidth;
      const h = viewport.clientHeight;
      nodes.forEach(({ mesh, pill }) => {
        mesh.getWorldPosition(projVec);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const depth = THREE.MathUtils.clamp((1 - projVec.z) * 3.8, 0, 1);
        pill.style.transform = `translate3d(${sx}px, ${sy - 20}px, 0) translate(-50%, -50%) scale(${(0.84 + depth * 0.2).toFixed(3)})`;
        pill.style.opacity = (0.62 + depth * 0.38).toFixed(2);
        pill.style.zIndex = String(Math.round(depth * 100));
      });
    }

    function render() {
      if (!isOpen || !renderer) {
        rafId = null;
        return;
      }
      const elapsed = clock.getElapsedTime();
      if (!isDragging) {
        if (userDragged) {
          group.rotation.y += velY;
          group.rotation.x += velX;
          velX *= 0.94;
          velY *= 0.94;
        } else {
          group.rotation.y = Math.sin(elapsed * 0.5) * 0.24;
          group.rotation.x = 0.14 + Math.cos(elapsed * 0.38) * 0.06;
        }
      }
      nodes.forEach(({ mesh }, idx) => {
        mesh.rotation.y = elapsed * (0.6 + idx * 0.1);
        mesh.rotation.x = elapsed * 0.4;
      });
      pulses.forEach((p) => {
        const t = (elapsed * 0.65 + p.offset) % 1;
        p.mesh.position.lerpVectors(p.from, p.to, t);
      });
      renderer.render(scene, camera);
      updateLabels();
      rafId = requestAnimationFrame(render);
    }

    return {
      open(projectKey, skillFlow) {
        isOpen = true;
        buildSkillFlow(projectKey, skillFlow);
        if (renderer) {
          requestAnimationFrame(() => {
            resize();
            renderer.render(scene, camera);
            updateLabels();
            if (!rafId) rafId = requestAnimationFrame(render);
          });
        }
      },
      close() {
        isOpen = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  function bootstrap() {
    state.bgController = initBackgroundScene();
    state.orbitController = initSkillsOrbit();
    state.archController = createArchController();
    state.skillFlowController = createSkillFlowController();
    if (!state.enabled) {
      document.body.classList.add("fx-disabled");
    }
  }

  window.Portfolio3D = {
    setTheme(theme) {
      state.theme = theme === "light" ? "light" : "dark";
      state.bgController?.updateTheme();
      state.orbitController?.updateTheme();
    },
    setEnabled(flag) {
      state.enabled = Boolean(flag);
      document.body.classList.toggle("fx-disabled", !state.enabled);
      state.bgController?.setEnabled(state.enabled);
      state.orbitController?.setEnabled(state.enabled);
    },
    isEnabled() {
      return state.enabled;
    },
    openArchitecture(projectKey, skillFlow) {
      state.archController?.open(projectKey);
      state.skillFlowController?.open(projectKey, skillFlow);
    },
    closeArchitecture() {
      state.archController?.close();
      state.skillFlowController?.close();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
