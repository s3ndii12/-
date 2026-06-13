// docs/chatbot/bundle-employees.js
// الكلمات المفتاحية والردود الخاصة بوحدة إدارة المنسوبين

(function () {
  'use strict';

  const CB_BASE = {
    genericVerbs: [
      'كيف', 'طريقة', 'شرح', 'آلية', 'خطوات',
      'أبغى', 'ابغى', 'أبي', 'ابي', 'ودي اعرف'
    ],
    systemNames: [
      'في نظام المساجد', 'في نظام مساجد',
      'في النظام', 'في البوابة', 'في وحدة إدارة المنسوبين'
    ]
  };

  function buildCombos(coreTerms, extraTerms = []) {
    const combos = [];
    const common = CB_BASE.genericVerbs.concat(CB_BASE.systemNames, extraTerms || []);

    coreTerms.forEach(function (core) {
      combos.push(core);
      common.forEach(function (c) {
        combos.push(c + ' ' + core);
        combos.push(core + ' ' + c);
      });
    });

    return combos;
  }

  // ===== روابط صفحات "وحدة إدارة المنسوبين" =====
  // TODO: عدّل أسماء الملفات حسب مشروعك.
  const EMP_LINKS = {
    intro:    '/employees/01-intro.html',
    add:      '/employees/02-add.html',           // إضافة منسوب
    assign:   '/employees/03-assign-mosques.html',// إسناد المساجد للمراقبين
    transfer: '/employees/04-transfer.html',      // نقل منسوب
    update:   '/employees/05-update.html',        // تحديث بيانات منسوب
    resign:   '/employees/06-resignation.html'    // الاستقالات
  };

  const blocks = [
    // بوابة إدارة المنسوبين (سؤال عام)
    {
      intent: 'employees_hub',
      message: (
        '<p><strong>وحدة إدارة المنسوبين</strong></p>' +
        '<p>من هنا أقدر أوصّلك لأي صفحة لها علاقة بإضافة المنسوبين، نقلهم، إسناد المساجد لهم، تحديث البيانات أو الاستقالات.</p>' +
        '<ul>' +
          '<li><a href="' + EMP_LINKS.intro + '">مقدمة وحدة إدارة المنسوبين والأدوار</a></li>' +
          '<li><a href="' + EMP_LINKS.add + '">إضافة منسوب جديد للنظام</a></li>' +
          '<li><a href="' + EMP_LINKS.assign + '">إسناد المساجد للمراقبين والمنسوبين</a></li>' +
          '<li><a href="' + EMP_LINKS.transfer + '">نقل منسوب من جهة إلى أخرى</a></li>' +
          '<li><a href="' + EMP_LINKS.update + '">تحديث بيانات منسوب موجود</a></li>' +
          '<li><a href="' + EMP_LINKS.resign + '">استقالات المنسوبين</a></li>' +
        '</ul>'
      ),
      keywordsExact: buildCombos(
        [
          'وحدة إدارة المنسوبين',
          'إدارة المنسوبين',
          'منسوبين المساجد',
          'موظفي المساجد'
        ],
        ['منسوب', 'منسوبين', 'الموظفين', 'الموظف']
      )
    },

    // مقدمة وحدة المنسوبين
    {
      intent: 'employees_intro',
      message: (
        '<p><strong>مقدمة وحدة إدارة المنسوبين</strong></p>' +
        '<p>هذه الصفحة تحتوي على نبذة عن الوحدة ومسؤولياتها داخل نظام مساجد، مع توضيح الأدوار والصلاحيات الرئيسية.</p>' +
        '<p><a href="' + EMP_LINKS.intro + '">الدخول إلى صفحة &laquo;مقدمة وحدة إدارة المنسوبين&raquo;</a></p>'
      ),
      keywordsExact: buildCombos(
        ['مقدمة وحدة المنسوبين', 'تعريف إدارة المنسوبين'],
        ['صلاحيات إدارة المنسوبين', 'أدوار المنسوبين']
      )
    },

    // إضافة منسوب
    {
      intent: 'employees_add',
      message: (
        '<p><strong>إضافة منسوب جديد</strong></p>' +
        '<p>هذه الصفحة تشرح طريقة إضافة منسوب جديد لنظام مساجد، مع توضيح أهم الحقول المطلوبة والصلاحيات الأساسية.</p>' +
        '<p><a href="' + EMP_LINKS.add + '">الدخول إلى صفحة &laquo;إضافة منسوب&raquo;</a></p>'
      ),
      keywordsExact: buildCombos(
        [
          'إضافة منسوب جديد',
          'تسجيل منسوب جديد',
          'إدخال منسوب جديد'
        ],
        ['إنشاء حساب منسوب', 'فتح ملف منسوب جديد']
      )
    },

    // إسناد المساجد للمراقبين / المنسوبين
    {
      intent: 'employees_assign_mosques',
      message: (
        '<p><strong>إسناد المساجد للمنسوبين</strong></p>' +
        '<p>في هذه الصفحة يتم شرح آلية إسناد المساجد للمراقبين أو الأئمة والخطباء وغيرهم من المنسوبين.</p>' +
        '<p><a href="' + EMP_LINKS.assign + '">الدخول إلى صفحة &laquo;إسناد المساجد للمنسوبين&raquo;</a></p>'
      ),
      keywordsExact: buildCombos(
        [
          'إسناد المساجد للمنسوبين',
          'اسناد مسجد لمراقب',
          'اسناد مسجد لإمام'
        ],
        ['تغيير اسناد المسجد', 'نقل اسناد المسجد لمنسوب آخر']
      )
    },

    // نقل منسوب
    {
      intent: 'employees_transfer',
      message: (
        '<p><strong>نقل منسوب</strong></p>' +
        '<p>هذه الصفحة تشرح خطوات نقل المنسوب بين الجهات أو بين المساجد، مع المحافظة على سجله في النظام.</p>' +
        '<p><a href="' + EMP_LINKS.transfer + '">الدخول إلى صفحة &laquo;نقل منسوب&raquo;</a></p>'
      ),
      keywordsExact: buildCombos(
        [
          'نقل منسوب',
          'طلب نقل منسوب',
          'نقل الموظف',
          'تحويل منسوب'
        ],
        ['نقل من مسجد لمسجد', 'نقل من جهة لجهة']
      )
    },

    // تحديث بيانات منسوب
    {
      intent: 'employees_update',
      message: (
        '<p><strong>تحديث بيانات منسوب</strong></p>' +
        '<p>تشرح هذه الصفحة كيفية تعديل بيانات المنسوب (مثل الجوال، البريد، الجهة، إلخ) داخل النظام.</p>' +
        '<p><a href="' + EMP_LINKS.update + '">الدخول إلى صفحة &laquo;تحديث بيانات منسوب&raquo;</a></p>'
      ),
      keywordsExact: buildCombos(
        [
          'تحديث بيانات منسوب',
          'تعديل بيانات منسوب',
          'تصحيح بيانات منسوب'
        ],
        ['تعديل رقم جوال المنسوب', 'تعديل جهة عمل المنسوب']
      )
    },

    // استقالات المنسوبين
    {
      intent: 'employees_resignation',
      message: (
        '<p><strong>استقالات المنسوبين</strong></p>' +
        '<p>هذه الصفحة مخصصة لشرح آلية تسجيل وإنهاء علاقة المنسوب بالنظام في حال الاستقالة أو الإعفاء.</p>' +
        '<p><a href="' + EMP_LINKS.resign + '">الدخول إلى صفحة &laquo;استقالات المنسوبين&raquo;</a></p>'
      ),
      keywordsExact: buildCombos(
        [
          'استقالة منسوب',
          'تسجيل استقالة منسوب',
          'إنهاء خدمات منسوب'
        ],
        ['إلغاء ارتباط المنسوب', 'إيقاف حساب المنسوب']
      )
    }
  ];

  window.__CB_DATA__ = (window.__CB_DATA__ || []).concat(blocks);
})();
