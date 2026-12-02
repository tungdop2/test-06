# Applied AI Engineer assessment report

## Objective and outcome

The POC gives material coordinators a single review of available inventory against dated open demand. Buyers can prioritize by the first shortage date, and production schedulers can see material availability before committing a schedule.

The simulated bicycle data yields two confirmed shortages. Brake has zero stock and is short by two units on Dec 4, 2026. Wheel is short by three units on Dec 6 when cumulative demand reaches 13 against 10 in stock. Three materials are fully covered. Bell lacks an inventory row and is flagged for follow-up.

## Implementation

The initial plan proposed Python and Streamlit. The implementation uses browser-compatible JavaScript and Node.js for testing, following the subsequent implementation direction. HTML and CSS provide the dashboard. The dashboard calls a deterministic, UI-independent function with the two CSV texts, and the function returns the result or a contextual validation error. This makes the calculations directly testable and keeps the same rules for the demo and uploaded data.

The app runs locally with simulated data. The seven-day planning window uses a single warehouse snapshot. The assessment covers inventory reconciliation and shortage reporting.

## Verification

| Check | Result |
| --- | --- |
| Source and simulated data | Verified that the browser entry point, styles, dashboard module, calculation module, and both CSVs are present. Both JavaScript modules passed Node.js syntax checks. |
| Core logic | 23 tests passed, including the hand-calculated demo, exact coverage, missing stock, zero stock, overdue shortage, date boundaries, and invalid CSV inputs. |
| Dashboard behavior | One Node.js smoke test using a simulated DOM passed. It reconciled all six rendered rows with the baseline and exercised filters, valid and invalid uploads, and demo reset. |
| Browser launch and demo timing | Local HTTP binding was denied in the assessment environment. Live browser rendering and the two-minute demo target remain unverified. The README provides the local launch and demo steps. |

The final run used Node.js v24.15.0 and passed **24 of 24 tests**. The earlier 23-test run and the final run are recorded separately. [Core test evidence](evidence/test-before.md) · [Final test evidence](evidence/test-final.md)

## Main risk and mitigation

A stale snapshot or a stock definition that includes blocked or unrelated reserved stock can make a shortage appear covered. The POC enforces a shared cutoff, displays the planning window, distinguishes unknown inventory from zero stock, and documents the available-stock definition. Snapshot freshness and the validity of the stock definition depend on the export owner.
