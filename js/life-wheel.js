(function () {
  'use strict';
  const dimensions = ['وقتي وتنظيم يومي','مالي ومواردي','صحتي وعافيتي','تعلمي ونموي','رسالتي وأثري','عبادتي وصلتي بالله','أسرتي وعلاقاتي','راحتي ونفسي'];
  const dimensionEn = ['Time and daily organization','Money and resources','Health and wellness','Learning and growth','Mission and impact','Worship and connection with God','Family and relationships','Rest and inner self'];
  const colors = ['#D74A83','#F8B553','#9AB8ED','#C9CE67','#DA6F43','#6D3A52','#E9ACC8','#BFD1F4'];
  const saved = (() => { try { return JSON.parse(localStorage.getItem('khams-life-wheel')) || {}; } catch (_) { return {}; } })();
  const ratings = dimensions.map((_, i) => Number(saved.ratings?.[i]) || 5);
  const canvas = document.getElementById('lifeWheelCanvas');
  const form = document.getElementById('wheelForm');
  const summary = document.getElementById('wheelSummary');
  const improvementForm = document.getElementById('improvementForm');
  const improvementFields = document.getElementById('improvementFields');
  if (!canvas || !form) return;
  const isEnglish = () => document.documentElement.lang === 'en';
  const labelFor = (index) => isEnglish() ? dimensionEn[index] : dimensions[index];
  dimensions.forEach((dimension, i) => {
    const row = document.createElement('div');
    row.className = 'range-row';
    row.innerHTML = `<label for="wheel-${i}" data-wheel-label="${i}">${labelFor(i)}</label><span class="range-value" data-value="${i}">${ratings[i]}</span><input id="wheel-${i}" type="range" min="1" max="10" value="${ratings[i]}" data-rating="${i}" aria-label="${labelFor(i)}">`;
    form.appendChild(row);
  });
  const ctx = canvas.getContext('2d');
  function draw() {
    const size = canvas.width; const center = size / 2; const radius = 225; const step = (Math.PI * 2) / dimensions.length;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#FAF5DF'; ctx.fillRect(0, 0, size, size);
    ctx.save(); ctx.translate(center, center);
    for (let ring = 1; ring <= 10; ring++) {
      ctx.beginPath();
      for (let i = 0; i < dimensions.length; i++) { const a = -Math.PI/2 + i * step; const x = Math.cos(a) * radius * ring / 10; const y = Math.sin(a) * radius * ring / 10; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.strokeStyle = ring % 5 === 0 ? 'rgba(109,58,82,.24)' : 'rgba(109,58,82,.1)'; ctx.stroke();
    }
    for (let i = 0; i < dimensions.length; i++) { const a = -Math.PI/2 + i * step; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a)*radius, Math.sin(a)*radius); ctx.strokeStyle = 'rgba(109,58,82,.18)'; ctx.stroke(); }
    ctx.beginPath(); ratings.forEach((value, i) => { const a = -Math.PI/2 + i * step; const x = Math.cos(a) * radius * value / 10; const y = Math.sin(a) * radius * value / 10; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = 'rgba(215,74,131,.34)'; ctx.fill(); ctx.strokeStyle = '#D74A83'; ctx.lineWidth = 4; ctx.stroke();
    ratings.forEach((value, i) => { const a = -Math.PI/2 + i * step; const x = Math.cos(a) * radius * value / 10; const y = Math.sin(a) * radius * value / 10; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI*2); ctx.fillStyle = colors[i]; ctx.fill(); });
    ctx.font = '700 17px Tajawal, Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; dimensions.forEach((_, i) => { const a = -Math.PI/2 + i * step; const x = Math.cos(a) * (radius + 43); const y = Math.sin(a) * (radius + 43); ctx.fillStyle = '#6D3A52'; ctx.fillText(labelFor(i), x, y); });
    ctx.restore();
    const highest = ratings.indexOf(Math.max(...ratings)); const lowest = ratings.indexOf(Math.min(...ratings));
    const highText = isEnglish() ? 'Highest attention' : 'أعلى اهتمام'; const lowText = isEnglish() ? 'Needs attention' : 'يحتاج عناية'; const extraText = isEnglish() ? 'Area worth additional attention' : 'مساحة تستحق اهتمامًا إضافيًا'; const balanced = isEnglish() ? 'Your distribution is balanced today. Keep going gently.' : 'توزيعك متوازن اليوم. استمري بلطف.';
    summary.innerHTML = `<div class="stats"><div class="stat"><strong>${labelFor(highest)}</strong>${highText}: ${ratings[highest]} / 10</div><div class="stat"><strong>${labelFor(lowest)}</strong>${lowText}: ${ratings[lowest]} / 10</div></div><div class="attention-list">${dimensions.map((_, i) => ratings[i] <= 5 ? `<div class="attention-item">${labelFor(i)}: ${extraText} (${ratings[i]} / 10)</div>` : '').join('') || `<div class="success-message">${balanced}</div>`}</div>`;
    updateImprovementFields();
  }
  function updateImprovementFields() {
    const selected = [...improvementFields.querySelectorAll('input[type=checkbox]:checked')].map((x) => x.value);
    const oldValues = Object.fromEntries([...improvementFields.querySelectorAll('[data-plan]')].map((el) => [el.dataset.plan, el.value]));
    const change = isEnglish() ? 'What do I want to change?' : 'ماذا أريد أن أغير؟'; const first = isEnglish() ? 'What is my first step?' : 'ما أول خطوة؟'; const begin = isEnglish() ? 'When do I begin?' : 'متى أبدأ؟';
    improvementFields.innerHTML = `<div class="choice-group">${dimensions.map((d, i) => `<label class="choice"><input type="checkbox" value="${d}" ${selected.includes(d) ? 'checked' : ''}> ${labelFor(i)}</label>`).join('')}</div><div id="selectedPlans" class="row-list">${selected.map((d) => { const i = dimensions.indexOf(d); return `<div class="tool-surface"><h3>${labelFor(i)}</h3><div class="field"><label>${change}</label><textarea data-plan="${d}-change">${oldValues[`${d}-change`] || ''}</textarea></div><div class="field"><label>${first}</label><textarea data-plan="${d}-first">${oldValues[`${d}-first`] || ''}</textarea></div><div class="field"><label>${begin}</label><input type="date" data-plan="${d}-date" value="${oldValues[`${d}-date`] || ''}"></div></div>`; }).join('')}</div>`;
  }
  form.addEventListener('input', (event) => { const i = Number(event.target.dataset.rating); ratings[i] = Number(event.target.value); document.querySelector(`[data-value="${i}"]`).textContent = ratings[i]; draw(); localStorage.setItem('khams-life-wheel', JSON.stringify({ ratings })); });
  improvementFields.addEventListener('change', updateImprovementFields);
  document.getElementById('downloadWheel').addEventListener('click', () => { const link = document.createElement('a'); link.download = 'khams-life-wheel.png'; link.href = canvas.toDataURL('image/png'); link.click(); });
  document.getElementById('printWheel').addEventListener('click', () => window.print());
  document.getElementById('printPlan').addEventListener('click', () => window.print());
  improvementForm.addEventListener('submit', (event) => { event.preventDefault(); const data = Object.fromEntries([...improvementFields.querySelectorAll('[data-plan]')].map((el) => [el.dataset.plan, el.value])); localStorage.setItem('khams-improvement-plan', JSON.stringify(data)); const message = document.getElementById('planMessage'); message.hidden = false; message.textContent = 'حُفظت خطة التحسين على هذا الجهاز. ابدئي بالخطوة الأقرب إليك.'; });
  document.addEventListener('khams-language-change', () => {
    dimensions.forEach((dimension, i) => { const label = document.querySelector(`[data-wheel-label="${i}"]`); if (label) label.textContent = labelFor(i); });
    draw();
  });
  draw();
})();
