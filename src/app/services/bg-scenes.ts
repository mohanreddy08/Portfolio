import * as THREE from 'three';

/** Per-frame state shared by every background scene. */
export interface BgFrame {
  elapsed: number;
  dt: number;
  scrollImpulse: number;
  smoothScroll: number;
  spin: number;
  pulse: number;
  px: number;
  py: number;
  wide: boolean;
}

export interface BgAnchor {
  x: number;
  y: number;
  scale: number;
  drift: number;
  bob: number;
}

export interface BgScene {
  group: THREE.Group;
  anchor(wide: boolean): BgAnchor;
  update(f: BgFrame): void;
}

let glowCache: THREE.CanvasTexture | null = null;
function glowTexture(): THREE.CanvasTexture {
  if (glowCache) return glowCache;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  glowCache = new THREE.CanvasTexture(c);
  return glowCache;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (g) draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowSprite(color: number, scale: number, opacity: number, additive = true): THREE.Sprite {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    })
  );
  s.scale.setScalar(scale);
  return s;
}

function orbitLine(radius: number, color: number, opacity: number): THREE.LineLoop {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

function starShell(count: number, rMin: number, rMax: number, size: number, color: number, opacity: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = rMin + Math.random() * (rMax - rMin);
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph);
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size, map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })
  );
}

/* =====================================================================================
 * DARK  ·  Solar system: sun, 8 lit planets, Saturn's rings, Earth's moon, asteroid belt
 * ===================================================================================== */
