'use strict';
const E = window.HeatSetu;
const $ = (id) => document.getElementById(id);

const I18N = {
  en: {
    h1: 'How long can you safely work in this heat?',
    sub: "Weather apps show temperature. HeatSetu answers the worker's question: work how many minutes, rest how many, drink how much — hour by hour.",
    scenario: '1 · Pick a shift', synthetic: 'Demo shifts use synthetic hourly temperature/humidity — labelled, not a live forecast. Adjust the peak below to match your day.',
    tempAdj: 'Peak temperature adjustment', rhAdj: 'Humidity adjustment', workload: 'Workload',
    accl: 'Used to this heat (working outdoors 1+ weeks)', plan: '2 · Your hour-by-hour plan',
    csv: 'Download plan (CSV)', ready: '3 · Heat-readiness checklist',
    crew: '4 · For NGOs & contractors: crew planner', workers: 'Workers on this shift',
    crewNote: 'Shade seats assume rest is staggered evenly across the peak hour. Water is drinking water only — add extra for washing/cooling.',
    work: 'work', rest: 'rest', drink: 'drink', feels: 'feels like',
    peak: 'Peak feels-like', totalWork: 'Safe work time', totalRest: 'Rest needed', water: 'Drinking water',
    shadeSeats: 'Shade seats (peak hour)', crewWater: 'Crew drinking water', crewRest: 'Total crew rest',
    stop: '⛔ Stop-work hour in this shift — feels-like heat reaches extreme danger. Move work to cooler hours.',
    warn: '⚠️ Danger-band heat in this shift. Follow the rest minutes below — skipping rest is how heatstroke happens.',
    toggle: 'हिंदी',
  },
  hi: {
    h1: 'इस गर्मी में कितनी देर काम करना सुरक्षित है?',
    sub: 'मौसम ऐप सिर्फ तापमान बताता है। HeatSetu कामगार के सवाल का जवाब देता है: कितने मिनट काम, कितने मिनट आराम, कितना पानी — हर घंटे।',
    scenario: '1 · अपनी शिफ्ट चुनें', synthetic: 'डेमो शिफ्ट में कृत्रिम (synthetic) तापमान/नमी है — यह लाइव पूर्वानुमान नहीं है। अपने दिन के हिसाब से नीचे बदलाव करें।',
    tempAdj: 'तापमान में बदलाव', rhAdj: 'नमी में बदलाव', workload: 'काम का बोझ',
    accl: 'इस गर्मी की आदत है (1+ हफ्ते से बाहर काम)', plan: '2 · हर घंटे की योजना',
    csv: 'योजना डाउनलोड करें (CSV)', ready: '3 · गर्मी-तैयारी सूची',
    crew: '4 · NGO व ठेकेदारों के लिए: टीम योजना', workers: 'इस शिफ्ट में कामगार',
    crewNote: 'छाँव की जगहें सबसे गर्म घंटे में बारी-बारी आराम मानकर हैं। पानी सिर्फ पीने का है — धोने/ठंडक के लिए अलग रखें।',
    work: 'काम', rest: 'आराम', drink: 'पानी पिएँ', feels: 'महसूस होता है',
    peak: 'सबसे ज़्यादा महसूस तापमान', totalWork: 'सुरक्षित काम का समय', totalRest: 'ज़रूरी आराम', water: 'पीने का पानी',
    shadeSeats: 'छाँव की जगहें (सबसे गर्म घंटा)', crewWater: 'टीम का पीने का पानी', crewRest: 'टीम का कुल आराम',
    stop: '⛔ इस शिफ्ट में काम रोकने वाला घंटा है — महसूस तापमान अत्यधिक खतरे में है। काम ठंडे घंटों में करें।',
    warn: '⚠️ इस शिफ्ट में खतरे वाली गर्मी है। नीचे दिए आराम के मिनट ज़रूर लें — आराम छोड़ना ही लू लगने की वजह है।',
    toggle: 'English',
  },
};

let lang = 'en';
let scenarioKey = 'rider';
let workload = E.SCENARIOS[scenarioKey].workload;
let currentPlan = null;

