// FAQ JS — منطق البوكسات + عرض أول سؤالين فقط
(function () {
  'use strict';

  // نعرض سؤالين فقط في كل بوكس، والباقي يفتح مع السهم
  var MAX_VISIBLE_ITEMS = 2;

  document.addEventListener('DOMContentLoaded', function () {
    var units = document.querySelectorAll('.faq-unit');

    units.forEach(function (unit) {
      // تفعيل/تعطيل الكلاس العام لو احتجناه لاحقاً في CSS
      var headerBtn = unit.querySelector('.faq-unit-header');
      var body = unit.querySelector('.faq-unit-body');

      if (headerBtn && body) {
        headerBtn.addEventListener('click', function () {
          unit.classList.toggle('is-open');
        });
      }

      // قائمة الأسئلة
      var list = unit.querySelector('.faq-list');
      if (!list) return;

      var items = Array.prototype.slice.call(
        list.querySelectorAll('.faq-item')
      );
      if (!items.length) return;

      var toggleBtn = unit.querySelector('.faq-toggle-all');
      if (!toggleBtn) return;

      // لو الأسئلة أقل أو تساوي 2، نخفي الزر
      if (items.length <= MAX_VISIBLE_ITEMS) {
        toggleBtn.style.display = 'none';
        return;
      }

      // إخفاء الأسئلة بعد أول سؤالين
      items.forEach(function (item, index) {
        if (index >= MAX_VISIBLE_ITEMS) {
          item.classList.add('faq-item-extra');
          item.style.display = 'none';
        }
      });

      // الحالة الافتراضية: مقفول، سهم لتحت
      toggleBtn.setAttribute('aria-expanded', 'false');

      toggleBtn.addEventListener('click', function (event) {
        event.stopPropagation(); // ما نلمس الهيدر

        // قلب حالة البوكس
        var showAll = unit.classList.toggle('faq-show-all');

        // إظهار/إخفاء الأسئلة الإضافية
        items.forEach(function (item, index) {
          if (index >= MAX_VISIBLE_ITEMS) {
            item.style.display = showAll ? '' : 'none';
          }
        });

        // تحديث حالة السهم (CSS يعتمد على faq-show-all)
        toggleBtn.setAttribute('aria-expanded', showAll ? 'true' : 'false');
      });
    });
  });
})();
