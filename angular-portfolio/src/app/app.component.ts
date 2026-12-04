import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import emailjs from '@emailjs/browser';
import {
  ACHIEVEMENTS_DATA,
  CERTIFICATIONS_DATA,
  DOCK_ITEMS,
  HACKATHONS_DATA,
  PROJECTS_DATA
} from './data/portfolio.data';
import { ArchNodeSpec, CredentialTab, ProjectCategory, ProjectItem, SkillFlowStep, ThemeMode } from './models/portfolio.model';
import { SoundService } from './services/sound.service';
import { ThreeSceneService } from './services/three-scene.service';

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
  @ViewChild('modalArchCanvas') modalArchCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('modalSkillCanvas') modalSkillCanvas?: ElementRef<HTMLCanvasElement>;

  readonly theme = signal<ThemeMode>('dark');
  readonly fxEnabled = signal<boolean>(true);
  readonly activeFilter = signal<ProjectCategory>('all');
  readonly activeCredTab = signal<CredentialTab>('certifications');
  readonly focusedSection = signal<string>('hero');
  readonly scrollProgress = signal<number>(0);
  readonly toastMessage = signal<string>('');

  readonly selectedProject = signal<ProjectItem | null>(null);
  readonly selectedArchNode = signal<ArchNodeSpec | null>(null);
  readonly selectedSkillStage = signal<SkillFlowStep | null>(null);
  readonly archPillPositions = signal<Array<{ x: number; y: number; depth: number }>>([]);
  readonly skillPillPositions = signal<Array<{ x: number; y: number; depth: number }>>([]);

  readonly dockItems = DOCK_ITEMS;
  readonly allProjects = PROJECTS_DATA;
  readonly certifications = CERTIFICATIONS_DATA;
  readonly hackathons = HACKATHONS_DATA;
  readonly achievements = ACHIEVEMENTS_DATA;

  readonly filteredProjects = computed(() => {
    const filter = this.activeFilter();
    return filter === 'all' ? this.allProjects : this.allProjects.filter((p) => p.category === filter);
  });

  // Contact form state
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

  ngAfterViewInit(): void {
    const savedTheme = localStorage.getItem('mohan-portfolio-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      this.theme.set(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
    if (this.threeBgCanvas) {
      this.threeScene.initBackground(this.threeBgCanvas.nativeElement, this.theme());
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

  toggleTheme(): void {
    const next: ThemeMode = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('mohan-portfolio-theme', next);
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
    this.showToast(next ? '3D effects enabled' : '3D effects paused');
  }

  setFilter(category: ProjectCategory): void {
    this.activeFilter.set(category);
    this.sfx.play('filter');
  }

  setCredentialTab(tab: CredentialTab): void {
    this.activeCredTab.set(tab);
    this.sfx.play('tab');
  }

  openProjectModal(project: ProjectItem): void {
    this.selectedProject.set(project);
    this.selectedArchNode.set(null);
    this.selectedSkillStage.set(null);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('modal-open');
    this.sfx.play('modalOpen');
    setTimeout(() => {
      if (this.modalArchCanvas) {
        this.threeScene.openArchitecture(this.modalArchCanvas.nativeElement, project.arch, (coords) => {
          this.archPillPositions.set(coords);
        });
      }
      if (this.modalSkillCanvas) {
        this.threeScene.openSkillPipeline(this.modalSkillCanvas.nativeElement, project.skillFlow, project.arch, (coords) => {
          this.skillPillPositions.set(coords);
        });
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

  private readonly emailJsConfig = {
    publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
    serviceId: 'YOUR_EMAILJS_SERVICE_ID',
    templateId: 'YOUR_EMAILJS_TEMPLATE_ID'
  };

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
    const mailtoUrl = `mailto:dnvtr08@gmail.com?subject=${encSubject}&body=${encBody}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=dnvtr08@gmail.com&su=${encSubject}&body=${encBody}`;
    const plainText = `To: dnvtr08@gmail.com\nSubject: ${rawSubject}\n\n${rawBody}`;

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
            to_email: 'dnvtr08@gmail.com',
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
        const response = await fetch('https://formsubmit.co/ajax/dnvtr08@gmail.com', {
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
        ? `Delivered Automatically via ${method} to dnvtr08@gmail.com`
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
      return;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      this.focusedSection.set(sections[sections.length - 1].id);
      return;
    }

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

  private showToast(msg: string): void {
    this.toastMessage.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMessage.set(''), 2600);
  }
}