export function buildSolarSystem(): BgScene {
  const group = new THREE.Group();
  // orbitRig revolves the whole system around the vertical axis so it can be seen from every side
  const orbitRig = new THREE.Group();
  group.add(orbitRig);
  const tilt = new THREE.Group();
  tilt.rotation.x = 1.12;
  orbitRig.add(tilt);

  tilt.add(new THREE.PointLight(0xfff1cc, 3.4, 0, 0));
  group.add(new THREE.AmbientLight(0x8fa3c8, 0.6));

  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffb23e }));
  tilt.add(sun);
  const sunGlow1 = glowSprite(0xffa31a, 2.8, 0.95);
  const sunGlow2 = glowSprite(0xff7a18, 6.5, 0.28);
  tilt.add(sunGlow1, sunGlow2);

  interface Planet {
    mesh: THREE.Mesh;
    r: number;
    speed: number;
    phase: number;
    moon?: THREE.Mesh;
  }
  const defs = [
    { r: 1.0, size: 0.07, color: 0xb1a79b, speed: 0.95 }, // Mercury
    { r: 1.45, size: 0.12, color: 0xe6b87a, speed: 0.7 }, // Venus
    { r: 1.95, size: 0.13, color: 0x3d8bff, speed: 0.55, moon: true }, // Earth
    { r: 2.4, size: 0.1, color: 0xe0603c, speed: 0.44 }, // Mars
    { r: 3.25, size: 0.3, color: 0xd9a066, speed: 0.26 }, // Jupiter
    { r: 4.05, size: 0.26, color: 0xe8d49a, speed: 0.19, ring: true }, // Saturn
    { r: 4.75, size: 0.18, color: 0x7fe0e8, speed: 0.13 }, // Uranus
    { r: 5.3, size: 0.17, color: 0x4a63ff, speed: 0.1 } // Neptune
  ];
  const planets: Planet[] = [];
  defs.forEach((d, i) => {
    tilt.add(orbitLine(d.r, 0x7aa2ff, 0.16));
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(d.size, 28, 28),
      new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.85, metalness: 0, emissive: d.color, emissiveIntensity: 0.1 })
    );
    if ('ring' in d && d.ring) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(d.size * 1.45, d.size * 2.4, 64),
        new THREE.MeshBasicMaterial({ color: 0xd9c28a, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
      );
      ring.rotation.x = Math.PI / 2 + 0.42;
      mesh.add(ring);
    }
    let moon: THREE.Mesh | undefined;
    if ('moon' in d && d.moon) {
      moon = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 14), new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 1 }));
      mesh.add(moon);
      mesh.add(glowSprite(0x6cc3ff, 0.55, 0.5));
    }
    tilt.add(mesh);
    planets.push({ mesh, r: d.r, speed: d.speed, phase: i * 1.37, moon });
  });

  // Asteroid belt between Mars and Jupiter
  const beltCount = 1100;
  const beltPos = new Float32Array(beltCount * 3);
  for (let i = 0; i < beltCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.68 + Math.random() * 0.4;
    beltPos[i * 3] = Math.cos(a) * r;
    beltPos[i * 3 + 1] = (Math.random() - 0.5) * 0.08;
    beltPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const beltGeo = new THREE.BufferGeometry();
  beltGeo.setAttribute('position', new THREE.BufferAttribute(beltPos, 3));
  const belt = new THREE.Points(
    beltGeo,
    new THREE.PointsMaterial({ size: 0.04, map: glowTexture(), color: 0xb7aca0, transparent: true, opacity: 0.85, depthWrite: false })
  );
  tilt.add(belt);

  const stars = starShell(1500, 22, 40, 0.14, 0xffffff, 0.85);
  group.add(stars);

  // Scroll journey: stop 0 = whole system, stops 1-8 = Mercury ... Neptune brought close to the camera
  const zoomAt = [1, 3.6, 3.2, 3.3, 3.3, 1.9, 2.1, 2.7, 2.7];
  const focusTarget = new THREE.Vector3(0.6, 0.15, 2.4);
  const pa = new THREE.Vector3();
  const pb = new THREE.Vector3();
  const smooth = (x: number): number => x * x * (3 - 2 * x);
  const planetInGroup = (i: number, out: THREE.Vector3): void => {
    if (i === 0) {
      out.set(0, 0, 0);
      return;
    }
    planets[i - 1].mesh.getWorldPosition(out);
    group.worldToLocal(out);
  };

  return {
    group,
    anchor: (wide) => (wide ? { x: 2.3, y: 0.2, scale: 0.8, drift: 1.1, bob: 0.4 } : { x: 0.2, y: 1.0, scale: 0.5, drift: 0.3, bob: 0.3 }),
    update: (f) => {
      planets.forEach((p) => {
        const a = p.phase + f.elapsed * p.speed * 0.45 + f.spin * p.speed * 0.8;
        p.mesh.position.set(Math.cos(a) * p.r, 0, Math.sin(a) * p.r);
        p.mesh.rotation.y = f.elapsed * 0.6;
        if (p.moon) {
          const m = f.elapsed * 2.2;
          p.moon.position.set(Math.cos(m) * 0.26, 0.02, Math.sin(m) * 0.26);
        }
      });
      belt.rotation.y = f.elapsed * 0.03 + f.spin * 0.2;
      stars.rotation.y = f.elapsed * 0.004;
      // Explore in the round: slow auto-orbit + one full 360 turn across the page scroll + pointer steering
      orbitRig.rotation.y = f.elapsed * 0.05 + f.smoothScroll * Math.PI * 2 + f.px * 0.6 + f.spin * 0.3;
      tilt.rotation.x = 1.12 + Math.sin(f.smoothScroll * Math.PI) * 0.3 - f.py * 0.25;
      tilt.rotation.z = f.px * 0.12;
      orbitRig.position.set(0, 0, 0);
      orbitRig.scale.setScalar(1);
      group.updateMatrixWorld(true);
      const fIdx = Math.min(8, Math.max(0, f.smoothScroll * 8));
      const a = Math.min(8, Math.floor(fIdx));
      const b = Math.min(8, a + 1);
      const tt = smooth(Math.min(1, Math.max(0, (fIdx - a - 0.22) / 0.56)));
      planetInGroup(a, pa);
      planetInGroup(b, pb);
      pa.lerp(pb, tt);
      const zoom = zoomAt[a] + (zoomAt[b] - zoomAt[a]) * tt;
      const weight = (a === 0 ? 0 : 1) + ((b === 0 ? 0 : 1) - (a === 0 ? 0 : 1)) * tt;
      orbitRig.scale.setScalar(zoom);
      orbitRig.position.set(focusTarget.x * weight - zoom * pa.x, focusTarget.y * weight - zoom * pa.y, focusTarget.z * weight - zoom * pa.z);
      const beat = 1 + Math.sin(f.elapsed * 1.5) * 0.05 + f.pulse * 0.25;
      sunGlow1.scale.setScalar(2.8 * beat);
      sunGlow2.scale.setScalar(6.5 * beat);
    }
  };
}

