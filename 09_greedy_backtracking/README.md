# 09 — Greedy & Backtracking

Two **opposite** philosophies for searching through a space of possibilities:

- **Greedy:** make the locally best choice; commit; never look back. Fast (typically O(n log n)), simple, but only works when the problem has structure that makes the local optimum part of *some* global optimum.
- **Backtracking:** try every choice; undo on failure; recurse. Always works but exponential — pruning is what makes it tractable for `n ≤ 30`.

This module owns master derivation #11 — the **exchange argument template** that proves greedy correctness. The template recurs across the curriculum (Dijkstra, Huffman, Kruskal MST, activity selection); learning it here generalizes everywhere.

- **Master derivation #11 — exchange argument template** ([`notes/01_greedy.md`](notes/01_greedy.md#the-exchange-argument-template)). The structural proof shape: assume an optimal solution differs from greedy at step k; swap greedy's choice into OPT; show the result is still feasible and no worse; iterate. Cited from Jump Game, Merge Intervals, and many of the heap / graph algorithms in modules 06 and 07.

The decision rule between greedy and backtracking: **try the exchange argument first**. If you can sketch the proof in 30 seconds, greedy. If you can't, switch to backtracking (or DP).

## Notes

- [`notes/01_greedy.md`](notes/01_greedy.md) — when greedy works (and when it doesn't); the exchange argument. Owns master derivation #11.
- [`notes/02_backtracking.md`](notes/02_backtracking.md) — the universal skeleton (state, choices, validity, completion); pruning toolkit.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Jump Game](problems/01_jump_game/) | Greedy frontier | Track max reachable; bail when surpassed |
| 02 | [Merge Intervals](problems/02_merge_intervals/) | Sort + greedy | Sort by start; merge with previous if overlap |
| 03 | [Subsets](problems/03_subsets/) | Backtracking with `start` | Each state IS a valid subset |
| 04 | [Permutations](problems/04_permutations/) | Backtracking with `used` array | Order matters → no `start`; track membership |
| 05 | [Word Search](problems/05_word_search/) | Backtracking on grid | Mark / unmark cells in place |
| 06 | [N-Queens](problems/06_n_queens/) | Backtracking with constraint pruning | Three sets (column, two diagonals) for O(1) conflict checks |

## How this module fits in

- The exchange argument is the **single most-cited proof technique** in the curriculum after structural induction. It underwrites greedy correctness for Dijkstra ([master derivation #12](../07_graphs/notes/04_shortest_paths.md)), Huffman, MST algorithms, activity selection, fractional knapsack.
- Backtracking's "try / undo" pattern reappears in:
  - DFS on graphs ([`07_graphs/notes/02_bfs_dfs.md`](../07_graphs/notes/02_bfs_dfs.md)) — same pattern, different state.
  - Trie + word-search-II in module 10 — backtracking with trie-based pruning.
  - Constraint satisfaction at production scale — sudoku solvers, scheduling, planning.
- The "subsets" / "permutations" distinction (use `start` vs. `used`) is the foundation for all combinatorial enumeration.

Read [`01_greedy.md`](notes/01_greedy.md) carefully — the master derivation it owns is the most-reused proof shape in the curriculum.
