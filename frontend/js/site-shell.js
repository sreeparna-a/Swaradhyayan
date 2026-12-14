/* ============================================================
   Swaradhyayan — Site Shell
   Injects topbar + sidebar into every sub-page (pages/*.html)
   ============================================================ */
(function () {
  "use strict";

  const NAV = [
    {
      id: "dashboard",
      label: "Dashboard",
      href: "dashboard.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`
    },
    {
      id: "courses",
      label: "Courses",
      href: "courses.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`
    },
    {
      id: "practice",
      label: "Practice",
      href: "practice.html",
      sublinks: [
        { num: 1, label: "Practice Studio", href: "practice.html" },
        { num: 2, label: "Raag Yaman Session", href: "session-yaman.html" },
        { num: 3, label: "Raag Bhairav Session", href: "session-bhairav.html" },
        { num: 4, label: "Teentaal Tala Session", href: "session-teentaal.html" }
      ],
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/><polyline points="8 17 8 5 20 3 20 15"/><line x1="8" y1="11" x2="20" y2="9"/></svg>`
    },
    {
      id: "raaga-knowledge",
      label: "Raaga Knowledge",
      href: "raaga-knowledge.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`
    },
    {
      id: "shruti",
      label: "Shruti",
      href: "shruti.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 13v8"/><circle cx="12" cy="21" r="1"/><path d="M8 3v7a4 4 0 0 0 8 0V3"/></svg>`,
      sublinks: [
        { num: 1, label: "Introduction to Shruti", href: "shruti.html" },
        { num: 2, label: "What is Shruti?", href: "shruti-what-is.html" },
        { num: 3, label: "Shruti in Indian Tradition", href: "shruti-tradition.html" },
        { num: 4, label: "22 Shrutis and their Distribution", href: "shruti-distribution.html" },
        { num: 5, label: "Shruti vs Western Semitone", href: "shruti-western-comparison.html" },
        { num: 6, label: "Listening and Identification", href: "shruti-listening.html" },
        { num: 7, label: "Interactive Practice", href: "shruti-practice.html" },
        { num: 8, label: "Quiz", href: "shruti-quiz.html" },
        { num: 9, label: "Further Reading", href: "shruti-further-reading.html" }
      ]
    },
    {
      id: "tala-library",
      label: "Tala Library",
      href: "tala-library.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`
    },
    {
      id: "compositions",
      label: "Compositions",
      href: "compositions.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`
    },
    {
      id: "assignments",
      label: "Assignments",
      href: "assignments.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
    },
    {
      id: "progress",
      label: "Progress",
      href: "progress.html",
      icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`
    }
  ];

  document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const pageId = body.dataset.page || "";
    const currentFile = (window.location.pathname.split("/").pop() || "").split("?")[0].split("#")[0];
    const contentEl = body.querySelector("[data-page-content]");
    if (!contentEl) return;

    const savedContent = contentEl.innerHTML;

    const navLinks = NAV.map(({ id, label, href, icon, sublinks }) => {
      const isSubActive = sublinks && sublinks.some((sub) => sub.href === currentFile);
      const isCurrentPage = (id === pageId) || (href === currentFile) || isSubActive;

      if (sublinks && sublinks.length > 0) {
        const subLinksHtml = sublinks.map((sub) => {
          const isThisSubActive = sub.href === currentFile || (sub.href === "shruti.html" && (currentFile === "shruti.html" || currentFile === "" || (pageId === "shruti" && !isSubActive)));
          return `
            <a class="sub-nav-item${isThisSubActive ? " active" : ""}" href="${sub.href}" data-sub="${sub.href}">
              ${sub.num}. ${sub.label}
            </a>`;
        }).join("");

        return `
          <div class="nav-item-group nav-has-sub${isCurrentPage ? " is-active-page" : ""}">
            <a class="nav-item${isCurrentPage ? " active" : ""}" href="${href}" data-page="${id}">
              ${icon}
              <span class="nav-label">${label}</span>
              <svg class="nav-sub-arrow" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
            <div class="nav-sub-menu" aria-label="${label} Submenu">
              ${subLinksHtml}
            </div>
          </div>`;
      }

      return `
        <a class="nav-item${isCurrentPage ? " active" : ""}" href="${href}" data-page="${id}">
          ${icon}
          ${label}
        </a>`;
    }).join("");

    const notifBell = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;
    const brandNote = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/><polyline points="8 17 8 5 20 3 20 15"/><line x1="8" y1="11" x2="20" y2="9"/></svg>`;
    const shareIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
    const searchIcon = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;

    body.innerHTML = `
      <header class="topbar">
        <a class="brand" href="../index.html" aria-label="Swaradhyayan landing page">
          <div class="brand-icon" aria-hidden="true">${brandNote}</div>
          <span class="brand-copy">
            <span class="brand-title">Swaradhyayan</span>
            <span class="brand-subtitle">Indian Classical Music Portal</span>
          </span>
        </a>

        <div class="topbar-search" role="search">
          <span class="search-icon" aria-hidden="true">${searchIcon}</span>
          <input type="search" placeholder="Search raagas, talas, compositions..." aria-label="Global search">
          <span class="kbd">⌘K</span>
        </div>

        <div class="topbar-right">
          <button class="notif-btn" aria-label="Notifications" type="button">
            ${notifBell}
            <span class="notif-badge" aria-hidden="true">3</span>
          </button>
        </div>
          </div>
        </div>
      </header>

      <div class="app-body">
        <aside class="sidebar" aria-label="Main navigation">
          <nav class="nav-list">
            ${navLinks}
          </nav>
          <div class="sidebar-cta">
            <div class="sidebar-cta-star" aria-hidden="true">☆</div>
            <div class="sidebar-cta-title">Keep going!</div>
            <p class="sidebar-cta-text">Your dedication brings you closer to excellence.</p>
            <a href="progress.html" class="sidebar-cta-link">View Progress →</a>
          </div>
        </aside>

        <main class="content">
          ${savedContent}
        </main>
      </div>
    `;

    if (window.SwaradhyayanSearch && typeof window.SwaradhyayanSearch.mount === "function") {
      window.SwaradhyayanSearch.mount();
    }

    // Hoist modal popups directly into <body> so they are never trapped by .content or .app-body stacking contexts
    document.querySelectorAll(".riyaaz-modal-overlay, #riyaaz-session-modal, .ome-modal-overlay").forEach((modalEl) => {
      if (modalEl.parentElement !== body) {
        body.appendChild(modalEl);
      }
    });

    // Rock-solid hover flyout positioning & persistence
    const groups = body.querySelectorAll(".nav-has-sub");
    groups.forEach((group) => {
      const menu = group.querySelector(".nav-sub-menu");
      if (!menu) return;

      let closeTimer = null;

      function positionMenu() {
        const rect = group.getBoundingClientRect();
        const menuHeight = menu.offsetHeight || 380;
        const viewportHeight = window.innerHeight;

        let top = rect.top - 2;
        if (top + menuHeight > viewportHeight - 14) {
          top = Math.max(74, viewportHeight - menuHeight - 14);
        }

        menu.style.top = `${top}px`;
        menu.style.left = `${rect.right + 8}px`;
      }

      function openMenu() {
        clearTimeout(closeTimer);
        positionMenu();
        group.classList.add("is-open");
        menu.classList.add("is-visible");
      }

      function closeMenu() {
        closeTimer = setTimeout(() => {
          group.classList.remove("is-open");
          menu.classList.remove("is-visible");
        }, 320); // Grace period so mouse can glide into box without closing
      }

      group.addEventListener("mouseenter", openMenu);
      group.addEventListener("mouseleave", closeMenu);

      menu.addEventListener("mouseenter", () => {
        clearTimeout(closeTimer);
      });
      menu.addEventListener("mouseleave", closeMenu);

      menu.querySelectorAll(".sub-nav-item").forEach((item) => {
        item.addEventListener("click", () => {
          group.classList.remove("is-open");
          menu.classList.remove("is-visible");
        });
      });
    });

    // In-place dynamic transition function for Shruti subpages (No page refresh!)
    function navigateToShrutiPage(targetFile) {
      if (!window.SHRUTI_SUBPAGES || !window.SHRUTI_SUBPAGES[targetFile]) {
        window.location.href = targetFile;
        return;
      }

      const pageData = window.SHRUTI_SUBPAGES[targetFile];
      const contentEl = document.querySelector(".content");
      if (!contentEl) {
        window.location.href = targetFile;
        return;
      }

      const subpageContainer = contentEl.querySelector(".shruti-subpage-container") || contentEl;
      subpageContainer.classList.add("shruti-page-exit");

      setTimeout(() => {
        // Swap content in-place
        contentEl.innerHTML = pageData.html;

        // Update document title
        document.title = pageData.title;

        // Update URL in browser bar without page reload
        try {
          window.history.pushState({ shrutiPage: targetFile }, pageData.title, targetFile);
        } catch (err) {
          // If browser restricts file:// pushState, URL remains functional
        }

        // Update active sidebar sub-nav items
        document.querySelectorAll(".sub-nav-item").forEach((item) => {
          const href = (item.getAttribute("href") || "").split("/").pop();
          item.classList.toggle("active", href === targetFile);
        });

        // Ensure Shruti main item is active
        const shrutiItem = document.querySelector('.nav-item[data-page="shruti"]');
        if (shrutiItem) {
          shrutiItem.classList.add("active");
          shrutiItem.closest(".nav-item-group")?.classList.add("is-active-page");
        }

        // Re-initialize interactive tools on new page (grid, audio, ear trainer, quiz)
        if (window.initShrutiInteractive) {
          window.initShrutiInteractive();
        }

        // Smooth scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 120);
    }

    // Handle browser Back / Forward buttons without reloading
    window.addEventListener("popstate", () => {
      const currentFile = (window.location.pathname.split("/").pop() || "shruti.html").split("?")[0].split("#")[0];
      if (window.SHRUTI_SUBPAGES && window.SHRUTI_SUBPAGES[currentFile]) {
        navigateToShrutiPage(currentFile);
      }
    });

    // Smooth transition handling for sublinks and internal subpage navigation
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[href]");
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http:") || href.startsWith("https:") || href.startsWith("mailto:") || href.startsWith("javascript:")) {
        return;
      }

      // Ignore modifier keys (open in new tab)
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === "_blank") {
        return;
      }

      // Check if it's a sublink, pager card, roadmap card, or subpage link
      const isTransitionLink = link.classList.contains("sub-nav-item") ||
                               link.classList.contains("shruti-pager-card") ||
                               link.classList.contains("shruti-roadmap-card") ||
                               href.startsWith("shruti") ||
                               Boolean(link.closest(".nav-sub-menu"));

      if (isTransitionLink) {
        const targetFilename = href.split("/").pop().split("?")[0].split("#")[0];

        // If target is registered in SHRUTI_SUBPAGES, do zero-refresh instant transition!
        if (window.SHRUTI_SUBPAGES && window.SHRUTI_SUBPAGES[targetFilename]) {
          e.preventDefault();
          navigateToShrutiPage(targetFilename);
          return;
        }

        // Otherwise fallback to animated navigation
        const contentContainer = document.querySelector(".shruti-subpage-container") || document.querySelector(".content");
        if (contentContainer) {
          e.preventDefault();
          contentContainer.classList.add("shruti-page-exit");
          contentContainer.classList.add("page-content-exit");

          setTimeout(() => {
            window.location.href = href;
          }, 140);
        }
      }
    });
  });
})();
