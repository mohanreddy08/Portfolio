import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { ArchPreset, SkillFlowStep, ThemeMode } from '../models/portfolio.model';

@Injectable({ providedIn: 'root' })
export class ThreeSceneService {
  private bgRenderer: THREE.WebGLRenderer | null = null;
  private archRenderer: THREE.WebGLRenderer | null = null;
  private skillRenderer: THREE.WebGLRenderer | null = null;
  private archGroup: THREE.Group | null = null;
  private archScene: THREE.Scene | null = null;
  private archCamera: THREE.PerspectiveCamera | null = null;
  private archRafId: number | null = null;
  private skillRafId: number | null = null;
  private bgRafId: number | null = null;
  private fxEnabled = true;

  initBackground(canvas: HTMLCanvasElement, initialTheme: ThemeMode): void {
    if (this.bgRenderer) return;
    this.bgRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.bgRenderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const primary = initialTheme === 'light' ? 0x0284c7 : 0x38bdf8;
    const secondary = initialTheme === 'light' ? 0x0d9488 : 0x2dd4bf;

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.1, 1),
      new THREE.MeshBasicMaterial({ color: primary, wireframe: true, transparent: true, opacity: 0.34 })
    );
    core.position.set(2.4, 0.15, 0);
    scene.add(core);

    const ribbon = new THREE.Mesh(
      new THREE.TorusKnotGeometry(4.2, 0.32, 96, 12, 2, 3),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0.08 })
    );
    ribbon.position.set(-0.6, 0.2, -4.4);
    scene.add(ribbon);

    const wave = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 22, 28, 18),
      new THREE.MeshBasicMaterial({ color: secondary, wireframe: true, transparent: true, opacity: 0.14 })
    );
    wave.rotation.x = -Math.PI * 0.42;
    wave.position.set(0, -3.5, -3.5);
    scene.add(wave);

    const clock = new THREE.Clock();
    const tick = (): void => {
      if (!this.fxEnabled || !this.bgRenderer) {
        this.bgRafId = null;
        return;
      }
      const t = clock.getElapsedTime();
      core.rotation.y = t * 0.16;
      core.rotation.x = t * 0.1;
      ribbon.rotation.y = t * 0.07;
      this.bgRenderer.render(scene, camera);
      this.bgRafId = requestAnimationFrame(tick);
    };
    this.bgRafId = requestAnimationFrame(tick);
  }

  openArchitecture(
    canvas: HTMLCanvasElement,
    preset: ArchPreset,
    onFrame?: (projectNodePositions: Array<{ x: number; y: number; depth: number }>) => void
  ): void {
    this.closeArchitecture();
    this.archRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.archRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.archRenderer.setSize(canvas.clientWidth || 640, canvas.clientHeight || 245, false);

    this.archScene = new THREE.Scene();
    this.archCamera = new THREE.PerspectiveCamera(
      44,
      (canvas.clientWidth || 640) / Math.max(1, canvas.clientHeight || 245),
      0.1,
      50
    );
    this.archCamera.position.set(0, 0.35, 6.9);
    this.archGroup = new THREE.Group();
    this.archGroup.rotation.set(0.18, -0.22, 0);
    this.archScene.add(this.archGroup);

    const nodeMeshes: THREE.Mesh[] = [];
    const shellGeo = new THREE.OctahedronGeometry(0.32, 0);
    preset.nodes.forEach((n) => {
      const color = n.tier === 'a' ? preset.colorA : n.tier === 'b' ? preset.colorB : preset.colorC;
      const mesh = new THREE.Mesh(shellGeo, new THREE.MeshBasicMaterial({ color, wireframe: true }));
      mesh.position.set(n.pos[0], n.pos[1], n.pos[2]);
      this.archGroup?.add(mesh);
      nodeMeshes.push(mesh);
    });

    const verts: number[] = [];
    preset.edges.forEach(([fromIdx, toIdx]) => {
      const a = preset.nodes[fromIdx].pos;
      const b = preset.nodes[toIdx].pos;
      verts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    this.archGroup.add(
      new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: preset.colorB, transparent: true, opacity: 0.45 }))
    );

    const clock = new THREE.Clock();
    const vec = new THREE.Vector3();
    const render = (): void => {
      if (!this.archRenderer || !this.archScene || !this.archCamera || !this.archGroup) return;
      const elapsed = clock.getElapsedTime();
      this.archGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.34;
      this.archGroup.rotation.x = 0.16 + Math.cos(elapsed * 0.42) * 0.08;
      this.archRenderer.render(this.archScene, this.archCamera);
      if (onFrame) {
        const w = canvas.clientWidth || 640;
        const h = canvas.clientHeight || 245;
        onFrame(
          nodeMeshes.map((m) => {
            m.getWorldPosition(vec);
            vec.project(this.archCamera!);
            return {
              x: (vec.x * 0.5 + 0.5) * w,
              y: (-vec.y * 0.5 + 0.5) * h,
              depth: THREE.MathUtils.clamp((1 - vec.z) * 3.8, 0, 1)
            };
          })
        );
      }
      this.archRafId = requestAnimationFrame(render);
    };
    this.archRafId = requestAnimationFrame(render);
  }

  openSkillPipeline(
    canvas: HTMLCanvasElement,
    steps: SkillFlowStep[],
    preset: ArchPreset,
    onFrame?: (coords: Array<{ x: number; y: number; depth: number }>) => void
  ): void {
    if (this.skillRafId !== null) {
      cancelAnimationFrame(this.skillRafId);
      this.skillRafId = null;
    }
    this.skillRenderer?.dispose();
    this.skillRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.skillRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.skillRenderer.setSize(canvas.clientWidth || 640, canvas.clientHeight || 195, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, (canvas.clientWidth || 640) / Math.max(1, canvas.clientHeight || 195), 0.1, 50);
    camera.position.set(0, 0.2, 5.5);

    const group = new THREE.Group();
    scene.add(group);

    const meshes: THREE.Mesh[] = [];
    const geo = new THREE.OctahedronGeometry(0.32, 0);
    const colors = [preset.colorA, preset.colorB, preset.colorC];
    const coords = steps.map((_, i) => {
      const t = steps.length > 1 ? i / (steps.length - 1) : 0.5;
      return new THREE.Vector3((t - 0.5) * 6.3, i % 2 === 0 ? 0.52 : -0.42, (i % 2 === 0 ? 1 : -1) * 0.45);
    });

    coords.forEach((pos, idx) => {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[idx % colors.length], wireframe: true }));
      mesh.position.copy(pos);
      group.add(mesh);
      meshes.push(mesh);
    });

    const lineVerts: number[] = [];
    for (let i = 0; i < coords.length - 1; i++) {
      lineVerts.push(coords[i].x, coords[i].y, coords[i].z, coords[i + 1].x, coords[i + 1].y, coords[i + 1].z);
    }
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
    group.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: preset.colorC, transparent: true, opacity: 0.48 })));

    const clock = new THREE.Clock();
    const vec = new THREE.Vector3();
    const tick = (): void => {
      if (!this.skillRenderer) return;
      const elapsed = clock.getElapsedTime();
      group.rotation.y = Math.sin(elapsed * 0.5) * 0.24;
      group.rotation.x = 0.14 + Math.cos(elapsed * 0.38) * 0.06;
      this.skillRenderer.render(scene, camera);
      if (onFrame) {
        const w = canvas.clientWidth || 640;
        const h = canvas.clientHeight || 195;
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
      }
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

  setFxEnabled(enabled: boolean): void {
    this.fxEnabled = enabled;
  }

  destroy(): void {
    if (this.bgRafId !== null) cancelAnimationFrame(this.bgRafId);
    this.closeArchitecture();
    this.bgRenderer?.dispose();
  }
}
