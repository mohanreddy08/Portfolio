import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { ArchPreset, SkillFlowStep, SkillOrbitItem, ThemeMode } from '../models/portfolio.model';

export interface ProjectedPoint {
  x: number;
  y: number;
  depth: number;
}

@Injectable({ providedIn: 'root' })
export class ThreeSceneService {
  private bgRenderer: THREE.WebGLRenderer | null = null;
  private orbitRenderer: THREE.WebGLRenderer | null = null;
  private archRenderer: THREE.WebGLRenderer | null = null;
  private skillRenderer: THREE.WebGLRenderer | null = null;

  private bgRafId: number | null = null;
  private orbitRafId: number | null = null;
  private archRafId: number | null = null;
  private skillRafId: number | null = null;

  private fxEnabled = true;
  private theme: ThemeMode = 'dark';
  private bgThemeUpdater: (() => void) | null = null;
  private orbitThemeUpdater: (() => void) | null = null;
  private bgResumeFn: (() => void) | null = null;
  private orbitResumeFn: (() => void) | null = null;
  private bgPulseFn: ((kind: 'theme' | 'fxOn' | 'fxOff') => void) | null = null;

  private getPalette() {
    switch (this.theme) {
      case 'light':
        return {
          primary: 0x0284c7,
          secondary: 0x0d9488,
          accent: 0xd97706,
          ribbon: 0x6366f1,
          lineOpacity: 0.18,
          wireOpacity: 0.26
        };
      case 'sakura':
        return {
          primary: 0xf472b6,
          secondary: 0xfbbf24,
          accent: 0xfb7185,
          ribbon: 0xc084fc,
          lineOpacity: 0.24,
          wireOpacity: 0.34
        };
      case 'cyber':
        return {
          primary: 0xa855f7,
          secondary: 0x22d3ee,
          accent: 0xec4899,
          ribbon: 0x6366f1,
          lineOpacity: 0.26,
          wireOpacity: 0.36
        };
      case 'emerald':
        return {
          primary: 0x34d399,
          secondary: 0x2dd4bf,
          accent: 0xfbbf24,
          ribbon: 0x10b981,
          lineOpacity: 0.24,
          wireOpacity: 0.34
        };
      default:
        return {
          primary: 0x38bdf8,
          secondary: 0x2dd4bf,
          accent: 0xf59e0b,
          ribbon: 0xa855f7,
          lineOpacity: 0.24,
          wireOpacity: 0.34
        };
    }
  }

  initBackground(canvas: HTMLCanvasElement, initialTheme: ThemeMode): void {
    this.theme = initialTheme;
    if (this.bgRenderer) return;

    try {
      this.bgRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    this.bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.bgRenderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const p = this.getPalette();
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const outerMat = new THREE.MeshBasicMaterial({ color: p.primary, wireframe: true, transparent: true, opacity: p.wireOpacity });
    const outerMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(2.15, 1), outerMat);
    coreGroup.add(outerMesh);

    const innerMat = new THREE.MeshBasicMaterial({ color: p.secondary, wireframe: true, transparent: true, opacity: 0.36 });
    const innerMesh = new THREE.Mesh(new THREE.OctahedronGeometry(1.12, 0), innerMat);
    coreGroup.add(innerMesh);

    const ringMat1 = new THREE.MeshBasicMaterial({ color: p.primary, transparent: true, opacity: 0.28 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.016, 12, 96), ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.18;
    coreGroup.add(ring1);

    const ringMat2 = new THREE.MeshBasicMaterial({ color: p.secondary, transparent: true, opacity: 0.22 });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.014, 12, 96), ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.24;
    coreGroup.add(ring2);

    const satGroup = new THREE.Group();
    const satGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.set(Math.cos(angle) * 2.85, Math.sin(angle) * 2.85 * 0.45, Math.sin(angle) * 1.4);
      satGroup.add(sat);
    }
    coreGroup.add(satGroup);

