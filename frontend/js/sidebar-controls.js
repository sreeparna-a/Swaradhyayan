/* ============================================================
   Swaradhyayan — Sidebar collapse/expand + drag-resize
   Works on the static shells (dashboard.html, raaga-knowledge.html)
   and the shell injected by site-shell.js on every other page.
   Include this AFTER site-shell.js in the page.
   ============================================================ */
(function () {
  "use strict";

  const STORAGE_WIDTH = "swaradhyayan_sidebar_width";
  const STORAGE_COLLAPSED = "swaradhyayan_sidebar_collapsed";
  const MIN_WIDTH = 180;
  const MAX_WIDTH = 420;
  const COLLAPSE_SNAP = 160;
  const DEFAULT_WIDTH = 245;

  function init() {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar || sidebar.dataset.resizeReady) return;
    sidebar.dataset.resizeReady = "true";

    let expandedWidth = DEFAULT_WIDTH;
    const savedWidth = parseInt(localStorage.getItem(STORAGE_WIDTH), 10);
    if (savedWidth && savedWidth >= MIN_WIDTH && savedWidth <= MAX_WIDTH) {
      expandedWidth = savedWidth;
      document.documentElement.style.setProperty("--sidebar-w", expandedWidth + "px");
    }

    // Wrap each nav item's label text so it can be hidden when collapsed
    sidebar.querySelectorAll(".nav-item").forEach((item) => {
      Array.from(item.childNodes)
        .filter((n) => n.nodeType === 3 && n.textContent.trim())
        .forEach((node) => {
          const span = document.createElement("span");
          span.className = "nav-label";
          span.textContent = node.textContent.trim();
          node.replaceWith(span);
        });
    });

    // Wrap the existing sidebar content (nav list + CTA card) in its own
    // scroll container. This keeps vertical scrolling isolated to the nav
    // content while the sidebar element itself stays overflow:visible, so
    // the toggle button below isn't clipped in half by the sidebar's edge.
    const scrollWrap = document.createElement("div");
    scrollWrap.className = "sidebar-scroll";
    while (sidebar.firstChild) {
      scrollWrap.appendChild(sidebar.firstChild);
    }
    sidebar.appendChild(scrollWrap);

    // Collapse/expand toggle button
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "sidebar-toggle-btn";
    toggleBtn.setAttribute("aria-label", "Collapse sidebar");
    toggleBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 6 9 12 15 18"/></svg>';
    sidebar.appendChild(toggleBtn);

    // Drag-resize handle
    const handle = document.createElement("div");
    handle.className = "sidebar-resize-handle";
    handle.setAttribute("aria-hidden", "true");
    sidebar.appendChild(handle);

    function setCollapsed(collapsed) {
      document.body.classList.toggle("sidebar-collapsed", collapsed);
      toggleBtn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      localStorage.setItem(STORAGE_COLLAPSED, collapsed ? "1" : "0");
    }

    if (localStorage.getItem(STORAGE_COLLAPSED) === "1") setCollapsed(true);

    toggleBtn.addEventListener("click", () => {
      setCollapsed(!document.body.classList.contains("sidebar-collapsed"));
    });

    // Drag-to-resize
    let dragging = false;
    let startX = 0;
    let startWidth = 0;

    handle.addEventListener("mousedown", (e) => {
      if (document.body.classList.contains("sidebar-collapsed")) return;
      dragging = true;
      startX = e.clientX;
      startWidth = sidebar.getBoundingClientRect().width;
      handle.classList.add("is-dragging");
      document.body.classList.add("sidebar-dragging");
      e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const raw = startWidth + (e.clientX - startX);
      const clamped = Math.max(COLLAPSE_SNAP - 20, Math.min(MAX_WIDTH, raw));
      document.documentElement.style.setProperty("--sidebar-w", clamped + "px");
    });

    window.addEventListener("mouseup", () => {
      if (!dragging) return;
      dragging = false;
      handle.classList.remove("is-dragging");
      document.body.classList.remove("sidebar-dragging");

      const finalWidth = sidebar.getBoundingClientRect().width;
      if (finalWidth < COLLAPSE_SNAP) {
        document.documentElement.style.setProperty("--sidebar-w", expandedWidth + "px");
        setCollapsed(true);
      } else {
        const clamped = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, Math.round(finalWidth)));
        expandedWidth = clamped;
        document.documentElement.style.setProperty("--sidebar-w", clamped + "px");
        localStorage.setItem(STORAGE_WIDTH, String(clamped));
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
