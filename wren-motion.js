(function () {
  var DEFAULT_ANGLE = 7;
  var GREETING_DELAY_MS = 900;
  var IDLE_MIN_MS = 12000;
  var IDLE_MAX_MS = 15000;
  var HOVER_COOLDOWN_MS = 900;
  var FLICK_DURATION_MS = 680;

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function readAngle(rig) {
    var attr = rig.getAttribute("data-wren-angle");
    if (attr !== null && attr !== "") {
      var parsedAttr = parseFloat(attr);
      if (!isNaN(parsedAttr)) return parsedAttr;
    }
    var cssVal = window.getComputedStyle(rig).getPropertyValue("--wren-angle");
    var parsedCss = parseFloat(cssVal);
    return !isNaN(parsedCss) ? parsedCss : DEFAULT_ANGLE;
  }

  function initWren(rig) {
    var tail = rig.querySelector("[data-wren-tail]");
    if (!tail || typeof tail.animate !== "function") return;

    var idleTimer = null;
    var greetingTimer = null;
    var tailAnim = null;
    var bodyAnim = null;
    var lastHoverAt = 0;
    var isVisible = true;
    var hasGreeted = false;

    function clearTimers() {
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (greetingTimer) {
        clearTimeout(greetingTimer);
        greetingTimer = null;
      }
    }

    function cancelAnimations() {
      if (tailAnim) {
        tailAnim.cancel();
        tailAnim = null;
      }
      if (bodyAnim) {
        bodyAnim.cancel();
        bodyAnim = null;
      }
    }

    function playDoubleFlick() {
      if (prefersReducedMotion()) return;
      cancelAnimations();

      var a = readAngle(rig);
      var tailFrames = [
        { transform: "rotate(0deg)", offset: 0 },
        { transform: "rotate(" + (a * 1.12).toFixed(2) + "deg)", offset: 0.15, easing: "cubic-bezier(0.2, 1.38, 0.35, 1)" },
        { transform: "rotate(" + (-a * 0.28).toFixed(2) + "deg)", offset: 0.32, easing: "ease-in-out" },
        { transform: "rotate(" + (a * 0.88).toFixed(2) + "deg)", offset: 0.50, easing: "cubic-bezier(0.2, 1.3, 0.35, 1)" },
        { transform: "rotate(" + (-a * 0.18).toFixed(2) + "deg)", offset: 0.72, easing: "ease-in-out" },
        { transform: "rotate(" + (a * 0.08).toFixed(2) + "deg)", offset: 0.87, easing: "ease-out" },
        { transform: "rotate(0deg)", offset: 1 }
      ];
      var bodyFrames = [
        { transform: "rotate(0deg) translateY(0px)", offset: 0 },
        { transform: "rotate(" + (-a * 0.09).toFixed(2) + "deg) translateY(-1px)", offset: 0.18, easing: "ease-out" },
        { transform: "rotate(0.15deg) translateY(0px)", offset: 0.36 },
        { transform: "rotate(" + (-a * 0.07).toFixed(2) + "deg) translateY(-0.7px)", offset: 0.54 },
        { transform: "rotate(0deg) translateY(0px)", offset: 1 }
      ];

      tailAnim = tail.animate(tailFrames, { duration: FLICK_DURATION_MS, fill: "none" });
      bodyAnim = rig.animate(bodyFrames, { duration: FLICK_DURATION_MS, fill: "none" });
    }

    function scheduleIdle() {
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (prefersReducedMotion() || document.hidden || !isVisible) return;

      var wait = IDLE_MIN_MS + Math.random() * (IDLE_MAX_MS - IDLE_MIN_MS);
      idleTimer = setTimeout(function () {
        if (!prefersReducedMotion() && !document.hidden && isVisible) {
          playDoubleFlick();
        }
        scheduleIdle();
      }, wait);
    }

    function triggerInteractive() {
      if (prefersReducedMotion()) return;
      hasGreeted = true;
      clearTimers();
      playDoubleFlick();
      scheduleIdle();
    }

    rig.addEventListener("mouseenter", function () {
      var now = Date.now();
      if (now - lastHoverAt < HOVER_COOLDOWN_MS) return;
      lastHoverAt = now;
      triggerInteractive();
    });

    rig.addEventListener("click", function () {
      triggerInteractive();
    });

    rig.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerInteractive();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearTimers();
        cancelAnimations();
      } else if (isVisible && !prefersReducedMotion()) {
        scheduleIdle();
      }
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isVisible = entry.isIntersecting;
          if (!isVisible) {
            clearTimers();
          } else if (hasGreeted && !document.hidden && !prefersReducedMotion()) {
            scheduleIdle();
          }
        });
      }, { threshold: 0.25 });
      observer.observe(rig);
    }

    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", function () {
        if (prefersReducedMotion()) {
          clearTimers();
          cancelAnimations();
        } else if (isVisible && !document.hidden) {
          scheduleIdle();
        }
      });
    }

    function startGreeting() {
      if (prefersReducedMotion()) return;
      greetingTimer = setTimeout(function () {
        hasGreeted = true;
        if (!document.hidden && isVisible && !prefersReducedMotion()) {
          playDoubleFlick();
        }
        scheduleIdle();
      }, GREETING_DELAY_MS);
    }

    var imgs = Array.prototype.slice.call(rig.querySelectorAll("img"));
    var pending = imgs.filter(function (img) { return !img.complete; }).length;
    if (pending === 0) {
      startGreeting();
    } else {
      var done = function () {
        pending -= 1;
        if (pending <= 0) startGreeting();
      };
      imgs.forEach(function (img) {
        if (!img.complete) {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-wren-rig]").forEach(initWren);
  });
})();
