(function () {
  var STORAGE_KEY = "pb_lang";
  var html = document.documentElement;

  function detectQueryLang() {
    try {
      if (typeof window !== "undefined" && window.location && window.location.search) {
        var params = new URLSearchParams(window.location.search);
        var q = (params.get("lang") || "").toLowerCase();
        if (q === "ko" || q.indexOf("ko-") === 0) return "ko";
        if (q === "en" || q.indexOf("en-") === 0) return "en";
      }
    } catch (_) {}
    return null;
  }

  function detectInitialLang() {
    var queryLang = detectQueryLang();
    if (queryLang) return queryLang;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "ko") return saved;
    } catch (_) {}
    var navLang = ((typeof navigator !== "undefined" && navigator.language) || "en").toLowerCase();
    return navLang.indexOf("ko") === 0 ? "ko" : "en";
  }

  function setRootLang(safe) {
    html.setAttribute("data-active-lang", safe);
    html.setAttribute("lang", safe === "ko" ? "ko" : "en-AU");
    var titleAttr = safe === "ko" ? "data-title-ko" : "data-title-en";
    var nextTitle = html.getAttribute(titleAttr);
    if (nextTitle) {
      document.title = nextTitle;
    }
  }

  function syncDomAttributes(safe) {
    var btns = document.querySelectorAll("[data-set-lang]");
    btns.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === safe ? "true" : "false");
    });

    var ariaAttr = safe === "ko" ? "data-aria-label-ko" : "data-aria-label-en";
    document.querySelectorAll("[" + ariaAttr + "]").forEach(function (el) {
      el.setAttribute("aria-label", el.getAttribute(ariaAttr));
    });

    var altAttr = safe === "ko" ? "data-alt-ko" : "data-alt-en";
    document.querySelectorAll("[" + altAttr + "]").forEach(function (el) {
      el.setAttribute("alt", el.getAttribute(altAttr));
    });
  }

  function applyLang(lang, persist) {
    var safe = lang === "ko" ? "ko" : "en";
    setRootLang(safe);
    syncDomAttributes(safe);
    if (persist !== false) {
      try {
        localStorage.setItem(STORAGE_KEY, safe);
      } catch (_) {}
    }
  }

  // Apply root language immediately before first paint to prevent FOUC.
  var initialLang = detectInitialLang();
  setRootLang(initialLang);

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(initialLang, Boolean(detectQueryLang()));
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"), true);
      });
    });
  });
})();
