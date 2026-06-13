// يضيف class خاصة لصفحات "الأصول" فقط بناءً على المسار
(function () {
  function markAssetsPages() {
    var path = (location.pathname || "").toLowerCase();

    // يدعم use_directory_urls: false (assets/xx.html) وأيضًا أي شكل مشابه
    var isAssets = /(^|\/)assets\//.test(path);

    if (isAssets) {
      document.body.classList.add("assets-page");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", markAssetsPages);
  } else {
    markAssetsPages();
  }
})();
