# DSA Curriculum — Master Index

A complete walkthrough of every file in the curriculum. Use this as a navigator. The curriculum is written end-to-end at a strict depth standard ([`STYLE.md`](STYLE.md)) — every claim justified, every library call's internals explained, every algorithmic step proved.

---

## Meta — read these first

The depth contract and infrastructure files. New contributors and future Claude sessions should land here before touching content.

- **[CLAUDE.md](CLAUDE.md)** — structural conventions: layout, the triplication rule, language idioms, what does *not* belong in solution files.
- **[STYLE.md](STYLE.md)** — depth contract: voice principles, the depth checklist, glossary of recurring proof techniques, forbidden phrasings.
- **[MASTER_DERIVATIONS.md](MASTER_DERIVATIONS.md)** — index of 17 canonical proofs and their canonical homes. Each is written once and *linked* (not re-derived) by consumers.
- **[TEMPLATES/](TEMPLATES/)** — five mandatory section skeletons:
  - [`foundations_note.md`](TEMPLATES/foundations_note.md) · [`language_guide.md`](TEMPLATES/language_guide.md) · [`module_note.md`](TEMPLATES/module_note.md) · [`problem_readme.md`](TEMPLATES/problem_readme.md) · [`solution_header.md`](TEMPLATES/solution_header.md)
- **[PROGRESS.md](PROGRESS.md)** — rewrite-status checklist (M0–M8 milestones); multi-session resume protocol.

---

## Language Guides

Standard-library references. **Read once before touching the curriculum.** Each entry annotates every builtin with what it is internally and its worst case.

- **[language_guides/README.md](language_guides/README.md)** — overview, when to pick which.
- **[language_guides/cpp.md](language_guides/cpp.md)** — STL containers (vector, unordered_map, priority_queue), introsort internals, iterator invalidation, performance traps.
- **[language_guides/python.md](language_guides/python.md)** — `dict` open-addressing internals, `Counter`, `heapq`, `bisect`, `lru_cache`, the GIL.
- **[language_guides/javascript.md](language_guides/javascript.md)** — `Map` vs `Object`, IEEE 754 precision, lex-sort gotcha, hand-rolled heap class.

---

## 00 — Foundations

The mindset and toolkit before any specific data structure. **Owns master derivations #1, #3, #4, #5.**

- **[00_foundations/README.md](00_foundations/README.md)** — overview, the structure-to-algorithm meta-question.
- **[01_how_to_think.md](00_foundations/01_how_to_think.md)** — UMPIRE framework (Understand, Match, Plan, Implement, Review, Evaluate).
- **[02_complexity.md](00_foundations/02_complexity.md)** — Big-O from first principles. Owns:
  - Master derivation #1 (aggregate amortized analysis).
  - Master derivation #3 (why log n exists — constant-fraction elimination).
  - Master derivation #4 (Ω(n log n) comparison-sort lower bound via log₂(n!)).
  - Master derivation #5 (the master theorem, three cases).
- **[03_patterns.md](00_foundations/03_patterns.md)** — the 14 patterns covering ~90% of problems; per-pattern proof technique.
- **[04_recognition.md](00_foundations/04_recognition.md)** — constraint-to-pattern lookup; the 30-second skim.
- **[05_real_world.md](00_foundations/05_real_world.md)** — where DSA actually lives in production.

---

## 01 — Arrays & Strings

The bedrock of all DSA. **Owns master derivations #2, #17.**

**Notes:**
- [01_array_internals.md](01_arrays_strings/notes/01_array_internals.md) — what an array *is* in memory; **owns master derivation #2** (dynamic-array doubling proof).
- [02_two_pointers.md](01_arrays_strings/notes/02_two_pointers.md) — opposite-ends + same-end-different-speeds + two-array merge; **owns master derivation #17** (opposite-ends half).
- [03_sliding_window.md](01_arrays_strings/notes/03_sliding_window.md) — fixed and variable windows; monotonicity requirement; **owns master derivation #17** (variable-window half).
- [04_prefix_sums.md](01_arrays_strings/notes/04_prefix_sums.md) — O(1) range queries; difference arrays; subarray-sum-K hash trick.
- [05_strings.md](01_arrays_strings/notes/05_strings.md) — immutability, encoding, common idioms.

