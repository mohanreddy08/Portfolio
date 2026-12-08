import { CredentialItem, DockNavItem, ProjectItem, SkillOrbitItem } from '../models/portfolio.model';

export const SKILL_ORBIT_NODES: SkillOrbitItem[] = [
  { label: 'Java', detail: 'Core: OOP, Collections, Exception Handling' },
  { label: 'Spring Boot', detail: 'Backend: REST APIs, Spring MVC, Data JPA' },
  { label: 'Hibernate ORM', detail: 'Persistence: Entity Mapping & Transactions' },
  { label: 'Oracle SQL', detail: 'Database: Normalized Enterprise Schemas' },
  { label: 'MySQL', detail: 'Database: Relational Schemas & Queries' },
  { label: 'React', detail: 'Frontend: LARYNX-AI Clinical Interface' },
  { label: 'FastAPI', detail: 'AI API: Automated Lesion Inference' },
  { label: 'EfficientNet-B3', detail: 'Deep Learning: Feature Extraction' },
  { label: 'ConvNeXt', detail: 'Deep Learning: Hybrid Feature Fusion' },
  { label: 'AWS Cloud', detail: 'Certified Cloud Practitioner (Oct 2025)' },
  { label: 'Salesforce LWC', detail: 'Internship: Apex, SOQL & CRM Flows' },
  { label: 'HTML5 / CSS3 / JS', detail: 'Frontend: Responsive Grid, Flexbox, DOM' }
];

