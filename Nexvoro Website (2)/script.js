function NEXVORO_T(key) {
  const dict = I18N[(function () {
    try {
      const saved = localStorage.getItem("nexvoro-lang");
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    if (urlLang && I18N[urlLang]) return urlLang;
    const navLang = (navigator.language || "en").toLowerCase().split("-")[0];
    return I18N[navLang] ? navLang : "en";
  })()] || I18N.en;
  return dict[key] || I18N.en[key] || key;
}

(function () {
  document.documentElement.setAttribute("data-theme", "dark");

  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = NEXVORO_T(open ? "nav.close" : "nav.menu");
    });
    navLinks.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = NEXVORO_T("nav.menu");
      }
    });
  }

  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll(".bento, .steps, .dash-grid, .hero-outcomes").forEach((group) => {
    Array.from(group.children).forEach((el, i) => el.style.setProperty("--delay", `${i * 70}ms`));
  });

  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const counters = document.querySelectorAll("[data-count]");
  const formatCount = (el, value) => {
    const decimals = Number(el.dataset.decimals || 0);
    let number = Number(value).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return (el.dataset.prefix || "") + number + (el.dataset.suffix || "");
  };
  const runCount = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = "true";
    const target = Number(el.dataset.count);
    if (reduceMotion) {
      el.textContent = formatCount(el, target);
      return;
    }
    const started = performance.now();
    const duration = 1200;
    const step = (now) => {
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCount(el, target * eased);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = formatCount(el, target);
    };
    requestAnimationFrame(step);
  };

  if (counters.length) {
    if (!reduceMotion) counters.forEach((el) => { el.textContent = formatCount(el, 0); });
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCount(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach((el) => counterObserver.observe(el));
    } else {
      counters.forEach(runCount);
    }
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const COOKIE_KEY = "nexvoro-cookie-choice";
  const readCookieChoice = () => {
    try { return localStorage.getItem(COOKIE_KEY); } catch (e) { return null; }
  };
  const savedCookieChoice = readCookieChoice();
  const cookieBanner = document.getElementById("cookieBanner");
  const cookieStatus = document.getElementById("cookieStatus");

  if (cookieStatus) {
    cookieStatus.textContent = savedCookieChoice === "optional"
      ? NEXVORO_T("cookie.savedOptional")
      : savedCookieChoice === "essential"
        ? NEXVORO_T("cookie.savedEssential")
        : NEXVORO_T("cookie.none");
  }
  if (cookieBanner && !savedCookieChoice) cookieBanner.hidden = false;

  const saveCookieChoice = (choice) => {
    const remember = document.getElementById("cookieRemember");
    if (remember && !remember.checked) {
      if (cookieBanner) cookieBanner.hidden = true;
      return;
    }
    try { localStorage.setItem(COOKIE_KEY, choice); } catch (e) {}
    if (cookieBanner) cookieBanner.hidden = true;
  };
  const cookieAccept = document.getElementById("cookieAccept");
  const cookieReject = document.getElementById("cookieReject");
  if (cookieAccept) cookieAccept.addEventListener("click", () => saveCookieChoice("optional"));
  if (cookieReject) cookieReject.addEventListener("click", () => saveCookieChoice("essential"));
  const cookieReset = document.getElementById("cookieReset");
  if (cookieReset) {
    cookieReset.addEventListener("click", () => {
      try { localStorage.removeItem(COOKIE_KEY); } catch (e) {}
      if (cookieStatus) cookieStatus.textContent = NEXVORO_T("cookie.resetNote");
    });
  }

  const authTabs = document.querySelectorAll(".auth-tab");
  const authForms = document.querySelectorAll(".auth-form");
  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      authTabs.forEach((t) => t.classList.toggle("active", t === tab));
      authForms.forEach((form) => form.classList.toggle("active", form.id === tab.dataset.form));
    });
  });
  authForms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const note = document.getElementById("authNote");
      if (note) note.textContent = NEXVORO_T("dash.authSub");
    });
  });
  const demoLink = document.getElementById("demoLink");
  if (demoLink) {
    demoLink.addEventListener("click", (e) => {
      e.preventDefault();
      const demo = document.getElementById("demo");
      if (demo) demo.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const auditForm = document.getElementById("auditForm");
  if (auditForm) {
    const messageField = document.getElementById("auditMessage");
    const exampleMessage = messageField?.value;
    const preview = document.getElementById("auditPreview");
    const value = (id) => document.getElementById(id)?.value.trim() || "";
    const buildBody = () => [
      "Hi Nexvoro,",
      "",
      "I'd like to ask for a free marketing audit. Here's a quick picture of where we are:",
      "",
      `- Name: ${value("auditName")}`,
      `- Email: ${value("auditEmail")}`,
      `- Business: ${value("auditBusiness")}`,
      `- Main goal: ${value("auditGoal")}`,
      `- Where we're based: ${value("auditLocation")}`,
      "",
      "Could you take a look and tell me what you'd do first? A short reply with the main opportunities is plenty.",
      "",
      "Thanks,",
      value("auditName"),
    ].join("\n");
    const buildMailto = () => {
      const subject = `Free marketing audit request — ${value("auditBusiness")}`;
      const current = messageField ? messageField.value.trim() : "";
      const body = current === exampleMessage ? buildBody() : current;
      return `mailto:nexvoro@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    const updatePreview = () => {
      if (preview) preview.href = buildMailto();
    };

    auditForm.addEventListener("input", updatePreview);
    auditForm.addEventListener("change", updatePreview);
    auditForm.addEventListener("submit", (event) => {
      event.preventDefault();
      window.location.href = buildMailto();
    });
    document.getElementById("auditReset")?.addEventListener("click", () => {
      auditForm.reset();
      if (messageField && exampleMessage) messageField.value = exampleMessage;
      updatePreview();
    });
    updatePreview();
  }
})();

// ---------- Internationalization (EN / LV / RU) ----------
(function () {
  const getDict = (code) => I18N[code] || I18N.en;
  const currentLang = () => {
    try {
      const saved = localStorage.getItem("nexvoro-lang");
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    if (urlLang && I18N[urlLang]) return urlLang;
    const navLang = (navigator.language || "en").toLowerCase().split("-")[0];
    return I18N[navLang] ? navLang : "en";
  };

  const applyLang = (code) => {
    const dict = getDict(code);
    document.documentElement.lang = code;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      const parts = el.getAttribute("data-i18n-attr").split("|");
      const key = parts[0];
      const attr = parts[1];
      if (!dict[key]) return;
      if (attr === "text") el.textContent = dict[key];
      else el.setAttribute(attr, dict[key]);
    });

    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const key = el.getAttribute("data-i18n-ph");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });

    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (dict[key]) el.setAttribute("title", dict[key]);
    });

    const menuBtn = document.getElementById("menuToggle");
    if (menuBtn && menuBtn.getAttribute("aria-expanded") !== "true") {
      menuBtn.textContent = dict["nav.menu"] || "Menu";
    }
    window.dispatchEvent(new CustomEvent("nexvoro:langchange", { detail: { lang: code } }));
  };

  const langSelect = document.getElementById("langSelect");
  if (langSelect) {
    NEXVORO_LANGS.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.name;
      langSelect.appendChild(opt);
    });
    langSelect.value = currentLang();
    langSelect.addEventListener("change", () => {
      applyLang(langSelect.value);
      try { localStorage.setItem("nexvoro-lang", langSelect.value); } catch (e) {}
    });
  }

  applyLang(currentLang());
})();
