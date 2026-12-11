import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import emailjs from '@emailjs/browser';
import {
  ACHIEVEMENTS_DATA,
  CERTIFICATIONS_DATA,
  DOCK_ITEMS,
  HACKATHONS_DATA,
  PROJECTS_DATA,
  SKILL_ORBIT_NODES
} from './data/portfolio.data';
import { ArchNodeSpec, CredentialTab, ProjectCategory, ProjectItem, SkillFlowStep, SkillOrbitItem, ThemeMode } from './models/portfolio.model';
import { SoundService } from './services/sound.service';
import { ProjectedPoint, ThreeSceneService } from './services/three-scene.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements AfterViewInit, OnDestroy {
  readonly sfx = inject(SoundService);
  private readonly threeScene = inject(ThreeSceneService);

  @ViewChild('threeBgCanvas') threeBgCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('skillsOrbitViewport') skillsOrbitViewport?: ElementRef<HTMLElement>;
  @ViewChild('skillsOrbitCanvas') skillsOrbitCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('modalArchViewport') modalArchViewport?: ElementRef<HTMLElement>;
  @ViewChild('modalArchCanvas') modalArchCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('modalSkillViewport') modalSkillViewport?: ElementRef<HTMLElement>;
  @ViewChild('modalSkillCanvas') modalSkillCanvas?: ElementRef<HTMLCanvasElement>;

  readonly contactEmail = 'dnvtr08@gmail.com';
  readonly contactPhone = '+91 99121 72482';
  readonly currentYear = new Date().getFullYear();

  readonly theme = signal<ThemeMode>('dark');
  readonly fxEnabled = signal<boolean>(true);
  readonly profileMin = signal<boolean>(false);
  readonly mobileMenuOpen = signal<boolean>(false);
  readonly activeFilter = signal<ProjectCategory>('all');
  readonly activeCredTab = signal<CredentialTab>('certifications');
  readonly focusedSection = signal<string>('hero');
  readonly scrollProgress = signal<number>(0);
  readonly toastMessage = signal<string>('');

  readonly cursorX = signal<number>(0);
  readonly cursorY = signal<number>(0);
  readonly cursorVisible = signal<boolean>(false);

  readonly orbitNodes = SKILL_ORBIT_NODES;
  readonly orbitPositions = signal<ProjectedPoint[]>([]);
  readonly activeOrbitNode = signal<string>('Core: Java & Spring Boot');
  readonly highlightedOrbitLabel = signal<string>('');

  readonly selectedProject = signal<ProjectItem | null>(null);
  readonly selectedArchNode = signal<ArchNodeSpec | null>(null);
  readonly selectedSkillStage = signal<SkillFlowStep | null>(null);
  readonly archPillPositions = signal<ProjectedPoint[]>([]);
  readonly skillPillPositions = signal<ProjectedPoint[]>([]);

  readonly dockItems = DOCK_ITEMS;
  readonly allProjects = PROJECTS_DATA;
  readonly certifications = CERTIFICATIONS_DATA;
  readonly hackathons = HACKATHONS_DATA;
  readonly achievements = ACHIEVEMENTS_DATA;

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    return filter === 'all' ? this.allProjects : this.allProjects.filter((p) => p.category === filter);
  });

  senderName = '';
  senderEmail = '';
  senderMessage = '';
  readonly sendingEmail = signal<boolean>(false);
  readonly emailResult = signal<{
    visible: boolean;
    fallback: boolean;
    badge: string;
    preview: string;
    gmailUrl: string;
    mailtoUrl: string;
    plainText: string;
  }>({
    visible: false,
    fallback: false,
    badge: '',
    preview: '',
    gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=dnvtr08@gmail.com',
    mailtoUrl: 'mailto:dnvtr08@gmail.com',
    plainText: ''
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private fxWaveId = 0;
  private lampWaveId = 0;
  private pendingTheme: ThemeMode | null = null;
  private readonly themeCycle: ThemeMode[] = ['dark', 'light', 'sakura', 'cyber', 'emerald'];
  private themeFlipTimer: ReturnType<typeof setTimeout> | null = null;
  private themeApplyTimer: ReturnType<typeof setTimeout> | null = null;
  private lampClearTimer: ReturnType<typeof setTimeout> | null = null;
  private bgmBurstTimer: ReturnType<typeof setTimeout> | null = null;
  private fxBurstTimer: ReturnType<typeof setTimeout> | null = null;

  readonly themeLabel = computed(() => {
    switch (this.theme()) {
      case 'light':
        return 'Light';
      case 'sakura':
        return 'Sakura';
      case 'cyber':
        return 'Cyber';
      case 'emerald':
        return 'Jade';
      default:
        return 'Dark';
    }
  });

  readonly fxWaves = signal<
    Array<{
      id: number;
      kind: 'theme-light' | 'theme-dark' | 'theme-sakura' | 'theme-cyber' | 'theme-emerald' | 'bgm-on' | 'bgm-off' | 'fx-on' | 'fx-off';
      x: number;
      y: number;
    }>
  >([]);
  readonly themeTransitions = signal<
    Array<{
      id: number;
      mode: ThemeMode;
      effect: 'lamp' | 'sakura' | 'eclipse' | 'night' | 'glitch' | 'sunrise';
      x: number;
      y: number;
    }>
  >([]);
  readonly themeFlipping = signal<boolean>(false);
  readonly bgmBurst = signal<'on' | 'off' | null>(null);
  readonly fxBurst = signal<'on' | 'off' | null>(null);

  private readonly emailJsConfig = {
    publicKey: 'r043KgFijo27Azwvp',
    serviceId: 'service_pbj5lao',
    templateId: 'template_ye9ynnk'
  };

  ngAfterViewInit(): void {
    emailjs.init({ publicKey: this.emailJsConfig.publicKey });

    const savedTheme = localStorage.getItem('mohan-portfolio-theme') as ThemeMode | null;
    if (savedTheme && this.themeCycle.includes(savedTheme)) {
      this.theme.set(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
      this.sfx.setMood(savedTheme);
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.fxEnabled.set(false);
      this.threeScene.setFxEnabled(false);
      document.body.classList.add('fx-disabled');
    }

    if (this.threeBgCanvas) {
      this.threeScene.initBackground(this.threeBgCanvas.nativeElement, this.theme());
    }
    if (this.skillsOrbitViewport && this.skillsOrbitCanvas) {
      this.threeScene.initSkillsOrbit(
        this.skillsOrbitViewport.nativeElement,
        this.skillsOrbitCanvas.nativeElement,
        this.orbitNodes,
        (coords) => this.orbitPositions.set(coords)
      );
    }
    this.updateScrollFocus();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.themeFlipTimer) clearTimeout(this.themeFlipTimer);
    if (this.themeApplyTimer) clearTimeout(this.themeApplyTimer);
    if (this.lampClearTimer) clearTimeout(this.lampClearTimer);
    if (this.bgmBurstTimer) clearTimeout(this.bgmBurstTimer);
    if (this.fxBurstTimer) clearTimeout(this.fxBurstTimer);
    this.threeScene.destroy();
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  onWindowScroll(): void {
    this.updateScrollFocus();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeProjectModal();
  }

  /** Themed sparkle burst on every click/tap (transform + opacity only). */
  @HostListener('document:pointerdown', ['$event'])
  onSparkle(event: PointerEvent): void {
    if (!this.fxEnabled() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const burst = document.createElement('div');
    burst.className = 'click-sparkles';
    burst.style.left = `${event.clientX}px`;
    burst.style.top = `${event.clientY}px`;
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span');
      s.style.setProperty('--a', `${(360 / 7) * i + Math.random() * 25}deg`);
      s.style.setProperty('--d', `${26 + Math.random() * 22}px`);
      burst.appendChild(s);
    }
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 650);
  }

  @HostListener('window:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (!this.fxEnabled() || event.pointerType === 'touch') {
      this.cursorVisible.set(false);
      return;
    }
    this.cursorVisible.set(true);
    this.cursorX.set(event.clientX);
    this.cursorY.set(event.clientY);
  }

  onCardMove(event: PointerEvent): void {
    if (!this.fxEnabled() || event.pointerType === 'touch') return;
    const card = event.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(1, rect.width);
    const y = (event.clientY - rect.top) / Math.max(1, rect.height);
    card.classList.add('tilt-active');
    card.style.setProperty('--tilt-x', `${((0.5 - y) * 9).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${((x - 0.5) * 9).toFixed(2)}deg`);
    card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
    card.style.setProperty('--glare-opacity', '1');
  }

  onCardLeave(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement;
    card.classList.remove('tilt-active');
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
    card.style.setProperty('--glare-opacity', '0');
  }

  toggleTheme(event?: MouseEvent): void {
    const current = this.pendingTheme ?? this.theme();
    const currentIndex = this.themeCycle.indexOf(current);
    const next = this.themeCycle[(currentIndex + 1) % this.themeCycle.length];
    this.pendingTheme = next;

    // Dark & Light now share the same cinematic stage family as the other themes (sun/moon eclipse)
    const effect: 'lamp' | 'sakura' | 'eclipse' | 'night' | 'glitch' | 'sunrise' =
      next === 'sakura' ? 'sakura' : next === 'dark' ? 'night' : next === 'cyber' ? 'glitch' : next === 'light' ? 'sunrise' : 'eclipse';

    const target = event?.currentTarget as HTMLElement | null;
    const rect = target?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : typeof window !== 'undefined' ? window.innerWidth - 72 : 0;
    const y = rect ? rect.top + rect.height / 2 : 34;

    if (this.themeApplyTimer) clearTimeout(this.themeApplyTimer);
    if (this.lampClearTimer) clearTimeout(this.lampClearTimer);
    if (this.themeFlipTimer) clearTimeout(this.themeFlipTimer);

    const soundByTheme: Record<ThemeMode, 'themeLight' | 'themeDark' | 'themeSakura' | 'themeCyber' | 'themeEmerald'> = {
      light: 'themeLight',
      sakura: 'themeSakura',
      cyber: 'themeCyber',
      emerald: 'themeEmerald',
      dark: 'themeDark'
    };
    this.sfx.play(soundByTheme[next]);

    const fxId = ++this.lampWaveId;
    this.themeTransitions.set([{ id: fxId, mode: next, effect, x, y }]);
    this.themeFlipping.set(false);
    setTimeout(() => this.themeFlipping.set(true));

    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const igniteDelay = reducedMotion ? 0 : 320;

    // Whole-app reaction: the page content itself plays a per-theme effect (see styles.css [data-tx])
    if (!reducedMotion) {
      const body = document.body;
      body.dataset['tx'] = next;
      body.style.setProperty('--tx-oy', `${window.scrollY + window.innerHeight / 2}px`);
    }

    // Flip the actual DOM theme + 3D WebGL palette right at effect peak
    this.themeApplyTimer = setTimeout(() => {
      this.pendingTheme = null;
      this.theme.set(next);
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('mohan-portfolio-theme', next);
      this.threeScene.setTheme(next);
      this.threeScene.triggerVisualPulse('theme');
      this.sfx.setMood(next);

      const waveByTheme: Record<ThemeMode, 'theme-light' | 'theme-dark' | 'theme-sakura' | 'theme-cyber' | 'theme-emerald'> = {
        light: 'theme-light',
        sakura: 'theme-sakura',
        cyber: 'theme-cyber',
        emerald: 'theme-emerald',
        dark: 'theme-dark'
      };
      this.triggerButtonWave(waveByTheme[next], event);

      const toastByTheme: Record<ThemeMode, string> = {
        light: 'Lamp ON Â· Daybreak Light',
        sakura: 'Sakura Blossom Â· Anime Twilight',
        cyber: 'Total Eclipse Â· Cyber Violet',
        emerald: 'Wind Horizon Â· Jade Shrine',
        dark: 'Lamp OFF Â· Midnight Dark'
      };
      this.showToast(toastByTheme[next]);
    }, igniteDelay);

    this.themeFlipTimer = setTimeout(() => this.themeFlipping.set(false), 540);
    this.lampClearTimer = setTimeout(() => {
      this.themeTransitions.update((list) => list.filter((item) => item.id !== fxId));
      delete document.body.dataset['tx'];
    }, 1000);
  }

  toggleSfx(event?: MouseEvent): void {
    const next = this.sfx.toggle();
    this.spawnButtonBurst(next ? 'bgm-on' : 'bgm-off', event);
    this.bgmBurst.set(null);
    setTimeout(() => this.bgmBurst.set(next ? 'on' : 'off'));
    if (this.bgmBurstTimer) clearTimeout(this.bgmBurstTimer);
    this.bgmBurstTimer = setTimeout(() => this.bgmBurst.set(null), 650);
    this.showToast(next ? 'Interactive Anime OST BGM enabled' : 'Anime OST BGM muted');
  }

  toggleFx(event?: MouseEvent): void {
    const next = !this.fxEnabled();
    this.fxEnabled.set(next);
    this.threeScene.setFxEnabled(next);
    document.body.classList.toggle('fx-disabled', !next);
    this.spawnButtonBurst(next ? 'fx-on' : 'fx-off', event);
    this.fxBurst.set(null);
    setTimeout(() => this.fxBurst.set(next ? 'on' : 'off'));
    if (this.fxBurstTimer) clearTimeout(this.fxBurstTimer);
    this.fxBurstTimer = setTimeout(() => this.fxBurst.set(null), 650);
    this.sfx.play(next ? 'fxOn' : 'fxOff');
    this.updateScrollFocus();
    this.showToast(next ? '3D Hologram FX activated' : '3D Hologram FX paused');
  }

  /** Dock icons tilt in 3D toward the pointer while hovered. */
  onDockMove(event: PointerEvent): void {
    if (!this.fxEnabled() || event.pointerType === 'touch') return;
    const el = event.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (event.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const y = (event.clientY - r.top) / Math.max(1, r.height) - 0.5;
    el.style.setProperty('--ry', `${(x * 44).toFixed(1)}deg`);
    el.style.setProperty('--rx', `${(-y * 44).toFixed(1)}deg`);
  }

  onDockLeave(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  /** macOS-style launch: icon hops, spins, and throws a fan of coloured shards upward. */
  onDockLaunch(event: Event, index: number): void {
    const el = event.currentTarget as HTMLElement;
    el.classList.remove('dock-launch');
    void el.offsetWidth; // restart the animation on rapid clicks
    el.classList.add('dock-launch');
    setTimeout(() => el.classList.remove('dock-launch'), 900);
    if (!this.fxEnabled() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const color = getComputedStyle(el).getPropertyValue('--dk').trim() || '#38bdf8';
    // Every dock button throws its own kind of particle
    const styles: Record<string, [string, number, number, number, number]> = {
      hero: ['shards', 12, 200, 340, 72],
      about: ['orbs', 12, 0, 330, 48],
      projects: ['pixels', 12, 220, 320, 60],
      experience: ['coins', 8, 235, 305, 70],
      skills: ['sparks', 14, 0, 335, 52],
      credentials: ['confetti', 16, 210, 330, 74],
      contact: ['planes', 6, 290, 340, 60]
    };
    const [style, count, from, to, dist] = styles[el.dataset['section'] ?? 'hero'] ?? styles['hero'];
    this.spawnShardFan(rect.left + rect.width / 2, rect.top + rect.height / 2, color, count, from, to, dist, style);
    void index;
  }

  /** Profile card minimize: shrinks into a Dynamic-Island style pill docked on the right edge. */
  minimizeProfile(event: MouseEvent, card: HTMLElement): void {
    event.stopPropagation();
    this.sfx.play('winMin');
    const r = card.getBoundingClientRect();
    const targetX = window.innerWidth - 90;
    const targetY = window.innerHeight / 2;
    card.style.setProperty('--mx', `${targetX - (r.left + r.width / 2)}px`);
    card.style.setProperty('--my', `${targetY - (r.top + r.height / 2)}px`);
    this.profileMin.set(true);
  }

  restoreProfile(): void {
    this.sfx.play('winMax');
    this.profileMin.set(false);
  }

  /** Apple window traffic lights: close shatters, minimize folds, zoom blooms. */
  windowLight(event: MouseEvent, kind: 'close' | 'min' | 'max'): void {
    event.stopPropagation();
    const btn = event.currentTarget as HTMLElement;
    const win = btn.closest<HTMLElement>('.apple-window');
    this.sfx.play(kind === 'close' ? 'winClose' : kind === 'min' ? 'winMin' : 'winMax');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (win && !reduced) {
      const cls = `win-fx-${kind}`;
      win.classList.remove('win-fx-close', 'win-fx-min', 'win-fx-max');
      void win.offsetWidth;
      win.classList.add(cls);
      setTimeout(() => win.classList.remove(cls), 800);
    }
    if (!reduced) {
      const rect = btn.getBoundingClientRect();
      const color = kind === 'close' ? '#ff5f57' : kind === 'min' ? '#febc2e' : '#28c840';
      this.spawnShardFan(rect.left + rect.width / 2, rect.top + rect.height / 2, color, 9, 0, 360, 34);
    }
    this.showToast(kind === 'close' ? 'Close · window shatter' : kind === 'min' ? 'Minimize · window fold' : 'Zoom · window bloom');
    if (kind === 'close' && win?.classList.contains('modal-dialog')) {
      setTimeout(() => this.closeProjectModal(), 320);
    }
  }

  /** Logo click: studio-ident sting, mark power-on, code-glyph burst and a light sweep along the header. */
  onBrandClick(event: Event): void {
    this.sfx.play('brandIdent');
    this.scrollToSection('#top', undefined, true);
    if (!this.fxEnabled() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const brand = event.currentTarget as HTMLElement;
    const mark = brand.querySelector<HTMLElement>('.brand-mark');
    if (mark) {
      mark.classList.remove('brand-boot');
      void mark.offsetWidth;
      mark.classList.add('brand-boot');
      setTimeout(() => mark.classList.remove('brand-boot'), 1000);
    }
    const r = (mark ?? brand).getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    this.spawnShardFan(x, y, '#38bdf8', 10, 0, 360, 56, 'code', ['{ }', '</>', '⚡', '</>', '{ }']);
    const fxEl = document.createElement('div');
    fxEl.className = 'nav-fx';
    fxEl.dataset['type'] = 'logo';
    fxEl.style.setProperty('--sx', `${x}px`);
    fxEl.style.setProperty('--sy', `${y}px`);
    fxEl.style.setProperty('--sc', '#38bdf8');
    document.body.appendChild(fxEl);
    setTimeout(() => fxEl.remove(), 1100);
  }

  /** Header nav click: cinematic light streak + a themed glyph burst unique to each link. */
  onNavFx(event: Event, section: string): void {
    if (!this.fxEnabled() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = event.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const fx: Record<string, { color: string; style: string; glyphs?: string[]; count: number; from: number; to: number; dist: number }> = {
      about: { color: '#c4b5fd', style: 'runes', glyphs: ['✦', '✧', '✦', '·'], count: 9, from: 40, to: 140, dist: 54 },
      projects: { color: '#22d3ee', style: 'glitch', glyphs: ['▮', '▬', '▮', '▬'], count: 10, from: 0, to: 360, dist: 46 },
      experience: { color: '#fb923c', style: 'embers', count: 12, from: 60, to: 120, dist: 58 },
      skills: { color: '#34d399', style: 'binary', glyphs: ['0', '1'], count: 12, from: 50, to: 130, dist: 56 },
      credentials: { color: '#fbbf24', style: 'stars', glyphs: ['★', '✦'], count: 9, from: 0, to: 360, dist: 52 },
      contact: { color: '#60a5fa', style: 'mail', glyphs: ['✉', '@', '➤'], count: 7, from: 20, to: 70, dist: 58 }
    };
    const f = fx[section];
    if (!f) return;
    this.spawnShardFan(x, y, f.color, f.count, f.from, f.to, f.dist, f.style, f.glyphs);
    const types: Record<string, string> = {
      about: 'iris',
      projects: 'streak',
      experience: 'curtain',
      skills: 'diag',
      credentials: 'vignette',
      contact: 'ripple2'
    };
    const fxEl = document.createElement('div');
    fxEl.className = 'nav-fx';
    fxEl.dataset['type'] = types[section] ?? 'streak';
    fxEl.style.setProperty('--sx', `${x}px`);
    fxEl.style.setProperty('--sy', `${y}px`);
    fxEl.style.setProperty('--sc', f.color);
    document.body.appendChild(fxEl);
    setTimeout(() => fxEl.remove(), 1000);
  }

  private spawnShardFan(
    x: number,
    y: number,
    color: string,
    count: number,
    fromDeg: number,
    toDeg: number,
    dist: number,
    style = 'shards',
    glyphs?: string[]
  ): void {
    const root = document.createElement('div');
    root.className = 'btn-burst';
    root.dataset['kind'] = 'dock';
    root.dataset['style'] = style;
    root.style.left = `${x}px`;
    root.style.top = `${y}px`;
    root.style.setProperty('--dk', color);
    const ring = document.createElement('i');
    ring.className = 'burst-ring';
    root.appendChild(ring);
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      if (glyphs) s.textContent = glyphs[i % glyphs.length];
      const a = fromDeg + ((toDeg - fromDeg) / Math.max(1, count - 1)) * i;
      s.style.setProperty('--a', `${a}deg`);
      s.style.setProperty('--d', `${dist + (i % 2) * 18}px`);
      s.style.animationDelay = `${(i % 4) * 22}ms`;
      root.appendChild(s);
    }
    document.body.appendChild(root);
    setTimeout(() => root.remove(), 1000);
  }

  /** BGM: floating music notes. 3D FX: rotating crystal shards (burst out when on, collapse in when off). */
  private spawnButtonBurst(kind: 'bgm-on' | 'bgm-off' | 'fx-on' | 'fx-off', event?: MouseEvent): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = event?.currentTarget as HTMLElement | null;
    const rect = target?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 96;
    const y = rect ? rect.top + rect.height / 2 : 32;
    const root = document.createElement('div');
    root.className = 'btn-burst';
    root.dataset['kind'] = kind;
    root.style.left = `${x}px`;
    root.style.top = `${y}px`;
    const isBgm = kind.startsWith('bgm');
    const glyphs = ['â™ª', 'â™«', 'â™¬', 'â™©', 'â™ª', 'â™«'];
    const count = isBgm ? 6 : 8;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      if (isBgm) {
        s.textContent = glyphs[i % glyphs.length];
        s.style.setProperty('--dx', `${(i - 2.5) * 16}px`);
        s.style.setProperty('--dy', `${-(46 + (i % 3) * 18)}px`);
        s.style.setProperty('--rot', `${(i % 2 ? 1 : -1) * (14 + i * 6)}deg`);
      } else {
        const a = (360 / count) * i;
        s.style.setProperty('--a', `${a}deg`);
        s.style.setProperty('--d', `${44 + (i % 2) * 14}px`);
      }
      s.style.animationDelay = `${i * 35}ms`;
      root.appendChild(s);
    }
    document.body.appendChild(root);
    setTimeout(() => root.remove(), 1100);
  }

  private triggerButtonWave(
    kind: 'theme-light' | 'theme-dark' | 'theme-sakura' | 'theme-cyber' | 'theme-emerald' | 'bgm-on' | 'bgm-off' | 'fx-on' | 'fx-off',
    event?: MouseEvent
  ): void {
    let x = typeof window !== 'undefined' ? window.innerWidth - 96 : 0;
    let y = 32;
    const target = event?.currentTarget as HTMLElement | null;
    if (target) {
      const rect = target.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    const id = ++this.fxWaveId;
    this.fxWaves.update((list) => [...list.slice(-3), { id, kind, x, y }]);
    setTimeout(() => {
      this.fxWaves.update((list) => list.filter((item) => item.id !== id));
    }, 840);
  }

  toggleMobileMenu(): void {
    const next = !this.mobileMenuOpen();
    this.mobileMenuOpen.set(next);
    this.sfx.play(next ? 'menuOpen' : 'menuClose');
  }

  setFilter(category: ProjectCategory): void {
    this.activeFilter.set(category);
    this.sfx.play(({ all: 'filterAll', ai: 'filterAi', fullstack: 'filterFullstack', frontend: 'filterFrontend' } as const)[category]);
    setTimeout(() => this.updateScrollFocus());
  }

  setCredentialTab(tab: CredentialTab): void {
    this.activeCredTab.set(tab);
    this.sfx.play(({ certifications: 'tabCerts', hackathons: 'tabHackathons', achievements: 'tabAchievements' } as const)[tab]);
  }

  inspectOrbitNode(item: SkillOrbitItem, clicked = false, idx = 0): void {
    this.activeOrbitNode.set(`${item.label} â€” ${item.detail}`);
    this.highlightedOrbitLabel.set(item.label);
    if (clicked) {
      this.sfx.play('node', idx);
    } else {
      this.sfx.playOrbitHover(idx);
    }
  }

  openProjectModal(project: ProjectItem): void {
    this.selectedProject.set(project);
    this.selectedArchNode.set(null);
    this.selectedSkillStage.set(null);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('modal-open');
    this.sfx.play('modalOpen');
    setTimeout(() => {
      if (this.modalArchViewport && this.modalArchCanvas) {
        this.threeScene.openArchitecture(
          this.modalArchViewport.nativeElement,
          this.modalArchCanvas.nativeElement,
          project.arch,
          (coords) => this.archPillPositions.set(coords)
        );
      }
      if (this.modalSkillViewport && this.modalSkillCanvas) {
        this.threeScene.openSkillPipeline(
          this.modalSkillViewport.nativeElement,
          this.modalSkillCanvas.nativeElement,
          project.skillFlow,
          project.arch,
          (coords) => this.skillPillPositions.set(coords)
        );
      }
    });
  }

  closeProjectModal(): void {
    if (!this.selectedProject()) return;
    this.selectedProject.set(null);
    this.selectedArchNode.set(null);
    this.selectedSkillStage.set(null);
    document.body.style.overflow = '';
    document.body.classList.remove('modal-open');
    this.threeScene.closeArchitecture();
    this.sfx.play('modalClose');
  }

  selectArchNode(node: ArchNodeSpec): void {
    this.selectedArchNode.set(node);
    this.sfx.play('node', this.selectedProject()?.arch.nodes.indexOf(node) ?? 0);
  }

  selectSkillStage(stage: SkillFlowStep): void {
    this.selectedSkillStage.set(stage);
    this.sfx.play('node', 5 + (this.selectedProject()?.skillFlow.indexOf(stage) ?? 0));
  }

  scrollToSection(href: string, dockIndex?: number, silent = false): void {
    this.mobileMenuOpen.set(false);
    if (silent) {
      // caller already played this button's own phrase
    } else if (dockIndex !== undefined) {
      this.sfx.play('dock', dockIndex);
    } else {
      const navSounds: Record<string, 'navHome' | 'navAbout' | 'navProjects' | 'navExperience' | 'navSkills' | 'navCreds' | 'navContact'> = {
        '#top': 'navHome',
        '#about': 'navAbout',
        '#projects': 'navProjects',
        '#experience': 'navExperience',
        '#skills': 'navSkills',
        '#credentials': 'navCreds',
        '#contact': 'navContact'
      };
      this.sfx.play(navSounds[href] ?? 'navHome');
    }
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }

  async copyText(value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      this.sfx.play('copy');
      this.showToast(`Copied ${value}`);
    } catch {
      this.sfx.play('click');
      this.showToast(`Copy manually: ${value}`);
    }
  }

  async submitContact(): Promise<void> {
    const name = this.senderName.trim();
    const email = this.senderEmail.trim();
    const message = this.senderMessage.trim();
    if (!name || !email || !message) {
      this.showToast('Please fill in name, email, and message.');
      return;
    }

    const rawSubject = `Portfolio Inquiry from ${name}`;
    const submittedAt = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
    const rawBody = `Hi Mohan,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
    const encSubject = encodeURIComponent(rawSubject);
    const encBody = encodeURIComponent(rawBody);
    const mailtoUrl = `mailto:${this.contactEmail}?subject=${encSubject}&body=${encBody}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${this.contactEmail}&su=${encSubject}&body=${encBody}`;
    const plainText = `To: ${this.contactEmail}\nSubject: ${rawSubject}\nTime: ${submittedAt}\n\n${rawBody}`;

    this.sendingEmail.set(true);
    let delivered = false;
    let errorDetail = '';

    const hasKeys =
      Boolean(this.emailJsConfig.publicKey && this.emailJsConfig.serviceId && this.emailJsConfig.templateId) &&
      !this.emailJsConfig.publicKey.startsWith('YOUR_') &&
      !this.emailJsConfig.serviceId.startsWith('YOUR_') &&
      !this.emailJsConfig.templateId.startsWith('YOUR_');

    if (hasKeys) {
      try {
        const res = await emailjs.send(
          this.emailJsConfig.serviceId,
          this.emailJsConfig.templateId,
          {
            name,
            from_name: name,
            user_name: name,
            email,
            from_email: email,
            user_email: email,
            reply_to: email,
            title: rawSubject,
            subject: rawSubject,
            message,
            time: submittedAt
          },
          { publicKey: this.emailJsConfig.publicKey }
        );
        delivered = res.status === 200;
      } catch (err: unknown) {
        delivered = false;
        if (err && typeof err === 'object' && 'text' in err && typeof (err as { text?: unknown }).text === 'string') {
          errorDetail = (err as { text: string }).text;
        } else if (err instanceof Error) {
          errorDetail = err.message;
        }
      }
    }

    this.sendingEmail.set(false);
    this.emailResult.set({
      visible: true,
      fallback: !delivered,
      badge: delivered
        ? `Email Sent Automatically via EmailJS (${submittedAt})`
        : hasKeys
          ? `Direct send failed${errorDetail ? `: ${errorDetail}` : ' â€” use quick options below'}`
          : 'EmailJS credentials are missing â€” use quick options below',
      preview: `Subject: ${rawSubject}\nFrom: ${name} (${email})\nTime: ${submittedAt}\n${message}`,
      gmailUrl,
      mailtoUrl,
      plainText
    });

    if (delivered) {
      this.senderName = '';
      this.senderEmail = '';
      this.senderMessage = '';
      this.sfx.play('success');
      this.showToast('Email sent successfully via EmailJS!');
    } else {
      this.sfx.play('click');
      this.showToast('Could not send via EmailJS â€” use Gmail Web, Mail App, or Copy below.');
    }
  }

  private updateScrollFocus(): void {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    this.scrollProgress.set(Math.min(1, Math.max(0, window.scrollY / maxScroll)));

    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section.section'));
    if (sections.length === 0) return;

    if (window.scrollY <= 40) {
      this.focusedSection.set(sections[0].id);
    } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      this.focusedSection.set(sections[sections.length - 1].id);
    } else {
      let bestId = sections[0].id;
      let bestOverlap = -1;
      const bandTop = 72;
      const bandBottom = Math.max(bandTop + 100, window.innerHeight - 40);

      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop));
        if (overlap > bestOverlap) {
          bestOverlap = overlap;
          bestId = sec.id;
        }
      });
      this.focusedSection.set(bestId);
    }

    if (this.fxEnabled()) {
      const vh = Math.max(1, window.innerHeight);
      document
        .querySelectorAll<HTMLElement>('.hero-card, .project-card, .skill-card, .cred-card, .highlight-box, .timeline-item')
        .forEach((card) => {
          const rect = card.getBoundingClientRect();
          if (rect.bottom < -60 || rect.top > vh + 60) return;
          const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.5);
          const clamped = Math.max(-1, Math.min(1, centerOffset));
          card.style.setProperty('--scroll-tilt', `${(-clamped * 4.2).toFixed(2)}deg`);
          card.style.setProperty('--scroll-shift', `${(clamped * 10).toFixed(2)}px`);
        });
    }
  }

  private showToast(msg: string): void {
    this.toastMessage.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMessage.set(''), 2600);
  }
}

