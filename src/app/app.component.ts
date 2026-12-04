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

  readonly stackSnippet = `{
  "primary": ["Java", "Spring Boot", "SQL"],
  "frontend": ["Angular", "TypeScript", "TailwindCSS"],
  "research": "LARYNX-AI (EfficientNet-B3 + ConvNeXt)",
  "cloud": ["AWS CCP", "Salesforce Apex/LWC"]
}`;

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

  private readonly emailJsConfig = {
    publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
    serviceId: 'YOUR_EMAILJS_SERVICE_ID',
    templateId: 'YOUR_EMAILJS_TEMPLATE_ID'
  };

  ngAfterViewInit(): void {
    const savedTheme = localStorage.getItem('mohan-portfolio-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      this.theme.set(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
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

  toggleTheme(): void {
    const next: ThemeMode = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('mohan-portfolio-theme', next);
    this.threeScene.setTheme(next);
    this.sfx.play(next === 'light' ? 'themeLight' : 'themeDark');
    this.showToast(`Switched to ${next} mode`);
  }

  toggleSfx(): void {
    const next = this.sfx.toggle();
    this.showToast(next ? 'Sound effects enabled' : 'Sound effects muted');
  }

  toggleFx(): void {
    const next = !this.fxEnabled();
    this.fxEnabled.set(next);
    this.threeScene.setFxEnabled(next);
    document.body.classList.toggle('fx-disabled', !next);
    this.sfx.play(next ? 'toggleOn' : 'toggleOff');
    this.updateScrollFocus();
    this.showToast(next ? '3D effects enabled' : '3D effects paused');
  }

  toggleMobileMenu(): void {
    const next = !this.mobileMenuOpen();
    this.mobileMenuOpen.set(next);
    this.sfx.play(next ? 'toggleOn' : 'toggleOff');
  }

  setFilter(category: ProjectCategory): void {
    this.activeFilter.set(category);
    this.sfx.play('filter');
    setTimeout(() => this.updateScrollFocus());
  }

  setCredentialTab(tab: CredentialTab): void {
    this.activeCredTab.set(tab);
    this.sfx.play('tab');
  }

  inspectOrbitNode(item: SkillOrbitItem, clicked = false): void {
    this.activeOrbitNode.set(`${item.label} — ${item.detail}`);
    this.highlightedOrbitLabel.set(item.label);
    if (clicked) this.sfx.play('node');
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
    this.sfx.play('node');
  }

  selectSkillStage(stage: SkillFlowStep): void {
    this.selectedSkillStage.set(stage);
    this.sfx.play('node');
  }

  scrollToSection(href: string, dockIndex?: number): void {
    this.mobileMenuOpen.set(false);
    if (dockIndex !== undefined) {
      this.sfx.play('dock', dockIndex);
    } else {
      this.sfx.play('nav');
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
    const rawBody = `Hi Mohan,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
    const encSubject = encodeURIComponent(rawSubject);
    const encBody = encodeURIComponent(rawBody);
    const mailtoUrl = `mailto:${this.contactEmail}?subject=${encSubject}&body=${encBody}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${this.contactEmail}&su=${encSubject}&body=${encBody}`;
    const plainText = `To: ${this.contactEmail}\nSubject: ${rawSubject}\n\n${rawBody}`;

    this.sendingEmail.set(true);
    let delivered = false;
    let method = 'EmailJS';

    const hasKeys =
      !this.emailJsConfig.publicKey.startsWith('YOUR_') &&
      !this.emailJsConfig.serviceId.startsWith('YOUR_') &&
      !this.emailJsConfig.templateId.startsWith('YOUR_');

    if (hasKeys) {
      try {
        const res = await emailjs.send(
          this.emailJsConfig.serviceId,
          this.emailJsConfig.templateId,
          {
            to_name: 'Mohan Reddy',
            to_email: this.contactEmail,
            from_name: name,
            from_email: email,
            reply_to: email,
            subject: rawSubject,
            message
          },
          { publicKey: this.emailJsConfig.publicKey }
        );
        delivered = res.status === 200;
      } catch {
        delivered = false;
      }
    }

    if (!delivered) {
      method = 'FormSubmit';
      try {
        const response = await fetch(`https://formsubmit.co/ajax/${this.contactEmail}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: rawSubject,
            _template: 'table',
            _replyto: email
          })
        });
        const json = (await response.json().catch(() => ({}))) as { success?: string | boolean };
        delivered = response.ok && (json.success === 'true' || json.success === true);
      } catch {
        delivered = false;
      }
    }

    this.sendingEmail.set(false);
    this.emailResult.set({
      visible: true,
      fallback: !delivered,
      badge: delivered
        ? `Delivered Automatically via ${method} to ${this.contactEmail}`
        : hasKeys
          ? 'Instant send unavailable — use quick options below'
          : 'Add EmailJS keys in app.component.ts (or send via quick options below)',
      preview: `Subject: ${rawSubject}\nFrom: ${name} (${email})\n${message}`,
      gmailUrl,
      mailtoUrl,
      plainText
    });

    if (delivered) {
      this.senderName = '';
      this.senderEmail = '';
      this.senderMessage = '';
      this.sfx.play('success');
      this.showToast(`Message sent automatically via ${method}!`);
    } else {
      this.sfx.play('click');
      this.showToast('Send via Gmail Web, Mail App, or Copy below.');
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
