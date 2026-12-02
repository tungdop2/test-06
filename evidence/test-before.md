# Core shortage test results

Node.js v24.15.0. Exit status 0. Simulated CSVs only.

Run with `node --test --experimental-test-isolation=none --test-reporter=tap`.

The suite covers the normal bicycle baseline, exact and surplus stock, missing and zero stock, invalid quantities, zero in-horizon demand, and overdue demand that causes a shortage on the snapshot date. It also checks cutoff, CSV, key, and unit validation.

```text
TAP version 13
# Subtest: bicycle review matches the hand-calculated baseline
ok 1 - bicycle review matches the hand-calculated baseline
  ---
  duration_ms: 5.868592
  type: 'test'
  ...
# Subtest: quoted CSV and decimal quantities preserve exact coverage
ok 2 - quoted CSV and decimal quantities preserve exact coverage
  ---
  duration_ms: 0.4068
  type: 'test'
  ...
# Subtest: sufficient stock of 3 covers all demand
ok 3 - sufficient stock of 3 covers all demand
  ---
  duration_ms: 0.459792
  type: 'test'
  ...
# Subtest: sufficient stock of 5 covers all demand
ok 4 - sufficient stock of 5 covers all demand
  ---
  duration_ms: 0.092446
  type: 'test'
  ...
# Subtest: missing inventory leaves coverage unknown
ok 5 - missing inventory leaves coverage unknown
  ---
  duration_ms: 0.103567
  type: 'test'
  ...
# Subtest: zero in-horizon demand produces an empty review
ok 6 - zero in-horizon demand produces an empty review
  ---
  duration_ms: 0.115634
  type: 'test'
  ...
# Subtest: prior overdue demand can cause a shortage on the snapshot date
ok 7 - prior overdue demand can cause a shortage on the snapshot date
  ---
  duration_ms: 0.119549
  type: 'test'
  ...
# Subtest: rejects invalid quoting
ok 8 - rejects invalid quoting
  ---
  duration_ms: 0.278839
  type: 'test'
  ...
# Subtest: rejects missing header
ok 9 - rejects missing header
  ---
  duration_ms: 0.136607
  type: 'test'
  ...
# Subtest: rejects blank key
ok 10 - rejects blank key
  ---
  duration_ms: 0.132113
  type: 'test'
  ...
# Subtest: rejects duplicate key
ok 11 - rejects duplicate key
  ---
  duration_ms: 0.099913
  type: 'test'
  ...
# Subtest: rejects duplicate stock material
ok 12 - rejects duplicate stock material
  ---
  duration_ms: 0.111829
  type: 'test'
  ...
# Subtest: rejects invalid calendar date
ok 13 - rejects invalid calendar date
  ---
  duration_ms: 0.108269
  type: 'test'
  ...
# Subtest: rejects inconsistent cutoff
ok 14 - rejects inconsistent cutoff
  ---
  duration_ms: 0.083112
  type: 'test'
  ...
# Subtest: rejects mismatched cutoff
ok 15 - rejects mismatched cutoff
  ---
  duration_ms: 0.188843
  type: 'test'
  ...
# Subtest: rejects invalid demand outside horizon
ok 16 - rejects invalid demand outside horizon
  ---
  duration_ms: 0.165576
  type: 'test'
  ...
# Subtest: rejects zero demand
ok 17 - rejects zero demand
  ---
  duration_ms: 0.134002
  type: 'test'
  ...
# Subtest: rejects negative demand
ok 18 - rejects negative demand
  ---
  duration_ms: 0.1222
  type: 'test'
  ...
# Subtest: rejects blank demand quantity
ok 19 - rejects blank demand quantity
  ---
  duration_ms: 0.078385
  type: 'test'
  ...
# Subtest: rejects nonnumeric demand quantity
ok 20 - rejects nonnumeric demand quantity
  ---
  duration_ms: 0.105711
  type: 'test'
  ...
# Subtest: rejects negative inventory
ok 21 - rejects negative inventory
  ---
  duration_ms: 0.090197
  type: 'test'
  ...
# Subtest: rejects infinite inventory
ok 22 - rejects infinite inventory
  ---
  duration_ms: 0.097719
  type: 'test'
  ...
# Subtest: rejects unit mismatch
ok 23 - rejects unit mismatch
  ---
  duration_ms: 0.125816
  type: 'test'
  ...
1..23
# tests 23
# suites 0
# pass 23
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 25.627568
```
