/* ============================================================
   page-titles.js
   بوكس موحد: عنوان الصفحة + description (بدون لمس عناوين الهيرو)
   - يستثني صفحات الدعم التقني (support-page)
   - يعتمد على document.title لتأكيد عنوان الصفحة الحقيقي
   - FIX: يزيل أي شرطة/فاصل زائد في نهاية العنوان
   - يدعم تنقل Material (document$)
   ============================================================ */
(function () {
  function isSupportPage() {
    if (
      document.documentElement.classList.contains('support-page') ||
      document.body.classList.contains('support-page') ||
      document.querySelector('.support-page')
    ) return true;

    if ((location.pathname || '').indexOf('support') !== -1) return true;
    if (document.getElementById('ticket-box')) return true;

    return false;
  }

  function getMetaDescription() {
    var meta = document.querySelector('meta[name="description"]');
    var content = meta && meta.getAttribute('content');
    return (content || '').trim();
  }

  function cleanTrailingDash(text) {
    // يشيل أي فاصل زائد في نهاية العنوان: " - " أو "-" أو "–" أو "—"
    return (text || '')
      .replace(/\s*[-–—]+\s*$/g, '')
      .trim();
  }

  function getDocTitleRoot() {
    // document.title غالبًا: "عنوان الصفحة - اسم الموقع"
    var t = (document.title || '').trim();
    if (!t) return '';

    // جرّب أكثر من فاصل محتمل (حسب المتصفح/الثيم)
    var seps = [' - ', ' – ', ' — ', ' | '];
    for (var i = 0; i < seps.length; i++) {
      var sep = seps[i];
      var idx = t.indexOf(sep);
      if (idx > 0) {
        t = t.slice(0, idx).trim();
        break;
      }
    }

    // لو رجع العنوان منتهي بشرطة (بسبب site_name فاضي)
    t = cleanTrailingDash(t);
    return t;
  }

  function run() {
    if (isSupportPage()) return;

    var content =
      document.querySelector('.md-content .md-content__inner .md-typeset') ||
      document.querySelector('.md-content .md-typeset');
    if (!content) return;

    // تنظيف أي بوكس سابق (احتياط)
    var oldBoxes = content.querySelectorAll('.page-titlebox');
    if (oldBoxes && oldBoxes.length) {
      oldBoxes.forEach(function (b) { b.remove(); });
    }

    var h1 = content.querySelector('h1');

    // لو ما فيه H1، ننشئه من document.title
    if (!h1) {
      var tFromDoc = getDocTitleRoot();
      if (!tFromDoc) return;
      h1 = document.createElement('h1');
      h1.textContent = tFromDoc;
      content.insertBefore(h1, content.firstChild);
    }

    // ✅ لو الـ H1 داخل الهيرو لا نلمسه
    if (h1.closest && h1.closest('#home-hero')) return;

    // تأكيد عنوان الصفحة الحقيقي من document.title
    var realTitle = getDocTitleRoot();
    if (realTitle) {
      var now = (h1.textContent || '').trim();
      if (now !== realTitle) h1.textContent = realTitle;
    }

    // ✅ تنظيف أي شرطة زائدة في نهاية H1 (هذا اللي يحل مشكلتك بالصورة)
    h1.textContent = cleanTrailingDash(h1.textContent);

    // الوصف
    var desc = getMetaDescription();

    // لو فيه فقرة مباشرة بعد العنوان نستخدمها كوصف بدل التكرار
    var possibleP = null;
    var next = h1.nextElementSibling;
    if (next && next.tagName === 'P') {
      possibleP = next;
      if (!desc) desc = (possibleP.textContent || '').trim();
    }

    // منع تكرار العنوان والوصف
    var tNow = (h1.textContent || '').trim();
    if (desc && tNow && desc === tNow) desc = '';

    // إنشاء البوكس
    var box = document.createElement('div');
    box.className = 'page-titlebox';

    var subtitleEl = null;
    if (desc) {
      subtitleEl = document.createElement('div');
      subtitleEl.className = 'page-subtitle';
      subtitleEl.textContent = desc;
    }

    var parent = h1.parentNode;
    parent.insertBefore(box, h1);
    box.appendChild(h1);
    if (subtitleEl) box.appendChild(subtitleEl);

    if (possibleP) possibleP.remove();
  }

  // أول تحميل
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  // ✅ دعم تنقل Material
  if (window.document$ && typeof window.document$.subscribe === 'function') {
    window.document$.subscribe(function () {
      setTimeout(run, 0);
    });
  }
})();
