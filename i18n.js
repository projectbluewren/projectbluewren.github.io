(function () {
  var STORAGE_KEY = "pb_lang";
  var html = document.documentElement;

  function detectInitialLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "ko") return saved;
    } catch (_) {}
    var navLang = (navigator.language || "en").toLowerCase();
    return navLang.startsWith("ko") ? "ko" : "en";
  }

  function applyLang(lang) {
    var safe = lang === "ko" ? "ko" : "en";
    html.setAttribute("data-active-lang", safe);
    html.setAttribute("lang", safe === "ko" ? "ko" : "en-AU");
    var btns = document.querySelectorAll("[data-set-lang]");
    btns.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === safe ? "true" : "false");
    });
    try {
      localStorage.setItem(STORAGE_KEY, safe);
    } catch (_) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(detectInitialLang());
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"));
      });
    });
  });
})();