/* =====================================================================================
 * LIGHT  ·  Sunny sky: sun with spinning rays, drifting clouds, 3D rainbow, golden motes
 * ===================================================================================== */
export function buildDaySky(): BgScene {
  const group = new THREE.Group();

  const sunGlow = glowSprite(0xffd34d, 9, 0.55, false);
  sunGlow.position.set(4.6, 2.6, -9);
  const sunCore = glowSprite(0xffb81c, 3.2, 0.95, false);
  sunCore.position.copy(sunGlow.position);
  const rayTex = canvasTex(256, 256, (g) => {
    g.translate(128, 128);
    for (let i = 0; i < 18; i++) {
      g.rotate((Math.PI * 2) / 18);
      const grad = g.createLinearGradient(0, 0, 0, -128);
      grad.addColorStop(0, 'rgba(255,200,60,0.65)');
      grad.addColorStop(1, 'rgba(255,200,60,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-7, 0);
      g.lineTo(0, -128);
      g.lineTo(7, 0);
      g.fill();
    }
  });
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: rayTex, transparent: true, opacity: 0.5, depthWrite: false }));
  rays.scale.setScalar(16);
  rays.position.copy(sunGlow.position);
  group.add(rays, sunGlow, sunCore);

  const cloudTex = canvasTex(256, 128, (g) => {
    const blobs = [
      [70, 78, 38],
      [110, 62, 46],
      [158, 70, 42],
      [196, 82, 30],
      [128, 86, 40]
    ];
    blobs.forEach(([x, y, r]) => {
      const grad = g.createRadialGradient(x, y - r * 0.2, 2, x, y, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.7, 'rgba(228,242,255,0.75)');
      grad.addColorStop(1, 'rgba(190,220,245,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    });
  });
  interface Cloud {
    s: THREE.Sprite;
    v: number;
    baseY: number;
    phase: number;
  }
  const clouds: Cloud[] = [];
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.55 + Math.random() * 0.3, depthWrite: false }));
    const sc = 3 + Math.random() * 4;
    s.scale.set(sc * 2, sc, 1);
    const y = -3 + Math.random() * 8.5;
    s.position.set(-16 + Math.random() * 32, y, -12 + Math.random() * 8);
    group.add(s);
    clouds.push({ s, v: 0.12 + Math.random() * 0.3, baseY: y, phase: Math.random() * 6 });
  }

  // 3D rainbow: seven thin half-tori
  const rainbowColors = [0xff4d4d, 0xff9f43, 0xffd93d, 0x4ade80, 0x38bdf8, 0x6366f1, 0xa855f7];
  const rainbow = new THREE.Group();
  rainbowColors.forEach((c, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(6.2 + i * 0.11, 0.05, 10, 96, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.4 })
    );
    rainbow.add(arc);
  });
  rainbow.position.set(-4.2, -3.2, -9.5);
  group.add(rainbow);

  // Golden motes drifting up
  const moteCount = 90;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 24;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    motePos[i * 3 + 2] = -6 + Math.random() * 9;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ size: 0.11, map: glowTexture(), color: 0xf59e0b, transparent: true, opacity: 0.85, depthWrite: false })
  );
  group.add(motes);

  return {
    group,
    anchor: () => ({ x: 0, y: 0, scale: 1, drift: 0.4, bob: 0.2 }),
    update: (f) => {
      const boost = 1 + Math.abs(f.scrollImpulse) * 8 + f.pulse * 2;
      clouds.forEach((c) => {
        c.s.position.x += c.v * f.dt * boost * (f.scrollImpulse < -0.02 ? -1 : 1);
        if (c.s.position.x > 18) c.s.position.x = -18;
        if (c.s.position.x < -18) c.s.position.x = 18;
        c.s.position.y = c.baseY + Math.sin(f.elapsed * 0.3 + c.phase) * 0.25 - f.py * 0.2 - f.smoothScroll * (2.5 + (c.s.position.z + 12) * 0.3);
      });
      // Scroll = time of day: sunrise (top) -> noon -> sunset (bottom); rainbow shows mid-page
      const s = f.smoothScroll;
      sunGlow.position.set(-3.8 + s * 9.2, -1.4 + Math.sin(s * Math.PI) * 5.6, -9);
      sunCore.position.copy(sunGlow.position);
      rays.position.copy(sunGlow.position);
      (sunCore.material as THREE.SpriteMaterial).color.setHSL(0.115 - 0.07 * Math.abs(2 * s - 1), 1, 0.55);
      rainbow.children.forEach((arc) => ((arc as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.08 + 0.4 * Math.sin(Math.min(1, Math.max(0, s)) * Math.PI));
      rainbow.rotation.y = (s - 0.5) * 0.5;
      (rays.material as THREE.SpriteMaterial).rotation = f.elapsed * 0.08 + f.spin * 0.5;
      const beat = 1 + Math.sin(f.elapsed * 1.2) * 0.04 + f.pulse * 0.2;
      sunGlow.scale.setScalar(9 * beat);
      sunCore.scale.setScalar(3.2 * beat);
      rainbow.rotation.z = Math.sin(f.elapsed * 0.2) * 0.02;
      rainbow.position.x = -4.2 - f.px * 0.5;
      const mp = moteGeo.attributes['position'];
      for (let i = 0; i < moteCount; i++) {
        let y = mp.getY(i) + (0.25 + (i % 5) * 0.06) * f.dt * boost;
        if (y > 8) y = -8;
        mp.setY(i, y);
        mp.setX(i, mp.getX(i) + Math.sin(f.elapsed + i) * 0.004);
      }
      mp.needsUpdate = true;
    }
  };
}

/* =====================================================================================
 * SAKURA  ·  Cherry-blossom storm: 360 tumbling 3D petals blown by scroll + pointer, pink moon
 * ===================================================================================== */
export function buildSakura(): BgScene {
  const group = new THREE.Group();

  const moonGlow = glowSprite(0xff9ecb, 11, 0.4);
  moonGlow.position.set(3.8, 2.4, -11);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), new THREE.MeshBasicMaterial({ color: 0xffe4ef, transparent: true, opacity: 0.92 }));
  moon.position.set(3.8, 2.4, -10.8);
  group.add(moonGlow, moon);
  const mist: THREE.Sprite[] = [];
  [-6, 0, 6].forEach((x, i) => {
    const m = glowSprite(0xff8fbf, 12, 0.13);
    m.position.set(x, -4 + i * 0.4, -8);
    group.add(m);
    mist.push(m);
  });

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.09, 0.03, 0.1, 0.13, 0.012, 0.17);
  shape.lineTo(0, 0.145);
  shape.lineTo(-0.012, 0.17);
  shape.bezierCurveTo(-0.1, 0.13, -0.09, 0.03, 0, 0);
  const petalGeo = new THREE.ShapeGeometry(shape, 8);
  petalGeo.translate(0, -0.08, 0);
  const count = 360;
  const mesh = new THREE.InstancedMesh(
    petalGeo,
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    count
  );
  const palette = [new THREE.Color(0xffc6dd), new THREE.Color(0xff9fc4), new THREE.Color(0xffffff), new THREE.Color(0xffb0cf)];
  interface Petal {
    x: number;
    y: number;
    z: number;
    vy: number;
    amp: number;
    ph: number;
    rx: number;
    ry: number;
    rz: number;
    s: number;
  }
  const petals: Petal[] = [];
  for (let i = 0; i < count; i++) {
    petals.push({
      x: (Math.random() - 0.5) * 30,
      y: (Math.random() - 0.5) * 18,
      z: -10 + Math.random() * 14,
      vy: -(0.25 + Math.random() * 0.45),
      amp: 0.3 + Math.random() * 0.7,
      ph: Math.random() * 6.28,
      rx: 0.6 + Math.random() * 1.4,
      ry: 0.5 + Math.random() * 1.6,
      rz: Math.random() * 6.28,
      s: 0.8 + Math.random() * 1.6
    });
    mesh.setColorAt(i, palette[i % palette.length]);
  }
  group.add(mesh);
  const dummy = new THREE.Object3D();

  return {
    group,
    anchor: () => ({ x: 0, y: 0, scale: 1, drift: 0, bob: 0 }),
    update: (f) => {
      const wind = f.px * 0.7 + f.scrollImpulse * 9;
      const fall = 1 + f.pulse * 1.2 + Math.abs(f.scrollImpulse) * 2;
      for (let i = 0; i < count; i++) {
        const p = petals[i];
        p.y += p.vy * f.dt * fall;
        p.x += (Math.sin(f.elapsed * 0.7 + p.ph) * p.amp + wind) * f.dt;
        if (p.y < -9.5) {
          p.y = 9.5;
          p.x = (Math.random() - 0.5) * 30;
        }
        if (p.x > 16) p.x = -16;
        if (p.x < -16) p.x = 16;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.rz + f.elapsed * p.rx, f.elapsed * p.ry, p.rz + Math.sin(f.elapsed + p.ph) * 0.6);
        dummy.scale.setScalar(p.s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      group.rotation.y = (f.smoothScroll - 0.5) * 1.1;
      moonGlow.position.set(3.8 - f.smoothScroll * 7.6, 2.4 + Math.sin(f.smoothScroll * Math.PI) * 1.6, -11);
      moon.position.set(moonGlow.position.x, moonGlow.position.y, -10.8);
      moonGlow.scale.setScalar(11 * (1 + Math.sin(f.elapsed * 0.8) * 0.04 + f.pulse * 0.2));
      mist.forEach((m, i) => (m.position.x = (i - 1) * 6 + Math.sin(f.elapsed * 0.1 + i) * 1.2 - f.px * 0.4));
    }
  };
}

