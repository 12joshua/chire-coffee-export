/* Chire Coffee Export — site script (no dependencies) */
(function () {
  "use strict";

  // ---- Site config: edit contact details here ----
  var CONFIG = {
    whatsapp: "251945950000", // international format, no "+" or leading 0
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

  // ---- Floating WhatsApp: choose between the two numbers ----
  var waPick = $("#waPick");
  var setPick = function (open) {
    if (!waPick || !waFloat || waPick.hidden === !open) return;
    waPick.hidden = !open;
    waFloat.classList.toggle("is-open", open);
    waFloat.setAttribute("aria-expanded", String(open));
  };
  if (waFloat && waPick) {
    waFloat.addEventListener("click", function (e) { e.preventDefault(); setPick(waPick.hidden); });
    waPick.querySelectorAll(".wa-pick__opt").forEach(function (a) { a.addEventListener("click", function () { setPick(false); }); });
    document.addEventListener("click", function (e) { if (!waPick.hidden && !waPick.contains(e.target) && !waFloat.contains(e.target)) setPick(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !waPick.hidden) { setPick(false); waFloat.focus(); } });
    window.addEventListener("scroll", function () { if (!waFloat.classList.contains("is-visible")) setPick(false); }, { passive: true });
  }

  var drawer = $("#drawer");
  var lastFocus = null;
  var setMenu = function (open) {
    if (!drawer || drawer.classList.contains("is-open") === open) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    if (open) {
      lastFocus = document.activeElement;
      setTimeout(function () { var c = $(".drawer__close", drawer); if (c) c.focus({ preventScroll: true }); }, 80);
    } else if (lastFocus && lastFocus.focus) {
      lastFocus.focus({ preventScroll: true });
    }
  };
  toggle.addEventListener("click", function () { setMenu(true); });
  $$("[data-drawer-close]").forEach(function (el) { el.addEventListener("click", function () { setMenu(false); }); });
  $$("[data-drawer-link]").forEach(function (a) { a.addEventListener("click", function () { lastFocus = null; setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 860) setMenu(false); });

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

  // ---- Gallery data: built-in list + admin uploads (/api/gallery) ----
  var esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  var BUILTIN = window.CHIRE_GALLERY || [];
  var GALLERY = BUILTIN.slice();
  var remote = null;
  var loadRemote = function () {
    if (!remote) {
      remote = (window.fetch ? fetch("/api/gallery", { headers: { Accept: "application/json" } })
        .then(function (r) { return r.ok ? r.json() : null; }) : Promise.resolve(null))
        .catch(function () { return null; })
        .then(function (d) {
          if (d && d.uploads) {
            var hide = {};
            (d.hidden || []).forEach(function (k) { hide[k] = 1; });
            var ups = d.uploads.map(function (u) { return [u.sm, u.lg, u.w, u.h, u.cap || "", u.cat || "process"]; });
            GALLERY = ups.concat(BUILTIN.filter(function (g) { return !hide[g[1]]; }));
            refreshHome(d.uploads, hide);
          }
          var cnt = $(".g-more__count");
          if (cnt) {
            var nPhotos = GALLERY.filter(function (g) { return g[0] !== "video"; }).length;
            var hasFilm = GALLERY.some(function (g) { return g[0] === "video"; });
            cnt.textContent = nPhotos + " photos" + (hasFilm ? " & film" : "") + " from origin";
          }
          return GALLERY;
        });
    }
    return remote;
  };
  if ("requestIdleCallback" in window) requestIdleCallback(loadRemote, { timeout: 4000 }); else setTimeout(loadRemote, 2500);

  // ---- Scroll lock shared by the gallery view and lightbox ----
  var lb = $("#lightbox"), gview = $("#gview");
  var syncLock = function () {
    var locked = (lb && lb.open) || (gview && !gview.hidden);
    document.body.classList.toggle("is-locked", !!locked);
  };

  // ---- Lightbox (photos + video) ----
  var openLightbox = function () {};
  if (lb && typeof lb.showModal === "function") {
    var lbImg = $("img", lb), lbVid = $("video", lb), lbCap = $(".lightbox__cap", lb);
    var list = [], cur = 0;
    var show = function (i) {
      cur = (i + list.length) % list.length;
      var it = list[cur];
      lbVid.pause();
      if (it.video) {
        lbImg.hidden = true; lbImg.removeAttribute("src");
        lbVid.hidden = false; lbVid.poster = it.poster || ""; lbVid.src = it.src;
        var p = lbVid.play(); if (p && p.catch) p.catch(function () {});
      } else {
        lbVid.hidden = true; lbVid.removeAttribute("src"); lbVid.load();
        lbImg.hidden = false; lbImg.src = it.src; lbImg.alt = it.cap || "";
      }
      lbCap.textContent = it.cap || "";
    };
    openLightbox = function (items, i) {
      list = items; show(i);
      if (!lb.open) lb.showModal();
      syncLock();
    };
    lb.addEventListener("close", function () {
      lbVid.pause(); lbVid.removeAttribute("src"); lbVid.load(); lbImg.removeAttribute("src");
      syncLock();
    });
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
      if (Math.abs(dx) > 50 && e.target !== lbVid) show(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  // home preview tiles
  var shots = $$("#gallery [data-lightbox]");
  var homeList = shots.map(function (a) {
    return { src: a.getAttribute("href"), video: a.hasAttribute("data-video"), poster: a.getAttribute("data-poster"), cap: ($(".g-cap", a) || {}).textContent || "" };
  });
  shots.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (!lb || typeof lb.showModal !== "function") return;
      e.preventDefault();
      openLightbox(homeList, i);
    });
  });

  // newest admin uploads take the first home photo tiles (the film tile stays put);
  // built-in photos fill the rest, minus any the admin has hidden
  var homePhotos = shots.filter(function (a) { return !a.hasAttribute("data-video"); });
  var homeBase = homePhotos.map(function (a) {
    var img = $("img", a);
    return { href: a.getAttribute("href"), src: img.getAttribute("src"), srcset: img.getAttribute("srcset"), alt: img.alt, cap: ($(".g-cap", a) || {}).textContent || "" };
  });
  function refreshHome(uploads, hide) {
    var pool = uploads.filter(function (u) { return u.sm && u.lg; }).map(function (u) {
      return { href: u.lg, src: u.sm, srcset: null, alt: u.cap || "Coffee at origin in Ethiopia", cap: u.cap || "" };
    }).concat(homeBase.filter(function (b) { return !hide[b.href]; }));
    homePhotos.forEach(function (a, k) {
      var p = pool[k], i = shots.indexOf(a);
      a.style.display = p ? "" : "none";
      if (!p || a.getAttribute("href") === p.href) return;
      var img = $("img", a), cap = $(".g-cap", a);
      a.setAttribute("href", p.href);
      if (p.srcset) img.setAttribute("srcset", p.srcset); else img.removeAttribute("srcset");
      img.src = p.src; img.alt = p.alt;
      if (cap) { cap.textContent = p.cap; cap.style.display = p.cap ? "" : "none"; }
      homeList[i] = { src: p.href, video: false, poster: null, cap: p.cap };
    });
  }

  // home video tile: load + play only while on screen
  var motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$(".g-video video").forEach(function (v) {
    if (!("IntersectionObserver" in window) || !motionOK) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (!v.src) v.src = v.getAttribute("data-src");
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }, { rootMargin: "200px 0px" }).observe(v);
  });

  // ---- Full gallery view: a client-side route (#/gallery), no page reload ----
  if (gview) {
    var grid = $("#gviewGrid"), built = false, viewList = [], fromInside = false, gio = null;
    var build = function () {
      built = true;
      grid.setAttribute("aria-busy", "true");
      var timer = new Promise(function (r) { setTimeout(r, 3000); });
      Promise.race([loadRemote(), timer]).then(render);
    };
    var render = function () {
      grid.removeAttribute("aria-busy");
      if ("IntersectionObserver" in window) {
        gio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); gio.unobserve(en.target); } });
        }, { root: gview, rootMargin: "0px 0px -4% 0px" });
      }
      GALLERY.forEach(function (g, i) {
        var isVid = g[0] === "video";
        var b = document.createElement("button");
        b.type = "button"; b.className = "gv-item"; b.setAttribute("data-cat", g[5]);
        b.setAttribute("aria-label", (isVid ? "Play film: " : "Open photo: ") + (g[4] || "photo"));
        b.innerHTML = '<img src="' + esc(isVid ? g[6] : g[0]) + '" alt="' + esc(g[4]) + '" width="' + (+g[2] || 4) + '" height="' + (+g[3] || 3) + '" loading="lazy" decoding="async">' +
          (isVid ? '<span class="g-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>' : "") +
          '<span class="g-cap">' + esc(g[4]) + "</span>";
        b.addEventListener("click", function () {
          var vis = $$(".gv-item:not([hidden])", grid);
          viewList = vis.map(function (el) { var d = GALLERY[+el.getAttribute("data-i")]; return { src: d[1], video: d[0] === "video", poster: d[6], cap: d[4] }; });
          openLightbox(viewList, vis.indexOf(b));
        });
        b.setAttribute("data-i", i);
        grid.appendChild(b);
        if (gio) gio.observe(b); else b.classList.add("is-in");
      });
    };
    var openView = function () {
      if (!built) build();
      gview.hidden = false;
      gview.scrollTop = 0;
      document.body.classList.add("gallery-open");
      setNavH(); setTimeout(setNavH, 450); // again after the header's size transition
      requestAnimationFrame(function () { gview.classList.add("is-open"); });
      syncLock();
      $$("#navLinks a").forEach(function (a) { a.classList.toggle("is-active", a.hasAttribute("data-gallery-open")); });
      document.title = "Gallery — Chire Coffee Export";
      setTimeout(function () { $(".gview__back", gview).focus({ preventScroll: true }); }, 60);
    };
    var closeView = function () {
      if (gview.hidden) return;
      gview.classList.remove("is-open");
      document.body.classList.remove("gallery-open");
      document.title = baseTitle;
      $$("[data-gallery-open]").forEach(function (a) { a.classList.remove("is-active"); });
      setTimeout(function () { gview.hidden = true; syncLock(); }, 380);
    };
    var baseTitle = document.title;
    // the gallery sits under the site header: keep its top padding equal to the header height
    var setNavH = function () { if (nav) document.documentElement.style.setProperty("--navh", nav.offsetHeight + "px"); };
    window.addEventListener("resize", function () { if (!gview.hidden) setNavH(); });
    var route = function () {
      if (location.hash === "#/gallery") return openView();
      var wasOpen = !gview.hidden;
      closeView();
      // a header link (About, Origins…) clicked inside the gallery: go to that section once it closes
      if (wasOpen && /^#[a-z]/i.test(location.hash)) {
        var t = $(location.hash);
        if (t) setTimeout(function () { t.scrollIntoView(); }, 400);
      }
    };

    $$("[data-gallery-open]").forEach(function (a) {
      a.addEventListener("click", function () { fromInside = true; });
    });
    $$("[data-gallery-close]", gview).forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = a.getAttribute("href");
        if (fromInside && target === "#gallery") { e.preventDefault(); history.back(); }
        else { e.preventDefault(); history.replaceState(null, "", target); closeView(); setTimeout(function () { var t = $(target); if (t) t.scrollIntoView(); }, 400); }
        fromInside = false;
      });
    });
    $$("[data-filter]", gview).forEach(function (c) {
      c.addEventListener("click", function () {
        var f = c.getAttribute("data-filter");
        $$("[data-filter]", gview).forEach(function (x) { x.classList.toggle("is-on", x === c); });
        $$(".gv-item", grid).forEach(function (it) { it.hidden = f !== "all" && it.getAttribute("data-cat") !== f; });
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !gview.hidden && !(lb && lb.open)) {
        if (fromInside) history.back(); else { history.replaceState(null, "", "#gallery"); closeView(); }
        fromInside = false;
      }
    });
    window.addEventListener("hashchange", route);
    route();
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
  var links = $$('#navLinks a[href^="#"]').filter(function (a) { return /^#[a-z]/i.test(a.getAttribute("href")); });
  var sections = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && (!gview || gview.hidden)) {
          links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
          $$(".drawer__links a").forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { so.observe(s); });
  }
})();
