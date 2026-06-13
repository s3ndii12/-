// docs/chatbot/bundle-maintenance.js
// الكلمات المفتاحية والروابط الخاصة بوحدة صيانة المساجد

(function () {
  'use strict';

  // عبارات عامة ندمجها مع الكلمات الأساسية
  const CB_BASE = {
    genericVerbs: [
      'كيف', 'طريقة', 'شرح', 'آلية', 'خطوات',
      'أبغى', 'ابغى', 'أبي', 'ابي', 'ودي اعرف'
    ],
    systemNames: [
      'في نظام المساجد', 'في نظام مساجد',
      'في النظام', 'في البوابة', 'في وحدة الصيانة'
    ]
  };

  function buildCombos(coreTerms, extraTerms = []) {
    const combos = [];
    const common = CB_BASE.genericVerbs.concat(CB_BASE.systemNames, extraTerms || []);

    coreTerms.forEach(function (core) {
      // الكلمة نفسها
      combos.push(core);
      // تركيب مع العبارات العامة
      common.forEach(function (c) {
        combos.push(c + ' ' + core);
        combos.push(core + ' ' + c);
      });
    });

    return combos;
  }

  // ===== روابط صفحات "وحدة صيانة المساجد" حسب mkdocs.yml =====
  const MAINT_LINKS = {
    intro         : '/maintenance/01-intro.html',
    contractor    : '/maintenance/03-entry.html',          // تسجيل متعهد صيانة
    companyMember : '/maintenance/02-company-member.html', // تسجيل عضو شركة صيانة
    insertContract: '/maintenance/04-reviewer.html',       // إدراج عقد صيانة
    approver      : '/maintenance/05-approver.html'        // اعتماد عقد صيانة
  };

  const blocks = [
    // ========== الهَبّ الرئيسي لوحدة الصيانة ==========
    {
      intent: 'maint_hub',
      isHub: true,
      // رابط رئيسي: صفحة المقدمة
      link: MAINT_LINKS.intro,
      // خيارات تظهر كقائمة روابط داخل البوت
      options: [
        { title: 'مقدمة وحدة صيانة المساجد',        link: MAINT_LINKS.intro },
        { title: 'تسجيل متعهد صيانة',              link: MAINT_LINKS.contractor },
        { title: 'تسجيل عضو شركة صيانة',           link: MAINT_LINKS.companyMember },
        { title: 'إدراج عقد صيانة (مدخل بيانات)',  link: MAINT_LINKS.insertContract },
        { title: 'اعتماد عقد صيانة (المعتمد)',     link: MAINT_LINKS.approver }
      ],
      keywordsExact: buildCombos(
        [
          'وحدة صيانة المساجد',
          'صيانة المساجد',
          'الصيانة',
          'صيانة'
        ],
        [
          'وحدة الصيانة',
          'بوابة الصيانة',
          'مهام الصيانة في النظام'
        ]
      )
    },

    // ========== مقدمة وحدة الصيانة ==========
    {
      intent: 'maint_intro',
      link: MAINT_LINKS.intro,
      keywordsExact: buildCombos(
        [
          'مقدمة وحدة صيانة المساجد',
          'نبذة عن وحدة صيانة المساجد',
          'تعريف وحدة صيانة المساجد'
        ],
        [
          'شرح وحدة صيانة المساجد',
          'معلومات عن وحدة الصيانة'
        ]
      )
    },

    // ========== تسجيل متعهد صيانة ==========
    {
      intent: 'maint_contractor',
      link: MAINT_LINKS.contractor,
      keywordsExact: buildCombos(
        [
          'تسجيل متعهد صيانة',
          'إضافة متعهد صيانة',
          'متعهدي الصيانة'
        ],
        [
          'متعاقد صيانة جديد',
          'إدخال بيانات متعهد الصيانة'
        ]
      )
    },

    // ========== تسجيل عضو شركة صيانة ==========
    {
      intent: 'maint_company_member',
      link: MAINT_LINKS.companyMember,
      keywordsExact: buildCombos(
        [
          'تسجيل عضو شركة صيانة',
          'إضافة عضو شركة صيانة',
          'موظف شركة صيانة'
        ],
        [
          'إدخال بيانات عضو شركة الصيانة',
          'تعريف عضو شركة الصيانة في النظام'
        ]
      )
    },

    // ========== إدراج عقد صيانة (مدخل بيانات) ==========
    {
      intent: 'maint_insert_contract',
      link: MAINT_LINKS.insertContract,
      keywordsExact: buildCombos(
        [
          'إدراج عقد صيانة',
          'إضافة عقد صيانة',
          'تسجيل عقد صيانة'
        ],
        [
          'مدخل بيانات عقد الصيانة',
          'إدخال بيانات عقد الصيانة'
        ]
      )
    },

    // ========== اعتماد عقد صيانة (المعتمد) ==========
    {
      intent: 'maint_approve_contract',
      link: MAINT_LINKS.approver,
      keywordsExact: buildCombos(
        [
          'اعتماد عقد صيانة',
          'الموافقة على عقد صيانة',
          'معتمد عقد الصيانة'
        ],
        [
          'اعتماد عقد الصيانة من المسؤول',
          'تمرير عقد الصيانة للاعتماد'
        ]
      )
    }
  ];

  // دمج البلوكات مع بيانات الشات بوت الحالية
  window.__CB_DATA__ = (window.__CB_DATA__ || []).concat(blocks);
})();
