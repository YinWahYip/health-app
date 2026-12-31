import test from 'node:test';
import assert from 'node:assert/strict';
import { activeDatesByTrack, bandShape, monthGrid, shiftMonth } from './activityCalendar.js';

test('month grid starts on Sunday and pads with neighbouring months', () => {
  const weeks = monthGrid('2026-12-30');
  assert.equal(weeks[0][0].date, '2026-11-29');
  assert.equal(weeks[0][0].inMonth, false);
  assert.equal(weeks[0][2].date, '2026-12-01');
  assert.equal(weeks.at(-1).at(-1).date, '2027-01-02');
  assert.ok(weeks.every((w) => w.length === 7));
});

test('bands join consecutive days but break at week rows and gaps', () => {
  const active = new Set(['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-09']);
  // Dec 5 is a Saturday (column 6), Dec 6 a Sunday (column 0).
  assert.deepEqual(bandShape(active, '2026-12-05', 6), { joinLeft: false, joinRight: false });
  assert.deepEqual(bandShape(active, '2026-12-06', 0), { joinLeft: false, joinRight: true });
  assert.deepEqual(bandShape(active, '2026-12-07', 1), { joinLeft: true, joinRight: false });
  assert.equal(bandShape(active, '2026-12-08', 2), null);
});

test('activity tracks pick up walking and workout days', () => {
  const sets = activeDatesByTrack([
    { log_date: '2026-12-01T00:00:00.000Z', minutes_walked: 20 },
    { log_date: '2026-12-02', worked_out: true },
    { log_date: '2026-12-03', minutes_walked: 0, steps: 0 },
  ]);
  assert.deepEqual([...sets.walk], ['2026-12-01']);
  assert.deepEqual([...sets.workout], ['2026-12-02']);
  assert.deepEqual([...sets.logged], ['2026-12-01', '2026-12-02', '2026-12-03']);
});

test('month shifting crosses years', () => {
  assert.equal(shiftMonth('2026-12-30', 1), '2027-01-01');
  assert.equal(shiftMonth('2026-01-31', -1), '2025-12-01');
});
