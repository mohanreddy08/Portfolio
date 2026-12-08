export type ThemeMode = 'dark' | 'light' | 'sakura' | 'cyber' | 'emerald';
export type ProjectCategory = 'all' | 'ai' | 'fullstack' | 'frontend';
export type CredentialTab = 'certifications' | 'hackathons' | 'achievements';

export type SoundPreset =
  | 'click'
  | 'ctaPrimary'
  | 'ctaSecondary'
  | 'nav'
  | 'filter'
  | 'tab'
  | 'repo'
  | 'social'
  | 'modalOpen'
  | 'modalClose'
  | 'copy'
  | 'toggleOn'
  | 'toggleOff'
  | 'fxOn'
  | 'fxOff'
  | 'themeLight'
  | 'themeDark'
  | 'themeSakura'
  | 'themeCyber'
  | 'themeEmerald'
  | 'node'
  | 'success'
  | 'dock'
  | 'skip'
  | 'ctaProjects' | 'ctaContact' | 'chipGithub' | 'chipLinkedin' | 'chipLeetcode'
  | 'linkEmail' | 'linkPhone' | 'repoCard' | 'repoList' | 'repoModal'
  | 'formSubmit' | 'mailGmail' | 'mailApp' | 'footGithub' | 'footLinkedin' | 'footLeetcode'
  | 'menuOpen' | 'menuClose'
  | 'filterAll' | 'filterAi' | 'filterFullstack' | 'filterFrontend'
  | 'tabCerts' | 'tabHackathons' | 'tabAchievements'
  | 'navHome' | 'navAbout' | 'navProjects' | 'navExperience' | 'navSkills' | 'navCreds' | 'navContact'
  | 'bgmOn' | 'bgmOff'
  | 'winClose' | 'winMin' | 'winMax'
  | 'brandIdent';

export interface SkillFlowStep {
  title: string;
  role: string;
}

export interface ArchNodeSpec {
  label: string;
  pos: [number, number, number];
  tier: 'a' | 'b' | 'c';
  role: string;
}

export interface ArchPreset {
  colorA: number;
  colorB: number;
  colorC: number;
  shape: 'octa' | 'box' | 'dodeca' | 'sphere' | 'plane';
  nodes: ArchNodeSpec[];
  edges: [number, number][];
}

export interface ProjectItem {
  id: string;
  category: Exclude<ProjectCategory, 'all'>;
  fx: 'neural' | 'enterprise' | 'campus' | 'server' | 'storefront';
  badge: string;
  badgeVariant?: 'ongoing' | 'intern';
  featured?: boolean;
  date: string;
  title: string;
  subtitle: string;
  summary: string;
  howItWorks: string;
  skillFlow: SkillFlowStep[];
  bullets: string[];
  tags: string[];
  cardTags: string[];
  actionLabel: string;
  githubUrl: string;
  arch: ArchPreset;
}

export interface CredentialItem {
  issuer: string;
  title: string;
  description?: string;
  highlight?: boolean;
}

export interface DockNavItem {
  id: string;
  href: string;
  label: string;
}

export interface SkillOrbitItem {
  label: string;
  detail: string;
}
