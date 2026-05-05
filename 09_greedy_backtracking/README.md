# 09 — Greedy & Backtracking

Greedy and backtracking are opposite philosophies. Greedy commits to the best local choice and never looks back. Backtracking tries every option and undoes when it hits a dead end. Knowing which one applies — and proving it — separates working solutions from broken ones.

Greedy is fast (usually O(n log n) after a sort) and simple, but it only works when the problem has the right structure: when a locally best choice is part of *some* globally optimal solution. The standard way to prove that is the **exchange argument**: assume an optimal solution disagrees with greedy at some step; swap greedy's choice in; show the result is still feasible and no worse; repeat until they match. This proof shape recurs everywhere — Dijkstra, Huffman, Kruskal's MST, activity selection — so the time you spend learning it here pays back across the whole curriculum.

Backtracking is the opposite trade. It always works (you literally enumerate everything), but it's exponential. Pruning — cutting off branches the moment you know they can't lead to a valid answer — is what makes it tractable for the small `n` regime where you'd reach for it.

The decision rule between them is sharper than it looks: try the exchange argument first. If you can sketch the proof in 30 seconds, greedy is right. If you can't, switch to backtracking (or DP).

## Notes — read in this order

1. [`notes/01_greedy.md`](notes/01_greedy.md) — when greedy works, when it doesn't, and the exchange argument template. This is the most-cited proof shape in the curriculum after structural induction.
2. [`notes/02_backtracking.md`](notes/02_backtracking.md) — the universal skeleton (state, choices, validity, completion) and the pruning toolkit that makes it run in time.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Jump Game](problems/01_jump_game/) | Greedy frontier. Track the max reachable index; bail when an index passes it. |
| 02 | [Merge Intervals](problems/02_merge_intervals/) | Sort + greedy. Sort by start; merge with the previous interval if they overlap. |
| 03 | [Subsets](problems/03_subsets/) | Backtracking with a `start` index. Every state on the recursion tree is itself a valid subset. |
| 04 | [Permutations](problems/04_permutations/) | Backtracking with a `used` array. Order matters, so no `start` — track membership instead. |
| 05 | [Word Search](problems/05_word_search/) | Backtracking on a grid. Mark-and-unmark cells in place to keep memory flat. |
| 06 | [N-Queens](problems/06_n_queens/) | Constraint pruning at scale. Three sets (one column, two diagonals) give O(1) conflict checks. |

## Where this fits

The exchange argument underwrites the correctness proofs for Dijkstra (module 07), Huffman, Kruskal's MST, fractional knapsack, and activity selection. Backtracking's "try / undo" pattern is exactly DFS with a visited set — same skeleton, different state. The trie + Word Search II problem in module 10 is backtracking with trie-based pruning; the same shape generalizes to any constraint-satisfaction search (sudoku, scheduling, planning). Spend the time on the exchange-argument note — it's the highest-leverage proof technique in the curriculum.
