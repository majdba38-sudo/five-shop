(function () {
  'use strict';
  const modal = document.getElementById('serviceModal');
  const content = document.getElementById('serviceContent');
  if (!modal || !content) return;
  const esc = window.Khams.escape;
  const fmt = window.Khams.formatNumber;
  let focusTimer = null;
  let focusRemaining = 0;
  let focusTotal = 0;
  let budget = { income: [], expenses: [] };
  let wellnessItems = [];

  const cards = [
    ['غنيمة الذكر', 'رددي أذكار الصباح أو المساء بتدبر.', 'قال تعالى: ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ [الرعد: 28].'],
    ['غنيمة الوصل', 'أرسلي رسالة محبة لشخص غاب عنك.', 'قال ﷺ: «مَنْ أَحَبَّ أَنْ يُبْسَطَ لَهُ فِي رِزْقِهِ، وَيُنْسَأَ لَهُ فِي أَثَرِهِ، فَلْيَصِلْ رَحِمَهُ» [متفق عليه].'],
    ['غنيمة الترتيب', 'رتبي درجًا صغيرًا أو مساحة من مكتبك.', 'قال ﷺ: «إِنَّ اللَّهَ جَمِيلٌ يُحِبُّ الْجَمَالَ» [رواه مسلم].'],
    ['غنيمة المعرفة', 'اقرئي صفحتين من كتاب مفيد.', 'قال ابن المبارك رحمه الله: «لا يزال المرء عالمًا ما طلب العلم، فإذا ظن أنه قد علم فقد جهل».'],
    ['غنيمة العافية', 'ابتعدي عن الشاشة وخذي استراحة قصيرة.', 'قال ﷺ: «إِنَّ لِجَسَدِكَ عَلَيْكَ حَقًّا، وَإِنَّ لِعَيْنِكَ عَلَيْكَ حَقًّا» [رواه البخاري].'],
    ['غنيمة الشكر', 'اكتبي ثلاث نعم تشكرين الله عليها.', 'قال تعالى: ﴿لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ﴾ [إبراهيم: 7].'],
    ['غنيمة القرآن', 'استمعي إلى القرآن الكريم بتدبر.', 'قال تعالى: ﴿وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنصِتُوا لَعَلَّكُمْ تُرْحَمُونَ﴾ [الأعراف: 204].'],
    ['غنيمة العطاء', 'ابحثي عن فرصة بسيطة لمساعدة أحد.', 'قال ﷺ: «وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ» [رواه مسلم].'],
    ['غنيمة الهدوء', 'اجلسي بهدوء وتأملي يومك بعيدًا عن الهاتف.', 'قال الحسن البصري رحمه الله: «تفكّر ساعة خير من قيام ليلة».'],
    ['غنيمة التخطيط', 'اكتبي أهم مهمة تريدين إنجازها غدًا.', 'قال عمر بن الخطاب رضي الله عنه: «حاسبوا أنفسكم قبل أن تُحاسبوا، وزِنوا أعمالكم قبل أن تُوزن عليكم».'],
    ['غنيمة الدعاء', 'خصصي دقائق للدعاء لمن تحبين.', 'قال ﷺ: «دَعْوَةُ الْمَرْءِ الْمُسْلِمِ لِأَخِيهِ بِظَهْرِ الْغَيْبِ مُسْتَجَابَةٌ» [رواه مسلم].'],
    ['غنيمة الحركة', 'امشي قليلًا أو تحركي في مكانك.', 'قال ﷺ: «الْمُؤْمِنُ الْقَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ الْمُؤْمِنِ الضَّعِيفِ، وَفِي كُلٍّ خَيْرٌ» [رواه مسلم].'],
    ['غنيمة الكلمة الطيبة', 'انطقي بكلمة طيبة تجبر خاطرًا أو تطيب نفسًا.', 'قال ﷺ: «وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ» [متفق عليه].'],
    ['غنيمة الاستغفار', 'رددي «أستغفر الله العظيم وأتوب إليه» بقلب حاضر.', 'قال ﷺ: «مَنْ أَكْثَرَ مِنَ الِاسْتِغْفَارِ جَعَلَ اللَّهُ لَهُ مِنْ كُلِّ هَمٍّ فَرَجًا، وَمِنْ كُلِّ ضِيقٍ مَخْرَجًا، وَرَزَقَهُ مِنْ حَيْثُ لَا يَحْتَسِبُ» [رواه أحمد وصححه الألباني].'],
    ['غنيمة الصبر', 'احبسي غضبك أو تقبلي كدرًا يسيرًا احتسابًا لله.', 'قال تعالى: ﴿إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ﴾ [الزمر: 10].'],
    ['غنيمة إماطة الأذى', 'أزيلي ما يضر المارة أو يفسد المكان ولو كان شيئًا يسيرًا.', 'قال ﷺ: «وَتُمِيطُ الْأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ» [رواه البخاري ومسلم].'],
    ['غنيمة التسبيح', 'سبّحي الله بحمده مئة مرة في لحظات معدودة.', 'قال ﷺ: «مَنْ قَالَ: سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، فِي يَوْمٍ مِائَةَ مَرَّةٍ، حُطَّتْ خَطَايَاهُ وَلَوْ كَانَتْ مِثْلَ زَبَدِ الْبَحْرِ» [متفق عليه].'],
    ['غنيمة التبسم', 'القي من حولك بوجه طلق وبشاشة صادقة.', 'قال ﷺ: «تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ» [رواه الترمذي وصححه الألباني].']
  ];

  function open(title, description, body) {
    content.innerHTML = `<button class="modal-close" type="button" data-action="close" aria-label="إغلاق">×</button><div class="tool-header"><span class="eyebrow">تجربة خمس</span><h2>${title}</h2><p class="muted">${description}</p></div>${body}`;
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    document.body.classList.add('modal-open');
  }
  function close() { modal.close(); document.body.classList.remove('modal-open'); if (focusTimer) clearInterval(focusTimer); }
  modal.addEventListener('click', (event) => { if (event.target === modal) close(); });

  function minuteHunter() {
    const saved = window.KhamsTools.load('minute-hunter', { completed: [], cycle: [] });
    const state = { completed: saved.completed || [], cycle: saved.cycle || [], current: null, revealed: false };
    function draw() {
      if (state.cycle.length === cards.length) state.cycle = [];
      const available = cards.map((_, i) => i).filter((i) => !state.cycle.includes(i));
      state.current = available[Math.floor(Math.random() * available.length)];
      state.cycle.push(state.current); state.revealed = true;
      render();
    }
    function render() {
      const current = state.current === null ? null : cards[state.current];
      content.querySelector('[data-minute-app]').innerHTML = `
        <div class="stats"><div class="stat"><strong>${fmt(state.completed.length)}</strong>نجمة مكتسبة</div><div class="stat"><strong>${fmt(state.cycle.length)} / ١٨</strong>بطاقة في الدورة</div></div>
        <div class="treasure-box ${state.revealed ? 'open' : ''}"><div class="center"><span class="treasure-lid">🎁</span><p>${state.revealed ? 'فتحتِ صندوق الغنيمة' : 'افتحي الصندوق لاكتشاف بطاقة'}</p></div></div>
        ${current && state.revealed ? `<article class="card-reveal"><span class="service-tag">بطاقة ${fmt(state.current + 1)}</span><h3>${current[0]}</h3><p><strong>المهمة:</strong> ${current[1]}</p><p class="quote"><strong>القول المضيء:</strong> ${current[2]}</p><div class="tool-actions"><button class="btn" data-action="complete-card">أنجزت المهمة</button><button class="btn ghost" data-action="draw-card">اسحبي بطاقة أخرى</button></div></article>` : '<div class="tool-surface center" style="margin-top:16px">لديك 18 بطاقة غير متكررة في كل دورة. ابدئي حين تكونين مستعدة.</div>'}
        <div class="tool-actions"><button class="btn secondary" data-action="draw-card">${state.revealed ? 'اسحبي بطاقة أخرى' : 'افتحي صندوق الغنيمة'}</button><button class="btn ghost" data-action="reset-cards">ابدئي دورة جديدة</button></div>
        <p class="small muted" style="margin-top:18px">كل دقيقة تستثمرينها في الخير هي غنيمة، فلا تستهيني بصغير الأعمال؛ قال ﷺ: «لَا تَحْقِرَنَّ مِنَ الْمَعْرُوفِ شَيْئًا، وَلَوْ أَنْ تَلْقَى أَخَاكَ بِوَجْهٍ طَلْقٍ» [رواه مسلم].</p>
        <p class="small muted">تنبيه: تُراجع الإحالات العلمية قبل النشر العام.</p>`;
    }
    open('صائد دقائق', 'هل لديك خمس دقائق؟ ربما تجدين فيها غنيمة!', '<div data-minute-app></div><div class="tool-surface" style="margin-top:18px"><label for="taskMinutes">مدة المهمة بالدقائق</label><input id="taskMinutes" type="number" min="1" max="60" value="5"><div class="timer-display" data-task-timer>٠٥:٠٠</div><div class="tool-actions"><button class="btn small" data-action="start-task-timer">ابدئي المؤقت</button><button class="btn ghost small" data-action="reset-task-timer">إعادة</button></div></div>');
    render();
    content.addEventListener('click', function handler(event) {
      const action = event.target.closest('[data-action]')?.dataset.action;
      if (!action) return;
      if (action === 'draw-card') draw();
      if (action === 'complete-card' && state.current !== null && !state.completed.includes(state.current)) { state.completed.push(state.current); window.KhamsTools.save('minute-hunter', { completed: state.completed, cycle: state.cycle }); render(); }
      if (action === 'reset-cards') { state.cycle = []; state.current = null; state.revealed = false; window.KhamsTools.save('minute-hunter', { completed: state.completed, cycle: [] }); render(); }
      if (action === 'start-task-timer') startTaskTimer();
      if (action === 'reset-task-timer') { taskSeconds = 0; clearInterval(taskInterval); updateTaskTimer(); }
    }, { once: false });
    let taskSeconds = 0; let taskInterval;
    function updateTaskTimer() { const display = content.querySelector('[data-task-timer]'); if (display) display.textContent = `${String(Math.floor(taskSeconds / 60)).padStart(2, '0')}:${String(taskSeconds % 60).padStart(2, '0')}`; }
    function startTaskTimer() { const input = content.querySelector('#taskMinutes'); if (!taskSeconds) taskSeconds = Number(input.value || 5) * 60; clearInterval(taskInterval); taskInterval = setInterval(() => { if (taskSeconds <= 0) { clearInterval(taskInterval); alert('انتهى وقت المهمة. أحسنتِ على البدء!'); return; } taskSeconds--; updateTaskTimer(); }, 1000); }
  }

  function focusTool() {
    open('ركزي الله يرضى عنك', 'كم مرة بدأتِ مهمة ثم وجدتِ نفسك في مكان آخر؟ حان وقت العودة لما يهمك.', `<div class="tool-surface"><label for="focusTask">ما المهمة التي تريدين إنجازها الآن؟</label><input id="focusTask" type="text" placeholder="اكتبي مهمة واحدة"><p style="margin-top:16px"><strong>اختاري المدة</strong></p><div class="choice-group">${[5, 10, 15, 20, 25, 30].map((n) => `<label class="choice"><input type="radio" name="focusDuration" value="${n}" ${n === 25 ? 'checked' : ''}> ${n} دقيقة</label>`).join('')}</div><p class="quote" style="margin-top:16px">أغلقي المشتتات، جهزي مكانك، واستعيني بالله.</p><div class="timer-display" data-focus-display>٢٥:٠٠</div><div class="timer-state" data-focus-state></div><div class="tool-actions"><button class="btn" data-action="focus-start">ابدئي التركيز</button><button class="btn ghost" data-action="focus-pause">إيقاف مؤقت</button><button class="btn ghost" data-action="focus-reset">إعادة ضبط</button><button class="btn gold" data-action="focus-add">أحتاج وقتًا إضافيًا</button></div><div data-focus-complete hidden class="success-message" style="margin-top:16px">أحسنتِ! لقد منحتِ مهمتك وقتًا تستحقه.<br><button class="btn small secondary" data-action="focus-new" style="margin-top:8px">ابدئي مهمة جديدة</button></div></div><p style="margin-top:18px">لا تنتظري وقتًا مثاليًا للإنجاز، ابدئي بما تملكين من وقت.</p>`);
    setFocusDisplay();
    content.addEventListener('change', (event) => { if (event.target.name === 'focusDuration' && !focusTimer) { focusRemaining = Number(event.target.value) * 60; focusTotal = focusRemaining; setFocusDisplay(); } });
  }
  function setFocusDisplay() { const el = content.querySelector('[data-focus-display]'); if (el) el.textContent = `${String(Math.floor((focusRemaining || 1500) / 60)).padStart(2, '0')}:${String((focusRemaining || 1500) % 60).padStart(2, '0')}`; }
  function startFocus() {
    if (!focusRemaining) { focusRemaining = Number(content.querySelector('input[name="focusDuration"]:checked')?.value || 25) * 60; focusTotal = focusRemaining; }
    clearInterval(focusTimer); content.querySelector('[data-focus-state]').textContent = 'أنتِ الآن في وقتك الخاص. مهمة واحدة، وتركيز واحد، وهدف واضح.';
    focusTimer = setInterval(() => { focusRemaining--; setFocusDisplay(); if (focusRemaining <= 0) { clearInterval(focusTimer); focusTimer = null; content.querySelector('[data-focus-state]').textContent = 'انتهى الوقت'; content.querySelector('[data-focus-complete]').hidden = false; } }, 1000);
  }

  function eyesTool() {
    open('إنقاذ العيون', 'كم ساعة تقضينها أمام الشاشة؟ ربما حان الوقت لتمنحي عينيك استراحة!', `<form class="tool-surface" id="eyesForm"><div class="tool-columns"><div class="field"><label for="eyeHours">كم تستخدمين الجوال يوميًا؟</label><select id="eyeHours" required><option value="">اختاري</option><option>أقل من ساعتين</option><option>من ساعتين إلى أربع ساعات</option><option>من أربع إلى ست ساعات</option><option>أكثر من ست ساعات</option></select></div><div class="field"><label for="eyeWhen">متى يكون استخدامك الأكبر؟</label><select id="eyeWhen" required><option value="">اختاري</option><option>عند الاستيقاظ</option><option>أثناء العمل أو الدراسة</option><option>وقت الفراغ</option><option>قبل النوم</option></select></div><div class="field"><label for="eyeBreaks">هل تأخذين فواصل راحة؟</label><select id="eyeBreaks" required><option value="">اختاري</option><option>دائمًا</option><option>أحيانًا</option><option>نادرًا</option></select></div></div><div class="tool-surface" style="margin-top:16px"><h3>تذكيرات لطيفة</h3><ul class="tip-list"><li>كل 20 دقيقة، انظري إلى شيء يبعد نحو 20 قدمًا لمدة 20 ثانية.</li><li>حافظي على مسافة مناسبة من الشاشة.</li><li>خففي انعكاس الإضاءة.</li><li>تذكري الرمش بانتظام.</li><li>خذي فواصل متكررة.</li><li>تجنبي الاستخدام الطويل في الظلام.</li></ul></div><div class="field" style="margin-top:16px"><label for="eyeChallenge">اختاري تحديًا</label><select id="eyeChallenge"><option>30 دقيقة دون شاشة</option><option>ساعة دون شاشة</option><option>إبعاد الهاتف قبل النوم</option><option>أخذ فواصل منتظمة</option></select></div><div class="tool-actions"><button class="btn" type="submit">احفظي النتيجة</button><button class="btn ghost" type="button" data-action="print-eyes">طباعة بطاقة النتائج</button></div><div data-eyes-result hidden></div></form><p style="margin-top:17px">عيناك نعمة، فلا تجعلي الشاشة تسرق منهما لحظات الراحة.</p>`);
    content.querySelector('#eyesForm').addEventListener('submit', (event) => { event.preventDefault(); const form = event.target; const result = content.querySelector('[data-eyes-result]'); result.hidden = false; result.className = 'success-message'; result.innerHTML = `اختياراتك: استخدام ${esc(form.querySelector('#eyeHours').value)}، الاستخدام الأكبر ${esc(form.querySelector('#eyeWhen').value)}، الفواصل ${esc(form.querySelector('#eyeBreaks').value)}. تحديك: ${esc(form.querySelector('#eyeChallenge').value)}.`; localStorage.setItem('khams-eyes', result.textContent); });
  }

  function wellnessTool() {
    wellnessItems = window.KhamsTools.load('wellness-reminders', []);
    function renderRows() { const list = content.querySelector('[data-reminder-list]'); if (!list) return; list.innerHTML = wellnessItems.map((item, i) => `<div class="dynamic-row" data-reminder-row="${i}"><select data-reminder-type><option ${item.type === 'الماء' ? 'selected' : ''}>الماء</option><option ${item.type === 'الحركة' ? 'selected' : ''}>الحركة</option><option ${item.type === 'الراحة' ? 'selected' : ''}>الراحة</option></select><input type="time" data-reminder-time value="${item.time || '09:00'}"><button class="btn small ghost remove-row" data-action="remove-reminder">حذف</button></div>`).join('') || '<p class="muted">لم تضيفي تذكيرات بعد. ابدئي بتذكير صغير.</p>'; }
    open('منبه العافية', 'جسمك له حق عليك، لا تنسيه وسط انشغالك.', `<div class="tool-surface"><div class="tool-columns"><div class="field"><label for="wellnessStart">وقت البداية</label><input id="wellnessStart" type="time" value="09:00"></div><div class="field"><label for="wellnessEnd">وقت النهاية</label><input id="wellnessEnd" type="time" value="21:00"></div><div class="field"><label for="wellnessFrequency">التكرار</label><select id="wellnessFrequency"><option value="daily">يوميًا</option><option value="weekly">أسبوعيًا</option><option value="once">مرة واحدة</option></select></div><div class="field"><label for="wellnessDate">تاريخ البداية</label><input id="wellnessDate" type="date" value="${new Date().toISOString().slice(0,10)}"></div></div><p style="margin-top:17px"><strong>الفئات</strong>: الماء — الحركة (المشي، التمدد، تغيير وضعية الجلوس) — الراحة (استراحة من الشاشة، استراحة من العمل، وقت هدوء وراحة).</p><div data-reminder-list class="row-list"></div><div class="tool-actions"><button class="btn small" data-action="add-reminder">أضيفي تذكيرًا</button><button class="btn" data-action="save-reminders">احفظي تذكيراتي</button><button class="btn ghost" data-action="export-reminders">تصدير التذكيرات</button></div><div data-wellness-message hidden class="success-message" style="margin-top:14px"></div></div><p style="margin-top:17px">لا تنتظري حتى يتعب جسدك لتمنحيه حقه من العناية.</p>`);
    renderRows();
  }

  function budgetTool() {
    budget = window.KhamsTools.load('budget', { income: [], expenses: [] });
    function rows(type) { const list = budget[type]; return list.map((item, i) => `<div class="dynamic-row" data-budget-row="${type}-${i}"><input data-budget-name value="${esc(item.name)}" placeholder="${type === 'income' ? 'راتب' : 'السكن والفواتير'}"><input data-budget-amount type="number" min="0" value="${item.amount || ''}" placeholder="المبلغ"><button class="btn small ghost remove-row" data-action="remove-budget" data-type="${type}" data-index="${i}">حذف</button></div>`).join('') || '<p class="muted">أضيفي بندًا لتظهر الصورة.</p>'; }
    open('وين راحت فلوسي؟', 'هل ينتهي الشهر وتتساءلين أين ذهبت أموالك؟ حان وقت اكتشاف الحكاية!', `<div class="tool-surface"><div class="field"><label for="monthlyIncome">الدخل الشهري (اختياري كمرجع)</label><input id="monthlyIncome" type="number" min="0" placeholder="اكتبي المبلغ"></div><div class="tool-columns" style="margin-top:16px"><div><h3>مصادر الدخل</h3><div data-budget-list="income" class="row-list"></div><button class="btn small ghost" data-action="add-income">إضافة مصدر</button></div><div><h3>المصروفات</h3><div data-budget-list="expenses" class="row-list"></div><button class="btn small ghost" data-action="add-expense">إضافة مصروف</button></div></div><div data-budget-summary style="margin-top:20px"></div><div class="tool-actions"><button class="btn" data-action="save-budget">احفظي الميزانية</button><button class="btn ghost" data-action="download-budget">تنزيل الميزانية</button><button class="btn ghost" data-action="print-budget">طباعة</button></div><div data-budget-message hidden class="success-message" style="margin-top:14px"></div></div><p style="margin-top:17px">إدارة المال لا تبدأ بكثرة ما تملكين، بل بمعرفة كيف تنفقين ما تملكين.</p>`);
    function sync() { ['income', 'expenses'].forEach((type) => { budget[type] = [...content.querySelectorAll(`[data-budget-list="${type}"] .dynamic-row`)].map((row) => ({ name: row.querySelector('[data-budget-name]').value, amount: Number(row.querySelector('[data-budget-amount]').value) || 0 })); }); render(); }
    function render() { content.querySelector('[data-budget-list="income"]').innerHTML = rows('income'); content.querySelector('[data-budget-list="expenses"]').innerHTML = rows('expenses'); const income = budget.income.reduce((s, i) => s + Number(i.amount || 0), 0) || Number(content.querySelector('#monthlyIncome').value) || 0; const expenses = budget.expenses.reduce((s, i) => s + Number(i.amount || 0), 0); const top = [...budget.expenses].sort((a,b) => b.amount - a.amount)[0]?.name || 'لا توجد بيانات'; const percent = income ? (expenses / income) * 100 : 0; content.querySelector('[data-budget-summary]').innerHTML = `<div class="summary-grid"><div class="summary-box">إجمالي الدخل<strong>${fmt(income)}</strong></div><div class="summary-box">إجمالي المصروفات<strong>${fmt(expenses)}</strong></div><div class="summary-box">المبلغ المتبقي<strong>${fmt(income - expenses)}</strong></div><div class="summary-box">نسبة المصروفات<strong>${fmt(percent)}٪</strong></div><div class="summary-box">أكثر التصنيفات إنفاقًا<strong>${esc(top)}</strong></div></div><div class="bar-chart">${budget.expenses.map((item) => `<div class="bar-line"><span>${esc(item.name || 'بند')}</span><span class="bar-track"><span class="bar-fill" style="width:${Math.min(100, income ? item.amount / income * 100 : 0)}%"></span></span><span>${fmt(item.amount)}</span></div>`).join('')}</div>`; }
    render();
  }

  const learningFields = [
    ['ما المهارة أو العلم الذي تريدين تعلمه؟', 'skill'], ['ما هدفك منه؟', 'goal'], ['ماذا تعرفين مسبقًا؟', 'known'], ['هل لديك خبرة سابقة؟', 'experience'], ['ما الذي تحتاجين إلى تعلمه؟', 'needs'], ['ما التطبيق العملي الذي ستنفذينه؟', 'practice'], ['ما أول خطوة؟', 'firstStep'], ['ماذا تعلمتِ؟', 'learned'], ['ما الذي أتقنتِه؟', 'mastered'], ['ما الصعوبة التي واجهتك؟', 'difficulty'], ['ما الخطوة التالية؟', 'next']
  ];
  function wizardTool(kind) {
    const isLearning = kind === 'learning'; const total = isLearning ? 5 : 6; let current = 1; const key = isLearning ? 'learning-plan' : 'mission-plan'; const state = window.KhamsTools.load(key, {});
    const stages = isLearning ? ['المحاولة الأولى', 'المحاولة الثانية', 'المحاولة الثالثة', 'المحاولة الرابعة', 'المحاولة الخامسة'] : ['اكتشفي نفسك', 'اكتشفي دوائر تأثيرك', 'اكتشفي رسالتك', 'اختاري مشروعك', 'خططي', 'ابدئي'];
    function stageContent() {
      if (isLearning) {
        const groups = [
          [['ما المهارة أو العلم الذي تريدين تعلمه؟','skill'],['ما هدفك منه؟','goal']],
          [['ماذا تعرفين مسبقًا؟','known'],['هل لديك خبرة سابقة؟','experience'],['ما الذي تحتاجين إلى تعلمه؟','needs']],
          [['مصادر التعلم التي ستستخدمينها','resources']],
          [['ما التطبيق العملي الذي ستنفذينه؟','practice'],['ما أول خطوة؟','firstStep']],
          [['ماذا تعلمتِ؟','learned'],['ما الذي أتقنتِه؟','mastered'],['ما الصعوبة التي واجهتك؟','difficulty'],['ما الخطوة التالية؟','next']]
        ];
        return groups[current - 1].map(([label, id]) => id === 'resources' ? `<fieldset class="field"><legend>${label}</legend><div class="choice-group">${['كتاب','دورة','دروس مرئية','معلم أو مختص','تطبيق عملي'].map((x) => `<label class="choice"><input type="checkbox" data-wizard-field="resources" value="${x}" ${state.resources?.includes(x) ? 'checked' : ''}> ${x}</label>`).join('')}</div></fieldset>` : `<div class="field"><label for="wizard-${id}">${label}</label><textarea id="wizard-${id}" data-wizard-field="${id}">${esc(state[id] || '')}</textarea></div>`).join('');
      }
      const groups = [
        [['المهارات والقدرات والاهتمامات التي أملكها','skills']],
        [['من أستطيع أن أنفع أو أساند؟','circles']],
        [['ما المجال أو القضية التي أريد أن أترك فيها أثرًا؟','mission']],
        [['فكرة المشروع','project'],['الغرض منه','purpose'],['تصنيف المشروع','category']],
        [['الأهداف','goals'],['المراحل','stages'],['الموارد والمتطلبات','resources'],['الخط الزمني','timeline']],
        [['ما أول إجراء عملي خلال 24 ساعة؟','firstAction']]
      ];
      return groups[current - 1].map(([label, id]) => id === 'category' ? `<div class="field"><label for="wizard-${id}">${label}</label><select id="wizard-${id}" data-wizard-field="${id}"><option>علمي</option><option>تربوي</option><option>اجتماعي</option><option>تقني</option><option>خيري</option></select></div>` : `<div class="field"><label for="wizard-${id}">${label}</label><textarea id="wizard-${id}" data-wizard-field="${id}">${esc(state[id] || '')}</textarea></div>`).join('');
    }
    function render() { content.querySelector('[data-wizard-body]').innerHTML = `${window.KhamsTools.wizardMarkup(total, current)}<h3>${stages[current - 1]}</h3><div class="wizard-panel">${stageContent()}</div><div class="tool-actions"><button class="btn ghost" data-action="wizard-prev" ${current === 1 ? 'disabled' : ''}>السابق</button>${current < total ? '<button class="btn" data-action="wizard-next">التالي</button>' : '<button class="btn" data-action="wizard-finish">احفظي الخطة</button>'}<button class="btn ghost" data-action="wizard-print">طباعة</button></div>${current === total && Object.keys(state).length ? `<div class="success-message" style="margin-top:16px">خمس محاولات قد تفتح لك بابًا لم تتخيلي أنك تستطيعين الوصول إليه. ابدئي، فكل متقن كان يومًا مبتدئًا.</div>` : ''}`; }
    open(isLearning ? 'خمس محاولات بلا خوف' : 'مشروع عمري', isLearning ? 'كم مرة رغبتِ في تعلم شيء جديد، لكنك لم تعرفي من أين تبدئين؟ هذه فرصتك لتبدئي من الصفر، خطوة بخطوة، دون انتظار الكمال.' : 'اكتشفي رسالتك، وابدئي رحلتك.', '<div data-wizard-body></div>');
    render();
  }

  function matrixTool() {
    let state = window.KhamsTools.load('matrix', { tasks: [], review: {} });
    function render() {
      const quadrants = { urgent: [], schedule: [], delegate: [], reduce: [] };
      state.tasks.forEach((task) => { const key = task.important && task.urgent ? 'urgent' : task.important ? 'schedule' : task.urgent ? 'delegate' : 'reduce'; quadrants[key].push(task); });
      content.querySelector('[data-matrix-app]').innerHTML = `<div class="tool-surface"><div class="dynamic-row"><input data-new-task placeholder="اكتبي مهمة معلقة"><button class="btn small" data-action="add-matrix-task">أضيفي</button></div><div class="matrix-grid" style="margin-top:18px">${[['urgent','مهم وعاجل','أنجزيه الآن'],['schedule','مهم وغير عاجل','حددي له موعدًا'],['delegate','غير مهم وعاجل','فوّضيه إن أمكن'],['reduce','غير مهم وغير عاجل','قللي منه أو استغني عنه']].map(([key,title,sub]) => `<section class="quadrant ${key}"><h3>${title}</h3><p class="small muted">${sub}</p>${quadrants[key].map((t) => `<span class="task-chip">${esc(t.text)} <button type="button" data-action="delete-matrix-task" data-id="${t.id}" aria-label="حذف">×</button></span>`).join('') || '<span class="small muted">لا توجد مهام هنا.</span>'}</section>`).join('')}</div><div class="tool-columns" style="margin-top:18px">${[['ما أكثر شيء يستنزف وقتك؟','timeDrain'],['ما المهمة التي تؤجلينها باستمرار؟','procrastinated'],['ما أهم موضوع يحتاج إلى اهتمامك الآن؟','importantNow'],['ما العادة التي تحتاجين إلى تقليلها؟','habit'],['ما الشيء المهم الذي تريدين تخصيص وقت له؟','reserve'],['ما أول مهمة؟','firstTask'],['تاريخ التنفيذ','executionDate'],['المهام التي ستفوضينها','delegateTasks']].map(([label,id]) => `<div class="field"><label for="matrix-${id}">${label}</label><textarea id="matrix-${id}" data-review="${id}">${esc(state.review[id] || '')}</textarea></div>`).join('')}</div><div class="tool-actions"><button class="btn" data-action="save-matrix">احفظي الخطة</button><button class="btn ghost" data-action="print-matrix">طباعة الخطة</button></div><div data-matrix-message hidden class="success-message" style="margin-top:14px"></div></div>`;
    }
    open('باقة تأجيل التأجيل', 'هل تشعرين أن يومك مزدحم، ومع ذلك لا تنجزين ما تريدين؟ ربما لا تحتاجين إلى وقت إضافي، بل إلى ترتيب أوضح لأولوياتك. دعينا نكتشف أين يذهب وقتك، وما الذي يستحق أن تبدئي به.', '<div data-matrix-app></div><p style="margin-top:17px">ليس المطلوب أن تنجزي كل شيء، بل أن تنجزي ما يستحق.</p>');
    render();
  }

  function quranTool() {
    open('استثمار ودفء', 'استثمري عمرك فيما يبقى أثره، واجعلي للقرآن نصيبًا من أيامك.', `<div class="tool-surface"><p>لأن أعظم ما نستثمر فيه هو أعمارنا، وأجمل ما نملأ به أوقاتنا كلام الله.</p><p>خدمة تساعدك على استثمار وقتك في رحلتك مع القرآن الكريم، من خلال التسجيل في دورات قرآنية متنوعة، تفتح لك أبواب التعلم والإتقان، وتمنحك فرصة لتجديد صلتك بكتاب الله.</p><p>ومن أبرز الدورات المتاحة: دورة الإتقان.</p><p class="quote">استثمري عمرك فيما يبقى أثره، واجعلي للقرآن نصيبًا من أيامك.</p><a class="btn" href="https://salla.sa/df-alfwad" target="_blank" rel="noopener noreferrer">اكتشفي الدورات وسجّلي الآن</a></div>`);
  }

  let cart = window.KhamsTools.load('cart', []);
  // Gift prizes are cart lines only after the visitor claims them in the prize wheel.
  function claimedGifts() {
    return window.KhamsPrizes.getRewards().filter((r) => r.type === 'gift' && r.status === 'claimed');
  }
  function cartLines() {
    const giftName = (window.KhamsPrizes.getGift() || {}).name || 'هدية مجانية';
    return [
      ...cart.map((item, index) => ({ kind: 'item', name: item.name, price: Number(item.price || 0), index })),
      ...claimedGifts().map((r) => ({ kind: 'gift', name: giftName, price: 0, rewardId: r.id }))
    ];
  }
  // A discount counts only while its code is still configured and its value is set.
  function cartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const applied = window.KhamsTools.load('applied-discount', null);
    const discount = applied ? window.KhamsPrizes.getDiscount() : null;
    const valid = Boolean(discount && applied && applied.code.toLowerCase() === discount.code.toLowerCase());
    const amount = valid ? window.KhamsPrizes.discountAmount(subtotal, discount) : 0;
    return { subtotal, amount, total: Number((subtotal - amount).toFixed(2)), applied: valid ? discount : null };
  }
  function renderCart() {
    const items = document.querySelector('[data-cart-items]');
    const count = document.querySelector('[data-cart-count]');
    const total = document.querySelector('[data-cart-total]');
    if (!items || !count || !total) return;
    const lines = cartLines();
    const totals = cartTotals();
    count.textContent = fmt(lines.length);
    total.textContent = fmt(totals.total);
    document.querySelector('[data-cart-subtotal]').textContent = fmt(totals.subtotal);
    document.querySelector('[data-cart-discount]').textContent = fmt(totals.amount);
    items.innerHTML = lines.length ? lines.map((line) => line.kind === 'gift'
      ? `<div class="cart-item gift"><div><strong>${esc(line.name)}</strong><br><span class="small">هدية مجانية — 0 هِمّة</span></div><button type="button" data-gift-remove="${esc(line.rewardId)}">إزالة</button></div>`
      : `<div class="cart-item"><div><strong>${esc(line.name)}</strong><br><span class="small">${fmt(line.price)} هِمّة</span></div><button type="button" data-cart-remove="${line.index}">إزالة</button></div>`).join('') : '<p class="muted">السلة فارغة. اختاري خدمة لتبدأي.</p>';
  }
  function addToCart(button) {
    const item = { id: button.dataset.id, name: button.dataset.name, price: Number(button.dataset.price) };
    if (!cart.some((entry) => entry.id === item.id)) cart.push(item);
    window.KhamsTools.save('cart', cart);
    renderCart();
    const panel = document.querySelector('[data-cart-panel]');
    if (panel) panel.hidden = false;
  }
  function applyDiscount(input) {
    const status = document.querySelector('[data-discount-status]');
    const code = String(input || '').trim();
    const configured = window.KhamsPrizes.getDiscountCode();
    const discount = window.KhamsPrizes.getDiscount();
    let text;
    if (!code) text = 'اكتبي كود الخصم أولًا.';
    else if (!configured || code.toLowerCase() !== configured.toLowerCase()) text = 'كود الخصم غير صحيح أو غير مفعّل.';
    else if (!discount) text = 'كود الخصم قيد التجهيز، ولم تُحدد قيمته بعد.';
    else if (discount.oneTimePerVisitor && window.KhamsPrizes.isDiscountUsed(configured)) text = 'تم استخدام هذا الكود سابقًا على هذا الجهاز.';
    else if (!cart.length) text = 'أضيفي خدمة إلى السلة قبل تطبيق الخصم.';
    else {
      window.KhamsTools.save('applied-discount', { code: configured });
      text = `تم تطبيق الكود. الخصم: ${fmt(cartTotals().amount)} هِمّة.`;
    }
    if (status) status.textContent = text;
    renderCart();
  }
  function checkout() {
    const message = document.querySelector('[data-cart-message]');
    if (!cartLines().length) {
      message.textContent = 'أضيفي خدمة إلى السلة أولًا.';
      return;
    }
    const totals = cartTotals();
    const gifts = claimedGifts();
    window.KhamsPrizes.recordOrder({
      id: 'order-' + Date.now().toString(36),
      date: new Date().toISOString(),
      items: cart.map((item) => ({ name: item.name, price: Number(item.price || 0) })),
      gifts: gifts.map((g) => g.id),
      subtotal: totals.subtotal,
      discount: totals.applied ? { code: totals.applied.code, amount: totals.amount } : null,
      total: totals.total
    });
    gifts.forEach((g) => window.KhamsPrizes.updateReward(g.id, 'redeemed'));
    cart = [];
    window.KhamsTools.save('cart', cart);
    window.KhamsTools.save('applied-discount', null);
    message.textContent = 'تم تسجيل طلبك الافتراضي على هذا الجهاز. لا يوجد دفع نقدي أو تحويل مالي حقيقي.';
    const status = document.querySelector('[data-discount-status]');
    if (status) status.textContent = '';
    renderCart();
  }
  renderCart();
  if (claimedGifts().length) document.querySelector('[data-cart-panel]').hidden = false;

  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-add-cart]');
    if (addButton) { addToCart(addButton); return; }
    if (event.target.closest('[data-cart-toggle]')) { const panel = document.querySelector('[data-cart-panel]'); panel.hidden = !panel.hidden; renderCart(); return; }
    if (event.target.closest('[data-cart-close]')) { document.querySelector('[data-cart-panel]').hidden = true; return; }
    const removeIndex = event.target.closest('[data-cart-remove]')?.dataset.cartRemove;
    if (removeIndex !== undefined) { cart.splice(Number(removeIndex), 1); window.KhamsTools.save('cart', cart); renderCart(); return; }
    const giftId = event.target.closest('[data-gift-remove]')?.dataset.giftRemove;
    if (giftId !== undefined) { window.KhamsPrizes.updateReward(giftId, 'available'); renderCart(); return; }
    if (event.target.closest('[data-apply-discount]')) { applyDiscount(document.querySelector('[data-discount-input]').value); return; }
    if (event.target.closest('[data-cart-checkout]')) { checkout(); return; }
    const service = event.target.closest('[data-service]')?.dataset.service;
    if (service) ({ 'minute-hunter': minuteHunter, focus: focusTool, eyes: eyesTool, wellness: wellnessTool, budget: budgetTool, learning: () => wizardTool('learning'), mission: () => wizardTool('mission'), matrix: matrixTool, quran: quranTool }[service] || (() => {}))();
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'close') close();
    if (action === 'focus-start') startFocus();
    if (action === 'focus-pause') { clearInterval(focusTimer); focusTimer = null; content.querySelector('[data-focus-state]').textContent = 'أوقفتِ المؤقت مؤقتًا.'; }
    if (action === 'focus-reset') { clearInterval(focusTimer); focusTimer = null; focusRemaining = 0; setFocusDisplay(); content.querySelector('[data-focus-state]').textContent = ''; content.querySelector('[data-focus-complete]').hidden = true; }
    if (action === 'focus-add') { focusRemaining += 5 * 60; focusTotal += 5 * 60; setFocusDisplay(); }
    if (action === 'focus-new') { focusRemaining = 0; content.querySelector('#focusTask').value = ''; content.querySelector('[data-focus-complete]').hidden = true; setFocusDisplay(); }
    if (action === 'print-eyes') window.KhamsTools.printBlock('إنقاذ العيون', content.querySelector('#eyesForm').innerHTML);
    if (action === 'add-reminder') { wellnessItems.push({ type: 'الماء', time: '09:00' }); const rows = content.querySelector('[data-reminder-list]'); rows.innerHTML = wellnessItems.map((_, i) => `<div class="dynamic-row" data-reminder-row="${i}"><select data-reminder-type><option>الماء</option><option>الحركة</option><option>الراحة</option></select><input type="time" data-reminder-time value="09:00"><button class="btn small ghost remove-row" data-action="remove-reminder">حذف</button></div>`).join(''); }
    if (action === 'remove-reminder') { const row = event.target.closest('[data-reminder-row]'); wellnessItems.splice(Number(row.dataset.reminderRow), 1); row.remove(); }
    if (action === 'save-reminders') { wellnessItems = [...content.querySelectorAll('[data-reminder-row]')].map((row) => ({ type: row.querySelector('[data-reminder-type]').value, time: row.querySelector('[data-reminder-time]').value, date: content.querySelector('#wellnessDate').value, frequency: content.querySelector('#wellnessFrequency').value })); window.KhamsTools.save('wellness-reminders', wellnessItems); const msg = content.querySelector('[data-wellness-message]'); msg.hidden = false; msg.textContent = 'أحسنتِ! رتبتِ لنفسك تذكيرات صغيرة، وخطوات بسيطة نحو عادات يومية أفضل.'; }
    if (action === 'export-reminders') { wellnessItems = [...content.querySelectorAll('[data-reminder-row]')].map((row) => ({ type: row.querySelector('[data-reminder-type]').value, time: row.querySelector('[data-reminder-time]').value, date: content.querySelector('#wellnessDate').value, frequency: content.querySelector('#wellnessFrequency').value, weekdays: [] })); window.Khams.download('khams-reminders.ics', window.KhamsReminders.buildICS(wellnessItems), 'text/calendar;charset=utf-8'); }
    if (action === 'add-income' || action === 'add-expense') { syncBudgetInputs(); budget[action === 'add-income' ? 'income' : 'expenses'].push({ name: '', amount: 0 }); renderBudget(); }
    if (action === 'remove-budget') { syncBudgetInputs(); budget[event.target.closest('[data-action]').dataset.type].splice(Number(event.target.closest('[data-action]').dataset.index), 1); renderBudget(); }
    if (action === 'save-budget') { syncBudgetInputs(); renderBudget(); window.KhamsTools.save('budget', budget); const msg = content.querySelector('[data-budget-message]'); msg.hidden = false; msg.textContent = 'الآن أصبحت الصورة أوضح! شاهدي أين تذهب أموالك، وحددي المجالات التي تحتاج إلى إعادة تنظيم.'; }
    if (action === 'download-budget') { syncBudgetInputs(); renderBudget(); window.Khams.download('khams-budget.json', JSON.stringify(budget, null, 2), 'application/json;charset=utf-8'); }
    if (action === 'print-budget') { syncBudgetInputs(); renderBudget(); window.KhamsTools.printBlock('ميزانية خمس', content.querySelector('[data-budget-summary]').innerHTML); }
    if (action === 'wizard-next' || action === 'wizard-prev' || action === 'wizard-finish' || action === 'wizard-print') handleWizard(action);
    if (action === 'add-matrix-task') { const input = content.querySelector('[data-new-task]'); if (input.value.trim()) { matrixState.tasks.push({ id: Date.now(), text: input.value.trim(), important: false, urgent: false }); input.value = ''; renderMatrix(); } }
    if (action === 'delete-matrix-task') { matrixState.tasks = matrixState.tasks.filter((task) => String(task.id) !== String(event.target.dataset.id)); renderMatrix(); }
    if (action === 'save-matrix') { matrixState.review = Object.fromEntries([...content.querySelectorAll('[data-review]')].map((el) => [el.dataset.review, el.value])); window.KhamsTools.save('matrix', matrixState); const msg = content.querySelector('[data-matrix-message]'); msg.hidden = false; msg.textContent = 'حُفظت خطتك على هذا الجهاز. ليس المطلوب أن تنجزي كل شيء، بل أن تنجزي ما يستحق.'; }
    if (action === 'print-matrix') window.KhamsTools.printBlock('باقة تأجيل التأجيل', content.querySelector('[data-matrix-app]').innerHTML);
  });

  let syncBudgetInputs = () => {};
  let renderBudget = () => {};
  let handleWizard = () => {};
  let matrixState = { tasks: [], review: {} };
  let renderMatrix = () => {};

  /* The interactive views below keep their state in small, explicit closures. */
  budgetTool = function () {
    budget = window.KhamsTools.load('budget', { income: [], expenses: [] });
    const rowMarkup = (type) => budget[type].map((item, i) => `<div class="dynamic-row" data-budget-row="${type}-${i}"><input data-budget-name value="${esc(item.name)}" placeholder="${type === 'income' ? 'راتب' : 'السكن والفواتير'}"><input data-budget-amount type="number" min="0" value="${item.amount || ''}" placeholder="المبلغ"><button class="btn small ghost remove-row" data-action="remove-budget" data-type="${type}" data-index="${i}">حذف</button></div>`).join('') || '<p class="muted">أضيفي بندًا لتظهر الصورة.</p>';
    open('وين راحت فلوسي؟', 'هل ينتهي الشهر وتتساءلين أين ذهبت أموالك؟ حان وقت اكتشاف الحكاية!', `<div class="tool-surface"><div class="field"><label for="monthlyIncome">الدخل الشهري (اختياري كمرجع)</label><input id="monthlyIncome" type="number" min="0" placeholder="اكتبي المبلغ"></div><div class="tool-columns" style="margin-top:16px"><div><h3>مصادر الدخل</h3><div data-budget-list="income" class="row-list"></div><button class="btn small ghost" data-action="add-income">إضافة مصدر</button></div><div><h3>المصروفات</h3><div data-budget-list="expenses" class="row-list"></div><button class="btn small ghost" data-action="add-expense">إضافة مصروف</button></div></div><div data-budget-summary style="margin-top:20px"></div><div class="tool-actions"><button class="btn" data-action="save-budget">احفظي الميزانية</button><button class="btn ghost" data-action="download-budget">تنزيل الميزانية</button><button class="btn ghost" data-action="print-budget">طباعة</button></div><div data-budget-message hidden class="success-message" style="margin-top:14px"></div></div><p style="margin-top:17px">إدارة المال لا تبدأ بكثرة ما تملكين، بل بمعرفة كيف تنفقين ما تملكين.</p>`);
    syncBudgetInputs = () => { ['income', 'expenses'].forEach((type) => { budget[type] = [...content.querySelectorAll(`[data-budget-list="${type}"] .dynamic-row`)].map((row) => ({ name: row.querySelector('[data-budget-name]').value, amount: Number(row.querySelector('[data-budget-amount]').value) || 0 })); }); };
    renderBudget = () => {
      content.querySelector('[data-budget-list="income"]').innerHTML = rowMarkup('income');
      content.querySelector('[data-budget-list="expenses"]').innerHTML = rowMarkup('expenses');
      const income = budget.income.reduce((sum, item) => sum + Number(item.amount || 0), 0) || Number(content.querySelector('#monthlyIncome').value) || 0;
      const expenses = budget.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const top = [...budget.expenses].sort((a, b) => b.amount - a.amount)[0]?.name || 'لا توجد بيانات';
      const percent = income ? (expenses / income) * 100 : 0;
      content.querySelector('[data-budget-summary]').innerHTML = `<div class="summary-grid"><div class="summary-box">إجمالي الدخل<strong>${fmt(income)}</strong></div><div class="summary-box">إجمالي المصروفات<strong>${fmt(expenses)}</strong></div><div class="summary-box">المبلغ المتبقي<strong>${fmt(income - expenses)}</strong></div><div class="summary-box">نسبة المصروفات<strong>${fmt(percent)}٪</strong></div><div class="summary-box">أكثر التصنيفات إنفاقًا<strong>${esc(top)}</strong></div></div><div class="bar-chart">${budget.expenses.map((item) => `<div class="bar-line"><span>${esc(item.name || 'بند')}</span><span class="bar-track"><span class="bar-fill" style="width:${Math.min(100, income ? item.amount / income * 100 : 0)}%"></span></span><span>${fmt(item.amount)}</span></div>`).join('')}</div>`;
    };
    renderBudget();
  };

  matrixTool = function () {
    matrixState = window.KhamsTools.load('matrix', { tasks: [], review: {} });
    const groups = [['urgent','مهم وعاجل','أنجزيه الآن'],['schedule','مهم وغير عاجل','حددي له موعدًا'],['delegate','غير مهم وعاجل','فوّضيه إن أمكن'],['reduce','غير مهم وغير عاجل','قللي منه أو استغني عنه']];
    const reviewFields = [['ما أكثر شيء يستنزف وقتك؟','timeDrain'],['ما المهمة التي تؤجلينها باستمرار؟','procrastinated'],['ما أهم موضوع يحتاج إلى اهتمامك الآن؟','importantNow'],['ما العادة التي تحتاجين إلى تقليلها؟','habit'],['ما الشيء المهم الذي تريدين تخصيص وقت له؟','reserve'],['ما أول مهمة؟','firstTask'],['تاريخ التنفيذ','executionDate'],['المهام التي ستفوضينها','delegateTasks']];
    const quadrant = (key) => matrixState.tasks.filter((task) => (task.important && task.urgent ? 'urgent' : task.important ? 'schedule' : task.urgent ? 'delegate' : 'reduce') === key);
    open('باقة تأجيل التأجيل', 'هل تشعرين أن يومك مزدحم، ومع ذلك لا تنجزين ما تريدين؟ ربما لا تحتاجين إلى وقت إضافي، بل إلى ترتيب أوضح لأولوياتك. دعينا نكتشف أين يذهب وقتك، وما الذي يستحق أن تبدئي به.', '<div data-matrix-app></div><p style="margin-top:17px">ليس المطلوب أن تنجزي كل شيء، بل أن تنجزي ما يستحق.</p>');
    renderMatrix = () => {
      content.querySelector('[data-matrix-app]').innerHTML = `<div class="tool-surface"><div class="dynamic-row"><input data-new-task placeholder="اكتبي مهمة معلقة"><button class="btn small" data-action="add-matrix-task">أضيفي</button></div><div class="row-list" style="margin-top:16px">${matrixState.tasks.map((task) => `<div class="dynamic-row"><span>${esc(task.text)}</span><label class="choice"><input type="checkbox" data-matrix-prop="important" data-id="${task.id}" ${task.important ? 'checked' : ''}> مهم</label><label class="choice"><input type="checkbox" data-matrix-prop="urgent" data-id="${task.id}" ${task.urgent ? 'checked' : ''}> عاجل</label><button class="btn small ghost remove-row" data-action="delete-matrix-task" data-id="${task.id}">حذف</button></div>`).join('')}</div><div class="matrix-grid" style="margin-top:18px">${groups.map(([key,title,sub]) => `<section class="quadrant ${key}"><h3>${title}</h3><p class="small muted">${sub}</p>${quadrant(key).map((task) => `<span class="task-chip">${esc(task.text)}</span>`).join('') || '<span class="small muted">لا توجد مهام هنا.</span>'}</section>`).join('')}</div><div class="tool-columns" style="margin-top:18px">${reviewFields.map(([label,id]) => `<div class="field"><label for="matrix-${id}">${label}</label><textarea id="matrix-${id}" data-review="${id}">${esc(matrixState.review[id] || '')}</textarea></div>`).join('')}</div><div class="tool-actions"><button class="btn" data-action="save-matrix">احفظي الخطة</button><button class="btn ghost" data-action="print-matrix">طباعة / حفظ PDF</button></div><div data-matrix-message hidden class="success-message" style="margin-top:14px"></div></div>`;
    };
    renderMatrix();
  };

  wizardTool = function (kind) {
    const learning = kind === 'learning'; const total = learning ? 5 : 6; let current = 1; const key = learning ? 'learning-plan' : 'mission-plan'; const state = window.KhamsTools.load(key, {});
    const stages = learning ? ['المحاولة الأولى','المحاولة الثانية','المحاولة الثالثة','المحاولة الرابعة','المحاولة الخامسة'] : ['اكتشفي نفسك','اكتشفي دوائر تأثيرك','اكتشفي رسالتك','اختاري مشروعك','خططي','ابدئي'];
    const groups = learning ? [[['ما المهارة أو العلم الذي تريدين تعلمه؟','skill'],['ما هدفك منه؟','goal']],[['ماذا تعرفين مسبقًا؟','known'],['هل لديك خبرة سابقة؟','experience'],['ما الذي تحتاجين إلى تعلمه؟','needs']],[['مصادر التعلم التي ستستخدمينها','resources']],[['ما التطبيق العملي الذي ستنفذينه؟','practice'],['ما أول خطوة؟','firstStep']],[['ماذا تعلمتِ؟','learned'],['ما الذي أتقنتِه؟','mastered'],['ما الصعوبة التي واجهتك؟','difficulty'],['ما الخطوة التالية؟','next'],['الوقت اليومي','dailyTime'],['تاريخ المراجعة','reviewDate']]] : [[['المهارات والقدرات والاهتمامات التي أملكها','skills']],[['من أستطيع أن أنفع أو أساند؟','circles']],[['ما المجال أو القضية التي أريد أن أترك فيها أثرًا؟','mission']],[['فكرة المشروع','project'],['الغرض منه','purpose'],['تصنيف المشروع','category']],[['الأهداف','goals'],['المراحل','stages'],['الموارد والمتطلبات','resources'],['الخط الزمني','timeline']],[['ما أول إجراء عملي خلال 24 ساعة؟','firstAction']]];
    open(learning ? 'خمس محاولات بلا خوف' : 'مشروع عمري', learning ? 'كم مرة رغبتِ في تعلم شيء جديد، لكنك لم تعرفي من أين تبدئين؟ هذه فرصتك لتبدئي من الصفر، خطوة بخطوة، دون انتظار الكمال.' : 'اكتشفي رسالتك، وابدئي رحلتك.', '<div data-wizard-body></div>');
    const capture = () => content.querySelectorAll('[data-wizard-field]').forEach((field) => { if (field.type === 'checkbox') state[field.dataset.wizardField] = [...content.querySelectorAll(`[data-wizard-field="${field.dataset.wizardField}"]:checked`)].map((x) => x.value); else state[field.dataset.wizardField] = field.value; });
    const render = () => { const fields = groups[current - 1].map(([label, id]) => id === 'resources' && learning ? `<fieldset class="field"><legend>${label}</legend><div class="choice-group">${['كتاب','دورة','دروس مرئية','معلم أو مختص','تطبيق عملي'].map((x) => `<label class="choice"><input type="checkbox" data-wizard-field="resources" value="${x}" ${state.resources?.includes(x) ? 'checked' : ''}> ${x}</label>`).join('')}</div></fieldset>` : id === 'category' ? `<div class="field"><label for="wizard-${id}">${label}</label><select id="wizard-${id}" data-wizard-field="${id}">${['علمي','تربوي','اجتماعي','تقني','خيري'].map((x) => `<option ${state[id] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>` : id === 'reviewDate' ? `<div class="field"><label for="wizard-${id}">${label}</label><input id="wizard-${id}" type="date" data-wizard-field="${id}" value="${esc(state[id] || '')}"></div>` : `<div class="field"><label for="wizard-${id}">${label}</label><textarea id="wizard-${id}" data-wizard-field="${id}">${esc(state[id] || '')}</textarea></div>`).join(''); content.querySelector('[data-wizard-body]').innerHTML = `${window.KhamsTools.wizardMarkup(total,current)}<h3>${stages[current - 1]}</h3><div class="wizard-panel">${fields}</div><div class="tool-actions"><button class="btn ghost" data-action="wizard-prev" ${current === 1 ? 'disabled' : ''}>السابق</button>${current < total ? '<button class="btn" data-action="wizard-next">التالي</button>' : '<button class="btn" data-action="wizard-finish">احفظي الخطة</button>'}<button class="btn ghost" data-action="wizard-print">طباعة / حفظ PDF</button></div>`; };
    render();
    handleWizard = (action) => { capture(); if (action === 'wizard-next') current = Math.min(total, current + 1); if (action === 'wizard-prev') current = Math.max(1, current - 1); if (action === 'wizard-finish') { window.KhamsTools.save(key, state); content.querySelector('[data-wizard-body]').insertAdjacentHTML('beforeend', '<div class="success-message" style="margin-top:16px">حُفظت خطتك على هذا الجهاز. خمس محاولات قد تفتح لك بابًا لم تتخيلي أنك تستطيعين الوصول إليه. ابدئي، فكل متقن كان يومًا مبتدئًا.</div>'); return; } if (action === 'wizard-print') { window.KhamsTools.printBlock(learning ? 'خمس محاولات بلا خوف' : 'مشروع عمري', content.querySelector('[data-wizard-body]').innerHTML); return; } render(); };
  };

  content.addEventListener('change', (event) => {
    const prop = event.target.dataset.matrixProp;
    if (prop) { const task = matrixState.tasks.find((item) => String(item.id) === String(event.target.dataset.id)); if (task) { task[prop] = event.target.checked; renderMatrix(); } }
  });
})();
