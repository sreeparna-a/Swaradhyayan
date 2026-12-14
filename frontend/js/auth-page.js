/* ============================================================
   Swaradhyayan — Auth page behaviour (sign in / create account)
   ============================================================ */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const nextTarget = Auth.safeNext(params.get("next"));

  const $ = (id) => document.getElementById(id);
  const banner = $("auth-banner");
  const tabs = { signin: $("tab-signin"), signup: $("tab-signup") };
  const panels = { signin: $("panel-signin"), signup: $("panel-signup") };
  const COPY = {
    signin: ["Welcome back", "Sign in to continue your riyaz."],
    signup: ["Begin your riyaz", "Create your account — it takes a moment."]
  };

  function showBanner(msg, info) {
    banner.textContent = msg;
    banner.classList.toggle("is-info", !!info);
    banner.hidden = !msg;
  }

  function setMode(mode, focus) {
    Object.keys(panels).forEach((m) => {
      const on = m === mode;
      panels[m].hidden = !on;
      tabs[m].classList.toggle("is-active", on);
      tabs[m].setAttribute("aria-selected", on ? "true" : "false");
      tabs[m].tabIndex = on ? 0 : -1;
    });
    $("auth-title").textContent = COPY[mode][0];
    $("auth-sub").textContent = COPY[mode][1];
    showBanner("");
    clearErrors();
    if (history.replaceState) history.replaceState(null, "", "#" + mode + (location.search || ""));
    if (focus) panels[mode].querySelector("input").focus();
  }

  Object.keys(tabs).forEach((m) => {
    tabs[m].addEventListener("click", () => setMode(m, true));
    tabs[m].addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const other = m === "signin" ? "signup" : "signin";
        setMode(other, false); tabs[other].focus(); e.preventDefault();
      }
    });
  });
  document.querySelectorAll("[data-switch]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); setMode(a.dataset.switch, true); })
  );

  // ---- field helpers ----
  function fieldError(inputId, msg) {
    const input = $(inputId);
    const el = document.querySelector('.field-error[data-for="' + inputId + '"]');
    const wrap = input.closest(".field");
    wrap.classList.toggle("has-error", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (el) { el.textContent = msg || ""; el.hidden = !msg; }
  }
  function clearErrors() {
    document.querySelectorAll(".field input").forEach((i) => fieldError(i.id, ""));
  }
  document.querySelectorAll(".field input").forEach((i) =>
    i.addEventListener("input", () => fieldError(i.id, ""))
  );

  // show / hide password
  document.querySelectorAll(".pw-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = $(btn.dataset.target);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });

  // password strength meter (visual hint only; the server enforces the real rule)
  $("su-password").addEventListener("input", (e) => {
    const v = e.target.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (v.length >= 12) score++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
    if (/\d/.test(v) && /[^A-Za-z0-9]/.test(v)) score++;
    const bar = $("pw-meter-bar");
    bar.style.width = (v ? Math.max(12, score * 25) : 0) + "%";
    bar.style.background = score <= 1 ? "#8b1a2e" : score === 2 ? "#c9a13b" : "#1a4d4a";
  });

  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

  function busy(btn, on, label) {
    btn.disabled = on;
    btn.textContent = on ? "Please wait…" : label;
  }

  function done(user) {
    showBanner("Welcome, " + user.name.split(" ")[0] + "! Taking you in…", true);
    setTimeout(() => location.replace(nextTarget), 350);
  }

  // ---- sign in ----
  panels.signin.addEventListener("submit", async (e) => {
    e.preventDefault();
    showBanner("");
    const email = $("si-email").value.trim();
    const pw = $("si-password").value;
    let bad = false;
    if (!EMAIL_RE.test(email)) { fieldError("si-email", "Enter the email you signed up with."); bad = true; }
    if (!pw) { fieldError("si-password", "Enter your password."); bad = true; }
    if (bad) return;
    const btn = $("si-submit");
    busy(btn, true, "Sign in");
    try {
      done(await Auth.signIn(email, pw));
    } catch (err) {
      showBanner(err.message);
      busy(btn, false, "Sign in");
      $("si-password").select();
    }
  });

  // ---- sign up ----
  panels.signup.addEventListener("submit", async (e) => {
    e.preventDefault();
    showBanner("");
    const name = $("su-name").value.trim();
    const email = $("su-email").value.trim();
    const pw = $("su-password").value;
    const confirm = $("su-confirm").value;
    let bad = false;
    if (name.length < 2) { fieldError("su-name", "Please enter your name."); bad = true; }
    if (!EMAIL_RE.test(email)) { fieldError("su-email", "Enter a valid email address."); bad = true; }
    if (pw.length < 8) { fieldError("su-password", "Use at least 8 characters."); bad = true; }
    if (confirm !== pw) { fieldError("su-confirm", "The two passwords don't match."); bad = true; }
    if (bad) return;
    const btn = $("su-submit");
    busy(btn, true, "Create account");
    try {
      done(await Auth.signUp(name, email, pw));
    } catch (err) {
      showBanner(err.message);
      if (err.status === 409) fieldError("su-email", "This email is already registered.");
      busy(btn, false, "Create account");
    }
  });

  // ---- initial state ----
  const startMode = location.hash === "#signup" || params.get("mode") === "signup" ? "signup" : "signin";
  setMode(startMode, false);

  if (params.get("offline")) {
    showBanner("We couldn't reach the server, so we can't check your session. Please try again in a moment.");
  } else if (params.get("next")) {
    showBanner("Please sign in to continue.", true);
  }

  // Already signed in? Go straight through.
  Auth.me().then(() => location.replace(nextTarget), () => { /* not signed in: stay */ });
})();
