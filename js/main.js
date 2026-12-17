/* Chire Coffee Export — site script (no dependencies) */
(function () {
  "use strict";

  // ---- Site config: edit contact details here ----
  var CONFIG = {
    whatsapp: "251939341425", // international format, no "+" or leading 0
  };

  // ---- Coffee collection (origins × processes) ----
  var PROCESSES = ["Washed", "Natural", "Anaerobic", "Honey"];
  var COLLECTION = [
    { origin: "Sidama", processes: ["Washed", "Natural", "Anaerobic", "Honey"] },
    { origin: "Guji", processes: ["Washed", "Natural", "Anaerobic", "Honey"] },
    { origin: "Yirgacheffe", processes: ["Washed", "Natural", "Anaerobic", "Honey"] },
  ];

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---- Year ----
  var y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  // ---- Nav: scrolled state + mobile menu ----
  var nav = $("#nav");
  var toggle = $("#navToggle");
  var waFloat = $(".wa-float");
  var onScroll = function () {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    if (waFloat) waFloat.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var setMenu = function (open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  $$("#navLinks a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // ---- Build collection matrix ----
  var matrix = $(".matrix");
  if (matrix) {
    COLLECTION.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "matrix__row";
      row.setAttribute("role", "row");
      var name = document.createElement("span");
      name.className = "matrix__origin";
      name.setAttribute("role", "rowheader");
      name.textContent = item.origin;
      row.appendChild(name);
      PROCESSES.forEach(function (p) {
        var cell = document.createElement("span");
        cell.setAttribute("role", "cell");
        if (item.processes.indexOf(p) !== -1) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "matrix__cell";
          b.dataset.origin = item.origin;
          b.dataset.process = p;
          b.setAttribute("aria-label", "Request " + item.origin + " " + p);
          b.innerHTML =
            '<span class="mc-proc">' + p + '</span><span class="mc-req">Request</span>' +
            '<svg aria-hidden="true"><use href="#ico-arrow"/></svg>';
          cell.appendChild(b);
        }
        row.appendChild(cell);
      });
      matrix.appendChild(row);
    });

    matrix.addEventListener("click", function (e) {
      var b = e.target.closest(".matrix__cell");
      if (!b) return;
      prefill({
        origin: b.dataset.origin,
        process: b.dataset.process,
        type: "Sample request",
        message: "I'm interested in " + b.dataset.origin + " " + b.dataset.process.toLowerCase() + " coffee. Please share current availability and specifications.",
      });
    });
  }

  // ---- Prefill links (e.g. "Ask about our processing") ----
  $$("[data-prefill]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      prefill({ message: a.getAttribute("data-prefill") });
    });
  });

  // ---- Inquiry form → WhatsApp ----
  var form = $("#inquiry");
  var status = $("#formStatus");

  function prefill(values) {
    if (!form) return;
    Object.keys(values).forEach(function (k) {
      if (form.elements[k]) form.elements[k].value = values[k];
    });
    $("#contact").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    form.classList.remove("is-flash");
    void form.offsetWidth;
    form.classList.add("is-flash");
    setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 700);
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      var ok = true;
      ["name", "country", "message"].forEach(function (k) {
        var bad = !f[k].value.trim();
        f[k].closest(".field").classList.toggle("is-invalid", bad);
        if (bad && ok) { f[k].focus(); ok = false; }
      });
      if (f.email.value && !/^\S+@\S+\.\S+$/.test(f.email.value)) {
        f.email.closest(".field").classList.add("is-invalid");
        if (ok) f.email.focus();
        ok = false;
      } else {
        f.email.closest(".field").classList.remove("is-invalid");
      }
      if (!ok) {
        status.textContent = "Please complete the highlighted fields.";
        status.classList.add("is-error");
        return;
      }
      status.classList.remove("is-error");

      var lines = [
        "Hello Chire Coffee Export,",
        "",
        "*Inquiry:* " + f.type.value,
        "*Name:* " + f.name.value.trim(),
      ];
      if (f.company.value.trim()) lines.push("*Company:* " + f.company.value.trim());
      lines.push("*Country:* " + f.country.value.trim());
      if (f.email.value.trim()) lines.push("*Email:* " + f.email.value.trim());
      lines.push("*Origin:* " + (f.origin.value || "Any"));
      lines.push("*Process:* " + (f.process.value || "Any"));
      lines.push("", f.message.value.trim());

      var url = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
      status.textContent = "Opening WhatsApp — just press send to deliver your message.";
    });

    $$("input, textarea", form).forEach(function (el) {
      el.addEventListener("input", function () { el.closest(".field").classList.remove("is-invalid"); });
    });
  }

  // ---- Live effects: spotlight, card glow ----
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  if (finePointer && !reduceMotion) {
    var hero = $(".hero");
    var spot = $(".hero .spotlight");
    if (hero && spot) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        spot.style.setProperty("--mx", (e.clientX - r.left) + "px");
        spot.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    }
    $$("[data-glow]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--gx", (e.clientX - r.left) + "px");
        el.style.setProperty("--gy", (e.clientY - r.top) + "px");
      }, { passive: true });
    });
  }

  // ---- Gallery lightbox ----
  var lb = $("#lightbox");
  var shots = $$("[data-lightbox]");
  if (lb && shots.length && typeof lb.showModal === "function") {
    var lbImg = $("img", lb), lbCap = $(".lightbox__cap", lb), cur = 0;
    var show = function (i) {
      cur = (i + shots.length) % shots.length;
      var a = shots[cur], thumb = $("img", a);
      lbImg.src = a.getAttribute("href");
      lbImg.alt = thumb ? thumb.alt : "";
      lbCap.textContent = ($(".g-cap", a) || {}).textContent || "";
    };
    shots.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        show(i);
        lb.showModal();
        document.body.style.overflow = "hidden";
      });
    });
    lb.addEventListener("close", function () { document.body.style.overflow = ""; lbImg.removeAttribute("src"); });
    $(".lightbox__close", lb).addEventListener("click", function () { lb.close(); });
    $(".lightbox__prev", lb).addEventListener("click", function () { show(cur - 1); });
    $(".lightbox__next", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  // ---- Reveal on scroll ----
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    // stagger siblings slightly
    reveals.forEach(function (el) {
      var sibs = $$(":scope > .reveal", el.parentElement);
      var i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 80, 400) + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // ---- Active nav link ----
  var links = $$('#navLinks a[href^="#"]');
  var sections = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { so.observe(s); });
  }
})();
