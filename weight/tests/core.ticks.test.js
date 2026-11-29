const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const T = (lo, hi, kind) => { const t = C.niceTicks(lo, hi, kind); return [t.step, t.minor]; };

test('percent ticks follow the Project3 examples', () => {
  assert.deepEqual(T(12, 31, 'pct'), [2.5, 0.5]);
  assert.deepEqual(T(18, 24, 'pct'), [1, 0.2]);
  assert.deepEqual(T(0, 120, 'pct'), [20, 5]);
});

test('kg ticks get finer as the visible range narrows', () => {
  assert.deepEqual(T(87.8, 88.6, 'kg'), [0.1, 0.02]);
  assert.deepEqual(T(76, 86.6, 'kg'), [2, 0.5]);
  assert.deepEqual(T(77, 79.5, 'kg'), [0.5, 0.1]);
  assert.deepEqual(T(70, 120, 'kg'), [10, 2]);
});

test('niceTicks lists major and minor values inside the range', () => {
  const t = C.niceTicks(77.1, 78.9, 'kg');
  assert.equal(t.step, 0.5);
  assert.deepEqual(t.majors, [77.5, 78, 78.5]);
  assert.ok(t.minors.includes(77.2) && t.minors.includes(78.8) && !t.minors.includes(78));
  assert.ok(t.majors.length <= 8);
});

test('fitRange pads 5% and widens a flat range', () => {
  assert.deepEqual(C.fitRange([10, 30]), [9, 31]);
  assert.deepEqual(C.fitRange([5]), [4.5, 5.5]);
  assert.deepEqual(C.fitRange([]), [0, 1]);
});

test('date ticks pick years, quarters, 4 weeks, weeks or days by span', () => {
  const d = C.dn;
  const y = C.dateTicks(d('2020-05-01'), d('2026-11-26'));
  assert.equal(y.unit, 'year');
  assert.deepEqual(y.majors.map(m => m.label), ['2021', '2022', '2023', '2024', '2025', '2026']);
  assert.ok(y.minors.includes(d('2025-04-01')));
  const q = C.dateTicks(d('2025-11-26'), d('2026-11-26'));
  assert.equal(q.unit, 'quarter');
  assert.ok(q.majors.some(m => m.t === d('2026-04-01') && m.label === '26.04'));
  assert.ok(q.minors.includes(d('2026-05-01')));
  const w4 = C.dateTicks(d('2026-08-28'), d('2026-11-26'));
  assert.equal(w4.unit, '4week');
  assert.ok(w4.majors.every(m => C.dow(m.t) === 0));
  assert.ok(w4.minors.every(t => C.dow(t) === 0));
  const wk = C.dateTicks(d('2026-10-29'), d('2026-11-26'));
  assert.equal(wk.unit, 'week');
  assert.ok(wk.majors.some(m => m.t === d('2026-11-22') && m.label === '11.22'));
  assert.equal(wk.minors.length > 20, true);
  const dy = C.dateTicks(d('2026-11-19'), d('2026-11-26'));
  assert.equal(dy.unit, 'day');
  assert.ok(dy.majors.length >= 7);
});

test('week-axis ticks for the GLP-1 chart', () => {
  assert.deepEqual(C.weekTicks(68), { step: 10, minor: 2 });
  assert.deepEqual(C.weekTicks(20), { step: 4, minor: 1 });
  assert.deepEqual(C.weekTicks(9), { step: 1, minor: null });
});
