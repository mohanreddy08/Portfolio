(function () {
  "use strict";

  const PROJECT_DETAILS = {
    "larynx-ai": {
      category: "Machine Learning & Medical Imaging",
      title: "Laryngeal (Throat) Cancer Staging Using Deep Learning (LARYNX-AI)",
      date: "Ongoing",
      summary:
        "Deep learning-based medical image classification platform built to identify laryngeal lesions from Contrast-Enhanced Narrow-Band Imaging (CE-NBI) images and deploy diagnostic workflows end-to-end.",
      howItWorks:
        "CE-NBI scans undergo normalization, contrast enhancement, and patient-level splitting before entering a hybrid EfficientNet-B3 + ConvNeXt feature-fusion model trained with Asymmetric Clinical Margin Loss. FastAPI exposes automated lesion inference to a React UI backed by Oracle Database for prediction display and detection history.",
      skillFlow: [
        { title: "CE-NBI", role: "Preprocess" },
        { title: "EfficientNet-B3 + ConvNeXt", role: "Feature Fusion" },
        { title: "FastAPI", role: "Inference API" },
        { title: "React + Oracle DB", role: "UI & History" }
      ],
      bullets: [
        "Developing LARYNX-AI, a deep learning-based medical image classification system to identify laryngeal lesions from Contrast-Enhanced Narrow-Band Imaging (CE-NBI) images.",
        "Conducted literature reviews on deep learning-based laryngeal lesion classification to identify research gaps and improve disease staging.",
        "Performed image preprocessing, normalization, contrast enhancement, and patient-level dataset splitting to prevent data leakage during model training.",
        "Designed a hybrid deep learning architecture combining multiple feature extraction networks, including EfficientNet-B3 and ConvNeXt, with feature fusion to capture complementary visual patterns.",
        "Experimented with transfer learning, class-weighted loss functions, and Asymmetric Clinical Margin Loss to address class imbalance and improve malignant lesion detection.",
        "Built an end-to-end AI web application using React, FastAPI, and Oracle Database for image upload, automated lesion classification, prediction display, and detection history management.",
        "Evaluated performance with confusion matrices, class-wise precision and recall, Macro-F1, ROC-AUC, and patient-level generalization analysis."
      ],
      tags: ["EfficientNet-B3", "ConvNeXt", "Transfer Learning", "React", "FastAPI", "Oracle Database", "Medical Imaging"],
      githubUrl: "https://github.com/mohanreddy08?tab=repositories"
    },
    "ecommerce-spring": {
      category: "Full-Stack Java Enterprise",
      title: "E-Commerce Web Application (Spring Boot Edition)",
      date: "July 2026",
      summary:
        "Role-based full-stack digital electronics e-commerce platform built with Spring Boot, Hibernate ORM, Spring Data JPA, and Oracle SQL.",
      howItWorks:
        "HTML/CSS/JS views route user actions for Admin, Seller, and Customer roles to Spring Boot REST controllers and Spring MVC server sessions. Hibernate ORM and Spring Data JPA map normalized Users, Products, Orders, Invoices, and Categories in Oracle SQL while generating itemized digital invoices.",
      skillFlow: [
        { title: "HTML / CSS / JS", role: "Role UI" },
        { title: "Spring Boot & MVC", role: "REST & Auth" },
        { title: "Hibernate & JPA", role: "ORM & Invoices" },
        { title: "Oracle SQL", role: "Normalized DB" }
      ],
      bullets: [
        "Developed a full-stack e-commerce platform for digital electronic devices using Spring Boot and Maven, supporting product browsing, secure user registration, and personalized customer profiles with role-based access (Admin, Seller, Customer).",
        "Engineered a digital invoice module using Spring Data JPA and Hibernate ORM that generates itemized transaction summaries, persists order history, and maps relational entity relationships.",
        "Designed a normalized Oracle SQL schema with entities for Users, Products, Orders, Invoices, and Categories, leveraging Hibernate ORM for data integrity and optimized query performance.",
        "Built RESTful APIs using Spring Boot REST controllers to handle product management, order processing, and user authentication.",
        "Implemented category-based product navigation, server-side session management, and admin dashboard features using Spring MVC."
      ],
      tags: ["Spring Boot", "Hibernate ORM", "Spring Data JPA", "Spring MVC", "Maven", "Oracle SQL", "HTML", "CSS", "JavaScript"],
      githubUrl: "https://github.com/mohanreddy08/Java-FSD-Pro"
    },
    "campussync": {
      category: "Internship Project",
      title: "CampusSync — College Club & Fest Event Management Portal",
      date: "2025 – 2026",
      summary:
        "Centralized college club and technical fest management portal built as an internship project to organize campus events, club workflows, and participant coordination.",
      howItWorks:
        "Unifies college club operations, technical fest schedules, event registrations, and participant status coordination in a single web portal so organizers and students stay synchronized.",
      skillFlow: [
        { title: "Club & Fest UI", role: "Portal Views" },
        { title: "Event Workflows", role: "Schedules" },
        { title: "Registration Flow", role: "Participant Sync" },
        { title: "CampusSync Core", role: "Unified State" }
      ],
      bullets: [
        "Built a unified portal for managing college clubs, technical fest schedules, and event registrations.",
        "Streamlined organizer and student participant workflows across campus fest activities.",
        "Designed structured web views for event discovery, coordination, and status tracking."
      ],
      tags: ["Internship Project", "Full-Stack Web", "Event Workflows", "Club Management"],
      githubUrl: "https://github.com/mohanreddy08?tab=repositories"
    },
    "ecommerce-jsp": {
      category: "Full-Stack Java Web",
      title: "E-Commerce Web Application (JSP & Servlets Edition)",
      date: "Oct 2025",
      summary:
        "Full-stack electronics e-commerce portal engineered with JSP, Servlets, JavaScript, and MySQL.",
      howItWorks:
        "JSP views and Java Servlets handle category-based product browsing, user registration, and server-side session state, persisting customer profiles, orders, and auto-generated itemized invoices in a normalized MySQL database.",
      skillFlow: [
        { title: "HTML5 / CSS3 / JS", role: "Catalog UI" },
        { title: "JSP & Servlets", role: "Session & Auth" },
        { title: "Invoice Module", role: "Order Summary" },
        { title: "MySQL", role: "Relational Tables" }
      ],
      bullets: [
        "Developed a full-stack e-commerce platform for digital electronic devices supporting product browsing, secure user registration, and personalized customer profiles.",
        "Engineered a digital invoice module that auto-generates itemized transaction summaries and persists order history within the user portal.",
        "Designed a normalized MySQL schema (users, products, orders, invoices) to ensure data integrity and optimize query performance.",
        "Implemented category-based product navigation and server-side session management using JSP and Servlets."
      ],
      tags: ["Java", "JSP", "Servlets", "MySQL", "HTML", "CSS", "JavaScript"],
      githubUrl: "https://github.com/mohanreddy08/FSD-2-project"
    },
    "online-shopping": {
      category: "Frontend Engineering",
      title: "Online Shopping Web Application",
      date: "Apr 2025",
      summary:
        "Responsive storefront interface for digital electronic devices featuring dynamic filtering and DOM-driven cart previews.",
      howItWorks:
        "Semantic HTML5 and CSS3 Flexbox/Grid arrange a curated electronics catalog across desktop, tablet, and mobile viewports, while vanilla JavaScript drives interactive filtering and live DOM-based cart previews.",
      skillFlow: [
        { title: "HTML5", role: "Catalog Markup" },
        { title: "CSS3 Grid & Flex", role: "Responsive UI" },
        { title: "Vanilla JS", role: "Live Filtering" },
        { title: "DOM State", role: "Cart Preview" }
      ],
      bullets: [
        "Built a responsive front-end interface showcasing a curated catalog of digital electronic devices with detailed product descriptions and clear visual hierarchy.",
        "Implemented dynamic UI components in vanilla JavaScript to enable interactive product browsing, filtering, and DOM-driven cart previews.",
        "Applied modern CSS layout techniques (Flexbox and Grid) for cross-device compatibility across desktop, tablet, and mobile views."
      ],
      tags: ["HTML5", "CSS3", "Flexbox & Grid", "Vanilla JavaScript", "Responsive Design"],
      githubUrl: "https://github.com/mohanreddy08?tab=repositories"
    }
  };

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const sfxToggle = document.getElementById("sfx-toggle");
  const fxToggle = document.getElementById("fx-toggle");
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  let lastFocusedEl = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // Theme initialization & toggle
  const savedTheme = localStorage.getItem("mohan-portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    localStorage.setItem("mohan-portfolio-theme", nextTheme);
    window.Portfolio3D?.setTheme(nextTheme);
    window.PortfolioSFX?.play(nextTheme === "light" ? "themeLight" : "themeDark");
    showToast(`Switched to ${nextTheme} mode`);
  });

  // Sound FX toggle
  if (sfxToggle) {
    const sfxOn = window.PortfolioSFX ? window.PortfolioSFX.isEnabled() : true;
    sfxToggle.setAttribute("aria-pressed", String(sfxOn));
    sfxToggle.addEventListener("click", () => {
      const next = !(window.PortfolioSFX ? window.PortfolioSFX.isEnabled() : true);
      window.PortfolioSFX?.setEnabled(next);
      sfxToggle.setAttribute("aria-pressed", String(next));
      showToast(next ? "Sound effects enabled" : "Sound effects muted");
    });
  }

  // 3D FX toggle & interactive 3D card tilt
  let fxEnabled = window.Portfolio3D ? window.Portfolio3D.isEnabled() : !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (fxToggle) {
    fxToggle.setAttribute("aria-pressed", String(fxEnabled));
    fxToggle.addEventListener("click", () => {
      fxEnabled = !fxEnabled;
      fxToggle.setAttribute("aria-pressed", String(fxEnabled));
      window.Portfolio3D?.setEnabled(fxEnabled);
      window.PortfolioSFX?.play(fxEnabled ? "toggleOn" : "toggleOff");
      if (!fxEnabled) {
        tiltCards.forEach((card) => {
          card.style.setProperty("--scroll-tilt", "0deg");
          card.style.setProperty("--scroll-shift", "0px");
        });
      } else {
        updateScrollUI();
      }
      showToast(fxEnabled ? "3D effects enabled" : "3D effects paused");
    });
  }

  const tiltCards = document.querySelectorAll(
    ".hero-card, .project-card, .skill-card, .cred-card, .highlight-box, .timeline-item"
  );
  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (!fxEnabled || event.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 9;
      const rotateX = (0.5 - y) * 9;
      card.classList.add("tilt-active");
      card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
      card.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
      card.style.setProperty("--glare-opacity", "1");
    });

    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilt-active");
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--glare-opacity", "0");
    });
  });

  // Mobile navigation
  mobileMenuToggle?.addEventListener("click", () => {
    const isOpen = !mobileNav.hidden;
    mobileNav.hidden = isOpen;
    mobileMenuToggle.setAttribute("aria-expanded", String(!isOpen));
    window.PortfolioSFX?.play(isOpen ? "toggleOff" : "toggleOn");
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.hidden = true;
      mobileMenuToggle?.setAttribute("aria-expanded", "false");
      window.PortfolioSFX?.play("nav");
    });
  });

  // Project category filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      window.PortfolioSFX?.play("filter");
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
      updateScrollUI();
    });
  });

  // Credentials tabs
  const credTabs = document.querySelectorAll(".cred-tab");
  const credPanels = document.querySelectorAll(".cred-panel");

  credTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = `tab-${tab.dataset.tab}`;
      window.PortfolioSFX?.play("tab");
      credTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      credPanels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.classList.toggle("active", active);
        panel.hidden = !active;
      });
    });
  });

  // Project detail modal
  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalDate = document.getElementById("modal-date");
  const modalSummary = document.getElementById("modal-summary");
  const modalHowText = document.getElementById("modal-how-text");
  const modalBullets = document.getElementById("modal-bullets");
  const modalTags = document.getElementById("modal-tags");
  const modalGithubLink = document.getElementById("modal-github-link");

  function openProjectModal(projectKey) {
    const data = PROJECT_DETAILS[projectKey];
    if (!data || !modal) return;

    lastFocusedEl = document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalDate.textContent = data.date;
    modalSummary.textContent = data.summary;
    if (modalHowText) {
      modalHowText.textContent = data.howItWorks || data.summary;
    }
    if (modalGithubLink) {
      modalGithubLink.href = data.githubUrl || "https://github.com/mohanreddy08?tab=repositories";
    }

    modalBullets.innerHTML = "";
    data.bullets.forEach((bullet) => {
      const li = document.createElement("li");
      li.textContent = bullet;
      modalBullets.appendChild(li);
    });

    modalTags.innerHTML = "";
    data.tags.forEach((tag) => {
      const li = document.createElement("li");
      li.textContent = tag;
      modalTags.appendChild(li);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.body.classList.add("modal-open");
    window.PortfolioSFX?.play("modalOpen");
    window.Portfolio3D?.openArchitecture(projectKey, data.skillFlow || []);
    modalClose?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    document.body.classList.remove("modal-open");
    window.Portfolio3D?.closeArchitecture();
    window.PortfolioSFX?.play("modalClose");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll(".open-project-btn").forEach((btn) => {
    btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
  });

  modalClose?.addEventListener("click", closeProjectModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeProjectModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeProjectModal();
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        window.PortfolioSFX?.play("copy");
        showToast(`Copied ${value}`);
      } catch {
        window.PortfolioSFX?.play("click");
        showToast(`Copy manually: ${value}`);
      }
    });
  });

  // Distinct tactile click sounds per button category
  document.querySelectorAll(".btn-primary:not([type='submit'])").forEach((el) => {
    el.addEventListener("click", () => window.PortfolioSFX?.play("ctaPrimary"));
  });
  document.querySelectorAll(".btn-secondary").forEach((el) => {
    el.addEventListener("click", () => window.PortfolioSFX?.play("ctaSecondary"));
  });
  document.querySelectorAll(".repo-pill-link").forEach((el) => {
    el.addEventListener("click", () => window.PortfolioSFX?.play("repo"));
  });
  document.querySelectorAll(".social-chip").forEach((el) => {
    el.addEventListener("click", () => window.PortfolioSFX?.play("social"));
  });
  document.querySelectorAll(".footer-links a:not([href='#top'])").forEach((el) => {
    el.addEventListener("click", () => window.PortfolioSFX?.play("nav"));
  });

  // Automated Email Delivery via EmailJS v4 (primary) + FormSubmit AJAX / Gmail Web / mailto fallback
  // Replace the 3 placeholder strings below with your EmailJS dashboard values:
  const EMAILJS_CONFIG = {
    publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
    serviceId: "YOUR_EMAILJS_SERVICE_ID",
    templateId: "YOUR_EMAILJS_TEMPLATE_ID"
  };
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/dnvtr08@gmail.com";

  function isEmailJsReady() {
    return (
      typeof window.emailjs !== "undefined" &&
      EMAILJS_CONFIG.publicKey &&
      EMAILJS_CONFIG.serviceId &&
      EMAILJS_CONFIG.templateId &&
      !EMAILJS_CONFIG.publicKey.startsWith("YOUR_") &&
      !EMAILJS_CONFIG.serviceId.startsWith("YOUR_") &&
      !EMAILJS_CONFIG.templateId.startsWith("YOUR_")
    );
  }

  if (isEmailJsReady()) {
    window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
  }

  const contactForm = document.getElementById("contact-form");
  const composeSubmitBtn = document.getElementById("compose-submit-btn");
  const contactResult = document.getElementById("contact-result");
  const contactStatusBadge = document.getElementById("contact-status-badge");
  const contactPreviewText = document.getElementById("contact-preview-text");
  const gmailComposeLink = document.getElementById("gmail-compose-link");
  const mailtoComposeLink = document.getElementById("mailto-compose-link");
  const copyComposedBtn = document.getElementById("copy-composed-btn");
  const defaultSubmitHtml = composeSubmitBtn ? composeSubmitBtn.innerHTML : "";
  let lastComposedPlainText = "";

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const honey = String(formData.get("_honey") || "").trim();
    if (honey) return;

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    if (!name || !email || !message) {
      showToast("Please fill in name, email, and message.");
      return;
    }

    const rawSubject = `Portfolio Inquiry from ${name}`;
    const rawBody = `Hi Mohan,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
    lastComposedPlainText = `To: dnvtr08@gmail.com\nSubject: ${rawSubject}\n\n${rawBody}`;

    const encSubject = encodeURIComponent(rawSubject);
    const encBody = encodeURIComponent(rawBody);
    const mailtoHref = `mailto:dnvtr08@gmail.com?subject=${encSubject}&body=${encBody}`;
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=dnvtr08@gmail.com&su=${encSubject}&body=${encBody}`;

    if (gmailComposeLink) gmailComposeLink.href = gmailHref;
    if (mailtoComposeLink) mailtoComposeLink.href = mailtoHref;

    if (composeSubmitBtn) {
      composeSubmitBtn.disabled = true;
      composeSubmitBtn.textContent = "Sending...";
    }

    let delivered = false;
    let deliveryMethod = "";
    let statusMessage = "";

    if (isEmailJsReady()) {
      try {
        const res = await window.emailjs.send(
          EMAILJS_CONFIG.serviceId,
          EMAILJS_CONFIG.templateId,
          {
            to_name: "Mohan Reddy",
            to_email: "dnvtr08@gmail.com",
            from_name: name,
            from_email: email,
            reply_to: email,
            subject: rawSubject,
            message
          }
        );
        delivered = res && res.status === 200;
        deliveryMethod = "EmailJS";
      } catch {
        delivered = false;
      }
    }

    if (!delivered) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: rawSubject,
            _template: "table",
            _replyto: email,
            _autoresponse: "Thanks for reaching out to Mohan Reddy Devireddy! Your message was received."
          }),
          signal: controller.signal
        });
        const result = await response.json().catch(() => ({}));
        delivered = response.ok && (result.success === "true" || result.success === true);
        deliveryMethod = "FormSubmit";
        statusMessage = typeof result.message === "string" ? result.message : "";
      } catch {
        delivered = false;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (composeSubmitBtn) {
      composeSubmitBtn.disabled = false;
      composeSubmitBtn.innerHTML = defaultSubmitHtml;
    }

    if (contactResult) {
      contactResult.hidden = false;
      contactResult.classList.toggle("is-fallback", !delivered);
    }

    if (delivered) {
      if (contactStatusBadge) {
        contactStatusBadge.textContent = `Delivered Automatically via ${deliveryMethod} to dnvtr08@gmail.com`;
      }
      if (contactPreviewText) {
        contactPreviewText.textContent =
          (statusMessage ? `${statusMessage}\n` : "") +
          `Subject: ${rawSubject}\nFrom: ${name} (${email})\n${message}`;
      }
      contactForm.reset();
      window.PortfolioSFX?.play("success");
      showToast(`Message sent automatically via ${deliveryMethod}!`);
    } else {
      if (contactStatusBadge) {
        contactStatusBadge.textContent = isEmailJsReady()
          ? "Instant send unavailable — use quick options below"
          : "Add EmailJS keys in js/main.js (or send via quick options below)";
      }
      if (contactPreviewText) {
        contactPreviewText.textContent = `Subject: ${rawSubject}\nFrom: ${name} (${email})\n${message}`;
      }
      window.PortfolioSFX?.play("click");
      showToast("Send via Gmail Web, Mail App, or Copy below.");
    }
  });

  copyComposedBtn?.addEventListener("click", async () => {
    if (!lastComposedPlainText) return;
    try {
      await navigator.clipboard.writeText(lastComposedPlainText);
      window.PortfolioSFX?.play("copy");
      showToast("Copied email message to clipboard!");
    } catch {
      window.PortfolioSFX?.play("click");
      showToast("Could not access clipboard automatically.");
    }
  });

  // Active section scroll spy, single-section focus isolation & Apple Dock sync
  const scrollProgressBar = document.getElementById("scroll-progress-bar");
  const cursorGlow = document.getElementById("cursor-glow");
  const navLinks = Array.from(document.querySelectorAll(".primary-nav a"));
  const dockItems = Array.from(document.querySelectorAll(".apple-dock .dock-item"));
  const allSections = Array.from(document.querySelectorAll("main > section.section"));

  if (cursorGlow) {
    window.addEventListener("pointermove", (event) => {
      if (!fxEnabled || event.pointerType === "touch") {
        cursorGlow.style.opacity = "0";
        return;
      }
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  function getFocusedSection() {
    if (allSections.length === 0) return null;
    const vh = Math.max(1, window.innerHeight);
    if (window.scrollY <= 40) return allSections[0];
    if (vh + window.scrollY >= document.documentElement.scrollHeight - 8) {
      return allSections[allSections.length - 1];
    }

    const bandTop = 72;
    const bandBottom = Math.max(bandTop + 100, vh - 40);
    let bestSection = allSections[0];
    let bestOverlap = -1;

    allSections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop));
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        bestSection = sec;
      }
    });
    return bestSection;
  }

  function updateScrollUI() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (scrollProgressBar) {
      scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    const focused = getFocusedSection();
    const currentId = focused ? focused.id : "";

    allSections.forEach((sec) => {
      const isFocused = sec === focused;
      sec.classList.toggle("section-focused", isFocused);
      if (isFocused) {
        sec.querySelectorAll(".reveal").forEach((el) => el.classList.add("in-view"));
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });

    dockItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.section === currentId);
    });

    if (fxEnabled) {
      const vh = Math.max(1, window.innerHeight);
      tiltCards.forEach((card) => {
        if (card.classList.contains("is-hidden")) return;
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > vh + 60) return;
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.5);
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        card.style.setProperty("--scroll-tilt", `${(-clamped * 4.2).toFixed(2)}deg`);
        card.style.setProperty("--scroll-shift", `${(clamped * 10).toFixed(2)}px`);
      });
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href")?.slice(1);
      window.PortfolioSFX?.play("nav");
      navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${targetId}`));
    });
  });

  dockItems.forEach((item, idx) => {
    item.addEventListener("click", () => {
      window.PortfolioSFX?.play("dock", idx);
    });
  });

  // Ensure "Back to top" and brand link always scroll all the way to y = 0
  document.querySelectorAll('a[href="#top"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      event.preventDefault();
      if (!anchor.classList.contains("dock-item")) {
        window.PortfolioSFX?.play("nav");
      }
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", updateScrollUI, { passive: true });
  updateScrollUI();

  // Bidirectional scroll reveal (animates cleanly on both scroll-down and scroll-up)
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          } else if (fxEnabled) {
            entry.target.classList.remove("in-view");
          }
        });
      },
      { rootMargin: "30px 0px 30px 0px", threshold: 0.04 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
