import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

function mockElement() {
  return {
    events: new Map(),
    children: [],
    value: '',
    checked: false,
    files: [],
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; },
    addEventListener(event, handler) { this.events.set(event, handler); },
  };
}

test('dashboard renders the demo and handles filters, uploads, and reset', async (context) => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const elements = new Map([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, mockElement()]));
  const get = (id) => elements.get(id);
  const readFixture = (file) => readFile(new URL(`../data/${file}`, import.meta.url), 'utf8');
  const originalFetch = globalThis.fetch;
  globalThis.document = { getElementById: get, createElement: mockElement };
  globalThis.fetch = async (url) => ({ ok: true, text: () => readFile(url, 'utf8') });
  context.after(() => {
    delete globalThis.document;
    globalThis.fetch = originalFetch;
  });

  async function waitForResults() {
    for (let attempt = 0; get('analyze').disabled && attempt < 100; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
    assert.equal(get('analyze').disabled, false, 'analysis completes');
  }

  function submit(demandText) {
    get('demand-file').files = [{ text: async () => demandText }];
    get('inventory-file').files = [{ text: () => readFixture('inventory.csv') }];
    get('upload').events.get('submit')({ preventDefault() {} });
    return waitForResults();
  }

  await import('../dashboard.mjs');
  await waitForResults();
  assert.deepEqual(['total', 'shortages', 'covered', 'unknown'].map((id) => get(id).textContent), [6, 2, 3, 1]);
  assert.deepEqual(get('rows').children.map(({ children: cells }) => [
    cells[0].textContent, cells[1].children[0].textContent, ...cells.slice(2).map((cell) => cell.textContent),
  ]), [
    ['brake', 'Shortage', '2 ea', '0 ea', 'Dec 4, 2026', '2 ea', '0%'],
    ['wheel', 'Shortage', '13 ea', '10 ea', 'Dec 6, 2026', '3 ea', '76.92%'],
    ['bell', 'Inventory unknown', '2 ea', '—', '—', '—', '—'],
    ['chain', 'Covered', '3 ea', '4 ea', '—', '0 ea', '100%'],
    ['frame', 'Covered', '3 ea', '5 ea', '—', '0 ea', '100%'],
    ['seat', 'Covered', '2 ea', '2 ea', '—', '0 ea', '100%'],
  ]);

  get('status-filter').value = 'inventory unknown';
  get('status-filter').events.get('change')();
  assert.equal(get('rows').children.length, 1);
  assert.equal(get('rows').children[0].children[0].textContent, 'bell');

  get('status-filter').value = '';
  get('overdue').checked = true;
  get('overdue').events.get('change')();
  assert.equal(get('rows').children.length, 1);
  assert.equal(get('rows').children[0].children[0].children[0].textContent, 'Overdue demand');

  get('search').value = 'nonexistent';
  get('search').events.get('input')();
  assert.equal(get('table').hidden, true);
  assert.match(get('empty').textContent, /No materials match/);

  await submit('invalid');
  assert.equal(get('error').hidden, false);
  assert.match(get('error').textContent, /demand.csv/);
  assert.equal(get('total').textContent, '—');
  assert.equal(get('rows').children.length, 0);

  await get('load-demo').events.get('click')();
  assert.equal(get('total').textContent, 6);
  assert.equal(get('error').hidden, true);

  await submit(await readFixture('demand.csv'));
  assert.equal(get('source').textContent, 'Uploaded CSVs');
  assert.equal(get('rows').children.length, 6);
});
