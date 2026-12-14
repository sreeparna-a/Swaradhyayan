/* ============================================================
   Swaradhyayan — Auth client
   - Auth.signUp / signIn / signOut / me
   - Auth.progress / completeLesson / addTime  (per-user progress)
   - Page guard: put  <script src="../js/auth.js" data-require-auth></script>
     in the <head> of any page that needs a signed-in user. The page stays
     hidden until the server confirms the session, otherwise it redirects to
     auth.html (remembering where the user was going).
   The session itself is an HttpOnly cookie set by the server; this file never
   sees the token. Only the display name is cached, for instant UI.
   ============================================================ */
(function (root) {
  "use strict";

  const API = "/api";
  const HINT_KEY = "sw_user_hint";
  const script = document.currentScript;

  // Where the pages live, so redirects work from /pages/x.html and from /index.html
  const PAGES_BASE = (function () {
    const src = script && script.src ? script.src : "";
    return src ? src.replace(/js\/auth\.js.*$/, "pages/") : "pages/";
  })();

  async function request(path, opts) {
    opts = opts || {};
    let res;
    try {
      res = await fetch(API + path, {
        method: opts.method || "GET",
        credentials: "same-origin",
        headers: Object.assign(
          { Accept: "application/json" },
          opts.body ? { "Content-Type": "application/json" } : {}
        ),
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
    } catch (e) {
      const err = new Error("Can't reach the server. Please check your connection and try again.");
      err.status = 0;
      throw err;
    }
    let data = null;
    try { data = await res.json(); } catch (e) { /* empty or non-JSON body */ }
    if (!res.ok) {
      const err = new Error((data && data.error) || "Something went wrong (" + res.status + ").");
      err.status = res.status;
      throw err;
    }
    return data;
  }

  let currentUser = null;
  const listeners = [];

  function setUser(u) {
    currentUser = u;
    try {
      if (u) localStorage.setItem(HINT_KEY, JSON.stringify({ name: u.name }));
      else localStorage.removeItem(HINT_KEY);
    } catch (e) { /* storage blocked: fine */ }
    listeners.splice(0).forEach((fn) => fn(u));
    document.dispatchEvent(new CustomEvent("sw:user", { detail: u }));
  }

  function hintName() {
    try { return (JSON.parse(localStorage.getItem(HINT_KEY)) || {}).name || ""; } catch (e) { return ""; }
  }

  const Auth = {
    PAGES_BASE,
    get user() { return currentUser; },
    hintName,

    async me() {
      const d = await request("/auth/me");
      setUser(d.user);
      return d.user;
    },
    async signUp(name, email, password) {
      const d = await request("/auth/signup", { method: "POST", body: { name, email, password } });
      setUser(d.user);
      return d.user;
    },
    async signIn(email, password) {
      const d = await request("/auth/signin", { method: "POST", body: { email, password } });
      setUser(d.user);
      return d.user;
    },
    async signOut() {
      try { await request("/auth/signout", { method: "POST" }); } catch (e) { /* still leave */ }
      setUser(null);
      location.href = PAGES_BASE + "auth.html";
    },
    onUser(fn) { if (currentUser) fn(currentUser); else listeners.push(fn); },

    // ---- progress ----
    progress() { return request("/progress"); },
    completeLesson(sessionId, exerciseId, completed) {
      return request("/progress/complete", { method: "POST", body: { sessionId, exerciseId, completed: completed !== false } });
    },
    addTime(sessionId, seconds) {
      return request("/progress/time", { method: "POST", body: { sessionId, seconds: Math.round(seconds) } });
    },
    sessions() { return request("/sessions"); },

    /** Redirect to sign-in (remembering the current page). */
    redirectToSignIn() {
      const here = location.pathname.split("/").pop() + location.search + location.hash;
      location.replace(PAGES_BASE + "auth.html?next=" + encodeURIComponent(here));
    },

    /** Only allow same-site relative targets after sign-in (no open redirects). */
    safeNext(next) {
      if (!next) return "dashboard.html";
      if (/^[a-z0-9._-]+\.html([?#].*)?$/i.test(next)) return next;
      return "dashboard.html";
    }
  };

  root.Auth = Auth;


  // ---- signed-in user chip (mounted into any page's .topbar-right) ----
  function mountUserMenu() {
    const bar = document.querySelector(".topbar-right");
    if (!bar || document.getElementById("user-menu")) return;
    const wrap = document.createElement("div");
    wrap.className = "user-menu";
    wrap.id = "user-menu";
    wrap.innerHTML =
      '<button class="user-chip" id="user-chip" type="button" aria-haspopup="true" aria-expanded="false">' +
        '<span class="user-avatar" id="user-avatar" aria-hidden="true">·</span>' +
        '<span class="user-name" id="user-name"></span>' +
      '</button>' +
      '<div class="user-dropdown" id="user-dropdown" hidden>' +
        '<div class="user-dd-name" id="user-dd-name"></div>' +
        '<div class="user-dd-email" id="user-dd-email"></div>' +
        '<a class="user-dd-item" href="progress.html">My progress</a>' +
        '<button type="button" class="user-dd-item" id="btn-signout">Sign out</button>' +
      '</div>';
    bar.appendChild(wrap);

    const chip = wrap.querySelector("#user-chip");
    const dd = wrap.querySelector("#user-dropdown");
    function paint(name, email) {
      const first = (name || "").trim().split(/\s+/)[0] || "";
      wrap.querySelector("#user-name").textContent = first;
      wrap.querySelector("#user-avatar").textContent = (first[0] || "·").toUpperCase();
      wrap.querySelector("#user-dd-name").textContent = name || "";
      wrap.querySelector("#user-dd-email").textContent = email || "";
    }
    paint(hintName());                                   // instant, from the last visit
    if (currentUser) paint(currentUser.name, currentUser.email);
    document.addEventListener("sw:user", (e) => { if (e.detail) paint(e.detail.name, e.detail.email); });

    function toggle(open) { dd.hidden = !open; chip.setAttribute("aria-expanded", open ? "true" : "false"); }
    chip.addEventListener("click", (e) => { e.stopPropagation(); toggle(dd.hidden); });
    document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) toggle(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });
    wrap.querySelector("#btn-signout").addEventListener("click", () => Auth.signOut());
  }
  document.addEventListener("DOMContentLoaded", mountUserMenu);
  // the shell injects its topbar on DOMContentLoaded too; try again once it has run
  window.addEventListener("load", mountUserMenu);

  // ---- page guard ----
  if (script && script.hasAttribute("data-require-auth")) {
    const style = document.createElement("style");
    style.id = "sw-auth-pending";
    style.textContent = "html{visibility:hidden}";
    document.head.appendChild(style);

    Auth.me().then(
      () => { style.remove(); },
      (err) => {
        if (err && err.status === 401) { Auth.redirectToSignIn(); return; }
        // Server unreachable: we can't verify a session, so don't show private pages.
        location.replace(PAGES_BASE + "auth.html?offline=1");
      }
    );
  }
})(window);