**Problems** (each with cpp/py/js):
1. [Two Sum](01_arrays_strings/problems/01_two_sum/) — hash map; canonical worked example for the depth standard.
2. [Valid Palindrome](01_arrays_strings/problems/02_valid_palindrome/) — opposite-ends two-pointers with skip.
3. [3Sum](01_arrays_strings/problems/03_three_sum/) — sort + two pointers; duplicate-skip safety proof.
4. [Container With Most Water](01_arrays_strings/problems/04_container_with_most_water/) — discard-the-shorter-wall.
5. [Longest Substring Without Repeating Chars](01_arrays_strings/problems/05_longest_substring/) — sliding window with last-seen jump.
6. [Subarray Sum Equals K](01_arrays_strings/problems/06_subarray_sum_k/) — prefix sums + hash; works with negatives.
7. [Trapping Rain Water](01_arrays_strings/problems/07_trapping_rain_water/) — opposite-ends with running maxes.
8. [Minimum Window Substring](01_arrays_strings/problems/08_minimum_window/) — sliding window with `formed` counter.

---

## 02 — Hashing

The most-used data structure in production. **Owns master derivations #7, #8.**

**Notes:**
- [01_how_hashing_works.md](02_hashing/notes/01_how_hashing_works.md) — buckets, hash functions, collision strategies; **owns master derivation #7** (bucket-load O(1) expected).
- [02_using_hash_maps.md](02_hashing/notes/02_using_hash_maps.md) — eight idiomatic patterns covering ~95% of hash-map problems.
- [03_hash_set_vs_map.md](02_hashing/notes/03_hash_set_vs_map.md) — when to pick which.
- [04_collisions_and_attacks.md](02_hashing/notes/04_collisions_and_attacks.md) — adversarial inputs, the 2011 hash-flood attack; **owns master derivation #8** (seed randomization).

**Problems:**
1. [Group Anagrams](02_hashing/problems/01_group_anagrams/) — derived-key bucketing.
2. [Top K Frequent Elements](02_hashing/problems/02_top_k_frequent/) — bucket sort by frequency (escapes Ω(n log n)).
3. [Longest Consecutive Sequence](02_hashing/problems/03_longest_consecutive/) — set + sequence-start filter for O(n).
4. [LRU Cache](02_hashing/problems/04_lru_cache/) — hash + doubly linked list, both O(1).

---

## 03 — Linked Lists

Where pointers and recursion meet. **Owns master derivation #10.**

**Notes:**
- [01_internals.md](03_linked_lists/notes/01_internals.md) — what a node is, when linked lists genuinely beat arrays.
- [02_dummy_head.md](03_linked_lists/notes/02_dummy_head.md) — sentinel pattern that eliminates head-edge-cases.
- [03_fast_slow.md](03_linked_lists/notes/03_fast_slow.md) — Floyd's algorithm; **owns master derivation #10** (`L + M = kC` and the reset proof).
- [04_in_place_reverse.md](03_linked_lists/notes/04_in_place_reverse.md) — three-pointer reverse + recursive variant.

**Problems:**
1. [Reverse Linked List](03_linked_lists/problems/01_reverse/) — three-pointer pattern.
2. [Linked List Cycle II](03_linked_lists/problems/02_cycle_detect/) — Floyd's two-phase: find meet, then reset and walk to entry.
3. [Merge Two Sorted Lists](03_linked_lists/problems/03_merge_two_sorted/) — two pointers + dummy head.
4. [Remove Nth From End](03_linked_lists/problems/04_remove_nth_from_end/) — k-apart pointers; the n+1 offset.
5. [Reorder List](03_linked_lists/problems/05_reorder_list/) — compose middle + reverse + merge.

---

## 04 — Stacks & Queues

Including the killer **monotonic stack** pattern. **Owns master derivation #9.**

**Notes:**
- [01_stack_queue_basics.md](04_stacks_queues/notes/01_stack_queue_basics.md) — the two-stack-queue trick; stack overflow.
- [02_monotonic_stack.md](04_stacks_queues/notes/02_monotonic_stack.md) — the masterclass pattern; **owns master derivation #9** (push-once-pop-once amortized O(n)).
- [03_deque_tricks.md](04_stacks_queues/notes/03_deque_tricks.md) — sliding-window-max via monotonic deque.

**Problems:**
1. [Valid Parentheses](04_stacks_queues/problems/01_valid_parentheses/) — basic stack; LIFO matches nesting.
2. [Daily Temperatures](04_stacks_queues/problems/02_daily_temperatures/) — next-greater-element with monotonic stack.
3. [Next Greater Element II](04_stacks_queues/problems/03_next_greater/) — circular array; walk twice in one loop.
4. [Largest Rectangle in Histogram](04_stacks_queues/problems/04_largest_rectangle/) — both bounds known on pop; sentinel trick.
5. [Sliding Window Maximum](04_stacks_queues/problems/05_sliding_window_max/) — monotonic deque; both-end pops.

---

## 05 — Trees

Recursion's natural habitat.

