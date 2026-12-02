import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { reviewShortages } from '../shortage.mjs';

const demand = readFileSync(new URL('../data/demand.csv', import.meta.url), 'utf8');
const inventory = readFileSync(new URL('../data/inventory.csv', import.meta.url), 'utf8');

test('bicycle review matches the hand-calculated baseline', () => {
  assert.equal(demand.trim().split('\n').length - 1, 10);
  const { snapshotDate, rows } = reviewShortages(demand, inventory);
  assert.equal(snapshotDate, '2026-12-02');
  assert.deepEqual(rows.map(({ materialId }) => materialId), ['brake', 'wheel', 'bell', 'chain', 'frame', 'seat']);
  assert.deepEqual(rows.map((row) => [
    row.materialId, row.totalDemand, row.availableStock, row.hasOverdueDemand,
    row.firstShortageDate, row.shortageQuantity, row.fulfillmentRate, row.status,
  ]), [
    ['brake', 2, 0, false, '2026-12-04', 2, 0, 'shortage'],
    ['wheel', 13, 10, false, '2026-12-06', 3, 10 / 13, 'shortage'],
    ['bell', 2, null, false, null, null, null, 'inventory unknown'],
    ['chain', 3, 4, false, null, 0, 1, 'covered'],
    ['frame', 3, 5, true, null, 0, 1, 'covered'],
    ['seat', 2, 2, false, null, 0, 1, 'covered'],
  ]);
});

test('quoted CSV and decimal quantities preserve exact coverage', () => {
  const csv = demand.replace('001,frame,2026-12-01,2', '"001","frame",2026-12-01,0.1')
    .replace('002,frame,2026-12-02,1', '002,frame,2026-12-02,0.2')
    .replaceAll('\n', '\r\n');
  const { rows } = reviewShortages(csv, inventory.replace('frame,2026-12-02,5', 'frame,2026-12-02,0.3'));
  assert.deepEqual(rows.find((row) => row.materialId === 'frame'), {
    materialId: 'frame', unit: 'ea', totalDemand: 0.3, hasOverdueDemand: true,
    availableStock: 0.3, firstShortageDate: null, shortageQuantity: 0,
    fulfillmentRate: 1, status: 'covered',
  });
});

const demandHeader = 'lineId,materialId,dueDate,quantity,unit,cutoffDate';
const inventoryHeader = 'materialId,snapshotDate,availableQuantity,unit';
const singleDemand = `${demandHeader}\n001,frame,2026-12-02,3,ea,2026-12-02`;

for (const available of [3, 5]) {
  test(`sufficient stock of ${available} covers all demand`, () => {
    const stock = `${inventoryHeader}\nframe,2026-12-02,${available},ea`;
    assert.deepEqual(reviewShortages(singleDemand, stock).rows, [{
      materialId: 'frame', unit: 'ea', totalDemand: 3, hasOverdueDemand: false,
      availableStock: available, firstShortageDate: null, shortageQuantity: 0,
      fulfillmentRate: 1, status: 'covered',
    }]);
  });
}

test('missing inventory leaves coverage unknown', () => {
  const stock = `${inventoryHeader}\nwheel,2026-12-02,5,ea`;
  assert.deepEqual(reviewShortages(singleDemand, stock).rows, [{
    materialId: 'frame', unit: 'ea', totalDemand: 3, hasOverdueDemand: false,
    availableStock: null, firstShortageDate: null, shortageQuantity: null,
    fulfillmentRate: null, status: 'inventory unknown',
  }]);
});

test('zero in-horizon demand produces an empty review', () => {
  const futureDemand = singleDemand.replace('2026-12-02,3', '2026-12-09,3');
  assert.deepEqual(reviewShortages(futureDemand, inventory), {
    snapshotDate: '2026-12-02', rows: [],
  });
});

test('prior overdue demand can cause a shortage on the snapshot date', () => {
  const overdue = singleDemand.replace('2026-12-02,3', '2026-11-30,3');
  const stock = `${inventoryHeader}\nframe,2026-12-02,2,ea`;
  assert.deepEqual(reviewShortages(overdue, stock).rows, [{
    materialId: 'frame', unit: 'ea', totalDemand: 3, hasOverdueDemand: true,
    availableStock: 2, firstShortageDate: '2026-12-02', shortageQuantity: 1,
    fulfillmentRate: 2 / 3, status: 'shortage',
  }]);
});

const invalidInputs = [
  ['invalid quoting', demand.replace('001,', '"001,'), inventory, /demand\.csv, row 2, CSV/],
  ['missing header', demand.replace('lineId,', 'id,'), inventory, /row 1, lineId/],
  ['blank key', demand.replace('001,', ','), inventory, /row 2, lineId/],
  ['duplicate key', demand.replace('002,', ' 001 ,'), inventory, /row 3, lineId/],
  ['duplicate stock material', demand, inventory.replace(/^wheel,/m, 'frame,'), /inventory\.csv, row 3, materialId/],
  ['invalid calendar date', demand.replace('2026-12-01', '2026-02-30'), inventory, /row 2, dueDate/],
  ['inconsistent cutoff', demand.replace('ea,2026-12-02', 'ea,2026-12-03'), inventory, /row 3, cutoffDate/],
  ['mismatched cutoff', demand, inventory.replaceAll('2026-12-02', '2026-12-01'), /must match inventory snapshot/],
  ['invalid demand outside horizon', demand.replace('2026-12-09,8', '2026-12-09,NaN'), inventory, /row 11, quantity/],
  ['zero demand', demand.replace('2026-12-01,2', '2026-12-01,0'), inventory, /row 2, quantity/],
  ['negative demand', demand.replace('2026-12-01,2', '2026-12-01,-2'), inventory, /row 2, quantity/],
  ['blank demand quantity', demand.replace('2026-12-01,2', '2026-12-01,'), inventory, /row 2, quantity/],
  ['nonnumeric demand quantity', demand.replace('2026-12-01,2', '2026-12-01,two'), inventory, /row 2, quantity/],
  ['negative inventory', demand, inventory.replace(',5,ea', ',-5,ea'), /row 2, availableQuantity/],
  ['infinite inventory', demand, inventory.replace(',5,ea', ',Infinity,ea'), /row 2, availableQuantity/],
  ['unit mismatch', demand.replace(',ea,2026', ',kg,2026'), inventory, /row 2, unit/],
];

for (const [name, demandCsv, inventoryCsv, error] of invalidInputs) {
  test(`rejects ${name}`, () => {
    assert.throws(() => reviewShortages(demandCsv, inventoryCsv), error);
  });
}
