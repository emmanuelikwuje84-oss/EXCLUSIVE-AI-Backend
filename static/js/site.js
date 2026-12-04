/* Emmanuel Ikwuje — portfolio behaviour
   No dependencies. Everything degrades gracefully without JavaScript. */

(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var nav = document.querySelector(".nav");
  var navList = document.getElementById("nav-list");
  var navToggle = document.getElementById("nav-toggle");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- header background on scroll ---- */
  function syncHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  /* ---- mobile navigation ---- */
  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    navList.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---- reveal on scroll ---- */
  var pending = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function revealPass() {
    if (!pending.length) return;
    var viewport = window.innerHeight || document.documentElement.clientHeight;

    pending = pending.filter(function (el) {
      var box = el.getBoundingClientRect();
      if (box.top > viewport * 0.94 || box.bottom < 0) return true;

      var siblings = el.parentElement
        ? Array.prototype.slice.call(el.parentElement.children)
        : [];
      var index = Math.min(siblings.indexOf(el), 6);
      el.style.setProperty("--reveal-delay", (index > 0 ? index * 70 : 0) + "ms");
      el.classList.add("is-visible");
      return false;
    });
  }

  /* ---- active section in the navigation ---- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));

  function spyPass() {
    if (!sections.length || !navLinks.length) return;
    var line = (window.innerHeight || 0) * 0.42;
    var activeId = null;

    sections.forEach(function (section) {
      var box = section.getBoundingClientRect();
      if (box.top <= line && box.bottom > line) activeId = section.id;
    });

    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + activeId);
    });
  }

  /* ---- one throttled pass for header, reveals and nav ---- */
  var queued = false;
  function runPasses() {
    syncHeader();
    revealPass();
    spyPass();
  }
  function onScroll() {
    if (queued) return;
    queued = true;
    window.setTimeout(function () {
      queued = false;
      runPasses();
    }, 16);
  }

  if (reduceMotion) {
    pending.forEach(function (el) { el.classList.add("is-visible"); });
    pending = [];
  }

  syncHeader();
  runPasses();
  /* late passes catch layout shifts from webfonts and late image sizing */
  window.setTimeout(runPasses, 250);
  window.setTimeout(runPasses, 1200);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", runPasses);

  /* ---- copy buttons ---- */
  document.querySelectorAll(".copy-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy") || "";
      var done = function () {
        var original = button.textContent;
        button.textContent = "Copied";
        button.classList.add("is-copied");
        window.setTimeout(function () {
          button.textContent = original;
          button.classList.remove("is-copied");
        }, 1800);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, function () {});
        return;
      }

      var field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try { document.execCommand("copy"); done(); } catch (error) { /* ignore */ }
      document.body.removeChild(field);
    });
  });

  /* ---- footer year ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* ---- availability rotator: hold each phrase ~2.5s, then fade-and-slide ---- */
(function () {
  var rotator = document.querySelector(".opento-rotator");
  if (!rotator) return;
  var items = Array.prototype.slice.call(rotator.querySelectorAll(".opento-item"));
  if (items.length < 2) return;

  var index = 0;
  var HOLD = 2500;

  window.setInterval(function () {
    var outgoing = items[index];
    outgoing.classList.remove("is-active");
    outgoing.classList.add("is-leaving");
    index = (index + 1) % items.length;
    items[index].classList.add("is-active");
    window.setTimeout(function () {
      outgoing.classList.remove("is-leaving");
    }, 520);
  }, HOLD);
})();