**Notes:**
- [01_tree_basics.md](05_trees/notes/01_tree_basics.md) — anatomy; the recursion mantra (3 questions).
- [02_traversals.md](05_trees/notes/02_traversals.md) — pre/in/post/level-order; iterative in-order; Morris.
- [03_bst_invariant.md](05_trees/notes/03_bst_invariant.md) — BST recursive invariant; the bounds-validation technique.
- [04_recursion_patterns.md](05_trees/notes/04_recursion_patterns.md) — six canonical recursion shapes (compute, compute+global, pass-down, tuple-return, mutate, build).

**Problems:**
1. [Maximum Depth Of Binary Tree](05_trees/problems/01_max_depth/) — pure recursion (Pattern 1).
2. [Invert Binary Tree](05_trees/problems/02_invert/) — mutation recursion (Pattern 5).
3. [Validate BST](05_trees/problems/03_validate_bst/) — recursion with bounds (Pattern 3).
4. [Level Order Traversal](05_trees/problems/04_level_order/) — BFS with snapshot.
5. [Lowest Common Ancestor](05_trees/problems/05_lca/) — tuple-return + early-return on hit (Pattern 4).
6. [Diameter Of Binary Tree](05_trees/problems/06_diameter/) — recursion + global update (Pattern 2).
7. [Serialize / Deserialize](05_trees/problems/07_serialize/) — DFS pre-order with null markers (Pattern 6).

---

## 06 — Heaps & Priority Queues

The streaming-min workhorse. **Owns master derivation #6.**

**Notes:**
- [01_heap_internals.md](06_heaps/notes/01_heap_internals.md) — array-backed binary heap; **owns master derivation #6** (heapify is O(n), not O(n log n)).
- [02_top_k_pattern.md](06_heaps/notes/02_top_k_pattern.md) — heap-of-size-K; the killer trick.
- [03_two_heaps.md](06_heaps/notes/03_two_heaps.md) — running median via partition-around-pivot.

**Problems:**
1. [Kth Largest In Array](06_heaps/problems/01_kth_largest/) — min-heap of size k.
2. [K Closest Points To Origin](06_heaps/problems/02_k_closest/) — max-heap of size k; squared distance.
3. [Merge K Sorted Lists](06_heaps/problems/03_merge_k_lists/) — k-way merge with heap of cursors.
4. [Find Median From Data Stream](06_heaps/problems/04_median_stream/) — two heaps; push-move-rebalance.

---

## 07 — Graphs

The most general structure. Almost every system is a graph. **Owns master derivations #12, #13.**

**Notes:**
- [01_graph_basics.md](07_graphs/notes/01_graph_basics.md) — representations (adj list vs matrix); implicit graphs.
- [02_bfs_dfs.md](07_graphs/notes/02_bfs_dfs.md) — the two foundational traversals; BFS first-reach proof; three-color cycle detection.
- [03_topo_sort.md](07_graphs/notes/03_topo_sort.md) — Kahn's and DFS-based; **owns master derivation #13** (correctness of both).
- [04_shortest_paths.md](07_graphs/notes/04_shortest_paths.md) — BFS / Dijkstra / Bellman-Ford / Floyd-Warshall; **owns master derivation #12** (Dijkstra correctness, with explicit failure mode for negative weights).

**Problems:**
1. [Number Of Islands](07_graphs/problems/01_num_islands/) — DFS flood-fill on a grid.
2. [Clone Graph](07_graphs/problems/02_clone_graph/) — memoized DFS; "store before recurse" handles cycles.
3. [Course Schedule](07_graphs/problems/03_course_schedule/) — Kahn's topological sort; cycle detection free.
4. [Word Ladder](07_graphs/problems/04_word_ladder/) — BFS on implicit graph; pattern map for fast neighbors.
5. [Network Delay Time](07_graphs/problems/05_network_delay/) — Dijkstra; lazy deletion of stale heap entries.

---

## 08 — Dynamic Programming

The most-feared topic, demystified. **Owns master derivation #14.**

**Notes:**
- [01_what_is_dp.md](08_dynamic_programming/notes/01_what_is_dp.md) — DP from first principles; **owns master derivation #14** (optimal substructure + overlap + independence).
- [02_framework.md](08_dynamic_programming/notes/02_framework.md) — the 5-step procedure (define → state space → recurrence → base cases → evaluation order).
- [03_classic_patterns.md](08_dynamic_programming/notes/03_classic_patterns.md) — 8 canonical patterns + bitmask DP + interval DP.
- [04_space_optimization.md](08_dynamic_programming/notes/04_space_optimization.md) — rolling arrays; save-the-diagonal.

