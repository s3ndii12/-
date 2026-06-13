// docs/chatbot/bundle-mosques.js
// الكلمات المفتاحية والروابط الخاصة بـ "وحدة المساجد"

(function () {
  'use strict';

  const CB_BASE = {
    genericVerbs: [
      'كيف', 'طريقة', 'شرح', 'آلية', 'خطوات',
      'أبغى', 'ابغى', 'أبي', 'ابي', 'ودي اعرف'
    ],
    systemNames: [
      'في نظام المساجد', 'في نظام مساجد',
      'في النظام', 'في البوابة', 'في وحدة المساجد'
    ]
  };

  function buildCombos(coreTerms, extraTerms) {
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

  // روابط صفحات "وحدة المساجد" (حسب mkdocs.yml + use_directory_urls:false)
  const MOSQUES_LINKS = {
    intro        : '/mosques/01-intro.html',
    create       : '/mosques/02-create.html',
    createApprove: '/mosques/03-create-approve.html',
    audit        : '/mosques/04-audit.html',
    auditApprove : '/mosques/05-audit-approve.html',
    edit         : '/mosques/06-edit.html',
    editApprove  : '/mosques/07-edit-approve.html',
    browse       : '/mosques/08-browse-filter-aggregate.html'
  };

  const blocks = [
    // ===== بوابة وحدة المساجد (هَب رئيسي) =====
    {
      intent: 'mosques_hub',
      isHub: true,
      link: MOSQUES_LINKS.intro,
      options: [
        { title: 'وحدة المساجد (صفحة المقدمة)',     link: MOSQUES_LINKS.intro },
        { title: 'إنشاء مسجد جديد',                  link: MOSQUES_LINKS.create },
        { title: 'اعتماد إنشاء مسجد',                link: MOSQUES_LINKS.createApprove },
        { title: 'تدقيق بيانات مسجد',                link: MOSQUES_LINKS.audit },
        { title: 'اعتماد تدقيق بيانات مسجد',         link: MOSQUES_LINKS.auditApprove },
        { title: 'تعديل بيانات مسجد',                link: MOSQUES_LINKS.edit },
        { title: 'اعتماد تعديل بيانات مسجد',         link: MOSQUES_LINKS.editApprove },
        { title: 'الاستعلام والتصفية والتجميع',      link: MOSQUES_LINKS.browse }
      ],
      keywordsExact: buildCombos(
        [
          'وحدة المساجد',
          'المساجد',
          'مسجد',
          'شؤون المساجد',
          'بيانات المساجد'
        ],
        [
          'وحدة المساجد في النظام',
          'وحدة المساجد في مساجد',
          'دليل وحدة المساجد'
        ]
      ),
      keywordsGeneral: [
        'مساجد', 'مسجد', 'وحدة المساجد'
      ]
    },

    // ===== إنشاء مسجد =====
    {
      intent: 'mosques_create',
      link: MOSQUES_LINKS.create,
      options: [
        { title: 'إنشاء مسجد جديد', link: MOSQUES_LINKS.create }
      ],
      keywordsExact: buildCombos(
        [
          'إنشاء مسجد',
          'إضافة مسجد جديد',
          'تسجيل مسجد جديد'
        ],
        [
          'فتح نموذج إنشاء مسجد',
          'طريقة إنشاء مسجد في النظام'
        ]
      )
    },

    // ===== اعتماد إنشاء مسجد =====
    {
      intent: 'mosques_create_approve',
      link: MOSQUES_LINKS.createApprove,
      options: [
        { title: 'اعتماد إنشاء مسجد', link: MOSQUES_LINKS.createApprove }
      ],
      keywordsExact: buildCombos(
        [
          'اعتماد إنشاء مسجد',
          'الموافقة على إنشاء مسجد'
        ],
        [
          'مسار اعتماد إنشاء مسجد',
          'آلية اعتماد إنشاء مسجد جديد'
        ]
      )
    },

    // ===== تدقيق بيانات مسجد =====
    {
      intent: 'mosques_audit',
      link: MOSQUES_LINKS.audit,
      options: [
        { title: 'تدقيق بيانات مسجد', link: MOSQUES_LINKS.audit }
      ],
      keywordsExact: buildCombos(
        [
          'تدقيق بيانات مسجد',
          'تدقيق مسجد',
          'مراجعة بيانات مسجد'
        ],
        [
          'طريقة تدقيق بيانات مسجد',
          'مسار تدقيق بيانات المساجد'
        ]
      )
    },

    // ===== اعتماد تدقيق بيانات مسجد =====
    {
      intent: 'mosques_audit_approve',
      link: MOSQUES_LINKS.auditApprove,
      options: [
        { title: 'اعتماد تدقيق بيانات مسجد', link: MOSQUES_LINKS.auditApprove }
      ],
      keywordsExact: buildCombos(
        [
          'اعتماد تدقيق بيانات مسجد',
          'الموافقة على تدقيق مسجد'
        ],
        [
          'اعتماد تدقيق بيانات المساجد',
          'مسار اعتماد تدقيق مسجد'
        ]
      )
    },

    // ===== تعديل بيانات مسجد =====
    {
      intent: 'mosques_edit',
      link: MOSQUES_LINKS.edit,
      options: [
        { title: 'تعديل بيانات مسجد', link: MOSQUES_LINKS.edit }
      ],
      keywordsExact: buildCombos(
        [
          'تعديل بيانات مسجد',
          'تعديل مسجد',
          'تحديث بيانات مسجد'
        ],
        [
          'طريقة تعديل بيانات مسجد',
          'كيف أعدل بيانات المسجد'
        ]
      )
    },

    // ===== اعتماد تعديل بيانات مسجد =====
    {
      intent: 'mosques_edit_approve',
      link: MOSQUES_LINKS.editApprove,
      options: [
        { title: 'اعتماد تعديل بيانات مسجد', link: MOSQUES_LINKS.editApprove }
      ],
      keywordsExact: buildCombos(
        [
          'اعتماد تعديل بيانات مسجد',
          'الموافقة على تعديل مسجد'
        ],
        [
          'اعتماد تعديل بيانات المساجد',
          'مسار اعتماد تعديل مسجد'
        ]
      )
    },

    // ===== الاستعلام والتصفية والتجميع =====
    {
      intent: 'mosques_browse',
      link: MOSQUES_LINKS.browse,
      options: [
        { title: 'الاستعلام والتصفية والتجميع للمساجد', link: MOSQUES_LINKS.browse }
      ],
      keywordsExact: buildCombos(
        [
          'الاستعلام عن المساجد',
          'تصفية المساجد',
          'تجميع بيانات المساجد'
        ],
        [
          'تقرير عن المساجد',
          'فلترة بيانات المساجد'
        ]
      )
    }
  ];

  window.__CB_DATA__ = (window.__CB_DATA__ || []).concat(blocks);
})();
