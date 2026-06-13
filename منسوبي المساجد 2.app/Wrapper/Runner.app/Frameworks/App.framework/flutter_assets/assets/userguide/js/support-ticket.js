/* ===== حارس لمنع تهيئة support-ticket.js أكثر من مرة ===== */
(function(){
  // ✅ هذا IIFE (دالة تُنفذ فورًا) يعمل كـ "حارس" لمنع تكرار تشغيل الملف.
  // ✅ الهدف: إذا الصفحة أعادت تحميل السكربت أو تم حقنه مرتين، ما نكرر ربط الأحداث.
  // ✅ يعتمد على فلاغ عالمي في window باسم __MSJ_SUPPORT_TICKET_INIT__.
  // ✅ إذا الفلاغ موجود = نطلع فورًا بدون أي تهيئة.
  // ✅ هذا يمنع Bugs مثل: فتح/إغلاق يتكرر، أو event handlers تتضاعف.
  // ✅ لا يوجد return قيمة؛ فقط تحكم في تدفق التهيئة.

  if (window.__MSJ_SUPPORT_TICKET_INIT__) {
    // تم التهيئة مسبقًا، لا نعيد التسجيل
    return;
  }
  window.__MSJ_SUPPORT_TICKET_INIT__ = true;

/* ===== ضبط بداية الرمادي من أسفل الهيدر ونهايته عند أعلى الفوتر ===== */
(function(){
  // ✅ IIFE مستقل لضبط متغيرات CSS التي تحدد حدود الخلفية الرمادية.
  // ✅ الهدف: حساب مساحة الهيدر والفوتر وتحديث CSS variables: --support-top و --support-bot.
  // ✅ هذا يفيد في تصميم الخلفية بحيث تبدأ بعد الهيدر وتنتهي قبل الفوتر.
  // ✅ يستمع للأحداث: DOMContentLoaded / resize / md-color-scheme.
  // ✅ يستخدم ResizeObserver لمراقبة تغيّر ارتفاع الهيدر/الفوتر ديناميكيًا.
  // ✅ لا يتدخل بمنطق التذكرة نفسه؛ فقط UI/Layout.

  function updateBounds(){
    // ✅ دالة مسؤولة عن إعادة حساب حدود الهيدر والفوتر وتحديث CSS variables.
    // ✅ المدخلات: لا شيء (تقرأ DOM مباشرة).
    // ✅ المخرجات: لا شيء (Side effects على documentElement.style).
    // ✅ تقرأ: .md-header و .md-footer إن وجدت.
    // ✅ تحسب: topPx من bottom للهيدر + botPx من ارتفاع الفوتر.
    // ✅ تُستدعى عند التحميل، وعند resize، وعند تغيّر السِمة.

    var header=document.querySelector('.md-header');
    var footer=document.querySelector('.md-footer');
    var topPx=0, botPx=0;

    if(header){
      var hb=header.getBoundingClientRect().bottom;
      topPx=Math.max(hb, header.offsetHeight||0);
    }
    if(footer){
      var fh=footer.offsetHeight||footer.getBoundingClientRect().height||0;
      botPx=Math.max(0, fh);
    }

    document.documentElement.style.setProperty('--support-top', topPx+'px');
    document.documentElement.style.setProperty('--support-bot', botPx+'px');
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', updateBounds);
  } else {
    updateBounds();
  }
  window.addEventListener('resize', updateBounds);
  document.addEventListener('md-color-scheme', updateBounds);

  if('ResizeObserver' in window){
    var h=document.querySelector('.md-header');
    var f=document.querySelector('.md-footer');
    h && new ResizeObserver(updateBounds).observe(h);
    f && new ResizeObserver(updateBounds).observe(f);
  }
})();

/* ===== ساعة دائرية + حلقة أوقات الدوام ===== */
(function(){
  // ✅ IIFE خاص بواجهة الساعة الدائرية وحلقة أوقات الدوام (Ring).
  // ✅ الهدف: عرض الوقت الحالي + تحديد هل الدعم "متاح الآن" بناءً على ساعات العمل.
  // ✅ يقرأ data-hours من #ticket-box مثل "10:00-18:00".
  // ✅ يلون الحلقة: أخضر أثناء الدوام، أحمر خارج الدوام/الويكند.
  // ✅ يحترم prefers-reduced-motion لتقليل الحركة عند الحاجة.
  // ✅ لا يتعامل مع إنشاء التذكرة؛ فقط يعرض حالة الدوام.

  const box = document.getElementById('ticket-box');
  if(!box) return;

  const hoursAttr = (box.getAttribute('data-hours') || '10:00-18:00').trim();
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clock   = box.querySelector('.clock');
  const ringEl  = clock?.querySelector('.ring');
  const hHand   = clock?.querySelector('.hand.hour');
  const mHand   = clock?.querySelector('.hand.minute');
  const sHand   = clock?.querySelector('.hand.second');
  const nowTxt  = box.querySelector('.now-time');
  const statusB = box.querySelector('.badge.status');

  const weekendDays = [5,6]; // الجمعة=5، السبت=6
  const [startStr, endStr] = hoursAttr.split('-');
  const startHM = parseHM(startStr);
  const endHM   = parseHM(endStr);

  function parseHM(s){
    // ✅ يحوّل نص وقت "HH:MM" إلى كائن {h, m}.
    const [hh,mm] = s.split(':').map(n=>parseInt(n,10)||0);
    return {h:((hh%24)+24)%24, m:((mm%60)+60)%60};
  }

  function localParts(date=new Date()){
    // ✅ يجزّئ التاريخ الحالي إلى ساعات/دقائق/ثواني + رقم اليوم.
    const h = date.getHours(), m = date.getMinutes(), s = date.getSeconds();
    const d = date.getDay();
    return {h,m,s,d};
  }

  function two(n){
    // ✅ تحويل رقم إلى نص ببادئة 0 إذا كان أقل من 10.
    return n<10 ? '0'+n : ''+n;
  }

  function timeToDeg(h,m,s=0){
    // ✅ يحول وقت (h,m,s) إلى زاوية عقرب الساعة (درجات).
    return ((h%12) + m/60 + s/3600) * 30;
  }

  function hmToDeg(hm){
    // ✅ مساعد لتحويل كائن {h,m} إلى زاوية.
    return timeToDeg(hm.h, hm.m, 0);
  }

  function isWeekend(d){
    // ✅ يتحقق هل اليوم ضمن أيام الويكند المعرفة في weekendDays.
    return weekendDays.includes(d);
  }

  function insideHours(h,m,d){
    // ✅ يتحقق هل الوقت الحالي داخل نطاق ساعات العمل.
    if(isWeekend(d)) return false;
    const nowMin   = h*60 + m;
    const startMin = startHM.h*60 + startHM.m;
    const endMin   = endHM.h*60 + endHM.m;
    if(startMin<=endMin) return nowMin>=startMin && nowMin<endMin;
    return (nowMin>=startMin) || (nowMin<endMin);
  }

  function drawRing(){
    // ✅ يرسم خلفية الحلقة الدائرية للدوام باستخدام conic-gradient.
    if(!ringEl) return;
    const baseRed = `conic-gradient(var(--ring-red) 0deg 360deg)`;

    const {d} = localParts();
    if(isWeekend(d)){ ringEl.style.background = baseRed; return; }

    const startDeg = hmToDeg(startHM);
    const endDeg   = hmToDeg(endHM);
    let layers = [baseRed];

    if(startHM.h===endHM.h && startHM.m===endHM.m){
      ringEl.style.background = baseRed; return;
    }
    if(startDeg <= endDeg){
      const one = `conic-gradient(transparent 0deg ${startDeg}deg, var(--ring-green) ${startDeg}deg ${endDeg}deg, transparent ${endDeg}deg 360deg)`;
      layers = [one, baseRed];
    } else {
      const arc1 = `conic-gradient(transparent 0deg ${startDeg}deg, var(--ring-green) ${startDeg}deg 360deg, transparent 360deg 360deg)`;
      const arc2 = `conic-gradient(var(--ring-green) 0deg ${endDeg}deg, transparent ${endDeg}deg 360deg)`;
      layers = [arc1, arc2, baseRed];
    }
    ringEl.style.background = layers.join(',');
  }

  function tick(){
    // ✅ تحديث دوري (كل ثانية أو كل دقيقة حسب reduced motion).
    const {h,m,s,d} = localParts();
    if(nowTxt) nowTxt.textContent = `${two(h)}:${two(m)}${prefersReduced?'':':'+two(s)}`;

    const open = insideHours(h,m,d);
    if(statusB){
      statusB.textContent = open
        ? 'الخدمة متاحة الآن'
        : (isWeekend(d) ? 'خارج أوقات العمل — الجمعة والسبت' : 'خارج أوقات العمل');
      statusB.classList.toggle('offline', !open);
      statusB.classList.toggle('online', open);
    }

    if(hHand) hHand.style.transform = `rotate(${timeToDeg(h,m,s)-90}deg)`;
    if(mHand) mHand.style.transform = `rotate(${(m + s/60) * 6 - 90}deg)`;
    if(sHand && !prefersReduced) sHand.style.transform = `rotate(${s*6 - 90}deg)`;
  }

  drawRing();
  tick();

  let interval = prefersReduced ? 60000 : 1000;
  setInterval(tick, interval);
  setInterval(drawRing, 3600000);
})();

/* ===== فتح/إغلاق النموذج ===== */
(function(){
  // ✅ IIFE مسئول عن فتح/إغلاق لوحة النموذج ticket-form.

  const openBtn  = document.getElementById('open-form');
  const panel    = document.getElementById('ticket-form');
  const closeBtn = document.getElementById('close-form');
  if(!openBtn || !panel || !closeBtn) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function openPanel(){
    const reminder =
`تذكير مهم:
- رجاءً عبِّئ الحقول وفق النموذج الموحّد.
- كلما كانت المعلومات أدق، كان ردّنا أسرع وأدق.
هل ترغب بفتح النموذج الآن؟`;

    let skipConfirm = false;
    try {
      const UA = navigator.userAgent || '';
      const isiOS = /iP(hone|od|ad)/i.test(UA);
      const isSafari = /Safari/i.test(UA) && !/CriOS|FxiOS/i.test(UA);
      const isIOSWebView = isiOS && !isSafari;
      skipConfirm = isiOS || isIOSWebView;
    } catch(_) {}

    if(!skipConfirm){
      try {
        if(!window.confirm(reminder)) return;
      } catch(_) {}
    }

    panel.hidden = false;
    closeBtn.hidden = true;
    requestAnimationFrame(()=>{ closeBtn.hidden = false; });

    openBtn.setAttribute('aria-expanded','true');
    openBtn.style.display = 'inline-flex';
    openBtn.disabled = true;

    try{
      panel.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth', block:'start'});
      const first = panel.querySelector('input,select,textarea,button');
      first && first.focus({preventScroll:true});
    }catch(e){}
    setTimeout(()=>{ openBtn.disabled = false; }, 300);
  }

  function closePanel(){
    panel.hidden = true;
    closeBtn.hidden = true;

    openBtn.setAttribute('aria-expanded','false');
    openBtn.style.display = 'inline-flex';

    try{
      document.querySelector('.preform')?.scrollIntoView({behavior: prefersReduced ? 'auto' : 'smooth', block:'center'});
      openBtn.focus({preventScroll:true});
    }catch(e){}
  }

  openBtn.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
})();

/* ===== منطق إنشاء التذكرة في الواجهة الأمامية (Front-End فقط) ===== */
(() => {
  // ✅ قلب منطق Creating Ticket داخل الصفحة.

  // ✅ حماية: لا تشغل منطق التذكرة إلا داخل صفحة التذكرة نفسها
  if (!document.getElementById('ticket-box')) return;

  const WHATSAPP_PHONE = '966507160086';
  const HOURS_MSG = 'فريق الدعم سعيد بتواصلكم وخدمتكم. ساعات العمل: الأحد إلى الخميس، من 10 صباحًا إلى 6 مساءً.';

  const EX_VIS  = 'RUH0100003956-V24';
  const EX_MSJ  = 'RUH0178584663';
  const RX_VIS  = /^[A-Z]{3}[0-9]{10}-V[0-9]{2}$/;
  const RX_MSJ  = /^[A-Z]{3}[0-9]{10}$/;
  const RX_DEV  = /^[0-9]{6}$/;
  const RX_NID  = /^[0-9]{10}$/;

  const MAX_BRANCHES = 30;
  const MAX_MEMBERS  = 10;

  const $  = (s,r=document)=> r.querySelector(s);

  const els = {
    form:   $('#frm'),
    type:   $('#f_type'),
    cat:    $('#f_cat'),
    unit:   $('#f_unit'),
    pri:    $('#f_pri'),
    impact: $('#f_impact'),
    problem:$('#f_problem'),
    time:   $('#f_time'),

    fldUnit:   $('#fld-unit'),
    fldBranch:   $('#fld-branch'),
    branchLabel: $('#branch-label'),
    branchesBox: $('#branches'),
    btnAddBr:    $('#btn-branch-add'),
    branchHint:  $('#branch-hint'),

    device: $('#f_device'),
    fldError: $('#fld-error'),
    error:  $('#f_error'),

    fullname:   $('#f_fullname'),
    nid:        $('#f_nid'),
    staffclass: $('#f_staffclass'),
    birthDisp:  $('#f_birth_display'),
    birthPick:  $('#f_birth_picker'),

    blkEmp:        $('#blk-emp'),
    empMembersBox: $('#emp-members'),
    btnEmpAdd:     $('#btn-emp-add'),

    fldCat:     $('#fld-cat'),
    lblCat:     $('#lbl-cat'),
    lblUnit:    $('#lbl-unit'),
    fldPri:     $('#fld-pri'),
    fldImpact:  $('#fld-impact'),
    fldProblem: $('#fld-problem'),
    fldTime:    $('#fld-time'),
    blkDevice:  $('#blk-device'),
    blkPwd:     $('#blk-pwd'),
    blkDevReg:  $('#blk-devreg'),
    priHint:    $('#pri-hint'),
    hint:       $('#help-hint'),

    deviceid: $('#f_deviceid'),

    btnWA:     $('#btn-wa'),
    msgPrev:   $('#msg-preview'),

    modal:       $('#send-confirm'),
    modalBody:   $('#send-confirm-body'),
    modalOK:     $('#send-confirm-ok'),
    modalCancel: $('#send-confirm-cancel'),
  };

  const fldDeviceType = els.device ? els.device.closest('.field') : null;

  /* ===================================================================
     ✅ NEW: State رقم مسودة ثابت (يوحد المعاينة/النسخ/المودال/الإرسال)
     - يمنع اختلاف الرقم في المعاينة عند كل input/change
     - يتغير فقط عند تغيير نوع الطلب أو الفئة (Reset منطقي)
  =================================================================== */
  const state = {
    draftId: null,
    draftKind: null, // 'DEV' أو 'TCK'
  };

  function makeNewDraftId(){
    const isDEV = (els.type.value === 'DEV');
    state.draftKind = isDEV ? 'DEV' : 'TCK';
    state.draftId = isDEV
      ? trackId()
      : ticketId(els.type.value, els.cat.value, els.pri.value);
    return state.draftId;
  }

  function getDraftId({forceNew=false} = {}){
    if(forceNew || !state.draftId) return makeNewDraftId();
    return state.draftId;
  }

  function resetDraftId(){
    state.draftId = null;
    state.draftKind = null;
  }
  /* ============================ END NEW ============================ */

  function normalizeAscii(str){
    if(!str) return '';
    const arabMap = {
      '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9',
      '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'
    };
    let s = String(str)
      .replace(/[\u200E\u200F\u061C\u200B]/g,'')
      .replace(/[\u2010-\u2015\u2212]/g,'-')
      .trim();
    s = s.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, d=> arabMap[d] || d);
    return s.toUpperCase();
  }

  const LRI = '\u2066', PDI = '\u2069';
  const ltr = s => LRI + s + PDI;

  function devCode(){
    let code = localStorage.getItem('msj.devCode');
    if(!code){
      code = Math.random().toString(36).slice(2,4).toUpperCase();
      localStorage.setItem('msj.devCode', code);
    }
    return code;
  }

  function nextSeq(){
    const k = 'msj.seq';
    let v = Number(sessionStorage.getItem(k) || 0);
    v = (v+1) % 1296;
    sessionStorage.setItem(k, String(v));
    return v.toString(36).padStart(2,'0').toUpperCase();
  }

  function openWhatsAppDeep(phone, text) {
    const enc = encodeURIComponent(text).replace(/%20/g, '+');
    const scheme = `whatsapp://send?phone=${phone}&text=${enc}`;
    const wa     = `https://wa.me/${phone}?text=${enc}`;
    const api    = `https://api.whatsapp.com/send?phone=${phone}&text=${enc}`;

    const IOS_STORE = 'https://apps.apple.com/app/id310633997';
    const AND_PLAY  = 'https://play.google.com/store/apps/details?id=com.whatsapp';
    const AND_MARK  = 'market://details?id=com.whatsapp';

    const UA = navigator.userAgent || '';
    const isiOS       = /\(iP.+; CPU .* OS \d+_/.test(UA) || /iPad|iPhone|iPod/.test(UA);
    const isSafari    = /Safari/i.test(UA) && !/CriOS|FxiOS/i.test(UA);
    const isIOSWebView= isiOS && !isSafari;

    let completed = false;

    const finish = () => {
      completed = true;
      window.removeEventListener('pagehide', finish);
      document.removeEventListener('visibilitychange', onVis);
    };

    const onVis = () => { if (document.visibilityState === 'hidden') finish(); };

    window.addEventListener('pagehide', finish, { once: true });
    document.addEventListener('visibilitychange', onVis);

    const rescue = () => {
      if (completed) return;

      if (isIOSWebView) {
        location.href = wa;
        setTimeout(() => { if (!completed) location.href = api; }, 1200);
        setTimeout(() => { if (!completed) location.href = IOS_STORE; }, 2400);
        return;
      }

      try { location.href = wa; } catch(_) {}
      setTimeout(() => { if (!completed) { try { location.href = api; } catch(_) {} } }, 1000);
      setTimeout(() => {
        if (!completed) {
          try { location.href = AND_MARK; } catch(_) {}
          setTimeout(() => { if (!completed) location.href = AND_PLAY; }, 1000);
        }
      }, 2000);
    };

    try {
      if (isIOSWebView) {
        location.href = wa;
        setTimeout(() => { if (!completed) location.href = api; }, 1200);
        setTimeout(() => { if (!completed) location.href = IOS_STORE; }, 2400);
      } else {
        location.href = scheme;
        setTimeout(() => { if (!completed) rescue(); }, 1200);
      }
    } catch (e) {
      rescue();
    }
  }

  const selText = (el)=> el?.selectedOptions?.[0]?.textContent || el?.value || '';

  const clearErr = el => {
    if(!el) return; el.classList.remove('err'); el.setCustomValidity('');
  };

  const markErr  = (el,msg) => {
    if(!el) return;
    el.classList.add('err');
    el.setCustomValidity(msg||'مطلوب');
    el.reportValidity();
  };

  function getTypeLabel(){ return selText(els.type); }
  function getUnitLabel(){ return selText(els.unit); }
  function getCatLabel(){ return selText(els.cat); }
  function getPriLabel(){ return selText(els.pri); }

  function isArabicFullName(s){
    const v=(s||'').replace(/\s+/g,' ').trim();
    if(!v) return false;
    const words=v.split(' ').filter(Boolean);
    const arabOnly=/^[\u0600-\u06FF ]{6,80}$/.test(v);
    return arabOnly && words.length>=4;
  }

  function markOKIfFilled(el){
    if(!el) return;
    const isReq = !!el.required;
    const tag = el.tagName;
    const raw = (tag==='SELECT' || tag==='TEXTAREA')
      ? (el.value||'')
      : (el.value||'').trim();

    if(el===els.nid){
      el.value = normalizeAscii(el.value).replace(/[^0-9]/g,'').slice(0,10);
    }
    if(el===els.deviceid){
      el.value = normalizeAscii(el.value);
    }
    if(el===els.fullname){
      el.value = (el.value||'').replace(/\s+/g,' ').trimStart();
    }

    let valid = false, partialInvalid = false;

    if(isReq){
      if(el===els.nid){
        valid = /^[0-9]{10}$/.test(raw);
        partialInvalid = !!raw && !valid;
      }
      else if(el===els.deviceid){
        const cleaned = raw.replace(/[^A-F0-9]/g,'');
        valid = cleaned.length===32;
        partialInvalid = !!raw && !valid;
      }
      else if(el===els.fullname){
        valid = isArabicFullName(raw);
        partialInvalid = !!raw && !valid;
      }
      else if(tag==='SELECT'){
        valid = !!raw; partialInvalid = false;
      } else {
        valid = !!raw; partialInvalid = false;
      }

      el.classList.toggle('err', partialInvalid);
      el.classList.toggle('ok', valid);
      if(!partialInvalid && !valid){
        el.classList.remove('ok','err');
      }
    } else {
      const filled = !!raw;
      el.classList.toggle('ok', filled);
      if(!filled) el.classList.remove('ok');
      el.classList.remove('err');
    }
  }

  function refreshOkAll(){
    [
      'type','cat','unit','pri','impact','problem','time',
      'device','error','deviceid','fullname','nid','staffclass'
    ].forEach(k=> els[k] && markOKIfFilled(els[k]));
    document.querySelectorAll('.emp-birth-display').forEach(d=> markOKIfFilled(d));
    if(els.birthDisp) markOKIfFilled(els.birthDisp);
  }

  function clearOkErr(){
    els.form.querySelectorAll('.ok,.err').forEach(x=> x.classList.remove('ok','err'));
  }

  function branchItems(){ return Array.from(els.branchesBox.querySelectorAll('.branch-item')); }
  function branchInputs(){ return Array.from(els.branchesBox.querySelectorAll('.branch-input')); }

  function currentBranchConfig(){
    const u = els.unit.value;
    const isVIS = (u==='VIS');
    return isVIS
      ? { label:'الرقم التسلسلي للزيارة', example:'RUH0100003956-V24', regex:/^[A-Z]{3}[0-9]{10}-V[0-9]{2}$/, min:17, max:17,
          hint:'حقل إلزامي — يمكنك إضافة أكثر من رقم عند الحاجة.' }
      : { label:'الرقم التسلسلي للمسجد', example:'RUH0178584663', regex:/^[A-Z]{3}[0-9]{10}$/, min:13, max:13,
          hint:'حقل إلزامي — يمكنك إضافة أكثر من رقم عند الحاجة.' };
  }

  function currentBranchRequired(){
    const t = els.type.value;
    const u = els.unit.value;
    return (t==='INC') && (u==='VIS' || u==='MSJ');
  }

  function setBranchUI(){
    const cfg = currentBranchConfig();
    const required = currentBranchRequired();
    els.branchLabel.textContent = cfg.label + (required ? ' *' : '');
    els.branchHint.textContent  = required
      ? 'حقل إلزامي — يمكنك إضافة أكثر من رقم عند الحاجة.'
      : 'اختياري — يمكنك إضافة رقم عند الحاجة.';
    branchInputs().forEach(inp=>{
      inp.placeholder = `مثال: ${cfg.example}`;
      inp.setAttribute('minlength', String(cfg.min));
      inp.setAttribute('maxlength', String(cfg.max));
      validateBranchInput(inp);
    });
  }

  function makeBranchRow(val=''){
    const cfg = currentBranchConfig();
    const row = document.createElement('div');
    row.className = 'branch-item';
    row.innerHTML = `
      <input class="branch-input" type="text" inputmode="latin"
             placeholder="مثال: ${cfg.example}" minlength="${cfg.min}" maxlength="${cfg.max}">
      <span class="status-badge"></span>
    `;
    els.branchesBox.appendChild(row);
    const inp = row.querySelector('.branch-input');
    inp.value = val;
    validateBranchInput(inp);
  }

  function validateBranchInput(inp){
    const cfg = currentBranchConfig();
    const required = currentBranchRequired();
    const v = normalizeAscii(inp.value);
    inp.value = v;
    const badge = inp.parentElement.querySelector('.status-badge');
    const ok = v ? cfg.regex.test(v) : !required;
    inp.classList.toggle('ok', v && ok);
    inp.classList.toggle('err', (v && !ok) || (required && !v));
    if(badge){
      let s = '';
      if(v){ s = ok ? '✓' : '✗'; }
      else if(required){ s = '✗'; }
      badge.textContent = s;
      badge.className = 'status-badge ' + (s==='✓' ? 'ok' : s==='✗' ? 'err' : '' );
    }
    if(required && !v){
      inp.setCustomValidity('هذا الحقل إلزامي');
    } else if(v && !ok){
      inp.setCustomValidity(`اكتب الرقم بالشكل نفسه: ${cfg.example}`);
    } else {
      inp.setCustomValidity('');
    }
    return ok;
  }

  function validateAllBranches(){
    const inputs = branchInputs();
    if(inputs.length===0) return !currentBranchRequired();
    let okAll = true;
    for(const inp of inputs){
      if(!validateBranchInput(inp)) okAll = false;
    }
    return okAll;
  }

  function branchValues(){
    return branchInputs().map(i=>i.value.trim()).filter(Boolean);
  }

  function empItems(){ return Array.from(els.empMembersBox.querySelectorAll('.emp-item')); }

  function formatHijri(date){
    try{
      const fmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{
        day:'2-digit',month:'2-digit',year:'numeric'
      });
      return fmt.format(date).replace(/\s/g,'');
    }catch(e){ return ''; }
  }

  function hijriToGregorian(hY,hM,hD){
    try{
      const target = `${String(hD).padStart(2,'0')}/${String(hM).padStart(2,'0')}/${hY}`;
      let lo = new Date(1937,0,1).getTime();
      let hi = new Date(2077,11,31).getTime();
      let res = null;
      for(let i=0;i<40;i++){
        const mid = new Date((lo+hi)/2);
        const midStr = formatHijri(mid);
        if(!midStr) break;
        const toNum = s => s ? Number(s.split('/').reverse().join('')) : 0;
        if(midStr === target){ res = mid; break; }
        if(toNum(midStr) < toNum(target)) lo = mid.getTime()+86400000;
        else hi = mid.getTime()-86400000;
      }
      return res ? new Date(res) : null;
    }catch(e){ return null; }
  }

  function makeEmpRow(){
    const row = document.createElement('div');
    row.className = 'emp-item';
    row.innerHTML = `
      <input class="emp-name" type="text" placeholder="اسم المنسوب (اختياري)">
      <select class="emp-role">
        <option value="" selected>تصنيف المنسوب (اختياري)</option>
        <option value="IMAM">إمام</option>
        <option value="MUATHIN">مؤذن</option>
        <option value="KHATEEB">خطيب</option>
        <option value="KHATEEB_EXT">خطيب متعاون</option>
        <option value="SERVANT">خادم</option>
      </select>
      <div class="emp-birth-single">
        <input class="emp-birth-display" type="text"
          placeholder="اختر من التقويم (ميلادي) أو اكتب هجريًا بصيغة 08/11/1379"
          readonly>
        <input class="emp-birth-picker" type="date">
      </div>
      <input class="emp-nid" type="tel" inputmode="numeric" maxlength="10" placeholder="رقم هوية المنسوب (اختياري)">
      <span class="status-badge"></span>
    `;
    els.empMembersBox.appendChild(row);

    const picker = row.querySelector('.emp-birth-picker');
    const disp   = row.querySelector('.emp-birth-display');
    const empNid = row.querySelector('.emp-nid');
    picker.min = '1900-01-01'; picker.max = '2077-12-31';

    function openBirthPicker(){
      try{
        if (typeof picker.showPicker === 'function') { picker.showPicker(); }
        else { picker.focus(); picker.click(); }
      }catch(e){ picker.focus(); picker.click(); }
    }

    disp.addEventListener('click', openBirthPicker);
    disp.addEventListener('keydown', (e)=>{
      if(e.key==='Enter' || e.key===' '){
        e.preventDefault(); openBirthPicker();
      }
    });
    disp.addEventListener('dblclick', ()=>{ disp.readOnly = false; disp.focus(); });
    disp.addEventListener('blur', ()=>{ disp.readOnly = true; });

    picker.addEventListener('change', ()=>{
      if(picker.value){
        const d = new Date(picker.value+'T00:00:00');
        const hStr = formatHijri(d);
        disp.value = `ميلادي: ${picker.value} — هجري: ${hStr}`;
        disp.dataset.g = picker.value; disp.dataset.h = hStr || '';
        disp.classList.add('ok');
      }else{
        disp.value = ''; delete disp.dataset.g; delete disp.dataset.h;
        disp.classList.remove('ok','err');
      }
      validateEmpRow(row); refreshPreview(); refreshOkAll();
    });

    disp.addEventListener('input', ()=>{
      const v = disp.value.replace(/\s/g,'');
      const mG = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      const mH = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
      if(mG){
        const gStr = `${mG[1]}-${mG[2]}-${mG[3]}`;
        const d = new Date(gStr+'T00:00:00');
        const hStr = formatHijri(d);
        disp.value = `ميلادي: ${gStr} — هجري: ${hStr}`;
        disp.dataset.g = gStr; disp.dataset.h = hStr || '';
        picker.value = gStr;
        disp.classList.add('ok');
      }else if(mH){
        const d = hijriToGregorian(+mH[3], +mH[2], +mH[1]);
        if(d){
          const gStr = d.toISOString().slice(0,10);
          const hStr = `${mH[1].padStart(2,'0')}/${mH[2].padStart(2,'0')}/${mH[3]}`;
          disp.value = `ميلادي: ${gStr} — هجري: ${hStr}`;
          disp.dataset.g = gStr; disp.dataset.h = hStr || '';
          picker.value = gStr;
          disp.classList.add('ok');
        }
      }
      validateEmpRow(row); refreshPreview(); refreshOkAll();
    });

    empNid.addEventListener('input', ()=>{
      empNid.value = normalizeAscii(empNid.value).replace(/[^0-9]/g,'').slice(0,10);
      validateEmpRow(row); refreshPreview(); refreshOkAll();
    });

    validateEmpRow(row);
  }

  function validateEmpRow(row){
    const nameEl = row.querySelector('.emp-name');
    const roleEl = row.querySelector('.emp-role');
    const disp   = row.querySelector('.emp-birth-display');
    const empNid = row.querySelector('.emp-nid');
    const badge  = row.querySelector('.status-badge');

    const hasAny = (nameEl.value||roleEl.value||disp.value||empNid.value);
    const okDate = !disp.value || (disp.dataset.g && disp.dataset.h);

    [nameEl, roleEl, empNid].forEach(el=>{
      const filled = (el.tagName==='SELECT') ? !!el.value : !!(el.value||'').trim();
      el.classList.toggle('ok', filled);
      if(!filled) el.classList.remove('ok');
      el.classList.remove('err');
    });

    disp.classList.toggle('err', disp.value && !okDate);
    if(disp.value && okDate) disp.classList.add('ok');
    else if(!disp.value) disp.classList.remove('ok');

    if(badge){
      let s = '';
      if(disp.value && !okDate) s = '✗';
      else if(hasAny) s = '✓';
      badge.textContent = s;
      badge.className = 'status-badge ' + (s==='✓' ? 'ok' : s==='✗' ? 'err' : '' );
    }
    if(disp.value && !okDate){
      disp.setCustomValidity('اختر من التقويم أو اكتب هجريًا بصيغة DD/MM/YYYY.');
    } else {
      disp.setCustomValidity('');
    }
    return okDate;
  }

  function initBirthGlobal(){
    if(!els.birthDisp || !els.birthPick) return;
    els.birthPick.min = '1900-01-01';
    els.birthPick.max = '2077-12-31';

    function openPicker(){
      try{
        if (typeof els.birthPick.showPicker === 'function') { els.birthPick.showPicker(); }
        else { els.birthPick.focus(); els.birthPick.click(); }
      }catch(e){ els.birthPick.focus(); els.birthPick.click(); }
    }

    els.birthDisp.addEventListener('click', openPicker);
    els.birthDisp.addEventListener('keydown', (e)=>{
      if(e.key==='Enter' || e.key===' '){
        e.preventDefault(); openPicker();
      }
    });
    els.birthDisp.addEventListener('dblclick', ()=>{ els.birthDisp.readOnly=false; els.birthDisp.focus(); });
    els.birthDisp.addEventListener('blur', ()=>{ els.birthDisp.readOnly=true; });

    els.birthPick.addEventListener('change', ()=>{
      if(els.birthPick.value){
        const d = new Date(els.birthPick.value+'T00:00:00');
        const hStr = formatHijri(d);
        els.birthDisp.value = `ميلادي: ${els.birthPick.value} — هجري: ${hStr}`;
        els.birthDisp.dataset.g = els.birthPick.value;
        els.birthDisp.dataset.h = hStr || '';
        els.birthDisp.classList.add('ok');
      }else{
        els.birthDisp.value = ''; delete els.birthDisp.dataset.g; delete els.birthDisp.dataset.h;
        els.birthDisp.classList.remove('ok','err');
      }
      refreshPreview(); refreshOkAll();
    });

    els.birthDisp.addEventListener('input', ()=>{
      const v = els.birthDisp.value.replace(/\s/g,'');
      const mG = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      const mH = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
      if(mG){
        const gStr = `${mG[1]}-${mG[2]}-${mG[3]}`;
        const d = new Date(gStr+'T00:00:00');
        const hStr = formatHijri(d);
        els.birthDisp.value = `ميلادي: ${gStr} — هجري: ${hStr}`;
        els.birthDisp.dataset.g = gStr; els.birthDisp.dataset.h = hStr || '';
        els.birthPick.value = gStr;
        els.birthDisp.classList.add('ok');
      }else if(mH){
        const d = hijriToGregorian(+mH[3], +mH[2], +mH[1]);
        if(d){
          const gStr = d.toISOString().slice(0,10);
          const hStr = `${mH[1].padStart(2,'0')}/${mH[2].padStart(2,'0')}/${mH[3]}`;
          els.birthDisp.value = `ميلادي: ${gStr} — هجري: ${hStr}`;
          els.birthDisp.dataset.g = gStr; els.birthDisp.dataset.h = hStr || '';
          els.birthPick.value = gStr;
          els.birthDisp.classList.add('ok');
        }
      }
      refreshPreview(); refreshOkAll();
    });
  }

  function validateBirthGlobal(){
    if(!els.birthDisp) return false;
    const ok = !!(els.birthDisp.dataset?.g) && !!(els.birthDisp.dataset?.h);
    els.birthDisp.classList.toggle('ok', ok);
    els.birthDisp.classList.toggle('err', !ok);
    if(!ok){
      els.birthDisp.setCustomValidity('اختر من التقويم أو اكتب هجريًا بصيغة DD/MM/YYYY.');
    } else {
      els.birthDisp.setCustomValidity('');
    }
    return ok;
  }

  function resetAllInputsKeepTypeCat({full=false} = {}){
    const keys = ['pri','impact','problem','time','device','error','deviceid'];
    if(full){ keys.push('nid','staffclass','unit','fullname'); }
    keys.forEach(k=> { if(els[k]) els[k].value=''; });
    els.branchesBox.innerHTML=''; makeBranchRow('');
    clearOkErr();
    els.empMembersBox.innerHTML = ''; makeEmpRow();

    if(els.birthDisp){
      els.birthDisp.value = '';
      els.birthDisp.classList.remove('ok','err');
      if(els.birthPick) els.birthPick.value='';
      delete els.birthDisp.dataset?.g;
      delete els.birthDisp.dataset?.h;
    }
  }

  function setCatLabelByType(){
    const t = els.type.value;
    els.lblCat.textContent = (t==='Q') ? 'نوع العطل' : 'نوع العطل *';
  }

  function updateProblemPlaceholder(){
    const unit = els.unit.value;
    const generic = 'اشرح بإيجاز: ماذا حاولت؟ ماذا ظهَر لك؟ اذكر الشاشة/الصفحة إن وُجد.';
    const map = {
      VIS: 'عند تنفيذ زيارة على مسجد عمر بن الخطاب الرقم التسلسلي RUH1111000012 تظهر رسالة خطأ خارج نطاق المسجد.',
      EMP: 'عند اضافة منسوب تظهر رسالة خطأ لا تستطيع تحديث الكوادر البشرية، وإذا كانت تواجهك مشكلة أو استفسار املأ الحقول الخاصة بمعلومات المنسوب.',
      MSJ: 'عند تعديل مسجد تظهر رسالة خطأ ليس لديك الصلاحية للتعديل على المسجد يرجى التواصل مع الدعم التقني.'
    };
    els.problem?.setAttribute('placeholder', map[unit] || generic);
  }

  function applyTypeRules(){
    const t = els.type.value;

    [els.cat, els.unit, els.pri, els.problem, els.time, els.error, els.device, els.deviceid]
      .forEach(el=> el && (el.required=false));
    [els.cat, els.unit, els.pri, els.problem, els.time, els.error, els.device, els.deviceid]
      .forEach(clearErr);

    els.fldCat.style.display='';
    els.fldUnit.style.display='';
    els.fldPri.style.display='';
    els.fldImpact.style.display='';
    els.fldProblem.style.display='';
    els.fldTime.style.display='';
    els.fldBranch.style.display='none';
    els.blkDevice.style.display='none';
    els.blkPwd.style.display='none';
    els.blkDevReg.style.display='none';
    if(els.fldError) els.fldError.style.display='';
    if(fldDeviceType) fldDeviceType.style.display='';

    $('label[for="f_problem"]').textContent = 'وصف المشكلة *';
    setCatLabelByType();

    if(t==='INC'){
      els.cat.required    = true;
      els.unit.required   = true;
      els.problem.required= true;
      els.time.required   = true;
      els.error.required  = true;

      els.blkDevice.style.display='';
      if(fldDeviceType) fldDeviceType.style.display='none';
      if(els.fldError) els.fldError.style.display='';

      if(els.unit.value==='VIS' || els.unit.value==='MSJ'){
        els.fldBranch.style.display='';
        setBranchUI();
      }

      els.hint.textContent   = 'في الأعطال التقنية: الرجاء ارفاق الصورة او فيديو داخل واتساب قبل انشاء التذكرة.';
      els.priHint.textContent= '“عاجل” عند التعطّل الكلي أو عدد كبير متأثر.';
      els.lblUnit.textContent= 'الوحدة *';
    }
    else if(t==='Q'){
      els.fldPri.style.display    = 'none';
      els.fldImpact.style.display = 'none';
      els.fldTime.style.display   = 'none';
      els.problem.required = true;
      els.unit.required    = true;
      els.lblCat.textContent = 'نوع العطل';

      els.blkDevice.style.display='none';

      if(els.unit.value==='VIS' || els.unit.value==='MSJ'){
        els.fldBranch.style.display='';
        setBranchUI();
      }

      els.hint.textContent   = 'الاستفسارات لا تتطلب مرفقات. سنرد خلال ساعات العمل.';
      els.priHint.textContent= 'الأولوية ثابتة: منخفض.';
      els.lblUnit.textContent= 'الوحدة *';
    }
    else if(t==='PWD'){
      els.fldCat.style.display    = 'none';
      els.fldUnit.style.display   = 'none';
      els.fldPri.style.display    = 'none';
      els.fldImpact.style.display = 'none';
      els.fldProblem.style.display= 'none';
      els.fldTime.style.display   = 'none';
      els.fldBranch.style.display = 'none';
      els.blkDevice.style.display = 'none';
      els.blkDevReg.style.display = 'none';
      els.blkPwd.style.display    = '';

      els.pri.value   = 'L';
      els.pri.disabled= true;

      els.hint.textContent   = 'سيتم تعيين كلمة مؤقتة بواسطة فريق الدعم التقني...';
      els.priHint.textContent= 'الأولوية ثابتة: منخفض.';
    }
    else if(t==='DEV'){
      els.fldCat.style.display    = 'none';
      els.fldUnit.style.display   = 'none';
      els.fldPri.style.display    = 'none';
      els.fldImpact.style.display = 'none';
      els.fldProblem.style.display= 'none';
      els.fldTime.style.display   = 'none';
      els.fldBranch.style.display = 'none';

      els.blkDevice.style.display='';
      if(fldDeviceType) fldDeviceType.style.display='';
      if(els.fldError) els.fldError.style.display='none';

      els.device.required   = true;
      els.blkDevReg.style.display = '';
      els.deviceid.required = true;

      els.hint.textContent   = 'خاص بتوثيق جهاز جوال جديد باستخدام معرّف الجهاز.';
      els.priHint.textContent= 'لا توجد أولوية لهذا النوع.';
    }

    const isEMP = (els.unit.value==='EMP') && (t!=='DEV' && t!=='PWD');
    els.blkEmp.style.display = isEMP ? '' : 'none';

    updateProblemPlaceholder();
    refreshOkAll();
  }

  function validateDeviceId(){
    els.deviceid.value = normalizeAscii(els.deviceid.value);
    const raw = (els.deviceid.value || '').trim();
    const cleaned = raw.replace(/[^A-F0-9]/g,'');
    const ok = cleaned.length === 32;
    if(!raw){
      els.deviceid.setCustomValidity('هذا الحقل إلزامي');
    } else if(!ok){
      els.deviceid.setCustomValidity('تأكد أن المعرّف يحتوي على 32 محرفًا ست عشريًا (A–F, 0–9). يُسمح بالشرطات.');
    } else {
      els.deviceid.setCustomValidity('');
    }
    return ok;
  }

  function ticketId(type, cat, pri){
    const d = new Date();
    const pad2 = n => String(n).padStart(2,'0');
    const ts = [
      String(d.getFullYear()).slice(-2),
      pad2(d.getMonth()+1),
      pad2(d.getDate()),
      pad2(d.getHours()),
      pad2(d.getMinutes())
    ].join('');
    const pref = (type==='INC' ? 'INC' : type==='PWD' ? 'PWD' : type==='DEV' ? 'DEV' : 'Q');
    const catCode = (type==='DEV' && !cat) ? 'DEV' : (cat || 'NA');
    const priCode = (type==='INC' ? (pri || 'N') : 'N');
    const nonce = devCode() + nextSeq();
    return `${pref}-${ts}-${catCode}${priCode}-${nonce}`;
  }

  function trackId(){
    const d = new Date(); const pad2 = n => String(n).padStart(2,'0');
    const ts = [
      String(d.getFullYear()).slice(-2),
      pad2(d.getMonth()+1),
      pad2(d.getDate()),
      pad2(d.getHours()),
      pad2(d.getMinutes())
    ].join('');
    return `TRK-${ts}-${devCode()}${nextSeq()}`;
  }

  function nowString(){
    const fmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{
      year:'numeric',month:'2-digit',day:'2-digit',
      hour:'numeric',minute:'2-digit',hour12:true
    });
    return fmt.format(new Date());
  }

  /* ------------------------------------------------------------------
     بناء نص التذكرة النهائي الذي سيتم إرساله أو نسخه
  ------------------------------------------------------------------ */
  function baseMessage(id){
    const t  = els.type.value;
    const now= nowString();
    const typeLb= getTypeLabel();
    const catLb = getCatLabel();
    const priLb = getPriLabel();
    const catVal= els.cat.value;
    const priVal= els.pri.value;
    const unitVal=els.unit.value;
    const unitLb = getUnitLabel();

    const branches     = branchValues();
    const hasBranches  = branches.length>0 && (unitVal==='VIS'||unitVal==='MSJ');
    const brLabel      = (unitVal==='MSJ') ? 'الرقم التسلسلي للمسجد' : 'الرقم التسلسلي للزيارة';

    const nidVal       = (els.nid?.value || '').trim();
    const staffClassLb = selText(els.staffclass);
    const fullName     = (els.fullname?.value || '').trim();
    const gDOB         = els.birthDisp?.dataset?.g || '';
    const hDOB         = els.birthDisp?.dataset?.h || '';

    const lines = [
      (t==='DEV') ? `رقم التتبّع: ${ltr(id)}` : `رقم التذكرة: ${ltr(id)}`,
      `نوع الطلب: ${typeLb}`,
      `التاريخ/الوقت: ${now}`,
      `الاسم الرباعي: ${fullName}`,
      `رقم الهوية: ${normalizeAscii(nidVal)}`,
      (gDOB||hDOB) ? `تاريخ الميلاد: ميلادي ${gDOB}${hDOB ? ` — هجري ${hDOB}` : ''}` : '',
      `تصنيف المستخدم: ${staffClassLb}`,
      (catVal) ? `${els.lblCat.textContent.replace(' *','')}: ${catLb}` : '',
      (unitVal) ? `الوحدة: ${unitLb}` : '',
      (t==='INC' && priVal) ? `الأولوية: ${priLb}` : '',
      (t==='INC' && els.impact.value) ? `التأثير: ${selText(els.impact)}` : '',
      (t==='INC' && els.problem.value.trim()) ? `وصف المشكلة: ${els.problem.value.trim()}` : '',
      (t==='Q'   && els.problem.value.trim()) ? `الاستفسار: ${els.problem.value.trim()}` : '',
      ((t==='INC' || t==='Q') && hasBranches)
        ? `${brLabel}: ${branches.map(v=> ltr(v)).join('، ')}`
        : '',
      (t==='DEV') ? `نوع الجهاز: ${selText(els.device)}` : '',
      (t==='DEV') ? `معرّف الجهاز: ${ltr(normalizeAscii(els.deviceid.value).trim())}` : '',
    ];

    /* ===== EMP: تعديل نظيف يمنع ظهور سطر المنسوب إلا إذا فيه بيانات فعلية ===== */
    const emps = (typeof empItems === 'function') ? empItems() : [];
    emps.forEach((row, idx) => {
      const nameEl   = row.querySelector('.emp-name');
      const roleEl   = row.querySelector('.emp-role');
      const disp     = row.querySelector('.emp-birth-display');
      const empNidEl = row.querySelector('.emp-nid');

      const name   = (nameEl?.value || '').trim();
      const role   = (roleEl && roleEl.value) ? selText(roleEl) : '';

      const empNidRaw = (empNidEl?.value || '').trim();
      const empNid = empNidRaw ? normalizeAscii(empNidRaw).replace(/[^0-9]/g,'').slice(0,10) : '';

      const g      = disp?.dataset?.g || '';
      const h      = disp?.dataset?.h || '';

      if (!name && !role && !g && !h && !empNid) return;

      let line = `منسوب ${idx+1}:`;
      if (name)   line += ` الاسم: ${name}`;
      if (role)   line += `، التصنيف: ${role}`;
      if (empNid) line += `، رقم الهوية: ${normalizeAscii(empNid)}`;
      if (g || h) {
        line += `، تاريخ الميلاد: ميلادي ${g}`;
        if (h) line += ` — هجري ${h}`;
      }
      lines.push(line);
    });

    return lines
      .filter(Boolean)
      .join('\n')
      .replace(/\n{3,}/g,'\n\n');
  }

  function refreshPreview(){
    // ✅ IMPORTANT: رقم المعاينة ثابت (Draft) ولا يتغير مع كل تغيير في الحقول
    const id = getDraftId();
    els.msgPrev.textContent = baseMessage(id);
  }

  /* ------------------------------------------------------------------
     نافذة تأكيد الإرسال قبل فتح واتساب
  ------------------------------------------------------------------ */
  function openConfirmModal(html, onSend){
    els.modalBody.innerHTML = html;
    els.modal.style.display='flex';
    els.modal.setAttribute('aria-hidden','false');

    const okHandler = ()=>{
      closeModal();
      onSend && onSend();
    };
    const cancelHandler = ()=> closeModal();

    function closeModal(){
      els.modal.style.display='none';
      els.modal.setAttribute('aria-hidden','true');
      els.modalOK.removeEventListener('click', okHandler);
      els.modalCancel.removeEventListener('click', cancelHandler);
    }

    els.modalOK.addEventListener('click', okHandler);
    els.modalCancel.addEventListener('click', cancelHandler);
  }

  /* ------------------------------------------------------------------
     التحقق النهائي قبل الإرسال أو نسخ التذكرة
  ------------------------------------------------------------------ */
  function validateBeforeSend(){
    const t = els.type.value;

    if (t === 'Q') {
      const txt = (els.problem.value || '').toLowerCase();
      const signals = /(err|error|خط[اأ]ء|تعطل|يتعطل|عطل|ما ?ي(?:فتح|شتغل)|لا ?يعمل|crash|hang|failed|timeout|ما ?تشتغل|توقفت|كود|رمز|لا ?يدخل|لا ?يرسل|403|404|500|502)/i;
      if (signals.test(txt)) {
        const ok = confirm('يبدو أن وصفك فيه عبارات لعطل تقني.\nهل تود تحويل النوع إلى "عطل تقني"؟');
        if (ok) {
          els.type.value = 'INC';
          els.type.dispatchEvent(new Event('change', { bubbles: true }));
          return false;
        }
      }
    }

    if (t === 'INC') {
      const txt = (els.problem.value || '').toLowerCase();
      const qSignals = /(كيف|طريقة|وين|أين|أبغى ?أعرف|ابي ?اعرف|هل (?:اقدر|يمكن)|متى|ليش|لماذا|ما ?الفرق|كيفية|دليل|تعليمات|policy|guideline|how\b|where\b|why\b|can i\b|steps?\b|manual\b)/i;
      if (qSignals.test(txt)) {
        const ok = confirm('وصفك يبدو استفسارًا عامًّا.\nهل تود تحويل النوع إلى "استفسار"؟');
        if (ok) {
          els.type.value = 'Q';
          els.type.dispatchEvent(new Event('change', { bubbles: true }));
          return false;
        }
      }
    }

    if (!isArabicFullName((els.fullname.value || '').trim())) {
      markErr(
        els.fullname,
        'أدخل الاسم الرباعي بالعربية (4 كلمات على الأقل) — مثال: محمد أحمد علي القحطاني'
      );
      return false;
    }

    els.nid.value = normalizeAscii(els.nid.value).replace(/[^0-9]/g, '').slice(0, 10);
    if (!RX_NID.test((els.nid.value || '').trim())) {
      markErr(els.nid, 'أدخل رقم هوية مكوّن من 10 أرقام');
      return false;
    }

    if (!validateBirthGlobal()) {
      els.birthDisp?.focus({ preventScroll: false });
      els.birthDisp?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return false;
    }

    if (!t) {
      markErr(els.type, 'اختر نوع الطلب');
      return false;
    }

    const reqList = [];
    reqList.push([els.staffclass, 'اختر تصنيف المستخدم']);

    if (t === 'INC') {
      reqList.push([els.cat, 'اختر نوع العطل']);
      reqList.push([els.unit, 'اختر الوحدة']);
      reqList.push([els.problem, 'أدخل وصف المشكلة']);
      reqList.push([els.time, 'اختر وقت المشكلة']);
      reqList.push([els.error, 'أدخل رسالة الخطأ أو رمزها']);

      if (els.fldBranch.style.display !== 'none') {
        if (!validateAllBranches()) {
          const first = els.branchesBox.querySelector('.branch-input');
          if (first) {
            first.classList.add('err');
            first.focus({ preventScroll: false });
            first.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
          return false;
        }
      }
    }
    else if (t === 'Q') {
      reqList.push([els.unit, 'اختر الوحدة']);
      reqList.push([els.problem, 'أدخل الاستفسار']);
      if (els.fldBranch.style.display !== 'none') {
        if (!validateAllBranches()) return false;
      }
    }
    else if (t === 'PWD') {
      // الهوية العامة فقط
    }
    else if (t === 'DEV') {
      reqList.push([els.device, 'اختر نوع الجهاز']);
      if (!validateDeviceId()) {
        els.deviceid.focus({ preventScroll: false });
        els.deviceid.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return false;
      }
    }

    for (const [el, msg] of reqList) {
      clearErr(el);
      const v = (el.tagName === 'SELECT') ? el.value : (el.value || '').trim();
      if (!v) {
        markErr(el, msg);
        el.focus({ preventScroll: false });
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return false;
      }
    }

    return true;
  }

  ['input','change'].forEach(ev=>{
    [
      'pri','impact','problem','time','device','error',
      'deviceid','fullname','nid','staffclass','cat','unit'
    ].forEach(k=>{
      els[k]?.addEventListener(ev,()=>{
        markOKIfFilled(els[k]);
        if(k==='deviceid'){ validateDeviceId(); }
        if(k==='unit'){ updateProblemPlaceholder(); }
        refreshPreview();
      });
    });
  });

  els.branchesBox.addEventListener('input', e=>{
    const inp = e.target.closest('.branch-input'); if(!inp) return;
    validateBranchInput(inp); refreshPreview();
  });

  els.btnAddBr.addEventListener('click', ()=>{
    if(els.branchesBox.querySelectorAll('.branch-item').length<MAX_BRANCHES){
      makeBranchRow('');
      refreshPreview();
    }
  });

  els.empMembersBox.addEventListener('input', e=>{
    const row = e.target.closest('.emp-item'); if(!row) return;
    validateEmpRow(row); refreshPreview(); refreshOkAll();
  });

  els.btnEmpAdd?.addEventListener('click', ()=>{
    makeEmpRow();
    refreshPreview();
  });

  els.type.addEventListener('change', ()=>{
    // ✅ NEW: إعادة ضبط رقم المسودة عند تغيير نوع الطلب (تغيير منطقي)
    resetDraftId();

    els.cat.value='';
    resetAllInputsKeepTypeCat({full:true});
    applyTypeRules();
    refreshPreview();
  });

  els.cat.addEventListener('change',  ()=>{
    // ✅ NEW: إعادة ضبط رقم المسودة عند تغيير الفئة (تغيير منطقي)
    resetDraftId();

    resetAllInputsKeepTypeCat({full:false});
    applyTypeRules();
    refreshPreview();
  });

  els.unit.addEventListener('change', ()=>{
    setBranchUI();
    applyTypeRules();
    refreshPreview();
  });

  els.empMembersBox && (els.empMembersBox.innerHTML='', makeEmpRow());
  initBirthGlobal();
  applyTypeRules();
  updateProblemPlaceholder();

  // ✅ أول تحديث للمعاينة: سيولّد draftId أول مرة فقط
  refreshPreview();

  function setLoading(btn,on,label){
    if(!btn) return;
    btn.disabled=!!on;
    if(on){
      btn.dataset._t=btn.textContent;
      btn.textContent=label||'جارٍ الإنشاء...';
    } else {
      if(btn.dataset._t){
        btn.textContent=btn.dataset._t;
        delete btn.dataset._t;
      }
    }
  }

  els.btnWA?.addEventListener('click', ()=>{
    if(!validateBeforeSend()) return;

    const isDEV = (els.type.value==='DEV');
    const isINC = (els.type.value==='INC');

    // ✅ NEW: استخدم نفس رقم المعاينة/المسودة (بدون توليد رقم جديد)
    const id   = getDraftId();
    const text = baseMessage(id);

    if(isDEV){
      const html = [
        `${HOURS_MSG}`,
        '',
        `تم إنشاء رقم تتبّعك:\n${id}`,
        '',
        'عند الضغط على "إرسال عبر واتساب" سيتم فتح التطبيق مع التذكرة جاهزة.'
      ].join('\n');

      openConfirmModal(html, ()=>{
        setLoading(els.btnWA, true, 'جارٍ الإرسال...');
        openWhatsAppDeep(WHATSAPP_PHONE, text);
        setLoading(els.btnWA, false);
      });
      return;
    }

    const incNote = isINC
      ? '<div style="margin-top:8px"><strong>⚠️ قبل انشاء التذكرة: أرفق صورة أو فيديو يوضح المشكلة.</strong></div>'
      : '';

    const html = [
      `${HOURS_MSG}`,
      '',
      `✅ تم إنشاء رقم لتذكرتك: ${id}`,
      incNote,
      '',
      'عند الضغط على "إرسال عبر واتساب" سيتم فتح التطبيق مع التذكرة جاهزة.'
    ].join('\n');

    openConfirmModal(html, ()=>{
      setLoading(els.btnWA, true, 'جارٍ الإرسال...');
      openWhatsAppDeep(WHATSAPP_PHONE, text);
      setLoading(els.btnWA, false);
    });
  });

  const btnCopyTicket = document.getElementById('btn-copy-ticket');

  function fallbackCopy(text){
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity  = '0';
    ta.style.inset    = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try{ document.execCommand('copy'); }catch(e){}
    document.body.removeChild(ta);
    alert('تم نسخ التذكرة إلى الحافظة.');
  }

  if(btnCopyTicket && els.msgPrev){
    btnCopyTicket.addEventListener('click', ()=>{
      if(!validateBeforeSend()){
        alert('يرجى إكمال الحقول الإلزامية قبل نسخ التذكرة.');
        return;
      }

      // ✅ NEW: ضمان أن المعاينة محدثة بنفس رقم المسودة قبل النسخ
      getDraftId();
      refreshPreview();

      const text = els.msgPrev.textContent || '';
      if(!text.trim()){
        alert('لا توجد بيانات لنسخها بعد. يرجى تعبئة النموذج أولاً.');
        return;
      }

      try{
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(text)
            .then(()=> alert('تم نسخ التذكرة إلى الحافظة.'))
            .catch(()=> fallbackCopy(text));
        } else {
          fallbackCopy(text);
        }
      }catch(e){
        fallbackCopy(text);
      }
    });
  }

})();

})(); // نهاية الحارس العام لملف support-ticket.js
