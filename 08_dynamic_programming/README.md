# 08 — Dynamic Programming

DP is the most-feared topic in interview prep — and the most *teachable*, once the structural signals are clear. The trick: stop trying to "see DP" in problems by aesthetic. Instead, recognize the structural conditions — **overlapping subproblems**, **optimal substructure**, and **independence** — then mechanically apply [the framework](notes/02_framework.md).

This module owns master derivation #14 — the proof that DP is correct under those three conditions, and the demonstration that DP *fails* when independence breaks (longest *simple* path is the canonical counter-example).

- **Master derivation #14 — DP correctness via optimal substructure + overlap + independence** ([`notes/01_what_is_dp.md`](notes/01_what_is_dp.md#why-memoization-works-optimal-substructure-independence)). The proof structure recurs across every problem in this module and many others (LCS in module 03, segment-tree builds in module 10).

The eight classic patterns ([`notes/03_classic_patterns.md`](notes/03_classic_patterns.md)) cover ~95% of DP problems you'll encounter. Memorize them; recognize their signals; apply the framework. That's the entire DP curriculum.

## Notes

- [`notes/01_what_is_dp.md`](notes/01_what_is_dp.md) — first principles. Owns master derivation #14.
- [`notes/02_framework.md`](notes/02_framework.md) — the 5-step procedure (define → state space → recurrence → base cases → evaluation order).
- [`notes/03_classic_patterns.md`](notes/03_classic_patterns.md) — 8 canonical patterns plus bitmask DP and interval DP.
- [`notes/04_space_optimization.md`](notes/04_space_optimization.md) — rolling arrays, single-variable scalars, save-the-diagonal.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Climbing Stairs](problems/01_climbing_stairs/) | Linear 1D (Fibonacci) | Two scalars after space optimization |
| 02 | [House Robber](problems/02_house_robber/) | Linear 1D (rob/skip) | Greedy fails; DP considers both choices |
| 03 | [Coin Change](problems/03_coin_change/) | Unbounded knapsack | Forward iteration allows reuse |
| 04 | [Longest Increasing Subsequence](problems/04_lis/) | LIS (or patience sort) | O(n²) DP vs O(n log n) patience sort |
| 05 | [Edit Distance](problems/05_edit_distance/) | 2D string DP | Three operations are exhaustive |
| 06 | [Word Break](problems/06_word_break/) | 1D string segmentation | Hash set / trie for fast dictionary lookup |
| 07 | [Maximum Subarray](problems/07_max_subarray/) | Kadane's | "Extend or restart" decision per index |

## How this module fits in

- The DP recurrence-and-evaluation-order pattern is the **fifth-most-common pattern** in interview prep (after arrays, hashing, trees, and graphs).
- DP-on-DAGs uses [topological sort](../07_graphs/notes/03_topo_sort.md#kahns-correctness) (master derivation #13) to ensure correct evaluation order on graph-shaped state spaces.
- DP-on-trees uses [the tuple-return recursion pattern](../05_trees/notes/04_recursion_patterns.md) from module 05.
- Bitmask DP uses [bit manipulation](../10_advanced/notes/03_bit_manipulation.md) primitives from module 10.

Read [`01_what_is_dp.md`](notes/01_what_is_dp.md) once carefully; it's the philosophical foundation. Then bookmark [`02_framework.md`](notes/02_framework.md) and [`03_classic_patterns.md`](notes/03_classic_patterns.md) — they're the procedural references you'll come back to.
