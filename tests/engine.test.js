'use strict';
const test = require('node:test');
const assert = require('node:assert');
const E = require('../engine.js');

test('heat index: hot humid day exceeds air temperature', () => {
  // 35°C / 65% RH → NWS chart ≈ 47–48°C feels-like
  const hi = E.heatIndexC(35, 65);
  assert.ok(hi > 45 && hi < 50, `got ${hi}`);
});

test('heat index: mild day stays near air temperature', () => {
  const hi = E.heatIndexC(25, 50);
  assert.ok(Math.abs(hi - 25) < 2, `got ${hi}`);
});

test('heat index rises with humidity at fixed temperature', () => {
  assert.ok(E.heatIndexC(38, 60) > E.heatIndexC(38, 30));
});

test('heat index validation', () => {
  assert.throws(() => E.heatIndexC(99, 50), RangeError);
  assert.throws(() => E.heatIndexC(35, 101), RangeError);
});

test('risk band boundaries', () => {
  assert.equal(E.riskBand(26.9).id, 'low');
  assert.equal(E.riskBand(27).id, 'caution');
  assert.equal(E.riskBand(32).id, 'extreme-caution');
  assert.equal(E.riskBand(41).id, 'danger');
  assert.equal(E.riskBand(54).id, 'extreme-danger');
});

test('work/rest: heavier work and worse band mean more rest', () => {
  assert.ok(E.workRest('danger', 'heavy', true).restMin > E.workRest('danger', 'light', true).restMin);
  assert.ok(E.workRest('danger', 'moderate', true).restMin > E.workRest('caution', 'moderate', true).restMin);
  const wr = E.workRest('extreme-caution', 'moderate', true);
  assert.equal(wr.workMin + wr.restMin, 60);
});

test('work/rest: extreme danger stops work; unacclimatised rests more', () => {
  assert.deepEqual(E.workRest('extreme-danger', 'light', true), { workMin: 0, restMin: 60, stopWork: true });
  assert.ok(E.workRest('caution', 'moderate', false).workMin < E.workRest('caution', 'moderate', true).workMin);
});

test('hydration increases with band and workload, capped at 1000ml', () => {
  assert.ok(E.hydrationMl('danger', 'heavy') > E.hydrationMl('low', 'light'));
  assert.ok(E.hydrationMl('danger', 'heavy') <= 1000);
});

test('planShift totals are the sum of rows (vendor scenario)', () => {
  const plan = E.planShift({ profile: E.SCENARIOS.vendor.hours, workload: 'light', acclimatised: true });
  assert.equal(plan.rows.length, 8);
  assert.equal(plan.totals.workMin, plan.rows.reduce((a, r) => a + r.workMin, 0));
  assert.equal(plan.totals.workMin + plan.totals.restMin, 8 * 60);
  assert.ok(plan.totals.waterLitres > 2);
  assert.ok(plan.totals.peakHeatIndexC >= Math.max(...plan.rows.map((r) => r.heatIndexC)));
});

test('planShift: rider humidity pushes peak into danger band', () => {
  const plan = E.planShift({ profile: E.SCENARIOS.rider.hours, workload: 'moderate', acclimatised: true });
  assert.ok(['danger', 'extreme-danger'].includes(plan.totals.peakBand), plan.totals.peakBand);
});

test('planShift validation', () => {
  assert.throws(() => E.planShift({ profile: [], workload: 'light' }), RangeError);
  assert.throws(() => E.planShift({ profile: E.SCENARIOS.vendor.hours, workload: 'extreme' }), RangeError);
});

test('readiness percent and missing actions', () => {
  assert.equal(E.readiness([]).percent, 0);
  assert.equal(E.readiness(E.CHECKLIST.map((c) => c.id)).percent, 100);
  const half = E.readiness(['shade', 'water', 'hat']);
  assert.equal(half.percent, 50);
  assert.equal(half.missing.length, 3);
  assert.ok(half.missing.every((m) => m.action.length > 10));
});

test('crewPlan scales water and shade seats', () => {
  const plan = E.planShift({ profile: E.SCENARIOS.construction.hours, workload: 'heavy', acclimatised: true });
  const crew = E.crewPlan(plan, 20);
  assert.equal(crew.waterLitres, Math.round(plan.totals.waterLitres * 20 * 10) / 10);
  assert.ok(crew.shadeSeats >= 1 && crew.shadeSeats <= 20);
  assert.equal(crew.totalRestMin, plan.totals.restMin * 20);
  assert.throws(() => E.crewPlan(plan, 0), RangeError);
  assert.throws(() => E.crewPlan(plan, 2.5), RangeError);
});

test('planCsv shape and quoting', () => {
  const plan = E.planShift({ profile: [{ h: 12, tempC: 40, rh: 30 }], workload: 'light' });
  const csv = E.planCsv(plan);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 3); // header + 1 row + total
  assert.ok(lines[0].startsWith('hour,temp_c'));
  assert.ok(lines[2].startsWith('total,'));
});
