// docs/chatbot/bundle-assets.js
// الكلمات المفتاحية والروابط الخاصة بوحدة أصول المساجد

(function () {
  'use strict';

  const CB_BASE = {
    genericVerbs: [
      'كيف', 'طريقة', 'شرح', 'آلية', 'خطوات',
      'أبغى', 'ابغى', 'أبي', 'ابي', 'ودي اعرف'
    ],
    systemNames: [
      'في نظام المساجد', 'في نظام مساجد',
      'في النظام', 'في البوابة', 'في وحدة الأصول'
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

  // روابط صفحات "وحدة أصول المساجد" حسب mkdocs.yml (use_directory_urls:false)
  const ASSETS_LINKS = {
    intro           : '/assets/01-intro.html',
    decisionRegister: '/assets/02-register-allocation.html',
    decisionAudit   : '/assets/03-audit-allocation.html',
    decisionApprove : '/assets/04-approve-allocation.html',
    vacantRegister  : '/assets/05-register-vacant-land.html',
    vacantAudit     : '/assets/06-audit-vacant-land.html',
    vacantApprove   : '/assets/07-approve-vacant-land.html',
    linkMosque      : '/assets/08-link-mosque-to-land.html',
    linkMosqueAudit : '/assets/09-audit-link-mosque-to-land.html',
    linkMosqueApprove: '/assets/10-approve-link-mosque-to-land.html',
    assignInspector : '/assets/11-assign-vacant-land-inspector.html',
    browse          : '/assets/12-browse-filter-aggregate.html'
  };

  const blocks = [
    // ===== بوابة وحدة الأصول (هَب رئيسي) =====
    {
      intent: 'assets_hub',
      isHub: true,
      link: ASSETS_LINKS.intro,
      options: [
        { title: 'وحدة أصول المساجد (صفحة المقدمة)', link: ASSETS_LINKS.intro },
        { title: 'تسجيل قرار تخصيص أرض أو مجموعة أراضي', link: ASSETS_LINKS.decisionRegister },
        { title: 'تدقيق قرار تخصيص أرض أو مجموعة أراضي', link: ASSETS_LINKS.decisionAudit },
        { title: 'اعتماد قرار تخصيص أرض أو مجموعة أراضي', link: ASSETS_LINKS.decisionApprove },
        { title: 'تسجيل أرض شاغرة', link: ASSETS_LINKS.vacantRegister },
        { title: 'تدقيق أرض شاغرة', link: ASSETS_LINKS.vacantAudit },
        { title: 'اعتماد أرض شاغرة', link: ASSETS_LINKS.vacantApprove },
        { title: 'ربط مسجد قائم ببيانات الأرض', link: ASSETS_LINKS.linkMosque },
        { title: 'تدقيق ربط مسجد قائم بالأرض', link: ASSETS_LINKS.linkMosqueAudit },
        { title: 'اعتماد ربط مسجد قائم بالأرض', link: ASSETS_LINKS.linkMosqueApprove },
        { title: 'إسناد أرض شاغرة لمراقب وتنفيذ زيارات', link: ASSETS_LINKS.assignInspector },
        { title: 'الإطلاع على البيانات وعوامل التصفية والتجميع', link: ASSETS_LINKS.browse }
      ],
      keywordsExact: buildCombos(
        [
          'وحدة أصول المساجد',
          'أصول المساجد',
          'أراضي المساجد',
          'بيانات الأصول',
          'أصول الوزارة'
        ],
        [
          'وحدة الأصول في النظام',
          'وحدة الأصول في مساجد',
          'دليل وحدة أصول المساجد'
        ]
      ),
      keywordsGeneral: [
        'أصول', 'أصول المساجد', 'وحدة الأصول', 'أراضي'
      ]
    },

    // ===== تسجيل قرار تخصيص =====
    {
      intent: 'assets_decision_register',
      link: ASSETS_LINKS.decisionRegister,
      options: [
        { title: 'تسجيل قرار تخصيص أرض أو مجموعة أراضي', link: ASSETS_LINKS.decisionRegister }
      ],
      keywordsExact: buildCombos(
        [
          'تسجيل قرار تخصيص',
          'قرار تخصيص أرض',
          'إدخال قرار تخصيص',
          'تسجيل قرار تخصيص الأراضي'
        ],
        [
          'تخصيص أراضي المساجد',
          'قرار تخصيص مجموعة أراضي'
        ]
      )
    },

    // ===== تدقيق قرار تخصيص =====
    {
      intent: 'assets_decision_audit',
      link: ASSETS_LINKS.decisionAudit,
      options: [
        { title: 'تدقيق قرار تخصيص أرض أو مجموعة أراضي', link: ASSETS_LINKS.decisionAudit }
      ],
      keywordsExact: buildCombos(
        [
          'تدقيق قرار تخصيص',
          'مراجعة قرار تخصيص أرض'
        ],
        [
          'تدقيق قرارات تخصيص الأصول',
          'تدقيق قرار تخصيص الأراضي'
        ]
      )
    },

    // ===== اعتماد قرار تخصيص =====
    {
      intent: 'assets_decision_approve',
      link: ASSETS_LINKS.decisionApprove,
      options: [
        { title: 'اعتماد قرار تخصيص أرض أو مجموعة أراضي', link: ASSETS_LINKS.decisionApprove }
      ],
      keywordsExact: buildCombos(
        [
          'اعتماد قرار تخصيص',
          'الموافقة على قرار تخصيص'
        ],
        [
          'اعتماد قرار تخصيص أراضي المساجد',
          'اعتماد قرار تخصيص الأصول'
        ]
      )
    },

    // ===== تسجيل أرض شاغرة =====
    {
      intent: 'assets_vacant_register',
      link: ASSETS_LINKS.vacantRegister,
      options: [
        { title: 'تسجيل أرض شاغرة مرتبطة/غير مرتبطة بقرار تخصيص', link: ASSETS_LINKS.vacantRegister }
      ],
      keywordsExact: buildCombos(
        [
          'تسجيل أرض شاغرة',
          'إضافة أرض شاغرة',
          'تعريف أرض شاغرة'
        ],
        [
          'تسجيل أرض شاغرة لقرار تخصيص',
          'تسجيل أرض غير مرتبطة بقرار تخصيص'
        ]
      )
    },

    // ===== تدقيق أرض شاغرة =====
    {
      intent: 'assets_vacant_audit',
      link: ASSETS_LINKS.vacantAudit,
      options: [
        { title: 'تدقيق أرض شاغرة مرتبطة/غير مرتبطة بقرار تخصيص', link: ASSETS_LINKS.vacantAudit }
      ],
      keywordsExact: buildCombos(
        [
          'تدقيق أرض شاغرة',
          'مراجعة أرض شاغرة'
        ],
        [
          'تدقيق أراضي المساجد الشاغرة',
          'تدقيق بيانات الأرض الشاغرة'
        ]
      )
    },

    // ===== اعتماد أرض شاغرة =====
    {
      intent: 'assets_vacant_approve',
      link: ASSETS_LINKS.vacantApprove,
      options: [
        { title: 'اعتماد أرض شاغرة مرتبطة/غير مرتبطة بقرار تخصيص', link: ASSETS_LINKS.vacantApprove }
      ],
      keywordsExact: buildCombos(
        [
          'اعتماد أرض شاغرة',
          'الموافقة على أرض شاغرة'
        ],
        [
          'اعتماد بيانات الأرض الشاغرة',
          'اعتماد أرض شاغرة لقرار تخصيص'
        ]
      )
    },

    // ===== ربط مسجد قائم ببيانات الأرض =====
    {
      intent: 'assets_link_mosque',
      link: ASSETS_LINKS.linkMosque,
      options: [
        { title: 'ربط مسجد قائم ببيانات الأرض وإرفاق المستندات', link: ASSETS_LINKS.linkMosque }
      ],
      keywordsExact: buildCombos(
        [
          'ربط مسجد بالأرض',
          'ربط المسجد ببيانات الأرض',
          'ربط المسجد بالأصل'
        ],
        [
          'ربط مسجد قائم بقطعة أرض',
          'ربط الأصول بالمساجد'
        ]
      )
    },

    // ===== تدقيق ربط مسجد قائم بالأرض =====
    {
      intent: 'assets_link_mosque_audit',
      link: ASSETS_LINKS.linkMosqueAudit,
      options: [
        { title: 'تدقيق ربط مسجد قائم ببيانات الأرض وإرفاق المستندات', link: ASSETS_LINKS.linkMosqueAudit }
      ],
      keywordsExact: buildCombos(
        [
          'تدقيق ربط مسجد بالأرض',
          'مراجعة ربط المسجد بالأصل'
        ],
        [
          'تدقيق ربط مسجد قائم بقطعة أرض',
          'تدقيق بيانات الربط بين المسجد والأرض'
        ]
      )
    },

    // ===== اعتماد ربط مسجد قائم بالأرض =====
    {
      intent: 'assets_link_mosque_approve',
      link: ASSETS_LINKS.linkMosqueApprove,
      options: [
        { title: 'اعتماد ربط مسجد قائم ببيانات الأرض وإرفاق المستندات', link: ASSETS_LINKS.linkMosqueApprove }
      ],
      keywordsExact: buildCombos(
        [
          'اعتماد ربط مسجد بالأرض',
          'الموافقة على ربط مسجد قائم'
        ],
        [
          'اعتماد الربط بين المسجد والأصل',
          'اعتماد ربط المسجد بقطعة الأرض'
        ]
      )
    },

    // ===== إسناد أرض شاغرة لمراقب =====
    {
      intent: 'assets_assign_inspector',
      link: ASSETS_LINKS.assignInspector,
      options: [
        { title: 'إسناد أرض شاغرة لمراقب وتنفيذ زيارات الأراضي الشاغرة', link: ASSETS_LINKS.assignInspector }
      ],
      keywordsExact: buildCombos(
        [
          'إسناد أرض شاغرة لمراقب',
          'اسناد زيارة أرض شاغرة'
        ],
        [
          'متابعة زيارات الأراضي الشاغرة',
          'إسناد زيارات الأراضى الشاغرة للمراقبين'
        ]
      )
    },

    // ===== الإطلاع على البيانات والتصفية والتجميع =====
    {
      intent: 'assets_browse',
      link: ASSETS_LINKS.browse,
      options: [
        { title: 'الإطلاع على البيانات وعوامل التصفية والتجميع لأصول المساجد', link: ASSETS_LINKS.browse }
      ],
      keywordsExact: buildCombos(
        [
          'استعلام عن الأصول',
          'تقارير الأصول',
          'تصفية بيانات الأصول',
          'تجميع بيانات الأصول'
        ],
        [
          'تقرير أصول المساجد',
          'فلترة الأصول حسب المنطقة',
          'تقرير بأراضي المساجد'
        ]
      )
    }
  ];

  window.__CB_DATA__ = (window.__CB_DATA__ || []).concat(blocks);
})();
