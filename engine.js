'use strict';
/* HeatSetu engine — pure, deterministic, no network.
   Heat index: Rothfusz regression (NWS). Bands: NWS-style thresholds.
   Work/rest + hydration tables are planning guidance, NOT medical advice.
   All demo weather profiles are SYNTHETIC and labelled as such in the UI. */

const BANDS = [
  { id: 'low', label: 'Low', hi: 'कम', maxC: 27, color: '#2e7d5b' },
  { id: 'caution', label: 'Caution', hi: 'सावधानी', maxC: 32, color: '#d9a441' },
  { id: 'extreme-caution', label: 'Extreme caution', hi: 'बहुत सावधानी', maxC: 41, color: '#e07b39' },
  { id: 'danger', label: 'Danger', hi: 'खतरा', maxC: 54, color: '#c8432b' },
  { id: 'extreme-danger', label: 'Extreme danger — stop work', hi: 'अत्यधिक खतरा — काम रोकें', maxC: Infinity, color: '#7c1d12' },
];

/* Work minutes per clock hour, by band then workload.
   Unacclimatised workers get one step more rest (see workRest). */
const WORK_MIN = {
  low: { light: 60, moderate: 60, heavy: 55 },
  caution: { light: 55, moderate: 50, heavy: 45 },
  'extreme-caution': { light: 45, moderate: 40, heavy: 30 },
  danger: { light: 30, moderate: 25, heavy: 15 },
  'extreme-danger': { light: 0, moderate: 0, heavy: 0 },
};

const HYDRATION_ML = {
  low: { light: 250, moderate: 400, heavy: 500 },
  caution: { light: 400, moderate: 550, heavy: 700 },
  'extreme-caution': { light: 550, moderate: 700, heavy: 850 },
  danger: { light: 700, moderate: 850, heavy: 1000 },
  'extreme-danger': { light: 500, moderate: 500, heavy: 500 },
};

const WORKLOADS = ['light', 'moderate', 'heavy'];

function checkRange(name, v, lo, hi) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) {
    throw new RangeError(`${name} must be between ${lo} and ${hi}, got ${v}`);
  }
}

function heatIndexC(tempC, rh) {
  checkRange('tempC', tempC, -10, 60);
  checkRange('rh', rh, 0, 100);
  const t = tempC * 9 / 5 + 32; // °F
  const r = rh;
  // Steadman simple formula; if the average with T stays below 80°F, use it.
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + r * 0.094);
  let hiF;
  if ((simple + t) / 2 < 80) {
    hiF = simple;
  } else {
    hiF = -42.379 + 2.04901523 * t + 10.14333127 * r - 0.22475541 * t * r
      - 0.00683783 * t * t - 0.05481717 * r * r + 0.00122874 * t * t * r
      + 0.00085282 * t * r * r - 0.00000199 * t * t * r * r;
    if (r < 13 && t >= 80 && t <= 112) {
      hiF -= ((13 - r) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
    } else if (r > 85 && t >= 80 && t <= 87) {
      hiF += ((r - 85) / 10) * ((87 - t) / 5);
    }
  }
  return Math.round(((hiF - 32) * 5 / 9) * 10) / 10;
}

function riskBand(hiC) {
  checkRange('hiC', hiC, -20, 90);
  return BANDS.find((b) => hiC < b.maxC) || BANDS[BANDS.length - 1];
}

function workRest(bandId, workload, acclimatised) {
  if (!WORK_MIN[bandId]) throw new RangeError(`unknown band ${bandId}`);
  if (!WORKLOADS.includes(workload)) throw new RangeError(`unknown workload ${workload}`);
  let work = WORK_MIN[bandId][workload];
  if (!acclimatised && work > 0) work = Math.max(10, work - 10);
  return { workMin: work, restMin: 60 - work, stopWork: work === 0 };
}

function hydrationMl(bandId, workload) {
  if (!HYDRATION_ML[bandId]) throw new RangeError(`unknown band ${bandId}`);
  if (!WORKLOADS.includes(workload)) throw new RangeError(`unknown workload ${workload}`);
  return Math.min(1000, HYDRATION_ML[bandId][workload]);
}

/* Synthetic hourly profiles (temp °C, RH %) — demo data only, NOT a forecast. */
const SCENARIOS = {
  vendor: {
    label: 'Street vendor — May afternoon (synthetic)',
    workload: 'light',
    hours: [
      { h: 10, tempC: 36, rh: 38 }, { h: 11, tempC: 38, rh: 34 },
      { h: 12, tempC: 40, rh: 30 }, { h: 13, tempC: 41, rh: 28 },
      { h: 14, tempC: 42, rh: 27 }, { h: 15, tempC: 41, rh: 29 },
      { h: 16, tempC: 40, rh: 32 }, { h: 17, tempC: 38, rh: 36 },
    ],
  },
  rider: {
    label: 'Delivery rider — humid monsoon-break day (synthetic)',
    workload: 'moderate',
    hours: [
      { h: 11, tempC: 33, rh: 72 }, { h: 12, tempC: 34, rh: 68 },
      { h: 13, tempC: 35, rh: 65 }, { h: 14, tempC: 35, rh: 63 },
      { h: 15, tempC: 34, rh: 66 }, { h: 16, tempC: 33, rh: 70 },
      { h: 17, tempC: 32, rh: 74 }, { h: 18, tempC: 31, rh: 78 },
    ],
  },
  construction: {
    label: 'Construction crew — hot morning (synthetic)',
    workload: 'heavy',
    hours: [
      { h: 7, tempC: 31, rh: 55 }, { h: 8, tempC: 33, rh: 50 },
      { h: 9, tempC: 35, rh: 45 }, { h: 10, tempC: 37, rh: 41 },
      { h: 11, tempC: 38, rh: 38 }, { h: 12, tempC: 39, rh: 36 },
      { h: 13, tempC: 40, rh: 34 }, { h: 14, tempC: 40, rh: 33 },
    ],
  },
};