export const DOCK_ITEMS: DockNavItem[] = [
  { id: 'hero', href: '#top', label: 'Home' },
  { id: 'about', href: '#about', label: 'About' },
  { id: 'projects', href: '#projects', label: 'Projects' },
  { id: 'experience', href: '#experience', label: 'Experience' },
  { id: 'skills', href: '#skills', label: 'Skills' },
  { id: 'credentials', href: '#credentials', label: 'Credentials' },
  { id: 'contact', href: '#contact', label: 'Contact' }
];

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'larynx-ai',
    category: 'ai',
    fx: 'neural',
    badge: 'Ongoing Research & Build',
    badgeVariant: 'ongoing',
    featured: true,
    date: '2026',
    title: 'Laryngeal (Throat) Cancer Staging Using Deep Learning',
    subtitle: 'LARYNX-AI · Medical Image Classification Platform',
    summary:
      'Hybrid deep learning system classifying laryngeal lesions from Contrast-Enhanced Narrow-Band Imaging (CE-NBI) using EfficientNet-B3 + ConvNeXt feature fusion, Asymmetric Clinical Margin Loss, and an end-to-end React + FastAPI + Oracle Database diagnostic application.',
    howItWorks:
      'CE-NBI scans undergo normalization, contrast enhancement, and patient-level splitting before entering a hybrid EfficientNet-B3 + ConvNeXt feature-fusion model trained with Asymmetric Clinical Margin Loss. FastAPI exposes automated lesion inference to a React UI backed by Oracle Database.',
    skillFlow: [
      { title: 'CE-NBI', role: 'Preprocess' },
      { title: 'EfficientNet-B3 + ConvNeXt', role: 'Feature Fusion' },
      { title: 'FastAPI', role: 'Inference API' },
      { title: 'React + Oracle DB', role: 'UI & History' }
    ],
    bullets: [
      'Developing LARYNX-AI, a deep learning-based medical image classification system to identify laryngeal lesions from Contrast-Enhanced Narrow-Band Imaging (CE-NBI) images.',
      'Conducted literature reviews on deep learning-based laryngeal lesion classification to identify research gaps and improve disease staging.',
      'Performed image preprocessing, normalization, contrast enhancement, and patient-level dataset splitting to prevent data leakage during model training.',
      'Designed a hybrid deep learning architecture combining EfficientNet-B3 and ConvNeXt with feature fusion.',
      'Experimented with transfer learning, class-weighted loss functions, and Asymmetric Clinical Margin Loss.',
      'Built an end-to-end AI application using React, FastAPI, and Oracle Database for prediction display and detection history.',
      'Evaluated performance with confusion matrices, class-wise precision and recall, Macro-F1, ROC-AUC, and patient-level analysis.'
    ],
    cardTags: ['EfficientNet-B3', 'ConvNeXt', 'React', 'FastAPI', 'Oracle DB', 'CE-NBI'],
    tags: ['EfficientNet-B3', 'ConvNeXt', 'Transfer Learning', 'React', 'FastAPI', 'Oracle Database', 'Medical Imaging'],
    actionLabel: 'View architecture & metrics',
    githubUrl: 'https://github.com/mohanreddy08?tab=repositories',
    arch: {
      colorA: 0xf43f5e,
      colorB: 0x38bdf8,
      colorC: 0x2dd4bf,
      shape: 'octa',
      nodes: [
        { label: 'CE-NBI Input', pos: [-2.7, 0, 0], tier: 'a', role: 'Normalizes & splits CE-NBI scans at patient level to prevent leakage' },
        { label: 'EfficientNet-B3', pos: [-0.95, 1.05, 0.55], tier: 'b', role: 'Extracts multi-scale visual lesion features from CE-NBI frames' },
        { label: 'ConvNeXt', pos: [-0.95, -1.05, -0.55], tier: 'c', role: 'Captures complementary deep spatial patterns in parallel' },
        { label: 'Feature Fusion', pos: [0.55, 0, 0], tier: 'a', role: 'Fuses dual-backbone embeddings with Asymmetric Clinical Margin Loss' },
        { label: 'FastAPI + React', pos: [1.95, 0.72, 0.35], tier: 'b', role: 'Uploads images, serves predictions, and renders clinical results' },
        { label: 'Oracle DB', pos: [2.55, -0.78, -0.35], tier: 'c', role: 'Persists patient scan classification and detection history' }
      ],
      edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]]
    }
  },
  {
    id: 'ecommerce-spring',
    category: 'fullstack',
    fx: 'enterprise',
    badge: 'Full-Stack Enterprise',
    date: 'July 2026',
    title: 'E-Commerce Web Application (Spring Boot)',
    subtitle: 'Role-Based Electronics Commerce & Invoicing',
    summary:
      'Full-stack platform built with Spring Boot, Hibernate ORM, Spring Data JPA, and Oracle SQL supporting Admin, Seller, and Customer roles, RESTful APIs, Spring MVC dashboards, and automated itemized digital invoicing.',
    howItWorks:
      'HTML/CSS/JS views route user actions for Admin, Seller, and Customer roles to Spring Boot REST controllers and Spring MVC server sessions. Hibernate ORM and Spring Data JPA map normalized entities in Oracle SQL while generating itemized digital invoices.',
    skillFlow: [
      { title: 'HTML / CSS / JS', role: 'Role UI' },
      { title: 'Spring Boot & MVC', role: 'REST & Auth' },
      { title: 'Hibernate & JPA', role: 'ORM & Invoices' },
      { title: 'Oracle SQL', role: 'Normalized DB' }
    ],
    bullets: [
      'Developed a full-stack e-commerce platform for digital electronic devices using Spring Boot and Maven with role-based access (Admin, Seller, Customer).',
      'Engineered a digital invoice module using Spring Data JPA and Hibernate ORM generating itemized transaction summaries.',
      'Designed a normalized Oracle SQL schema with Users, Products, Orders, Invoices, and Categories.',
      'Built RESTful APIs using Spring Boot REST controllers for product management, orders, and authentication.',
      'Implemented category-based product navigation, server-side sessions, and admin dashboards using Spring MVC.'
    ],
    cardTags: ['Spring Boot', 'Hibernate', 'Spring Data JPA', 'Oracle SQL', 'Maven', 'REST APIs'],
    tags: ['Spring Boot', 'Hibernate ORM', 'Spring Data JPA', 'Spring MVC', 'Maven', 'Oracle SQL', 'HTML', 'CSS', 'JavaScript'],
    actionLabel: 'View implementation details',
    githubUrl: 'https://github.com/mohanreddy08/Java-FSD-Pro',
    arch: {
      colorA: 0x38bdf8,
      colorB: 0x818cf8,
      colorC: 0x2dd4bf,
      shape: 'box',
      nodes: [
        { label: 'Client UI', pos: [-2.4, 0.9, 0.4], tier: 'a', role: 'HTML/CSS/JS storefront with role views for Admin, Seller, Customer' },
        { label: 'Spring REST', pos: [-0.6, 0.95, -0.3], tier: 'b', role: 'Handles product management, order processing, and auth APIs' },
        { label: 'Spring MVC', pos: [-0.6, -0.85, 0.4], tier: 'c', role: 'Drives category navigation, sessions, and admin dashboard' },
        { label: 'Hibernate / JPA', pos: [1.05, 0.15, 0], tier: 'a', role: 'Maps relational entity relationships and ensures data integrity' },
        { label: 'Digital Invoice', pos: [2.35, 0.95, 0.3], tier: 'b', role: 'Generates itemized transaction summaries per order' },
        { label: 'Oracle SQL', pos: [2.45, -0.85, -0.35], tier: 'c', role: 'Normalized schema for Users, Products, Orders, Invoices, Categories' }
      ],
      edges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]]
    }
  },
  {
    id: 'campussync',
    category: 'fullstack',
    fx: 'campus',
    badge: 'Internship Project',
    badgeVariant: 'intern',
    date: '2025 – 2026',
    title: 'CampusSync — College Club & Fest Event Management Portal',
    subtitle: 'Campus Event Coordination & Club Portal',
    summary:
      'Internship project built to streamline college club operations, technical fest schedules, event registrations, and participant coordination in a centralized web portal.',
    howItWorks:
      'Unifies college club operations, technical fest schedules, event registrations, and participant status coordination in a single web portal so organizers and students stay synchronized.',
    skillFlow: [
      { title: 'Club & Fest UI', role: 'Portal Views' },
      { title: 'Event Workflows', role: 'Schedules' },
      { title: 'Registration Flow', role: 'Participant Sync' },
      { title: 'CampusSync Core', role: 'Unified State' }
    ],
    bullets: [
      'Built a unified portal for managing college clubs, technical fest schedules, and event registrations.',
      'Streamlined organizer and student participant workflows across campus fest activities.',
      'Designed structured web views for event discovery, coordination, and status tracking.'
    ],
    cardTags: ['Internship Project', 'Full-Stack Web', 'Event Workflows', 'Club Management'],
    tags: ['Internship Project', 'Full-Stack Web', 'Event Workflows', 'Club Management'],
    actionLabel: 'View project overview',
    githubUrl: 'https://github.com/mohanreddy08/Internship-Project',
    arch: {
      colorA: 0x2dd4bf,
      colorB: 0x38bdf8,
      colorC: 0xf59e0b,
      shape: 'dodeca',
      nodes: [
        { label: 'CampusSync Core', pos: [0, 0, 0], tier: 'a', role: 'Centralized portal unifying club ops, fest events, and tracking' },
        { label: 'Club Mgmt', pos: [-2.15, 0.95, 0.45], tier: 'b', role: 'Organizes college club rosters, roles, and campus activities' },
        { label: 'Fest Schedules', pos: [2.15, 0.95, -0.45], tier: 'c', role: 'Publishes technical fest timelines and event tracks' },
        { label: 'Registrations', pos: [-2.05, -0.95, -0.45], tier: 'c', role: 'Captures student sign-ups across multiple fest events' },
        { label: 'Participant Sync', pos: [2.05, -0.95, 0.45], tier: 'b', role: 'Coordinates status updates between organizers and attendees' }
      ],
      edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [3, 4]]
    }
  },
  {
    id: 'ecommerce-jsp',
    category: 'fullstack',
    fx: 'server',
    badge: 'Full-Stack Java',
    date: 'Oct 2025',
    title: 'E-Commerce Web Application (JSP & Servlets)',
    subtitle: 'Server-Side Session Commerce Portal',
    summary:
      'Digital electronics e-commerce portal engineered with JSP, Servlets, and a normalized MySQL schema (users, products, orders, invoices) with secure registration, category navigation, and auto-generated transaction summaries.',
    howItWorks:
      'JSP views and Java Servlets handle category-based product browsing, user registration, and server-side session state, persisting customer profiles, orders, and auto-generated itemized invoices in a normalized MySQL database.',
    skillFlow: [
      { title: 'HTML5 / CSS3 / JS', role: 'Catalog UI' },
      { title: 'JSP & Servlets', role: 'Session & Auth' },
      { title: 'Invoice Module', role: 'Order Summary' },
      { title: 'MySQL', role: 'Relational Tables' }
    ],
    bullets: [
      'Developed a full-stack e-commerce platform for digital electronic devices supporting product browsing, registration, and profiles.',
      'Engineered a digital invoice module that auto-generates itemized transaction summaries and persists order history.',
      'Designed a normalized MySQL schema (users, products, orders, invoices) for data integrity.',
      'Implemented category-based product navigation and server-side session management using JSP and Servlets.'
    ],
    cardTags: ['JSP & Servlets', 'MySQL', 'JavaScript', 'HTML5 & CSS3'],
    tags: ['Java', 'JSP', 'Servlets', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    actionLabel: 'View implementation details',
    githubUrl: 'https://github.com/mohanreddy08/FSD-2-project',
    arch: {
      colorA: 0xf59e0b,
      colorB: 0x38bdf8,
      colorC: 0x2dd4bf,
      shape: 'sphere',
      nodes: [
        { label: 'Browser UI', pos: [-2.35, 0, 0.4], tier: 'a', role: 'HTML5/CSS3/JS storefront for browsing digital electronics' },
        { label: 'JSP Views', pos: [-0.85, 1.05, -0.25], tier: 'b', role: 'Renders dynamic product catalogs, profiles, and order history' },
        { label: 'Servlets & Session', pos: [0.85, 1.0, 0.3], tier: 'c', role: 'Handles authentication, category routing, and server sessions' },
        { label: 'Invoice Module', pos: [2.25, 0, -0.3], tier: 'a', role: 'Auto-generates itemized order summaries inside user portal' },
        { label: 'MySQL Schema', pos: [0, -1.1, 0], tier: 'b', role: 'Normalized users, products, orders, and invoices tables' }
      ],
      edges: [[0, 1], [1, 2], [2, 3], [2, 4], [3, 4], [0, 4]]
    }
  },
  {
    id: 'online-shopping',
    category: 'frontend',
    fx: 'storefront',
    badge: 'Frontend UI',
    date: 'Apr 2025',
    title: 'Online Shopping Web Application',
    subtitle: 'Responsive Catalog & DOM Cart Preview',
    summary:
      'Responsive storefront showcasing digital electronic devices with clean visual hierarchy, vanilla JavaScript product filtering, DOM-driven cart previews, and Flexbox/Grid layouts across desktop, tablet, and mobile.',
    howItWorks:
      'Semantic HTML5 and CSS3 Flexbox/Grid arrange a curated electronics catalog across desktop, tablet, and mobile viewports, while vanilla JavaScript drives interactive filtering and live DOM-based cart previews.',
    skillFlow: [
      { title: 'HTML5', role: 'Catalog Markup' },
      { title: 'CSS3 Grid & Flex', role: 'Responsive UI' },
      { title: 'Vanilla JS', role: 'Live Filtering' },
      { title: 'DOM State', role: 'Cart Preview' }
    ],
    bullets: [
      'Built a responsive front-end interface showcasing a curated catalog of digital electronic devices.',
      'Implemented dynamic UI components in vanilla JavaScript for product filtering and DOM-driven cart previews.',
      'Applied modern CSS layout techniques (Flexbox and Grid) across desktop, tablet, and mobile views.'
    ],
    cardTags: ['HTML5', 'CSS3 (Grid & Flexbox)', 'Vanilla JavaScript'],
    tags: ['HTML5', 'CSS3', 'Flexbox & Grid', 'Vanilla JavaScript', 'Responsive Design'],
    actionLabel: 'View implementation details',
    githubUrl: 'https://github.com/mohanreddy08?tab=repositories',
    arch: {
      colorA: 0xa855f7,
      colorB: 0x38bdf8,
      colorC: 0x2dd4bf,
      shape: 'plane',
      nodes: [
        { label: 'CSS3 Grid & Flex', pos: [-2.2, 0.85, 0.65], tier: 'a', role: 'Adapts catalog layout across desktop, tablet, and mobile' },
        { label: 'Catalog Cards', pos: [-0.75, -0.75, 0.25], tier: 'b', role: 'HTML5 product cards with detailed specs and visual hierarchy' },
        { label: 'JS Filter Engine', pos: [0.85, 0.85, -0.25], tier: 'c', role: 'Vanilla JS dynamically filters electronics in real time' },
        { label: 'DOM Cart Preview', pos: [2.25, -0.65, -0.65], tier: 'a', role: 'Updates interactive cart previews via direct DOM manipulation' }
      ],
      edges: [[0, 1], [1, 2], [2, 3], [0, 2]]
    }
  }
];

