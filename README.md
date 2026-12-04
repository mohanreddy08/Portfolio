# Mohan Reddy Devireddy — Developer Portfolio

Personal portfolio website built from resume data using semantic HTML5, modern CSS3, and vanilla JavaScript.

## Structure

- `index.html` — Main portfolio page with Three.js 3D WebGL background canvas, interactive 3D Tech Stack Constellation, per-project 3D System Architecture modal viewer, Hero, Career Objective, Projects, Internship & Education Timeline, Skills, Credentials, and Contact sections.
- `css/styles.css` — Responsive dark/light theme styles, glassmorphism, per-project visual effects, 3D card perspective tilt, and modal/tab styling.
- `js/sound.js` — Web Audio API synthesizer (`PortfolioSFX`) providing tactile sound feedback for buttons, tabs, modals, copies, and toggles.
- `js/scene3d.js` — Three.js (`three.js`) WebGL scenes: bidirectional scroll-reactive 3D geometric core + horizon waves, draggable 3D Skills Constellation, and per-project 3D System Architecture blueprints.
- `js/main.js` — Theme, `SFX`, and `3D FX` toggles, cursor-tracked 3D card tilt, bidirectional scroll reveals, project category filters, project modals, credentials tabs, and clipboard copy buttons.
- `assets/profile.jpg` *(optional)* — Drop your profile photo here to replace the `MR` monogram automatically.

## Preview Locally

Run a local static server from this folder:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Deploy to GitHub Pages

1. Push this folder to a repository (for example, `mohanreddy08.github.io` under `https://github.com/mohanreddy08`).
2. In the GitHub repository **Settings → Pages**, set the source to the `main` branch root (`/`).
3. Your portfolio will be live at `https://mohanreddy08.github.io/`.

## EmailJS Setup (Automated Contact Form)

1. Sign up at [emailjs.com](https://www.emailjs.com/) and connect your Gmail (`dnvtr08@gmail.com`) under **Email Services** to get your **Service ID**.
2. Create an **Email Template** using variables `{{from_name}}`, `{{from_email}}`, `{{reply_to}}`, `{{subject}}`, and `{{message}}` to get your **Template ID**.
3. Copy your **Public Key** from **Account → API Keys**.
4. Paste those 3 values into `EMAILJS_CONFIG` in `js/main.js` (and `emailJsConfig` in `angular-portfolio/src/app/app.component.ts`).
