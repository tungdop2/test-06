# Material shortage POC implementation checklist

Follow [PLAN.md](PLAN.md) and [AGENTS.md](AGENTS.md). Use browser-compatible JavaScript with simulated CSVs and Node.js for local tests. The app and tests run locally without external APIs.

## 1. Simulate the dataset

- [x] Define the headers for demand line ID, material ID, due date, demand quantity, unit, and cutoff date in the demand CSV. Define material ID, snapshot date, available quantity, and unit in the inventory CSV.
- [x] Create two small CSVs with a fixed common cutoff. Include full and exact coverage, cumulative demand that causes a shortage, zero stock, and a demand material missing from inventory.
- [x] Include overdue demand, same-day demand lines, and demand on the last day and the day after the horizon. Hand-calculate the expected rows and record them in the automated tests as the demo baseline.

## 2. Build the core business logic

- [x] Parse both CSVs with IDs read as text. Validate required fields, trimmed IDs and unique keys, calendar dates and matching cutoffs, finite quantities with the required signs, and per-material units. Validate every row before filtering. Return actionable errors with file and row or field context.
- [x] Use the snapshot date through six days later as the inclusive horizon. Move overdue demand to day one and flag it. Group by material and effective due date, then calculate cumulative demand.
- [x] Keep every material with horizon demand when joining stock. For known stock, find the first day cumulative demand exceeds stock and calculate end-of-horizon uncovered quantity and fulfillment rate. Keep rounding in the display layer.
- [x] Return covered, shortage, or inventory unknown. For unknown inventory, leave the stock, shortage date, uncovered quantity, and fulfillment rate blank.

## 3. Add automated tests

- [x] Verify coverage, exact coverage, cumulative shortages, zero stock, and missing inventory against the hand-calculated baseline. Assert status, first shortage date, uncovered quantity, and fulfillment rate. For stock of 10 and demand of 6 on day two and 7 on day five, expect a day-five shortage of 3 and a rate of 10/13.
- [x] Verify overdue demand, same-day aggregation, both inclusive horizon boundaries, and exclusion of demand after the horizon.
- [x] Verify rejection of unreadable CSVs, missing fields, blank or duplicate keys, malformed dates, inconsistent or mismatched cutoffs, invalid quantities, and unit mismatches. Assert that validation identifies the issue and produces no results for that run.
- [x] Run the test suite locally with `node --test`.

## 4. Build the dashboard

- [x] Add two CSV upload controls and pass the uploads to the core functions. Show actionable errors and clear any previous result when the current input is invalid.
- [x] Display the snapshot date as the start of the planning window and one row per material with demand, unit, available stock, overdue indicator, first shortage date, uncovered quantity, fulfillment percentage, and status.
- [x] Sort confirmed shortages by earliest shortage date, flag unknown inventory, and show a clear message when valid inputs produce no horizon demand.
- [x] Run the automated dashboard smoke test with the simulated CSVs and reconcile every rendered row with the baseline.
- [ ] Confirm live browser rendering and the two-minute demo target on a machine that allows localhost serving.

## 5. Write the docs

- [x] Document local setup, the browser launch steps, and the test command in the README.
- [x] Document the CSV schemas, cutoff and horizon rules, available-stock definition, and the difference between zero stock and missing inventory.
- [x] Include the hand-calculated demo baseline and the steps to reproduce the review locally.

## Proposed minimal project structure

```text
.
├── AGENTS.md
├── PLAN.md
├── TASKS.md
├── README.md
├── REPORT.md
├── index.html
├── dashboard.css
├── dashboard.mjs
├── shortage.mjs
├── data/
│   ├── demand.csv
│   └── inventory.csv
└── tests/
    ├── dashboard.test.mjs
    └── shortage.test.mjs
```

Keep the browser dashboard in `index.html` and CSV validation and business logic in `shortage.mjs`. Use the Node.js built-in test runner.