/* =====================================================================================
 * CYBER  ·  Synthwave: scrolling neon grid, striped retro sun, mountains, floating wireframes
 * ===================================================================================== */
export function buildSynthwave(): BgScene {
  const group = new THREE.Group();

  const gridTex = canvasTex(256, 256, (g) => {
    g.fillStyle = 'rgba(0,0,0,0)';
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = '#ec4899';
    g.lineWidth = 5;
    g.shadowColor = '#ec4899';
    g.shadowBlur = 8;
    g.strokeRect(2, 2, 252, 252);
  });
  gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping;
  gridTex.repeat.set(26, 26);
  const fadeTex = canvasTex(8, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#000000');
    grad.addColorStop(0.55, '#777777');
    grad.addColorStop(1, '#ffffff');
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
  });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 56),
    new THREE.MeshBasicMaterial({ map: gridTex, alphaMap: fadeTex, transparent: true, depthWrite: false })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -3.3, -12);
  group.add(floor);

  // Striped retro sun
  const sunTex = canvasTex(256, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#fde047');
    grad.addColorStop(0.5, '#f472b6');
    grad.addColorStop(1, '#a855f7');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(128, 128, 126, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 8; i++) {
      const y = 120 + i * 17;
      g.fillRect(0, y, 256, 2 + i * 1.6);
    }
  });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(3, 64), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, depthWrite: false }));
  sun.position.set(0.6, 0.5, -16);
  const sunHalo = glowSprite(0xec4899, 14, 0.5);
  sunHalo.position.set(0.6, 0.5, -16.2);
  group.add(sunHalo, sun);

  // Mountain ridges
  const ridge = (z: number, color: number, amp: number, seed: number): THREE.Line => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = -30 + (i / 40) * 60;
      const h = (Math.sin(i * 1.7 + seed) * 0.5 + Math.sin(i * 0.63 + seed * 2) * 0.5 + 1) * amp * (i % 2 ? 0.55 : 1);
      pts.push(new THREE.Vector3(x, -3.3 + h, z));
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 }));
  };
  group.add(ridge(-15, 0x22d3ee, 1.6, 1), ridge(-14, 0xa855f7, 1.1, 4));

  // Floating neon wireframes
  interface Shape {
    mesh: THREE.Mesh;
    baseY: number;
    ph: number;
  }
  const shapes: Shape[] = [];
  const geos = [
    new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.OctahedronGeometry(0.6, 0),
    new THREE.TorusGeometry(0.45, 0.12, 8, 24),
    new THREE.TetrahedronGeometry(0.65, 0),
    new THREE.BoxGeometry(0.7, 0.7, 0.7)
  ];
  const cols = [0x22d3ee, 0xec4899, 0xa855f7, 0x38bdf8, 0xf472b6];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(
      geos[i % geos.length],
      new THREE.MeshBasicMaterial({ color: cols[i % cols.length], wireframe: true, transparent: true, opacity: 0.8 })
    );
    const side = i % 2 ? 1 : -1;
    const y = -1 + Math.random() * 5;
    mesh.position.set(side * (2.5 + Math.random() * 8), y, -4 - Math.random() * 7);
    group.add(mesh);
    shapes.push({ mesh, baseY: y, ph: Math.random() * 6 });
  }
  let flow = 0;
  const stars = starShell(700, 20, 36, 0.12, 0xc4b5fd, 0.8);
  stars.position.y = 6;
  group.add(stars);

  return {
    group,
    anchor: () => ({ x: 0, y: 0, scale: 1, drift: 0, bob: 0 }),
    update: (f) => {
      const speed = 0.35 + Math.abs(f.scrollImpulse) * 6 + f.pulse * 1.5;
      flow -= f.dt * speed * (f.scrollImpulse < -0.02 ? -1 : 1) * 0.35;
      gridTex.offset.y = flow - f.smoothScroll * 16;
      group.rotation.y = (f.smoothScroll - 0.5) * 0.7;
      sun.position.y = -0.4 + f.smoothScroll * 3.4;
      sunHalo.position.y = sun.position.y;
      gridTex.offset.x = f.px * 0.05;
      sun.scale.setScalar(1 + Math.sin(f.elapsed * 1.4) * 0.025 + f.pulse * 0.12);
      sunHalo.scale.setScalar(14 * (1 + f.pulse * 0.2));
      shapes.forEach((s, i) => {
        s.mesh.rotation.x = f.elapsed * (0.3 + i * 0.03) + f.spin;
        s.mesh.rotation.y = f.elapsed * (0.4 - i * 0.02) - f.spin;
        s.mesh.position.y = s.baseY + Math.sin(f.elapsed * 0.8 + s.ph) * 0.4;
      });
      stars.rotation.y = f.elapsed * 0.01;
    }
  };
}

