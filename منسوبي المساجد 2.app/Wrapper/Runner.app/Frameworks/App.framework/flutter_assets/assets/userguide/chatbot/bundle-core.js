// docs/chatbot/bundle-core.js
// =====================================================
// تهيئة مصفوفة بيانات الشات بوت + حساب جذر الموقع
// =====================================================

(function () {
  // يحسب مسار جذر الموقع (ينفع مع mkdocs serve و WebView و file:///)
  function detectSiteBase() {
    var href = window.location.href.split('#')[0].split('?')[0];

    if (!href || href === 'about:blank') {
      return '';
    }

    var lower = href.toLowerCase();

    // كل المجلدات الرئيسية في مشروعك
    var markers = [
      "/mosques/",
      "/assets/",
      "/maintenance/",
      "/employees/",
      "/visits/",
      "/donations/",
      "/dashboard/",
      "/friday/",
      "/service-bills/",
      "/reports/",
      "/filters/",
      "/data-ops/",
      "/faq/",
      "/mobile-guide/"
    ];

    for (var i = 0; i < markers.length; i++) {
      var idx = lower.indexOf(markers[i]);
      if (idx !== -1) {
        // مثال:
        // http://127.0.0.1:8000/mosques/01-intro.html
        // يرجع: http://127.0.0.1:8000/
        return href.substring(0, idx + 1);
      }
    }

    // في حالة index.html أو مسار بدون مجلد
    var lastSlash = href.lastIndexOf('/');
    if (lastSlash !== -1) {
      return href.substring(0, lastSlash + 1);
    }
    return href;
  }

  // نخزّن جذر الموقع في متغيّر عام يستخدمه باقي ملفات البوت
  window.__CB_SITE_BASE = detectSiteBase();

  // تهيئة مصفوفة البيانات المشتركة
  window.__CB_DATA__ = window.__CB_DATA__ || [];
  window._CB_DATA_   = window.__CB_DATA__;
})();