const t = () => I18N[lang];
const fmtHour = (h) => `${String(h).padStart(2, '0')}:00`;
const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ''}`.trim() : `${m}m`);

function buildChips() {
  $('scenarioChips').innerHTML = Object.entries(E.SCENARIOS).map(([k, s]) =>
    `<button type="button" data-k="${k}" class="${k === scenarioKey ? 'on' : ''}">${s.label}</button>`).join('');
  $('scenarioChips').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    scenarioKey = b.dataset.k;
    workload = E.SCENARIOS[scenarioKey].workload;
    buildChips(); syncWorkload(); render();
  }));
}

function syncWorkload() {
  $('workloadSeg').querySelectorAll('button').forEach((b) =>
    b.classList.toggle('on', b.dataset.w === workload));
}

function buildChecklist() {
  $('checklist').innerHTML = E.CHECKLIST.map((c) =>
    `<label><input type="checkbox" value="${c.id}"> ${c.label}</label>`).join('');
  $('checklist').querySelectorAll('input').forEach((i) => i.addEventListener('change', renderReadiness));
}

function renderReadiness() {
  const checked = [...$('checklist').querySelectorAll('input:checked')].map((i) => i.value);
  const r = E.readiness(checked);
  $('readyPct').textContent = `${r.percent}%`;
  $('readyBar').style.width = `${r.percent}%`;
  $('missing').innerHTML = r.missing.map((m) => `<li><strong>${m.label}:</strong> ${m.action}</li>`).join('');
}

function render() {
  const dT = Number($('tempAdj').value);
  const dR = Number($('rhAdj').value);
  $('tempAdjOut').textContent = `${dT >= 0 ? '+' : ''}${dT}°C`;
  $('rhAdjOut').textContent = `${dR >= 0 ? '+' : ''}${dR}%`;
  const profile = E.SCENARIOS[scenarioKey].hours.map((p) => ({
    h: p.h,
    tempC: Math.min(55, Math.max(0, p.tempC + dT)),
    rh: Math.min(100, Math.max(0, p.rh + dR)),
  }));
  currentPlan = E.planShift({ profile, workload, acclimatised: $('acclimatised').checked });
  const { rows, totals } = currentPlan;
  const peakBand = E.BANDS.find((b) => b.id === totals.peakBand);

  $('stats').innerHTML = `
    <div class="stat"><b style="color:${peakBand.color}">${totals.peakHeatIndexC}°C</b><span>${t().peak} · ${lang === 'hi' ? peakBand.hi : peakBand.label}</span></div>
    <div class="stat"><b>${fmtMin(totals.workMin)}</b><span>${t().totalWork}</span></div>
    <div class="stat"><b>${fmtMin(totals.restMin)}</b><span>${t().totalRest}</span></div>
    <div class="stat"><b>${totals.waterLitres} L</b><span>${t().water}</span></div>`;

  $('alert').innerHTML = totals.stopHours > 0
    ? `<div class="stop">${t().stop}</div>`
    : (totals.peakBand === 'danger' ? `<div class="warn">${t().warn}</div>` : '');

  $('hours').innerHTML = rows.map((r) => {
    const band = E.BANDS.find((b) => b.id === r.band);
    const pct = Math.min(100, Math.max(4, ((r.heatIndexC - 20) / 40) * 100));
    return `<div class="hour">
      <div class="t">${fmtHour(r.hour)}</div>
      <div><div class="meta">${r.tempC}°C · ${r.rh}% RH · ${t().feels} <strong>${r.heatIndexC}°C</strong> · ${lang === 'hi' ? band.hi : band.label}</div>
      <div class="bar-wrap"><div class="bar-fill" style="width:${pct}%;background:${band.color}"></div></div></div>
      <div class="plan"><b>${r.workMin}m</b> ${t().work} · <b>${r.restMin}m</b> ${t().rest}<br>${t().drink} <b>${r.waterMl} ml</b></div>
    </div>`;
  }).join('');

  renderCrew();
}

function renderCrew() {
  if (!currentPlan) return;
  const workers = Math.min(500, Math.max(1, Math.floor(Number($('workers').value) || 1)));
  const crew = E.crewPlan(currentPlan, workers);
  $('crewStats').innerHTML = `
    <div class="stat"><b>${crew.waterLitres} L</b><span>${t().crewWater} (${workers})</span></div>
    <div class="stat"><b>${crew.shadeSeats}</b><span>${t().shadeSeats}</span></div>
    <div class="stat"><b>${fmtMin(crew.totalRestMin)}</b><span>${t().crewRest}</span></div>`;
}

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (t()[key]) el.textContent = t()[key];
  });
  $('langToggle').textContent = t().toggle;
  document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
  render();
}

$('langToggle').addEventListener('click', () => { lang = lang === 'en' ? 'hi' : 'en'; applyLang(); });
$('tempAdj').addEventListener('input', render);
$('rhAdj').addEventListener('input', render);
$('acclimatised').addEventListener('change', render);
$('workers').addEventListener('input', renderCrew);
$('workloadSeg').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
  workload = b.dataset.w; syncWorkload(); render();
}));
$('csvBtn').addEventListener('click', () => {
  const blob = new Blob([E.planCsv(currentPlan)], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `heatsetu-${scenarioKey}-plan.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

buildChips();
buildChecklist();
syncWorkload();
render();
renderReadiness();
