/* =========================================================
   VIDHIKA — Public Night / Light Mode + Auto Logo Swap
   Swaps black-letter logo.webp -> white/gold logo-footer.webp
   automatically in Night Mode so the logo stays razor-sharp.
   ========================================================= */
(function (global) {
  const KEY = "vidhika_theme";
  const LIGHT_LOGO = "assets/logo.webp?v=2";
  const DARK_LOGO = "assets/logo-footer.webp?v=2";

  const MOON_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SUN_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';

  function isDark() {
    try {
      return global.localStorage.getItem(KEY) === "dark";
    } catch {
      return false;
    }
  }

  function isDefaultBrandLogo(src) {
    const clean = String(src || "").split("?")[0].replace(/^\//, "");
    return !clean || clean === "assets/logo.webp" || clean === "assets/logo-footer.webp" || clean === "assets/logo.png";
  }

  function syncLogos(dark) {
    const useRootSlash = /^\/(404|privacy|terms)/.test(global.location?.pathname || "") && Boolean(document.querySelector('link[href^="/styles.css"]'));
    const prefix = useRootSlash ? "/" : "";
    const targetSrc = prefix + (dark ? DARK_LOGO : LIGHT_LOGO);

    document.querySelectorAll("img.brand-logo, #headerLogoImg").forEach((img) => {
      if (isDefaultBrandLogo(img.getAttribute("data-orig-src") || img.getAttribute("src"))) {
        img.setAttribute("src", targetSrc);
      }
    });
    const footLogo = document.getElementById("footerLogoImg");
    if (footLogo && isDefaultBrandLogo(footLogo.getAttribute("src"))) {
      footLogo.setAttribute("src", prefix + DARK_LOGO);
    }
  }

  function syncLabels(lang) {
    const btn = document.getElementById("themeToggleBtn");
    if (!btn) return;
    const on = document.body
      ? document.body.classList.contains("theme-dark")
      : document.documentElement.getAttribute("data-theme") === "dark";
    const gu = (lang || document.documentElement.lang) === "gu";
    const label = on
      ? gu ? "લાઇટ મોડ ચાલુ કરો" : "Switch to Light Mode"
      : gu ? "નાઇટ મોડ ચાલુ કરો" : "Switch to Night Mode";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function applyTheme(dark, save) {
    const on = Boolean(dark);
    document.documentElement.setAttribute("data-theme", on ? "dark" : "light");
    if (document.body) document.body.classList.toggle("theme-dark", on);
    if (save) {
      try {
        global.localStorage.setItem(KEY, on ? "dark" : "light");
      } catch {}
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", on ? "#0b0e14" : "#111318");

    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.innerHTML = on ? SUN_SVG : MOON_SVG;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }
    syncLabels();
    syncLogos(on);
  }

  function toggle() {
    const next = !document.body.classList.contains("theme-dark");
    applyTheme(next, true);
    const toastEl = document.getElementById("uiToast");
    if (toastEl) {
      const gu = document.documentElement.lang === "gu";
      toastEl.textContent = next
        ? gu ? "🌙 નાઇટ મોડ ચાલુ" : "🌙 Night Mode ON"
        : gu ? "☀️ લાઇટ મોડ ચાલુ" : "☀️ Light Mode ON";
      toastEl.classList.add("show");
      clearTimeout(global.__vidThemeToastTimer);
      global.__vidThemeToastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
    }
  }

  // Apply immediately when parsed
  const initialDark = isDark();
  document.documentElement.setAttribute("data-theme", initialDark ? "dark" : "light");

  function init() {
    applyTheme(isDark(), false);
    const btn = document.getElementById("themeToggleBtn");
    if (btn && !btn.__vidBound) {
      btn.__vidBound = true;
      btn.addEventListener("click", toggle);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.VidhikaTheme = {
    isDark: () => document.body ? document.body.classList.contains("theme-dark") : isDark(),
    apply: (dark) => applyTheme(dark, false),
    toggle,
    syncLogos,
    syncLabels,
    LIGHT_LOGO,
    DARK_LOGO,
  };
})(window);
