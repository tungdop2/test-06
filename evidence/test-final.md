# Final assessment test run

Node.js v24.15.0. Exit status 0.

Command `node --test --experimental-test-isolation=none --test-reporter=tap`

```text
TAP version 13
# Subtest: dashboard renders the demo and handles filters, uploads, and reset
ok 1 - dashboard renders the demo and handles filters, uploads, and reset
  ---
  duration_ms: 32.879372
  type: 'test'
  ...
# Subtest: bicycle review matches the hand-calculated baseline
ok 2 - bicycle review matches the hand-calculated baseline
  ---
  duration_ms: 0.388199
  type: 'test'
  ...
# Subtest: quoted CSV and decimal quantities preserve exact coverage
ok 3 - quoted CSV and decimal quantities preserve exact coverage
  ---
  duration_ms: 0.420573
  type: 'test'
  ...
# Subtest: sufficient stock of 3 covers all demand
ok 4 - sufficient stock of 3 covers all demand
  ---
  duration_ms: 0.158143
  type: 'test'
  ...
# Subtest: sufficient stock of 5 covers all demand
ok 5 - sufficient stock of 5 covers all demand
  ---
  duration_ms: 0.166993
  type: 'test'
  ...
# Subtest: missing inventory leaves coverage unknown
ok 6 - missing inventory leaves coverage unknown
  ---
  duration_ms: 0.19327
  type: 'test'
  ...
# Subtest: zero in-horizon demand produces an empty review
ok 7 - zero in-horizon demand produces an empty review
  ---
  duration_ms: 0.174131
  type: 'test'
  ...
# Subtest: prior overdue demand can cause a shortage on the snapshot date
ok 8 - prior overdue demand can cause a shortage on the snapshot date
  ---
  duration_ms: 0.175876
  type: 'test'
  ...
# Subtest: rejects invalid quoting
ok 9 - rejects invalid quoting
  ---
  duration_ms: 0.258832
  type: 'test'
  ...
# Subtest: rejects missing header
ok 10 - rejects missing header
  ---
  duration_ms: 0.16128
  type: 'test'
  ...
# Subtest: rejects blank key
ok 11 - rejects blank key
  ---
  duration_ms: 0.136014
  type: 'test'
  ...
# Subtest: rejects duplicate key
ok 12 - rejects duplicate key
  ---
  duration_ms: 0.531194
  type: 'test'
  ...
# Subtest: rejects duplicate stock material
ok 13 - rejects duplicate stock material
  ---
  duration_ms: 0.086212
  type: 'test'
  ...
# Subtest: rejects invalid calendar date
ok 14 - rejects invalid calendar date
  ---
  duration_ms: 0.078312
  type: 'test'
  ...
# Subtest: rejects inconsistent cutoff
ok 15 - rejects inconsistent cutoff
  ---
  duration_ms: 0.052357
  type: 'test'
  ...
# Subtest: rejects mismatched cutoff
ok 16 - rejects mismatched cutoff
  ---
  duration_ms: 0.064001
  type: 'test'
  ...
# Subtest: rejects invalid demand outside horizon
ok 17 - rejects invalid demand outside horizon
  ---
  duration_ms: 0.101191
  type: 'test'
  ...
# Subtest: rejects zero demand
ok 18 - rejects zero demand
  ---
  duration_ms: 0.076414
  type: 'test'
  ...
# Subtest: rejects negative demand
ok 19 - rejects negative demand
  ---
  duration_ms: 0.064591
  type: 'test'
  ...
# Subtest: rejects blank demand quantity
ok 20 - rejects blank demand quantity
  ---
  duration_ms: 0.035991
  type: 'test'
  ...
# Subtest: rejects nonnumeric demand quantity
ok 21 - rejects nonnumeric demand quantity
  ---
  duration_ms: 0.105401
  type: 'test'
  ...
# Subtest: rejects negative inventory
ok 22 - rejects negative inventory
  ---
  duration_ms: 0.127464
  type: 'test'
  ...
# Subtest: rejects infinite inventory
ok 23 - rejects infinite inventory
  ---
  duration_ms: 0.107722
  type: 'test'
  ...
# Subtest: rejects unit mismatch
ok 24 - rejects unit mismatch
  ---
  duration_ms: 0.136323
  type: 'test'
  ...
1..24
# tests 24
# suites 0
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 54.464722
```
