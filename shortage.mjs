const dayMs = 86_400_000;
const demandFields = ['lineId', 'materialId', 'dueDate', 'quantity', 'unit', 'cutoffDate'];
const inventoryFields = ['materialId', 'snapshotDate', 'availableQuantity', 'unit'];

function invalid(file, row, field, reason) {
  throw new Error(`${file}, row ${row}, ${field}: ${reason}`);
}

function readCsv(source, file, requiredFields) {
  if (typeof source !== 'string' || !source.trim()) {
    invalid(file, 1, 'CSV', 'provide a CSV with headers and at least one data row');
  }
  const csv = source.replace(/^\uFEFF/, '');
  const cell = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n|\n|\r|$)/y;
  const records = [];
  let fields = [];
  let recordStart = 1;
  let physicalLine = 1;
  let moreFields = false;

  while (cell.lastIndex < csv.length || moreFields) {
    const match = cell.exec(csv);
    if (!match) invalid(file, physicalLine, 'CSV', 'invalid quoting or delimiter');
    const [, quoted, plain, separator] = match;
    fields.push((quoted === undefined ? plain : quoted.replaceAll('""', '"')).trim());
    physicalLine += (match[0].match(/\r\n|\n|\r/g) ?? []).length;
    moreFields = separator === ',';
    if (!moreFields) {
      records.push({ row: recordStart, fields });
      fields = [];
      recordStart = physicalLine;
    }
  }

  const [{ fields: headers }, ...rows] = records;
  if (new Set(headers).size !== headers.length) invalid(file, 1, 'headers', 'duplicate header');
  for (const field of requiredFields) {
    if (!headers.includes(field)) invalid(file, 1, field, 'required header is missing');
  }
  if (!rows.length) invalid(file, 1, 'CSV', 'at least one row is required to establish the cutoff');
  return rows.map(({ row, fields }) => {
    if (fields.length !== headers.length) invalid(file, row, 'CSV', 'incorrect number of fields');
    const values = Object.fromEntries(headers.map((header, index) => [header, fields[index]]));
    for (const field of requiredFields) {
      if (!values[field]) invalid(file, row, field, 'required value is blank');
    }
    return { row, values };
  });
}

function dateValue(value, file, row, field) {
  const time = Date.parse(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(time)
      || new Date(time).toISOString().slice(0, 10) !== value) {
    invalid(file, row, field, 'use a valid YYYY-MM-DD date');
  }
  return time;
}

function quantityValue(value, file, row, field, allowZero) {
  const number = Number(value);
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)
      || !Number.isFinite(number) || number < 0 || (!allowZero && number === 0)) {
    invalid(file, row, field, allowZero ? 'use a finite nonnegative quantity' : 'use a finite positive quantity');
  }
  // Store decimals in integer units of 10^-324 so exact coverage stays exact.
  const [coefficient, exponent = '0'] = String(number).split('e');
  const [whole, fraction = ''] = coefficient.split('.');
  return BigInt(whole + fraction) * 10n ** BigInt(324 + Number(exponent) - fraction.length);
}

function toNumber(quantity) {
  return Number(`${quantity}e-324`);
}

function validateExport(csv, file, requiredFields, key, cutoffField) {
  const rows = readCsv(csv, file, requiredFields);
  const cutoff = dateValue(rows[0].values[cutoffField], file, rows[0].row, cutoffField);
  const keys = new Set();
  for (const { row, values } of rows) {
    if (keys.has(values[key])) invalid(file, row, key, 'duplicate identifier');
    keys.add(values[key]);
    if (dateValue(values[cutoffField], file, row, cutoffField) !== cutoff) {
      invalid(file, row, cutoffField, 'all rows must use the same cutoff');
    }
  }
  return { cutoff, rows };
}

/** Compare the two CSV texts and return a material review. Invalid inputs throw a contextual error. */
export function reviewShortages(demandCsv, inventoryCsv) {
  const demandFile = 'demand.csv';
  const inventoryFile = 'inventory.csv';
  const demand = validateExport(demandCsv, demandFile, demandFields, 'lineId', 'cutoffDate');
  const inventory = validateExport(inventoryCsv, inventoryFile, inventoryFields, 'materialId', 'snapshotDate');
  const snapshotDate = inventory.rows[0].values.snapshotDate;
  if (demand.cutoff !== inventory.cutoff) {
    invalid(demandFile, demand.rows[0].row, 'cutoffDate', `must match inventory snapshot date ${snapshotDate}`);
  }
  const stock = new Map(inventory.rows.map(({ row, values }) => [
    values.materialId,
    {
      unit: values.unit,
      quantity: quantityValue(values.availableQuantity, inventoryFile, row, 'availableQuantity', true),
    },
  ]));

  const units = new Map([...stock].map(([materialId, item]) => [materialId, item.unit]));
  const demandLines = demand.rows.map(({ row, values }) => {
    const { materialId, unit } = values;
    if (units.has(materialId) && units.get(materialId) !== unit) {
      invalid(demandFile, row, 'unit', `must match ${units.get(materialId)} for ${materialId}`);
    }
    units.set(materialId, unit);
    return {
      materialId,
      due: dateValue(values.dueDate, demandFile, row, 'dueDate'),
      quantity: quantityValue(values.quantity, demandFile, row, 'quantity', false),
      row,
    };
  });

  const materials = new Map();
  for (const { materialId, due, quantity, row } of demandLines) {
    if (due > inventory.cutoff + 6 * dayMs) continue;
    if (!materials.has(materialId)) materials.set(materialId, { dates: new Map(), hasOverdueDemand: false, row });
    const material = materials.get(materialId);
    material.hasOverdueDemand ||= due < inventory.cutoff;
    const effectiveDue = Math.max(inventory.cutoff, due);
    material.dates.set(effectiveDue, (material.dates.get(effectiveDue) ?? 0n) + quantity);
  }

  const rows = [...materials].map(([materialId, { dates, hasOverdueDemand, row }]) => {
    const available = stock.get(materialId)?.quantity;
    let total = 0n;
    let firstShortageDate = null;
    for (const [date, quantity] of [...dates].sort(([a], [b]) => a - b)) {
      total += quantity;
      if (firstShortageDate === null && available !== undefined && total > available) {
        firstShortageDate = new Date(date).toISOString().slice(0, 10);
      }
    }
    const totalDemand = toNumber(total);
    if (!Number.isFinite(totalDemand)) {
      invalid(demandFile, row, 'quantity', `total horizon demand for ${materialId} exceeds the numeric range`);
    }
    const covered = available === undefined ? null : available < total ? available : total;
    return {
      materialId,
      unit: units.get(materialId),
      totalDemand,
      hasOverdueDemand,
      availableStock: available === undefined ? null : toNumber(available),
      firstShortageDate,
      shortageQuantity: covered === null ? null : toNumber(total - covered),
      fulfillmentRate: covered === null ? null : toNumber(covered) / totalDemand,
      status: covered === null ? 'inventory unknown' : firstShortageDate ? 'shortage' : 'covered',
    };
  });

  rows.sort((a, b) => Number(b.firstShortageDate !== null) - Number(a.firstShortageDate !== null)
    || (a.firstShortageDate ?? '').localeCompare(b.firstShortageDate ?? '')
    || a.materialId.localeCompare(b.materialId));
  return { snapshotDate, rows };
}