export const CERTIFICATIONS_DATA: CredentialItem[] = [
  { issuer: 'Amazon Web Services · Oct 2025', title: 'AWS Certified Cloud Practitioner', highlight: true },
  { issuer: 'SmartBridge · Aug 2025', title: 'Salesforce Developer Certification', highlight: true },
  { issuer: 'NPTEL', title: 'The Joy Of Computing Using Python' },
  { issuer: 'NPTEL', title: 'Introduction to Internet of Things' },
  { issuer: 'NPTEL', title: 'Introduction to Industry 4.0 and Industrial Internet Of Things' },
  { issuer: 'Proficiency', title: 'Advanced Certificate of Proficiency in LSRW Skills' },
  { issuer: 'Professional Skills', title: 'Personality Development and Behavioural Skills' }
];

export const HACKATHONS_DATA: CredentialItem[] = [
  { issuer: 'KL University · 2026', title: 'AI Summit 2026', description: '24-hour AI hackathon.', highlight: true },
  { issuer: 'LBRCE · 2025', title: 'MERN Full-Stack Hackathon', description: '6-hour intensive build challenge.' },
  { issuer: 'IIIT Nuzvid · 2025', title: "Tech Zite '25", description: 'Inter-college technical fest.' },
  { issuer: 'IT Dept, LBRCE · 2024', title: 'HackIT', description: 'Departmental hackathon.' },
  { issuer: 'Workshop · Sep 2025', title: 'MERN Full-Stack Technologies', description: '2-week intensive hands-on workshop.' },
  { issuer: 'Training · Jun – Jul 2025', title: 'AWS Cloud Practitioner', description: '3-week cloud training program.' },
  { issuer: 'Workshop · Dec 2024', title: 'Data Science with Python', description: '1-week technical workshop.' }
];

export const ACHIEVEMENTS_DATA: CredentialItem[] = [
  { issuer: 'Competition Award · 2026', title: '2nd Prize — IEEE GENESIS 2026', description: 'Secured 2nd Prize at SRM University – AP.', highlight: true },
  { issuer: 'Campus Leadership', title: 'Student Coordinator — Annual Tech Fest', description: 'Contributed to event planning and on-ground execution at Lakireddy Bali Reddy College of Engineering.' },
  { issuer: 'Inter-College Participation', title: 'Technical Fest Competitor', description: 'Active participant in inter-college Tech Fests hosted by IIIT Nuzvid and PSCMR College of Engineering & Technology.' },
  { issuer: 'Academics', title: 'Consistent Academic Excellence', description: '99% in SSC, 94% in Intermediate (MPC), and 8.77 CGPA in B.Tech through the 6th semester.' }
];