function planShift({ profile, workload, acclimatised = true }) {
  if (!Array.isArray(profile) || profile.length === 0 || profile.length > 16) {
    throw new RangeError('profile must have 1–16 hourly entries');
  }
  const rows = profile.map((p) => {
    const hiC = heatIndexC(p.tempC, p.rh);
    const band = riskBand(hiC);
    const wr = workRest(band.id, workload, acclimatised);
    return {
      hour: p.h, tempC: p.tempC, rh: p.rh, heatIndexC: hiC,
      band: band.id, bandLabel: band.label,
      workMin: wr.workMin, restMin: wr.restMin, stopWork: wr.stopWork,
      waterMl: hydrationMl(band.id, workload),
    };
  });
  const totals = rows.reduce((a, r) => ({
    workMin: a.workMin + r.workMin,
    restMin: a.restMin + r.restMin,
    waterMl: a.waterMl + r.waterMl,
    stopHours: a.stopHours + (r.stopWork ? 1 : 0),
    peakHeatIndexC: Math.max(a.peakHeatIndexC, r.heatIndexC),
    peakRestMin: Math.max(a.peakRestMin, r.restMin),
  }), { workMin: 0, restMin: 0, waterMl: 0, stopHours: 0, peakHeatIndexC: -Infinity, peakRestMin: 0 });
  totals.waterLitres = Math.round(totals.waterMl / 100) / 10;
  totals.peakBand = riskBand(totals.peakHeatIndexC).id;
  return { rows, totals, workload, acclimatised };
}

const CHECKLIST = [
  { id: 'shade', label: 'Shade to rest in', action: 'Set up a tarp/umbrella or agree a shaded rest spot before the shift.' },
  { id: 'water', label: 'Drinking water carried / refill point', action: 'Carry water and mark the nearest refill point on the route.' },
  { id: 'ors', label: 'ORS / electrolytes available', action: 'Keep ORS sachets with the crew first-aid kit.' },
  { id: 'rest-area', label: 'Rest area where sitting is allowed', action: 'Agree a rest area with the site/vendor association in advance.' },
  { id: 'buddy', label: 'Buddy who checks on you', action: 'Pair up: buddies watch for dizziness, nausea, confusion.' },
  { id: 'hat', label: 'Hat / head cover + loose clothing', action: 'Wide-brim hat or gamchha and loose, light clothing.' },
];

function readiness(checkedIds) {
  const checked = new Set(checkedIds || []);
  const missing = CHECKLIST.filter((c) => !checked.has(c.id));
  return {
    percent: Math.round(((CHECKLIST.length - missing.length) / CHECKLIST.length) * 100),
    missing: missing.map((c) => ({ id: c.id, label: c.label, action: c.action })),
  };
}

function crewPlan(plan, workers) {
  checkRange('workers', workers, 1, 500);
  if (!Number.isInteger(workers)) throw new RangeError('workers must be a whole number');
  const peakRestShare = plan.totals.peakRestMin / 60;
  return {
    workers,
    waterLitres: Math.round(plan.totals.waterLitres * workers * 10) / 10,
    // Seats needed if rest is staggered evenly across the peak hour.
    shadeSeats: Math.ceil(workers * peakRestShare),
    totalRestMin: plan.totals.restMin * workers,
    totalWorkMin: plan.totals.workMin * workers,
  };
}

function csvCell(v) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function planCsv(plan) {
  const head = ['hour', 'temp_c', 'humidity_pct', 'heat_index_c', 'risk_band', 'work_min', 'rest_min', 'water_ml'];
  const lines = [head.join(',')];
  for (const r of plan.rows) {
    lines.push([r.hour, r.tempC, r.rh, r.heatIndexC, r.bandLabel, r.workMin, r.restMin, r.waterMl].map(csvCell).join(','));
  }
  lines.push(['total', '', '', plan.totals.peakHeatIndexC, plan.totals.peakBand,
    plan.totals.workMin, plan.totals.restMin, plan.totals.waterMl].map(csvCell).join(','));
  return lines.join('\n') + '\n';
}

const api = { BANDS, WORKLOADS, SCENARIOS, CHECKLIST, heatIndexC, riskBand, workRest, hydrationMl, planShift, readiness, crewPlan, planCsv };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (typeof window !== 'undefined') window.HeatSetu = api;
