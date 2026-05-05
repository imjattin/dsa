# 08 — Dynamic Programming

Dynamic programming is the most-feared interview topic, mostly because people learn it backward. This module starts with "why memoization works" and only then shows the bottom-up table-filling that confused you. By the end, DP should feel mechanical, not magical.

Here's the trick most introductions skip: bottom-up DP is just memoization with the recursion turned inside out. If you already understand "cache the answer to each subproblem and reuse it," you already understand DP — the table is just a way of writing the cache that lets you fill it iteratively. So the curriculum starts there: with three structural conditions (overlapping subproblems, optimal substructure, independence) that say *when* memoization is correct, and the proof that it is. Bottom-up follows for free.

The eight classic patterns — linear 1D, 2D string DP, knapsack, LIS, interval, bitmask, DP-on-tree, DP-on-DAG — cover roughly 95% of DP problems you'll meet. Memorize the patterns, recognize the signals, apply the framework. That's the whole curriculum.

## Notes — read in this order

1. [`notes/01_what_is_dp.md`](notes/01_what_is_dp.md) — first principles. Why memoization is correct, and the canonical counter-example (longest *simple* path) that shows what breaks when independence fails.
2. [`notes/02_framework.md`](notes/02_framework.md) — the 5-step procedure: define the subproblem, name the state, write the recurrence, set base cases, choose the evaluation order. Bookmark this; you'll come back to it on every problem.
3. [`notes/03_classic_patterns.md`](notes/03_classic_patterns.md) — the eight classic patterns, plus bitmask DP and interval DP. This is the pattern catalog you scan when a new problem lands.
4. [`notes/04_space_optimization.md`](notes/04_space_optimization.md) — rolling arrays, single scalars, save-the-diagonal. How to drop a 2D table to 1D once the recurrence only looks back one row.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Climbing Stairs](problems/01_climbing_stairs/) | The "I only need the last two values" simplification. Two scalars, no array. |
| 02 | [House Robber](problems/02_house_robber/) | Why a greedy "just rob the biggest" fails, and how DP's "consider both choices" fixes it. |
| 03 | [Coin Change](problems/03_coin_change/) | Unbounded knapsack. Iterate forward over coins to allow reuse. |
| 04 | [Longest Increasing Subsequence](problems/04_lis/) | The O(n²) DP, and the O(n log n) patience-sort trick that beats it. |
| 05 | [Edit Distance](problems/05_edit_distance/) | 2D string DP. Three operations are exhaustive; the recurrence writes itself. |
| 06 | [Word Break](problems/06_word_break/) | 1D string segmentation. A trie or hash set keeps dictionary lookup fast. |
| 07 | [Maximum Subarray](problems/07_max_subarray/) | Kadane's. "Extend or restart" is the entire idea. |

## Where this fits

DP-on-DAG uses the topological sort from module 07 to evaluate transitions in dependency order without needing memoization. DP-on-trees uses the tuple-return recursion shape from module 05. Bitmask DP uses the bit primitives from module 10 to encode subsets in an integer. Read the first note carefully — it's the philosophical foundation. Then keep the framework and pattern-catalog notes open as references; you'll pull them up every time a new problem lands.