    const particleCount = 520;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const c1 = new THREE.Color(p.primary);
    const c2 = new THREE.Color(p.secondary);
    const c3 = new THREE.Color(p.accent);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = Math.random() * 16 - 11;
      const pick = i % 7 === 0 ? c3 : i % 2 === 0 ? c1 : c2;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({ size: 0.075, vertexColors: true, transparent: true, opacity: 0.78 })
    );
    scene.add(particles);

    const waveGeo = new THREE.PlaneGeometry(34, 22, 30, 20);
    const waveBaseZ = new Float32Array(waveGeo.attributes['position'].count);
    for (let i = 0; i < waveGeo.attributes['position'].count; i++) {
      waveBaseZ[i] = waveGeo.attributes['position'].getZ(i);
    }
    const waveMat = new THREE.MeshBasicMaterial({ color: p.secondary, wireframe: true, transparent: true, opacity: 0.14 });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.42;
    waveMesh.position.set(0, -3.55, -3.5);
    scene.add(waveMesh);

    const topWaveMat = new THREE.MeshBasicMaterial({ color: p.primary, wireframe: true, transparent: true, opacity: 0.1 });
    const topWaveMesh = new THREE.Mesh(waveGeo, topWaveMat);
    topWaveMesh.rotation.x = Math.PI * 0.44;
    topWaveMesh.position.set(0, 4.1, -4.2);
    scene.add(topWaveMesh);

    const ribbonMat = new THREE.MeshBasicMaterial({ color: p.ribbon, wireframe: true, transparent: true, opacity: 0.085 });
    const ribbonMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(4.4, 0.35, 110, 14, 2, 3), ribbonMat);
    ribbonMesh.position.set(-0.6, 0.2, -4.6);
    scene.add(ribbonMesh);

    const sideMatA = new THREE.MeshBasicMaterial({ color: p.primary, wireframe: true, transparent: true, opacity: 0.28 });
    const sideMatB = new THREE.MeshBasicMaterial({ color: p.accent, wireframe: true, transparent: true, opacity: 0.24 });
    const sideCrystals: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];
    [
      { x: -4.4, y: 1.5, z: -1.8, geo: new THREE.OctahedronGeometry(0.68, 0), mat: sideMatA },
      { x: -4.1, y: -1.6, z: -1.2, geo: new THREE.TorusKnotGeometry(0.36, 0.14, 48, 8), mat: sideMatB },
      { x: 4.5, y: -1.9, z: -1.5, geo: new THREE.TetrahedronGeometry(0.72, 0), mat: sideMatA }
    ].forEach((cfg, idx) => {
      const mesh = new THREE.Mesh(cfg.geo, cfg.mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      scene.add(mesh);
      sideCrystals.push({ mesh, baseY: cfg.y, phase: idx * 1.9 });
    });

    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;
    let cumulativeSpin = 0;
    let smoothScrollRatio = 0;
    let visualPulse = 0;
    const clock = new THREE.Clock();

    const updatePlacement = (): void => {
      const wide = window.innerWidth >= 960;
      sideCrystals.forEach((c) => {
        c.mesh.visible = wide;
      });
    };
    updatePlacement();

    window.addEventListener(
      'scroll',
      () => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY;
        lastScrollY = currentY;
        if (delta !== 0) {
          const kick = Math.max(-0.35, Math.min(0.35, delta * 0.006));
          scrollImpulse = Math.max(-0.85, Math.min(0.85, scrollImpulse + kick));
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      if (!this.bgRenderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      this.bgRenderer.setSize(window.innerWidth, window.innerHeight, false);
      updatePlacement();
    });

    const renderFrame = (): void => {
      if (!this.fxEnabled || !this.bgRenderer) {
        this.bgRafId = null;
        return;
      }
      const elapsed = clock.getElapsedTime();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = window.scrollY / maxScroll;

      smoothScrollRatio += (scrollRatio - smoothScrollRatio) * 0.08;
      scrollImpulse *= 0.92;
      visualPulse *= 0.92;
      if (visualPulse < 0.002) visualPulse = 0;
      cumulativeSpin += scrollImpulse * 0.18 + visualPulse * 0.055;
      pointerX += (targetX - pointerX) * 0.04;
      pointerY += (targetY - pointerY) * 0.04;

      const wide = window.innerWidth >= 960;
      const baseX = wide ? 2.55 : 0.4;
      const baseY = wide ? 0.15 : 0.85;
      const baseScale = wide ? 1 : 0.78;
      const pulse = 1 + Math.min(0.48, Math.abs(scrollImpulse) * 0.48 + visualPulse * 0.24);

      const themePalette = this.getPalette();
      outerMat.opacity = Math.min(0.85, themePalette.wireOpacity + visualPulse * 0.28);
      ringMat1.opacity = Math.min(0.78, 0.28 + visualPulse * 0.34);
      ringMat2.opacity = Math.min(0.68, 0.22 + visualPulse * 0.28);

      coreGroup.scale.setScalar(baseScale * pulse);
      coreGroup.position.x = baseX - Math.sin(smoothScrollRatio * Math.PI) * (wide ? 1.15 : 0.45);
      coreGroup.position.y = baseY + Math.sin(smoothScrollRatio * Math.PI * 2) * 0.55;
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

      const wavePos = waveGeo.attributes['position'];
      for (let i = 0; i < wavePos.count; i++) {
        const wx = wavePos.getX(i);
        const wy = wavePos.getY(i);
        const h =
          Math.sin(wx * 0.35 + elapsed * 1.1 + cumulativeSpin) * 0.42 +
          Math.cos(wy * 0.45 + smoothScrollRatio * 6.0) * (0.38 + Math.abs(scrollImpulse) * 0.9);
        wavePos.setZ(i, waveBaseZ[i] + h);
      }
      wavePos.needsUpdate = true;

      sideCrystals.forEach((item, idx) => {
        item.mesh.rotation.x = elapsed * (0.28 + idx * 0.08) + cumulativeSpin * 0.9;
        item.mesh.rotation.y = elapsed * (0.34 - idx * 0.06) - cumulativeSpin * 1.1;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 0.9 + item.phase + smoothScrollRatio * 4) * 0.45;
      });

      const pAttr = particleGeo.attributes['position'];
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

      camera.position.x = pointerX * 0.48;
      camera.position.y = -pointerY * 0.38;
      camera.lookAt(0, 0, 0);

      this.bgRenderer.render(scene, camera);
      this.bgRafId = requestAnimationFrame(renderFrame);
    };

    this.bgThemeUpdater = () => {
      const next = this.getPalette();
      outerMat.color.setHex(next.primary);
      outerMat.opacity = next.wireOpacity;
      innerMat.color.setHex(next.secondary);
      ringMat1.color.setHex(next.primary);
      ringMat2.color.setHex(next.secondary);
      satMat.color.setHex(next.accent);
      waveMat.color.setHex(next.secondary);
      topWaveMat.color.setHex(next.primary);
      ribbonMat.color.setHex(next.ribbon);
      sideMatA.color.setHex(next.primary);
      sideMatB.color.setHex(next.accent);
      if (!this.fxEnabled) this.bgRenderer?.render(scene, camera);
    };

    this.bgResumeFn = () => {
      if (this.fxEnabled && this.bgRafId === null) {
        this.bgRafId = requestAnimationFrame(renderFrame);
      }
    };

    this.bgPulseFn = (kind) => {
      visualPulse = kind === 'fxOn' ? 1.65 : kind === 'theme' ? 1.25 : 0.75;
      scrollImpulse = kind === 'fxOff' ? -0.45 : 0.65;
      if (!this.fxEnabled && kind === 'theme') {
        this.bgRenderer?.render(scene, camera);
      }
    };

    if (this.fxEnabled) {
      this.bgRafId = requestAnimationFrame(renderFrame);
    } else {
      this.bgRenderer.render(scene, camera);
    }
  }

  initSkillsOrbit(
    viewport: HTMLElement,
    canvas: HTMLCanvasElement,
    nodes: SkillOrbitItem[],
    onFrame: (coords: ProjectedPoint[]) => void
  ): void {
    if (this.orbitRenderer) return;
    try {
      this.orbitRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, Math.max(1, viewport.clientWidth) / Math.max(1, viewport.clientHeight), 0.1, 50);
    camera.position.z = 7.4;

    const p = this.getPalette();
    const group = new THREE.Group();
    scene.add(group);

    const coreMat = new THREE.MeshBasicMaterial({ color: p.primary, wireframe: true, transparent: true, opacity: 0.34 });
    const coreMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(1.38, 0), coreMat);
    group.add(coreMesh);

    const nodeMatPrimary = new THREE.MeshBasicMaterial({ color: p.primary });
    const nodeMatSecondary = new THREE.MeshBasicMaterial({ color: p.secondary });
    const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const meshes: THREE.Mesh[] = [];
    const linePositions: number[] = [];

    const radius = 2.65;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    nodes.forEach((_, index) => {
      const y = 1 - (index / Math.max(1, nodes.length - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * index;
      const x = Math.cos(theta) * r * radius;
      const py = y * radius * 0.86;
      const z = Math.sin(theta) * r * radius;

      const mesh = new THREE.Mesh(nodeGeo, index % 2 === 0 ? nodeMatPrimary : nodeMatSecondary);
      mesh.position.set(x, py, z);
      group.add(mesh);
      meshes.push(mesh);
      linePositions.push(0, 0, 0, x, py, z);
    });

    const linesGeo = new THREE.BufferGeometry();
    linesGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const linesMat = new THREE.LineBasicMaterial({ color: p.secondary, transparent: true, opacity: p.lineOpacity });
    group.add(new THREE.LineSegments(linesGeo, linesMat));

    const resize = (): void => {
      if (!this.orbitRenderer) return;
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      this.orbitRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.orbitRenderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0.0025;
    let velY = 0.0055;
    let orbitLastScroll = window.scrollY;

    viewport.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('.orbit-node-label')) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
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
    window.addEventListener('pointerup', () => {
      isDragging = false;
    });
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        const dy = y - orbitLastScroll;
        orbitLastScroll = y;
        if (this.fxEnabled && dy !== 0) {
          velX += Math.max(-0.022, Math.min(0.022, dy * 0.00025));
        }
      },
      { passive: true }
    );

    const vec = new THREE.Vector3();
    const project = (): void => {
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      onFrame(
        meshes.map((m) => {
          m.getWorldPosition(vec);
          vec.project(camera);
          return {
            x: (vec.x * 0.5 + 0.5) * w,
            y: (-vec.y * 0.5 + 0.5) * h,
            depth: THREE.MathUtils.clamp((1 - vec.z) * 3.8, 0, 1)
          };
        })
      );
    };

    const renderOrbit = (): void => {
      if (!this.fxEnabled || !this.orbitRenderer) {
        this.orbitRafId = null;
        return;
      }
      if (!isDragging) {
        group.rotation.y += velY;
        group.rotation.x += velX;
        velX *= 0.96;
        velY = velY * 0.96 + 0.0045 * 0.04;
      }
      coreMesh.rotation.y -= 0.003;
      this.orbitRenderer.render(scene, camera);
      project();
      this.orbitRafId = requestAnimationFrame(renderOrbit);
    };

    this.orbitThemeUpdater = () => {
      const next = this.getPalette();
      coreMat.color.setHex(next.primary);
      nodeMatPrimary.color.setHex(next.primary);
      nodeMatSecondary.color.setHex(next.secondary);
      linesMat.color.setHex(next.secondary);
      linesMat.opacity = next.lineOpacity;
      this.orbitRenderer?.render(scene, camera);
      project();
    };

    this.orbitResumeFn = () => {
      if (this.fxEnabled && this.orbitRafId === null) {
        this.orbitRafId = requestAnimationFrame(renderOrbit);
      }
    };

    this.orbitRenderer.render(scene, camera);
    project();
    if (this.fxEnabled) {
      this.orbitRafId = requestAnimationFrame(renderOrbit);
    }
  }

  openArchitecture(
    viewport: HTMLElement,
    canvas: HTMLCanvasElement,
    preset: ArchPreset,
    onFrame: (coords: ProjectedPoint[]) => void
  ): void {
    if (this.archRafId !== null) cancelAnimationFrame(this.archRafId);
    this.archRenderer?.dispose();

    this.archRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.archRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.archRenderer.setSize(Math.max(1, viewport.clientWidth), Math.max(1, viewport.clientHeight), false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, Math.max(1, viewport.clientWidth) / Math.max(1, viewport.clientHeight), 0.1, 50);
    camera.position.set(0, 0.35, 6.9);

    const group = new THREE.Group();
    group.rotation.set(0.18, -0.22, 0);
    scene.add(group);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.015, 10, 84),
      new THREE.MeshBasicMaterial({ color: preset.colorB, transparent: true, opacity: 0.2 })
    );
    ring.rotation.x = Math.PI * 0.42;
    group.add(ring);

    const nodeMeshes: THREE.Mesh[] = [];
    const shellGeo =
      preset.shape === 'box'
        ? new THREE.BoxGeometry(0.46, 0.46, 0.46)
        : preset.shape === 'dodeca'
          ? new THREE.DodecahedronGeometry(0.32, 0)
          : preset.shape === 'plane'
            ? new THREE.BoxGeometry(0.62, 0.36, 0.1)
            : new THREE.OctahedronGeometry(0.34, 0);
    const dotGeo = new THREE.SphereGeometry(0.12, 12, 12);

    preset.nodes.forEach((n) => {
      const color = n.tier === 'a' ? preset.colorA : n.tier === 'b' ? preset.colorB : preset.colorC;
      const shell = new THREE.Mesh(shellGeo, new THREE.MeshBasicMaterial({ color, wireframe: true }));
      shell.position.set(n.pos[0], n.pos[1], n.pos[2]);
      shell.add(new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })));
      group.add(shell);
      nodeMeshes.push(shell);
    });

    const verts: number[] = [];
    const pulses: Array<{ mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; offset: number }> = [];
    const pulseGeo = new THREE.SphereGeometry(0.065, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: preset.colorC });
    preset.edges.forEach(([fromIdx, toIdx], idx) => {
      const a = preset.nodes[fromIdx].pos;
      const b = preset.nodes[toIdx].pos;
      verts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      const pMesh = new THREE.Mesh(pulseGeo, pulseMat);
      group.add(pMesh);
      pulses.push({
        mesh: pMesh,
        from: new THREE.Vector3(a[0], a[1], a[2]),
        to: new THREE.Vector3(b[0], b[1], b[2]),
        offset: idx / Math.max(1, preset.edges.length)
      });
    });

    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    group.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: preset.colorB, transparent: true, opacity: 0.42 })));

    let isDragging = false;
    let userDragged = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;

    viewport.onpointerdown = (e) => {
      if ((e.target as HTMLElement).closest('.arch-node-pill')) return;
      isDragging = true;
      userDragged = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent): void => {
      if (!isDragging) return;
      velY = (e.clientX - lastX) * 0.009;
      velX = (e.clientY - lastY) * 0.009;
      lastX = e.clientX;
      lastY = e.clientY;
      group.rotation.y += velY;
      group.rotation.x += velX;
    };
    const onUp = (): void => {
      isDragging = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const clock = new THREE.Clock();
    const vec = new THREE.Vector3();
    const render = (): void => {
      if (!this.archRenderer) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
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
          group.rotation.y = Math.sin(elapsed * 0.55) * 0.34;
          group.rotation.x = 0.16 + Math.cos(elapsed * 0.42) * 0.08;
        }
      }
      nodeMeshes.forEach((m, idx) => {
        m.rotation.y = elapsed * (0.6 + idx * 0.08);
        m.rotation.x = elapsed * 0.4;
      });
      pulses.forEach((p) => {
        p.mesh.position.lerpVectors(p.from, p.to, (elapsed * 0.55 + p.offset) % 1);
      });
      this.archRenderer.render(scene, camera);
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      onFrame(
        nodeMeshes.map((m) => {
          m.getWorldPosition(vec);
          vec.project(camera);
          return {
            x: (vec.x * 0.5 + 0.5) * w,
            y: (-vec.y * 0.5 + 0.5) * h,
            depth: THREE.MathUtils.clamp((1 - vec.z) * 3.8, 0, 1)
          };
        })
      );
      this.archRafId = requestAnimationFrame(render);
    };
    this.archRafId = requestAnimationFrame(render);
  }

  openSkillPipeline(
    viewport: HTMLElement,
    canvas: HTMLCanvasElement,
    steps: SkillFlowStep[],
    preset: ArchPreset,
    onFrame: (coords: ProjectedPoint[]) => void
  ): void {
    if (this.skillRafId !== null) cancelAnimationFrame(this.skillRafId);
    this.skillRenderer?.dispose();

    this.skillRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.skillRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.skillRenderer.setSize(Math.max(1, viewport.clientWidth), Math.max(1, viewport.clientHeight), false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, Math.max(1, viewport.clientWidth) / Math.max(1, viewport.clientHeight), 0.1, 50);
    camera.position.set(0, 0.2, 5.5);

    const group = new THREE.Group();
    group.rotation.set(0.14, 0, 0);
    scene.add(group);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.014, 10, 84),
      new THREE.MeshBasicMaterial({ color: preset.colorC, transparent: true, opacity: 0.22 })
    );
    ring.rotation.x = Math.PI * 0.44;
    group.add(ring);

    const meshes: THREE.Mesh[] = [];
    const geo = new THREE.OctahedronGeometry(0.32, 0);
    const dotGeo = new THREE.SphereGeometry(0.11, 12, 12);
    const colors = [preset.colorA, preset.colorB, preset.colorC];
    const coords = steps.map((_, i) => {
      const t = steps.length > 1 ? i / (steps.length - 1) : 0.5;
      return new THREE.Vector3((t - 0.5) * 6.3, i % 2 === 0 ? 0.52 : -0.42, (i % 2 === 0 ? 1 : -1) * 0.45);
    });

    coords.forEach((pos, idx) => {
      const color = colors[idx % colors.length];
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, wireframe: true }));
      mesh.position.copy(pos);
      mesh.add(new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color })));
      group.add(mesh);
      meshes.push(mesh);
    });

    const lineVerts: number[] = [];
    const pulses: Array<{ mesh: THREE.Mesh; from: THREE.Vector3; to: THREE.Vector3; offset: number }> = [];
    const pulseGeo = new THREE.SphereGeometry(0.065, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: preset.colorA });
    for (let i = 0; i < coords.length - 1; i++) {
      lineVerts.push(coords[i].x, coords[i].y, coords[i].z, coords[i + 1].x, coords[i + 1].y, coords[i + 1].z);
      const pMesh = new THREE.Mesh(pulseGeo, pulseMat);
      group.add(pMesh);
      pulses.push({ mesh: pMesh, from: coords[i], to: coords[i + 1], offset: i / Math.max(1, coords.length - 1) });
    }
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
    group.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: preset.colorC, transparent: true, opacity: 0.48 })));

    let isDragging = false;
    let userDragged = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;

    viewport.onpointerdown = (e) => {
      if ((e.target as HTMLElement).closest('.arch-node-pill')) return;
      isDragging = true;
      userDragged = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent): void => {
      if (!isDragging) return;
      velY = (e.clientX - lastX) * 0.009;
      velX = (e.clientY - lastY) * 0.009;
      lastX = e.clientX;
      lastY = e.clientY;
      group.rotation.y += velY;
      group.rotation.x += velX;
    };
    const onUp = (): void => {
      isDragging = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const clock = new THREE.Clock();
    const vec = new THREE.Vector3();
    const tick = (): void => {
      if (!this.skillRenderer) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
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
      meshes.forEach((m, idx) => {
        m.rotation.y = elapsed * (0.6 + idx * 0.1);
        m.rotation.x = elapsed * 0.4;
      });
      pulses.forEach((p) => {
        p.mesh.position.lerpVectors(p.from, p.to, (elapsed * 0.65 + p.offset) % 1);
      });
      this.skillRenderer.render(scene, camera);
      const w = Math.max(1, viewport.clientWidth);
      const h = Math.max(1, viewport.clientHeight);
      onFrame(
        meshes.map((m) => {
          m.getWorldPosition(vec);
          vec.project(camera);
          return {
            x: (vec.x * 0.5 + 0.5) * w,
            y: (-vec.y * 0.5 + 0.5) * h,
            depth: THREE.MathUtils.clamp((1 - vec.z) * 3.8, 0, 1)
          };
        })
      );
      this.skillRafId = requestAnimationFrame(tick);
    };
    this.skillRafId = requestAnimationFrame(tick);
  }

  closeArchitecture(): void {
    if (this.archRafId !== null) {
      cancelAnimationFrame(this.archRafId);
      this.archRafId = null;
    }
    if (this.skillRafId !== null) {
      cancelAnimationFrame(this.skillRafId);
      this.skillRafId = null;
    }
    this.archRenderer?.dispose();
    this.archRenderer = null;
    this.skillRenderer?.dispose();
    this.skillRenderer = null;
  }

  setTheme(theme: ThemeMode): void {
    this.theme = theme;
    this.bgThemeUpdater?.();
    this.orbitThemeUpdater?.();
  }

  setFxEnabled(enabled: boolean): void {
    this.fxEnabled = enabled;
    if (enabled) {
      this.bgResumeFn?.();
      this.orbitResumeFn?.();
      this.bgPulseFn?.('fxOn');
    } else {
      this.bgPulseFn?.('fxOff');
    }
  }

  triggerVisualPulse(kind: 'theme' | 'fxOn' | 'fxOff'): void {
    this.bgPulseFn?.(kind);
  }

  destroy(): void {
    if (this.bgRafId !== null) cancelAnimationFrame(this.bgRafId);
    if (this.orbitRafId !== null) cancelAnimationFrame(this.orbitRafId);
    this.closeArchitecture();
    this.bgRenderer?.dispose();
    this.orbitRenderer?.dispose();
  }
}