/* =====================================================================================
 * JADE  ·  Jade forest: aurora ribbons, glowing crystals, spinning jade disc, bamboo, fireflies
 * ===================================================================================== */
export function buildJadeForest(): BgScene {
  const group = new THREE.Group();
  group.add(new THREE.AmbientLight(0x9ff5d4, 0.7));
  const key = new THREE.PointLight(0xb8ffe6, 3.2, 0, 0);
  key.position.set(2, 3, 4);
  group.add(key);

  // ---- Aurora ribbons (vertex-waved planes, additive gradient) ----
  const auroraTex = canvasTex(8, 128, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(52,211,153,0)');
    grad.addColorStop(0.35, 'rgba(52,211,153,0.85)');
    grad.addColorStop(0.65, 'rgba(45,212,191,0.55)');
    grad.addColorStop(1, 'rgba(34,197,94,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 128);
  });
  interface Ribbon {
    geo: THREE.PlaneGeometry;
    base: Float32Array;
    mesh: THREE.Mesh;
    ph: number;
    amp: number;
  }
  const ribbons: Ribbon[] = [];
  [
    { y: 4.6, z: -13, h: 6, c: 0x34d399, ph: 0, amp: 0.9 },
    { y: 3.6, z: -11, h: 5, c: 0x2dd4bf, ph: 2, amp: 0.7 },
    { y: 5.4, z: -15, h: 7, c: 0x86efac, ph: 4, amp: 1.1 }
  ].forEach((r) => {
    const geo = new THREE.PlaneGeometry(46, r.h, 90, 1);
    const base = new Float32Array(geo.attributes['position'].count * 3);
    base.set(geo.attributes['position'].array as Float32Array);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ map: auroraTex, color: r.c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    mesh.position.set(0, r.y, r.z);
    group.add(mesh);
    ribbons.push({ geo, base, mesh, ph: r.ph, amp: r.amp });
  });

  // ---- Giant spinning jade disc (bi) with a glowing halo ----
  const jadeMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    emissive: 0x0b7a55,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.9
  });
  const disc = new THREE.Group();
  disc.add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.5, 24, 90), jadeMat));
  disc.add(new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.06, 12, 80), new THREE.MeshBasicMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.6 })));
  const discGlow = glowSprite(0x34d399, 8, 0.4);
  disc.add(discGlow);
  disc.position.set(3.3, 0.3, -3);
  group.add(disc);

  // ---- Floating crystals (faceted gems with glowing edges) ----
  interface Gem {
    mesh: THREE.Mesh;
    by: number;
    ph: number;
  }
  const gems: Gem[] = [];
  const gemGeo = new THREE.OctahedronGeometry(0.5, 0);
  gemGeo.scale(0.7, 1.9, 0.7);
  const edgeGeo = new THREE.EdgesGeometry(gemGeo);
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      gemGeo,
      new THREE.MeshPhysicalMaterial({
        color: i % 3 === 0 ? 0x6ee7b7 : 0x10b981,
        emissive: 0x065f46,
        emissiveIntensity: 0.5,
        roughness: 0.15,
        transparent: true,
        opacity: 0.6,
        flatShading: true
      })
    );
    m.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0xd1fae5, transparent: true, opacity: 0.8 })));
    const side = i % 2 ? 1 : -1;
    const s = 0.5 + Math.random() * 1.1;
    m.scale.setScalar(s);
    const y = -2.8 + Math.random() * 6;
    m.position.set(side * (2.2 + Math.random() * 8), y, -1 - Math.random() * 8);
    m.rotation.z = (Math.random() - 0.5) * 0.7;
    group.add(m);
    gems.push({ mesh: m, by: y, ph: Math.random() * 6 });
  }

  // ---- Bamboo stalks swaying in the distance ----
  const bambooTex = canvasTex(32, 128, (g) => {
    g.fillStyle = '#0d9467';
    g.fillRect(0, 0, 32, 128);
    g.fillStyle = 'rgba(0,40,25,0.75)';
    g.fillRect(0, 0, 32, 5);
    g.fillStyle = 'rgba(190,255,225,0.25)';
    g.fillRect(6, 6, 5, 118);
  });
  bambooTex.wrapS = bambooTex.wrapT = THREE.RepeatWrapping;
  bambooTex.repeat.set(1, 6);
  const stalks: Array<{ mesh: THREE.Mesh; ph: number }> = [];
  for (let i = 0; i < 18; i++) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 22, 10, 1, true),
      new THREE.MeshBasicMaterial({ map: bambooTex, transparent: true, opacity: 0.55 })
    );
    const side = i % 2 ? 1 : -1;
    mesh.position.set(side * (3.5 + (i / 2) * 1.5 + Math.random()), -1, -7 - Math.random() * 6);
    group.add(mesh);
    stalks.push({ mesh, ph: Math.random() * 6 });
  }

  // ---- Fireflies ----
  const flyCount = 140;
  const flyBase = new Float32Array(flyCount * 3);
  const flyPos = new Float32Array(flyCount * 3);
  for (let i = 0; i < flyCount; i++) {
    flyBase[i * 3] = (Math.random() - 0.5) * 22;
    flyBase[i * 3 + 1] = (Math.random() - 0.5) * 12;
    flyBase[i * 3 + 2] = -7 + Math.random() * 10;
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  const flyMat = new THREE.PointsMaterial({ size: 0.16, map: glowTexture(), color: 0xd9f99d, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  group.add(new THREE.Points(flyGeo, flyMat));

  const mist: THREE.Sprite[] = [];
  [-7, 0, 7].forEach((x, i) => {
    const s = glowSprite(0x34d399, 13, 0.12);
    s.position.set(x, -4.2 + i * 0.3, -8);
    group.add(s);
    mist.push(s);
  });

  return {
    group,
    anchor: () => ({ x: 0, y: 0, scale: 1, drift: 0.3, bob: 0.15 }),
    update: (f) => {
      // Aurora: travelling sine waves along each ribbon
      ribbons.forEach((r) => {
        const pos = r.geo.attributes['position'];
        for (let i = 0; i < pos.count; i++) {
          const x = r.base[i * 3];
          const y = r.base[i * 3 + 1];
          pos.setY(i, y + Math.sin(x * 0.18 + f.elapsed * 0.6 + r.ph) * r.amp + Math.sin(x * 0.07 - f.elapsed * 0.3) * r.amp * 0.6);
          pos.setZ(i, Math.sin(x * 0.12 + f.elapsed * 0.4 + r.ph) * 0.8);
        }
        pos.needsUpdate = true;
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = 0.42 + Math.sin(f.elapsed * 0.5 + r.ph) * 0.1 + f.pulse * 0.2;
        r.mesh.position.x = -f.px * 0.8;
      });
      group.rotation.y = (f.smoothScroll - 0.5) * 0.9;
      disc.rotation.y = f.elapsed * 0.45 + f.spin + f.smoothScroll * Math.PI * 3;
      disc.rotation.x = 0.35 + Math.sin(f.elapsed * 0.3) * 0.2 - f.py * 0.2;
      disc.position.y = 0.3 + Math.sin(f.elapsed * 0.7) * 0.25 - f.smoothScroll * 0.8;
      discGlow.scale.setScalar(8 * (1 + Math.sin(f.elapsed * 1.2) * 0.06 + f.pulse * 0.3));
      gems.forEach((g, i) => {
        g.mesh.rotation.y = f.elapsed * (0.25 + (i % 4) * 0.08) + f.spin * 0.8;
        g.mesh.position.y = g.by + Math.sin(f.elapsed * 0.7 + g.ph) * 0.35 - f.smoothScroll * 1.2;
      });
      stalks.forEach((s) => {
        s.mesh.rotation.z = Math.sin(f.elapsed * 0.5 + s.ph) * 0.03 + f.px * 0.02 + f.scrollImpulse * 0.15;
      });
      for (let i = 0; i < flyCount; i++) {
        const k = i * 3;
        flyPos[k] = flyBase[k] + Math.sin(f.elapsed * 0.4 + i) * 0.9 + Math.cos(f.elapsed * 0.17 + i * 2) * 0.6;
        flyPos[k + 1] = flyBase[k + 1] + Math.cos(f.elapsed * 0.33 + i * 1.3) * 0.7 - f.smoothScroll * 1.5;
        flyPos[k + 2] = flyBase[k + 2];
      }
      flyGeo.attributes['position'].needsUpdate = true;
      flyMat.opacity = 0.55 + Math.sin(f.elapsed * 2.2) * 0.3 + f.pulse * 0.2;
      mist.forEach((m, i) => (m.position.x = (i - 1) * 7 + Math.sin(f.elapsed * 0.08 + i) * 1.4));
    }
  };
}