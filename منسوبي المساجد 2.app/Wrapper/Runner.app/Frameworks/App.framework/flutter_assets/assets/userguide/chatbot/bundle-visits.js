// docs/chatbot/bundle-visits.js
// =====================================================
// وحدة الزيارات
// =====================================================

window.__CB_DATA__ = window.__CB_DATA__ || [];
window._CB_DATA_   = window.__CB_DATA__;

// جذر الموقع
var CB_BASE = (window.__CB_SITE_BASE || '').replace(/\/+$/, '/') || '/';

// الهَب الرئيسي لوحدة الزيارات
window.__CB_DATA__.push({
  intent: "visits_hub",
  isHub: true,
  options: [
    { title: "📄 أنواع النماذج",   link: CB_BASE + "visits/types.html" },
    { title: "🔎 زيارة المتابعة",  link: CB_BASE + "visits/assign.html" },
    { title: "✅ اعتماد الزيارات", link: CB_BASE + "visits/approval.html" },
    { title: "📊 تقارير الزيارات", link: CB_BASE + "visits/reports.html" }
  ],
  keywordsExact: [
    "زيارة",
    "زياره",
    "الزيارة",
    "الزياره",
    "الزيارات",
    "زيارات",
    "زياراتي"
  ]
});
