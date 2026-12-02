# Material availability and shortage detection POC

Help a material coordinator answer two questions at the start of a planning review. Which materials will run short within the next seven calendar days, and when will each shortage first occur?

## Target users and business challenges

| User | Business challenge | Decision supported |
| --- | --- | --- |
| Material coordinator or supply planner (primary) | Open requirements and warehouse balances arrive in separate exports. Several orders can draw from the same stock and appear covered when reviewed individually. | Identify the first shortage date and quantify the uncovered demand for each material. |
| Buyer or procurement specialist | A shortage reported without timing or quantity is hard to prioritize. | Decide which shortages to investigate or expedite first. |
| Production scheduler | Late discovery of missing materials can force last-minute schedule changes. | Identify dates that need a supply review before committing the schedule. |

## Expected outcomes

- A planner can upload two exports and review a single table showing demand, available stock, first shortage date, and uncovered quantity at the end of the planning horizon.
- Buyers and schedulers can start their review with the earliest shortages and see which materials have an unverified inventory balance.
- For the assessment, demonstrate the workflow in under two minutes using synthetic CSVs. Verify every demo result against a hand-calculated baseline that includes full coverage, exact coverage, a shortage caused by cumulative demand, explicit zero stock, and a missing inventory record.

## Business assumptions

- Use one warehouse and a seven-calendar-day horizon beginning on the inventory snapshot date. Exports share a common cutoff. Open requirements already overdue at that cutoff are treated as due on day one and flagged as overdue.
- Demand covers open requirements and uses a unique line ID, material ID, due date, quantity, and unit of measure. Inventory uses one row per material, with a material ID, snapshot date, unit of measure, and quantity available to cover the uploaded demand.
- The inventory export excludes blocked stock and reservations for obligations outside the uploaded demand. Any reservations against the uploaded requirements stay in the available balance because those requirements are still included in full.
- Material IDs must match exactly after trimming whitespace. Quantities for each material use a common unit. A recorded zero means no stock is available. A missing inventory record means availability is unknown.
- The snapshot is the only supply source for the POC. Inbound purchases, transfers, substitutions, and changes in stock after the cutoff are outside the calculation.

## Prioritized feature

**Shortage review by material.** Upload a demand CSV and an inventory CSV and show one row per material with demand in the horizon. Display the available balance, total demand, first shortage date, uncovered quantity, fulfillment rate, and status (covered, shortage, or inventory unknown). Sort confirmed shortages by earliest shortage date and visually flag unknown balances for follow-up. This is the feature to complete before adding any integration or AI component because it directly supports the coordinator's planning review.

## Technical approach

Use **HTML, CSS, and browser-compatible JavaScript** for the local dashboard and **Node.js** for automated tests. The dashboard and tests use the same calculation module, which keeps the business rules independently testable. A local static server supplies the page and bundled CSVs. The browser processes simulated uploads locally without external APIs or package installs.

1. Validate required columns, the snapshot date, parseable due dates, numeric quantities, unique demand line IDs, unique inventory material IDs, and matching units. Report validation errors with the affected rows before calculating results.
2. Group open demand by material and effective due date. Calculate cumulative demand in date order and join against the inventory snapshot, retaining materials with missing inventory rows.
3. For a material with known stock, the first shortage date is the first day cumulative demand exceeds available stock. End-of-horizon shortage is the greater of zero and total demand minus available stock. For example, with 10 units in stock and demand of 6 on day two and 7 on day five, the first shortage is on day five and 3 units are uncovered.
4. Render results in the browser dashboard with material search, status filters, and an overdue-only view. Use the built-in Node.js test runner to verify the core logic and compare rendered demo rows with the hand-calculated baseline.

Calculate fulfillment per material by dividing the smaller of available stock and total horizon demand by total horizon demand. Leave coverage metrics blank when inventory is unknown. Keep the calculations deterministic and round values for display only.

## Major risk and mitigation

**Risk.** An inventory export can contain a balance that is stale or includes stock the warehouse cannot use. That can make a real shortage appear covered.

**Mitigation.** Confirm the export's available-stock definition and common cutoff with the inventory owner before using real data. Display the snapshot date with every result set, require the balance definition to match the agreed input contract, and stop the run when the cutoff is missing or differs from the demand export's stated cutoff. Keep missing balances visible for review and demonstrate the behavior with an explicit zero and an omitted inventory record.
