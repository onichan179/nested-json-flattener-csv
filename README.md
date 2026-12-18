# nested-json-flattener-csv

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/onichan179/nested-json-flattener-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/onichan179/nested-json-flattener-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

**Fastest Nested JSON Flattener to Dotted CSV.** `main.ts` (Node 22, standard library only) reads the single `/input/<id>.in` JSON array of objects and writes `/output/<id>.out`: nested plain objects flatten into dotted columns (`a.b.c`), arrays stay compact JSON strings, null/missing fields are empty, all unique columns sort lexicographically by UTF-16 code unit, input row order is preserved, and fields are quoted exactly when they hold a comma, quote, LF or CR (inner quotes doubled), with LF line ends and a trailing LF.

Speed approach: one `JSON.parse`, one recursive walk per row into a null-prototype cell map (so `__proto__` and `constructor` keys behave), a single column registry, and the whole table assembled as one string before a single write. Verified byte-identical against all five official kit examples, including the 794 KB practice case.

## Test it

```sh
node tests/check-examples.mjs   # all 5 official examples, byte for byte
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=6d7rxyjh&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
