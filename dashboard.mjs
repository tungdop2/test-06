import { reviewShortages } from './shortage.mjs';

const byId = (id) => document.getElementById(id);
const search = byId('search');
const status = byId('status-filter');
const overdue = byId('overdue');
const table = byId('table');
const empty = byId('empty');
const error = byId('error');
const source = byId('source');
const upload = byId('upload');
const analyze = byId('analyze');
const loadDemo = byId('load-demo');
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
const quantityFormat = new Intl.NumberFormat('en', { maximumSignificantDigits: 12 });
const percentFormat = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 2 });
const statusLabels = {
  shortage: ['Shortage', 'shortage'],
  covered: ['Covered', 'covered'],
  'inventory unknown': ['Inventory unknown', 'unknown'],
};
let review = null;

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function formatQuantity(value, unit) {
  return value === null ? '—' : `${quantityFormat.format(value)} ${unit}`;
}

function materialRow(item) {
  const row = document.createElement('tr');
  const material = element('th', item.materialId);
  material.scope = 'row';
  if (item.hasOverdueDemand) material.append(element('span', 'Overdue demand', 'overdue-note'));
  const [label, style] = statusLabels[item.status];
  const statusCell = document.createElement('td');
  statusCell.append(element('span', label, `badge ${style}`));
  row.append(
    material, statusCell,
    element('td', formatQuantity(item.totalDemand, item.unit)),
    element('td', formatQuantity(item.availableStock, item.unit)),
    element('td', item.firstShortageDate ? dateFormat.format(new Date(item.firstShortageDate)) : '—'),
    element('td', formatQuantity(item.shortageQuantity, item.unit)),
    element('td', item.fulfillmentRate === null ? '—' : percentFormat.format(item.fulfillmentRate)),
  );
  return row;
}

function renderRows(message) {
  const query = search.value.trim().toLowerCase();
  const rows = review?.rows.filter((item) =>
    item.materialId.toLowerCase().includes(query)
    && (!status.value || item.status === status.value)
    && (!overdue.checked || item.hasOverdueDemand)) ?? [];
  byId('rows').replaceChildren(...rows.map(materialRow));
  byId('row-count').textContent = review ? `Showing ${rows.length} of ${review.rows.length} materials` : '';
  table.hidden = rows.length === 0;
  empty.hidden = rows.length > 0;
  empty.textContent = message ?? (review?.rows.length
    ? 'No materials match the selected filters.'
    : 'No material demand falls in this planning window.');
}

function renderReview(next, label, message) {
  review = next;
  byId('total').textContent = review?.rows.length ?? '—';
  for (const [id, value] of [['shortages', 'shortage'], ['covered', 'covered'], ['unknown', 'inventory unknown']]) {
    byId(id).textContent = review?.rows.filter((item) => item.status === value).length ?? '—';
  }
  byId('period').textContent = review
    ? dateFormat.formatRange(new Date(review.snapshotDate), new Date(Date.parse(review.snapshotDate) + 6 * 86_400_000))
    : '—';
  source.hidden = !label;
  source.textContent = label ?? '';
  for (const input of [search, status, overdue]) input.disabled = !review;
  search.value = '';
  status.value = '';
  overdue.checked = false;
  renderRows(message);
}

async function run(readInputs, label) {
  analyze.disabled = true;
  loadDemo.disabled = true;
  error.hidden = true;
  renderReview(null, null, 'Analyzing material demand…');
  try {
    const [demand, inventory] = await readInputs();
    renderReview(reviewShortages(demand, inventory), label);
  } catch (problem) {
    error.textContent = problem.message;
    error.hidden = false;
    renderReview(null, null, 'Resolve the input error to see results.');
  } finally {
    analyze.disabled = false;
    loadDemo.disabled = false;
  }
}

async function readDemoFile(file) {
  const response = await fetch(new URL(`./data/${file}`, import.meta.url));
  if (!response.ok) throw new Error(`Could not load the demo file ${file}. Try again or upload a simulated CSV.`);
  return response.text();
}

function showDemo() {
  return run(() => Promise.all(['demand.csv', 'inventory.csv'].map(readDemoFile)), 'Bicycle demo');
}

upload.addEventListener('submit', (event) => {
  event.preventDefault();
  const [demand, inventory] = ['demand-file', 'inventory-file'].map((id) => byId(id).files[0]);
  run(() => Promise.all([demand.text(), inventory.text()]), 'Uploaded CSVs');
});
loadDemo.addEventListener('click', showDemo);
search.addEventListener('input', () => renderRows());
status.addEventListener('change', () => renderRows());
overdue.addEventListener('change', () => renderRows());
showDemo();