**Problems:**
1. [Climbing Stairs](08_dynamic_programming/problems/01_climbing_stairs/) — Fibonacci-flavored 1D DP; O(1) space.
2. [House Robber](08_dynamic_programming/problems/02_house_robber/) — 1D DP; greedy fails.
3. [Coin Change](08_dynamic_programming/problems/03_coin_change/) — unbounded knapsack; forward iteration.
4. [Longest Increasing Subsequence](08_dynamic_programming/problems/04_lis/) — DP O(n²) or patience sort O(n log n).
5. [Edit Distance](08_dynamic_programming/problems/05_edit_distance/) — 2D string DP; three operations exhaustive.
6. [Word Break](08_dynamic_programming/problems/06_word_break/) — 1D string segmentation.
7. [Maximum Subarray (Kadane's)](08_dynamic_programming/problems/07_max_subarray/) — extend-or-restart.

---

## 09 — Greedy & Backtracking

Two opposite philosophies. **Owns master derivation #11.**

**Notes:**
- [01_greedy.md](09_greedy_backtracking/notes/01_greedy.md) — when greedy works; **owns master derivation #11** (exchange argument template).
- [02_backtracking.md](09_greedy_backtracking/notes/02_backtracking.md) — try / undo / prune; pruning toolkit.

**Problems:**
1. [Jump Game](09_greedy_backtracking/problems/01_jump_game/) — greedy frontier-extension.
2. [Merge Intervals](09_greedy_backtracking/problems/02_merge_intervals/) — sort + greedy.
3. [Subsets](09_greedy_backtracking/problems/03_subsets/) — backtracking with `start` index.
4. [Permutations](09_greedy_backtracking/problems/04_permutations/) — backtracking with `used` array.
5. [Word Search](09_greedy_backtracking/problems/05_word_search/) — backtracking on grid; mark/unmark cells.
6. [N-Queens](09_greedy_backtracking/problems/06_n_queens/) — backtracking with column/diagonal pruning.

---

## 10 — Advanced

Four power tools: **Trie**, **Union-Find**, **Bit manipulation**, **Segment Tree**. **Owns master derivations #15, #16.**

**Notes:**
- [01_trie.md](10_advanced/notes/01_trie.md) — prefix-tree internals; **owns master derivation #16** (cost is O(L), not O(n)).
- [02_union_find.md](10_advanced/notes/02_union_find.md) — DSU with path compression and union by rank; **owns master derivation #15** (α(n) bound, sketch).
- [03_bit_manipulation.md](10_advanced/notes/03_bit_manipulation.md) — bitwise tricks; bitmask DP; XOR cancellation.
- [04_segment_tree.md](10_advanced/notes/04_segment_tree.md) — range queries with point updates; lazy propagation for range updates.

**Problems:**
1. [Implement Trie](10_advanced/problems/01_implement_trie/) — Trie basics with `is_end_of_word` flag.
2. [Word Search II](10_advanced/problems/02_word_search_ii/) — Trie + backtracking; unifies multi-word search.
3. [Connected Components](10_advanced/problems/03_connected_components/) — Union-Find with components counter.
4. [Single Number](10_advanced/problems/04_single_number/) — XOR cancellation; O(n) time, O(1) space.
5. [Counting Bits](10_advanced/problems/05_counting_bits/) — DP on bits; `count(i) = count(i // 2) + (i & 1)`.

---

## How to study this

1. Pick one module per week. Read **all** the notes before any problem.
2. For each problem: try it cold for ~25 minutes. If stuck, read only the **invariant** and **why-it-works** sections, not the algorithm code.
3. Implement in *all three languages* (cpp / py / js) — that's where the retention comes from.
4. After finishing the module, return to the *foundations recognition cheat sheet* and quiz yourself: "If I saw a problem with constraint X, what would I reach for?"
5. Revisit: every two weeks, pick three random problems from prior modules and re-solve. The forgetting curve is real; spaced repetition beats it.

When you encounter a complexity claim or library-call annotation in a problem README that you don't fully grasp, **follow the link** to its master derivation in [`MASTER_DERIVATIONS.md`](MASTER_DERIVATIONS.md). The curriculum is densely cross-linked — don't read it linearly.

## Beyond this curriculum

Once you're comfortable here:

- **Competitive programming** — Codeforces / AtCoder for tighter problems, more obscure tricks (FFT, advanced graph algorithms, lazy segment trees, persistent data structures).
- **Systems-design literature** — graph DB internals (Neo4j), search engines (Lucene), TPC-H benchmarks. You'll see DSA in the wild.
- **Domain depth** — pick one (compilers, distributed systems, ML) and learn its specific algorithms.

The patterns scale. The mindset is the same. Once you've internalized "every problem is a search through a constrained space, and the structure determines the algorithm" — you can apply it anywhere.

頑張って — gambatte.
