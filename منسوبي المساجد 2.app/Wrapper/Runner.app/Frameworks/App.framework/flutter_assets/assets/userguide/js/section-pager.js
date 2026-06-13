/* =========================================================
   Section Pager — arrows to navigate within the current unit
   Author: Abdulrhman helper
   Fixes by: ChatGPT
   Updated: Navigation arrows fix
   
   Policy (محدَّث):
   - يظهر فقط في الوحدات التي تحتوي على صفحات متعددة
   - يُستثنى: الصفحة الرئيسية، الدعم التقني، FAQ، الفلاتر، data-ops، app-download
   - متوافق مع WebView (file://) في iOS/Android
   
   Behavior:
   - Right button (يمين) = Next  (التالي)
   - Left  button (يسار) = Prev  (السابق)
   - التنقل فقط داخل نفس الوحدة
========================================================= */
(function () {
  "use strict";

  // قائمة الاستثناءات - الصفحات المحظورة
  var DENY_PREFIXES = [
    "/support/",
    "/faq/",
    "/filters/",
    "/data-ops/",
    "/app-download/"
  ];

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  function init() {
    try {
      console.log("[section-pager] Initializing...");
      
      // تجنب التكرار
      if (document.querySelector(".section-pager")) {
        console.log("[section-pager] Already mounted, skipping.");
        return;
      }

      var here = normalizePath(new URL(window.location.href));
      console.log("[section-pager] Current path:", here);

      // ✓ التحقق من الصفحة الرئيسية (وجود .units-board أو isHomepage)
      if (isHomepage(here) || document.querySelector(".units-board")) {
        console.log("[section-pager] Homepage detected (units-board or index.html), hiding arrows.");
        return;
      }

      // ✓ التحقق من صفحة الدعم التقني (وجود #ticket-form)
      if (document.querySelector("#ticket-form")) {
        console.log("[section-pager] Support page detected (ticket-form), hiding arrows.");
        return;
      }

      // أعلى مجلد (unit) مثل /maintenance/ أو /mosques/
      var top = getTopPrefix(here);
      console.log("[section-pager] Top prefix:", top);

      // استثناء أي صفحة في الجذر (ملفات مباشرة تحت /)
      if (top === "/") {
        console.log("[section-pager] Root level page, hiding arrows.");
        return;
      }

      // ✓ استثناءات صريحة (DENY_PREFIXES)
      if (DENY_PREFIXES.includes(top)) {
        console.log("[section-pager] Denied prefix:", top, ", hiding arrows.");
        return;
      }

      // ✓ التحقق من وجود قسم فرعي نشط (.md-nav__item--active.md-nav__item--section)
      var activeSection = document.querySelector(".md-nav__item--active.md-nav__item--section");
      if (!activeSection) {
        console.log("[section-pager] No active section (.md-nav__item--active.md-nav__item--section), hiding arrows.");
        return;
      }
      console.log("[section-pager] Active section found.");

      // ✓ جمع الصفحات من القسم النشط فقط مع فلترة الـ prefix
      var pages = collectPagesFromActiveSection(activeSection, top);
      console.log("[section-pager] Pages collected from active section:", pages.length);

      // Fallback: جمع الصفحات حسب المجلد الأعلى
      if (pages.length <= 1 || pages.findIndex(function (it) { return it.path === here; }) === -1) {
        console.log("[section-pager] Fallback: collecting by prefix.");
        pages = collectPagesByPrefix(top);
        console.log("[section-pager] Pages collected by prefix:", pages.length);
      }

      // إذا كانت صفحة واحدة أو أقل، لا نعرض الأسهم
      if (pages.length <= 1) {
        console.log("[section-pager] Only one page or less, hiding arrows.");
        return;
      }

      var currentIndex = pages.findIndex(function (it) { return it.path === here; });
      if (currentIndex === -1) {
        console.log("[section-pager] Current page not found in pages list, hiding arrows.");
        return;
      }

      console.log("[section-pager] Current index:", currentIndex, "of", pages.length);

      var prev = currentIndex > 0 ? pages[currentIndex - 1] : null;
      var next = currentIndex < pages.length - 1 ? pages[currentIndex + 1] : null;

      console.log("[section-pager] Prev:", prev ? prev.path : "none");
      console.log("[section-pager] Next:", next ? next.path : "none");

      mountPager(prev, next);
      bindKeyboard(prev, next);
      
      console.log("[section-pager] Arrows mounted successfully.");

    } catch (e) {
      console.warn("[section-pager] failed:", e);
    }
  }

  // ========= Utilities =========

  // Normalize to '/folder/name.html' and '/folder/index.html'
  function normalizePath(urlObj) {
    try {
      var p = urlObj.pathname || "/";
      if (!p.startsWith("/")) p = "/" + p;         // لدعم file://
      if (p.endsWith("/")) p = p + "index.html";   // فهرس
      return p.toLowerCase();
    } catch (e) {
      return "/";
    }
  }

  function isHomepage(pathname) {
    return pathname === "/index.html" || pathname === "/";
  }

  // إرجاع '/{first}/' كمجلد أعلى
  function getTopPrefix(pathname) {
    var parts = (pathname || "").split("/").filter(Boolean);
    if (parts.length <= 1) return "/"; // root أو ملف واحد فقط
    return ("/" + parts[0] + "/").toLowerCase();
  }

  // ✓ جمع الصفحات من القسم النشط فقط (activeSection) مع فلترة الـ prefix
  function collectPagesFromActiveSection(activeSection, prefix) {
    var navLinks = Array.from(activeSection.querySelectorAll(".md-nav__link[href]"));
    var seen = new Set();
    var out = [];

    for (var i = 0; i < navLinks.length; i++) {
      var a = navLinks[i];
      var href = a.getAttribute("href");
      if (!href || href.startsWith("#")) continue;

      var url;
      try {
        url = new URL(href, document.baseURI || window.location.href);
      } catch (e) {
        continue;
      }

      // في بيئة file:// لا نتحقق من origin (يكون "null")
      if (window.location.protocol !== "file:" && url.origin !== window.location.origin) continue;

      var p = normalizePath(url);
      
      // ✓ فلترة الصفحات بـ prefix للتأكد من نفس الوحدة
      if (!p.startsWith(prefix)) continue;

      if (!seen.has(p)) {
        seen.add(p);
        out.push({ path: p, href: url.href, title: (a.textContent || "").trim() });
      }
    }
    return out;
  }

  // محاولة: تجميع الروابط حسب المجلد الأعلى (prefix)
  function collectPagesByPrefix(prefix) {
    var navLinks = Array.from(document.querySelectorAll(".md-nav__link[href]"));
    var seen = new Set();
    var out = [];

    for (var i = 0; i < navLinks.length; i++) {
      var a = navLinks[i];
      var href = a.getAttribute("href");
      if (!href || href.startsWith("#")) continue;

      var url;
      try {
        url = new URL(href, document.baseURI || window.location.href);
      } catch (e) {
        continue;
      }

      // في بيئة file:// لا نتحقق من origin (يكون "null")
      if (window.location.protocol !== "file:" && url.origin !== window.location.origin) continue;

      var p = normalizePath(url);
      if (!p.startsWith(prefix)) continue;

      if (!seen.has(p)) {
        seen.add(p);
        out.push({ path: p, href: url.href, title: (a.textContent || "").trim() });
      }
    }
    return out;
  }

  function mountPager(prev, next) {
    var wrap = document.createElement("div");
    wrap.className = "section-pager";
    document.body.appendChild(wrap);

    var leftBtn = createBtn("left", prev);
    var rightBtn = createBtn("right", next);

    if (leftBtn) wrap.appendChild(leftBtn);
    if (rightBtn) wrap.appendChild(rightBtn);
  }

  function createBtn(side, target) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "section-pager__btn section-pager__btn--" + side;
    btn.setAttribute("aria-hidden", target ? "false" : "true");
    btn.setAttribute("tabindex", target ? "0" : "-1");

    if (!target) {
      btn.classList.add("is-disabled");
      btn.disabled = true;
    } else {
      var label = side === "right"
        ? ("التالي: " + (target.title || "")).trim()
        : ("السابق: " + (target.title || "")).trim();
      btn.setAttribute("title", label);
      btn.setAttribute("aria-label", label);
      btn.addEventListener("click", function () { window.location.href = target.href; });
    }

    // Icon SVG (chevron) — تم عكس الاتجاه هنا فقط
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "section-pager__icon");
    var path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      side === "right"
        ? "M15 6l-6 6 6 6"   // chevron-left = التالي (يمين)
        : "M9 6l6 6-6 6"     // chevron-right = السابق (يسار)
    );
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    btn.appendChild(svg);

    return btn;
  }

  function bindKeyboard(prev, next) {
    document.addEventListener("keydown", function (ev) {
      var tag = (ev.target && ev.target.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;

      if (ev.key === "ArrowLeft" && prev) {
        ev.preventDefault();
        window.location.href = prev.href;
      } else if (ev.key === "ArrowRight" && next) {
        ev.preventDefault();
        window.location.href = next.href;
      }
    });
  }
})();
