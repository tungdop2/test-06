# Material availability and shortage review

This Applied AI Engineer assessment POC helps material coordinators review a seven-day demand window against a warehouse inventory snapshot. The dashboard loads a simulated bicycle dataset and supports local CSV uploads, material search, status filters, and an overdue-only view.

## Run the dashboard

Use a modern browser and Python 3 for the local static server. Run these commands from the project folder. There are no package installs, external APIs, or model credentials.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in the browser. The demo loads automatically. The server supplies the static files and sample CSVs. Uploaded CSVs are read and analyzed in the browser.

## Run the tests

Use Node.js 24. The first command runs the suite and the second displays each case in the output.

```sh
node --test
node --test --experimental-test-isolation=none --test-reporter=tap
```

## CSV input contract

| File | Required columns |
| --- | --- |
| Demand | `lineId,materialId,dueDate,quantity,unit,cutoffDate` |
| Inventory | `materialId,snapshotDate,availableQuantity,unit` |

Each file needs at least one data row to establish its cutoff. Use valid `YYYY-MM-DD` dates and one common cutoff across both exports. Demand line IDs and inventory material IDs must be unique within their respective files. IDs are trimmed and matched exactly as text, preserving leading zeros. Use finite positive demand quantities and finite nonnegative stock quantities. Each material must use a consistent unit. Validation covers all rows and reports the file, row, and field when the inputs are invalid.

The snapshot represents one warehouse. Available stock excludes blocked stock and quantities reserved for obligations outside the uploaded demand. It includes reservations for requirements counted in the uploaded demand. The window runs from the snapshot date through the sixth day after it. Overdue open demand rolls into day one. The calculation ignores inbound orders, transfers, and substitutions.

The first shortage date is when cumulative demand first exceeds available stock. Uncovered quantity is the positive gap between total demand in the window and available stock, or zero when covered. Fulfillment is the share of horizon demand available stock can cover. An explicit zero balance produces 0% fulfillment for positive demand. A missing inventory row leaves availability, shortage, and fulfillment fields blank.

## Reproduce the demo

1. Load the bicycle demo. The Dec 2–8, 2026 window should show **6 materials, 2 shortages, 3 covered, and 1 with unknown inventory**.
2. Filter by **Shortage** to see brake first and wheel second. Filter by **Inventory unknown** to see bell. Reset the status filter and select **Overdue only** to see frame.
3. Upload [demand.csv](data/demand.csv) and [inventory.csv](data/inventory.csv) and select **Analyze CSVs** to reproduce the same result.

| Material | Demand | Stock | First shortage | Uncovered | Fulfillment | Status |
| --- | ---: | ---: | --- | ---: | ---: | --- |
| brake | 2 | 0 | 2026-12-04 | 2 | 0% | Shortage |
| wheel | 13 | 10 | 2026-12-06 | 3 | 76.92% | Shortage |
| bell | 2 | — | — | — | — | Inventory unknown |
| chain | 3 | 4 | — | 0 | 100% | Covered |
| frame | 3 | 5 | — | 0 | 100% | Covered, with overdue demand |
| seat | 2 | 2 | — | 0 | 100% | Covered |

All demo quantities are in eaches. The ten demand lines include a Dec 9 chain requirement that falls outside the window. The wheel shortage occurs on Dec 6 when 7 additional units bring cumulative demand from 6 to 13.

## Project files

| Files | Purpose |
| --- | --- |
| [index.html](index.html), [dashboard.css](dashboard.css), [dashboard.mjs](dashboard.mjs) | Browser dashboard and interactions |
| [shortage.mjs](shortage.mjs) | UI-independent CSV validation and shortage calculations |
| [data/](data/) | Simulated demand and inventory CSVs |
| [tests/](tests/) | Executable core and dashboard smoke tests |
| [AGENTS.md](AGENTS.md), [PLAN.md](PLAN.md), [TASKS.md](TASKS.md) | Reusable AI instructions, project plan, and implementation checklist |
| [REPORT.md](REPORT.md), [evidence/](evidence/) | Assessment findings and recorded test runs |
