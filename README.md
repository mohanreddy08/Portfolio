# Mohan Reddy Devireddy — Angular + TypeScript + TailwindCSS 3D Portfolio

Personal developer portfolio built with **Angular 18**, **TypeScript**, **TailwindCSS**, **Three.js**, **Web Audio API**, and **EmailJS**.

## Features

- **Three.js 3D WebGL Scenes** (`src/app/services/three-scene.service.ts`):
  - Interactive 3D neural/engineering polyhedral core, upper & lower wireframe horizon waves, peripheral crystals, TorusKnot ribbon, and 520 tri-color particles with bidirectional scroll physics.
  - Draggable 3D Tech Stack Constellation (`#skills-3d-canvas`) with 12 nodes.
  - Per-project 3D System Architecture & 3D Skill Pipeline modal viewers (`#modal-arch-canvas` and `#modal-skill-3d-canvas`).
- **Apple-Style Liquid Glass UI & Section Focus**:
  - Aurora backdrop, frosted window chrome, macOS floating Glass Dock, and single-section scroll focus isolation.
- **Web Audio Sound Engine** (`src/app/services/sound.service.ts`):
  - Distinct synthesized UI audio feedback per button category + 7-note pentatonic Dock scale.
- **Automated EmailJS + FormSubmit Contact** (`src/app/app.component.ts`):
  - Replace the 3 keys in `emailJsConfig` inside `src/app/app.component.ts` to deliver directly via EmailJS.

## Local Development

```bash
npm install
npm start
```

## Production Build & Vercel Deployment

```bash
npm run build
```

Configured via `vercel.json` and `angular.json` to output into `dist/mohan-portfolio` for zero-config deployment on Vercel.
