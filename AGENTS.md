# Project instructions for AI agents

## Business context and objective

This Applied AI Engineer assessment POC helps a material coordinator compare open requirements with available warehouse stock. Buyers and production schedulers use the results to prioritize follow-up. Follow [PLAN.md](PLAN.md) for scope. The core feature is a local shortage review for two simulated CSV exports using browser-compatible JavaScript, HTML, and CSS. Use simulated data only. Run the application and tests offline without external APIs, hosted models, or live ERP connections.

## Business rules

- **Scope.** Use one warehouse and one inventory snapshot. The seven-day horizon includes the snapshot date through six calendar days later. Move overdue open demand to day one and flag it. Exclude demand due after the horizon. Available inventory excludes blocked stock and reservations for obligations outside the uploaded demand. Keep reservations for uploaded requirements in the balance because their demand is still counted in full. Ignore inbound supply, transfers, and substitutions.
- **Shortage.** Group demand by material and effective due date, then accumulate it in date order. With known inventory, the first shortage date is the first day cumulative demand exceeds available stock. End-of-horizon shortage is the greater of zero and total demand minus available stock. Exact coverage is covered and has a blank shortage date. A recorded zero is a known balance.
- **Fulfillment rate.** For each material with positive horizon demand and known inventory, divide the smaller of available stock and total horizon demand by total horizon demand. Display the result as a percentage, rounding only for display. This measures the share of demand that the snapshot can cover. Omit materials with no horizon demand from the review. Keep rates per material so quantities with different units are never added together.
- **Unknown inventory.** Keep demand materials with no inventory row in the review. Show their status as inventory unknown and leave available stock, shortage date, shortage quantity, and fulfillment rate blank.
- **Invalid data.** Reject the run before calculating results when either input violates its contract. Report the file and affected rows or fields with a reason the user can act on. Preserve the distinction between a missing inventory row and an inventory row with an invalid value.

## Input validation

- Require two readable CSVs. Demand requires a unique line ID, material ID, due date, quantity, unit of measure, and a stated cutoff date. Inventory requires a material ID, snapshot date, available quantity, and unit of measure. Use a single consistent cutoff for each export and require the two dates to match.
- Read IDs as text to preserve leading zeros. Trim surrounding whitespace, reject blank IDs, and compare material IDs exactly after trimming. Reject duplicate demand line IDs and duplicate inventory material IDs after trimming. Multiple demand lines for the same material are valid.
- Require valid calendar dates in YYYY-MM-DD format, finite positive demand quantities, and finite nonnegative inventory quantities. Validate every uploaded row, including demand outside the horizon.
- Require nonblank units. Each material must use a single consistent unit across all its demand rows and its inventory row, when present. Report mismatches as input errors.

## Testing workflow

1. Build small simulated CSV fixtures and hand-calculate the expected output before changing calculation logic.
2. Run local automated tests with `node --test` for full and exact coverage, cumulative shortages, explicit zero stock, missing inventory, repeated demand on the same date, overdue lines, and both edges of the seven-day window. Assert status, shortage date, shortage quantity, and fulfillment rate. For a known balance of 10 with demand of 6 on day two and 7 on day five, expect a day-five shortage of 3 and a fulfillment rate of about 76.92%.
3. Test rejection of missing fields, malformed dates, mismatched cutoffs, duplicate keys, invalid quantities, and unit mismatches. Verify that invalid input yields a useful error and no result for that run.
4. Smoke-test the browser upload workflow with the simulated CSVs and reconcile every displayed result with the hand-calculated baseline. Target a demo of under two minutes.

## Coding conventions

- Keep CSV validation and shortage calculations in deterministic JavaScript functions that can be tested without the DOM. Put business logic in `shortage.mjs` and browser interaction and presentation in the dashboard files.
- Use descriptive camelCase JavaScript names and explicit units in column labels or returned data. Document public function inputs and outputs. Prefer small, readable functions and comments that explain business decisions.
- Preserve the validated inputs for traceability. Compare and calculate before applying display rounding.

## Expected deliverable

When implementation is requested, deliver a runnable local browser dashboard, simulated demand and inventory CSVs, local tests, and a README with setup, run, and test commands. The review should show the snapshot date and one row per material with horizon demand, available stock, overdue indicator, first shortage date, uncovered quantity, fulfillment rate, and status. Sort confirmed shortages by earliest shortage date and flag unknown inventory for review.
