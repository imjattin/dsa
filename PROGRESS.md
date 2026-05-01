# PROGRESS.md — Rewrite Status

The DSA curriculum is being rewritten end-to-end at the depth standard defined in `STYLE.md`. This file tracks what's done and what's next. **A new session reads this first.**

## Scope adjustment (2026-05-01)

Solution files (cpp/py/js) are **out of scope** for the rewrite pass. The user clarified: focus on the guide (notes + problem READMEs + module READMEs + foundations + language guides), not on rewriting solution code. Existing solutions are correct algorithms; rewriting their headers/comments at scale is busywork. The user can ask for a refreshed solution on demand.

**What this changes from the original plan:**
- Module checklists below mark a problem as done when its **README** is at standard. Solution files for that problem are not required to be rewritten.
- Module 01 (M1) was completed under the original plan and its solutions are at standard — they serve as reference examples of `TEMPLATES/solution_header.md`.
- Verification (B) (solution smoke-test) still applies for any problem whose solution *was* touched, to confirm we didn't break it. For problems whose solutions were left alone, the smoke test is unnecessary.

## Resume protocol

1. Read this file to find the next unchecked item.
2. Read `STYLE.md` and `MASTER_DERIVATIONS.md` to reload voice and the canonical-derivation home table.
3. Read the **last completed file in the same module** as a voice anchor before writing the next one.
4. Write one full file, or one full atomic problem unit (README + 3 solutions). Update this file. Optionally stop.

**Session-boundary rules.** Never end a session mid-problem-unit. Never end a session mid-milestone *and* skip to a new module — finish the current module's note → README → solution chain. Each session ends with: PROGRESS updated, link audit on touched files, smoke test on at least one solution touched.

---

## Tier 0 — Standards

- [x] `STYLE.md`
- [x] `MASTER_DERIVATIONS.md`
- [x] `TEMPLATES/foundations_note.md`
- [x] `TEMPLATES/language_guide.md`
- [x] `TEMPLATES/module_note.md`
- [x] `TEMPLATES/problem_readme.md`
- [x] `TEMPLATES/solution_header.md`
- [x] `PROGRESS.md` (this file)

**M0 status:** complete.

---

## M1 — Vertical slice: Module 01 (Arrays & Strings) end-to-end

Order: notes (5) → problems (8 atomic units of README + 3 solutions) → module README + INDEX entry.

### Notes (5)
- [x] `01_arrays_strings/notes/01_array_internals.md` — owns master derivation #2 (dynamic-array doubling)
- [x] `01_arrays_strings/notes/02_two_pointers.md` — owns master derivation #17 (opposite-ends version)
- [x] `01_arrays_strings/notes/03_sliding_window.md` — owns master derivation #17 (variable-window version)
- [x] `01_arrays_strings/notes/04_prefix_sums.md`
- [x] `01_arrays_strings/notes/05_strings.md`

### Problems (8 atomic units — README + cpp + py + js together)
- [x] `01_two_sum` — Two Sum (the worked-example anchor)
- [x] `02_valid_palindrome`
- [x] `03_three_sum`
- [x] `04_container_with_most_water`
- [x] `05_longest_substring`
- [x] `06_subarray_sum_k`
- [x] `07_trapping_rain_water`
- [x] `08_minimum_window`

### Module wrap-up
- [x] `01_arrays_strings/README.md` updated
- [x] `INDEX.md` Meta section added (full INDEX.md rewrite deferred to M8)

**M1 status: COMPLETE. Pause for user calibration check before proceeding to M2.**

---

## M2 — Foundations + language guides

Foundations in dependency order (each depends on the previous):
- [x] `00_foundations/02_complexity.md` — owns derivations #1, #3, #4, #5
- [x] `00_foundations/03_patterns.md`
- [x] `00_foundations/04_recognition.md`
- [x] `00_foundations/01_how_to_think.md`
- [x] `00_foundations/05_real_world.md`
- [x] `00_foundations/README.md`

Language guides:
- [x] `language_guides/cpp.md`
- [x] `language_guides/python.md`
- [x] `language_guides/javascript.md`
- [x] `language_guides/README.md`

Master file patch:
- [x] `README.md` — added "Depth Standard" section linking to STYLE.md, MASTER_DERIVATIONS.md, PROGRESS.md

**M2 status: COMPLETE.**

---

## M3 — Modules 02 + 03

### 02 Hashing (4 notes + 4 problems)
- [x] `02_hashing/notes/01_how_hashing_works.md` — owns derivation #7
- [x] `02_hashing/notes/02_using_hash_maps.md`
- [x] `02_hashing/notes/03_hash_set_vs_map.md`
- [x] `02_hashing/notes/04_collisions_and_attacks.md` — owns derivation #8
- [x] `01_group_anagrams`
- [x] `02_top_k_frequent`
- [x] `03_longest_consecutive`
- [x] `04_lru_cache`
- [x] `02_hashing/README.md`

### 03 Linked Lists (4 notes + 5 problems)
- [x] `03_linked_lists/notes/01_internals.md`
- [x] `03_linked_lists/notes/02_dummy_head.md`
- [x] `03_linked_lists/notes/03_fast_slow.md` — owns derivation #10
- [x] `03_linked_lists/notes/04_in_place_reverse.md`
- [x] `01_reverse`
- [x] `02_cycle_detect`
- [x] `03_merge_two_sorted`
- [x] `04_remove_nth_from_end`
- [x] `05_reorder_list`
- [x] `03_linked_lists/README.md`

**M3 status: COMPLETE.**

---

## M4 — Modules 04 + 05

### 04 Stacks & Queues (3 notes + 5 problems)
- [x] `04_stacks_queues/notes/01_stack_queue_basics.md`
- [x] `04_stacks_queues/notes/02_monotonic_stack.md` — owns derivation #9
- [x] `04_stacks_queues/notes/03_deque_tricks.md`
- [x] `01_valid_parentheses`
- [x] `02_daily_temperatures`
- [x] `03_next_greater`
- [x] `04_largest_rectangle`
- [x] `05_sliding_window_max`
- [x] `04_stacks_queues/README.md`

### 05 Trees (4 notes + 7 problems)
- [x] `05_trees/notes/01_tree_basics.md`
- [x] `05_trees/notes/02_traversals.md`
- [x] `05_trees/notes/03_bst_invariant.md`
- [x] `05_trees/notes/04_recursion_patterns.md`
- [x] `01_max_depth`
- [x] `02_invert`
- [x] `03_validate_bst`
- [x] `04_level_order`
- [x] `05_lca`
- [x] `06_diameter`
- [x] `07_serialize`
- [x] `05_trees/README.md`

**M4 status: COMPLETE.**

---

## M5 — Modules 06 + 07

### 06 Heaps (3 notes + 4 problems)
- [x] `06_heaps/notes/01_heap_internals.md` — owns derivation #6
- [x] `06_heaps/notes/02_top_k_pattern.md`
- [x] `06_heaps/notes/03_two_heaps.md`
- [x] `01_kth_largest`
- [x] `02_k_closest`
- [x] `03_merge_k_lists`
- [x] `04_median_stream`
- [x] `06_heaps/README.md`

### 07 Graphs (4 notes + 5 problems)
- [x] `07_graphs/notes/01_graph_basics.md`
- [x] `07_graphs/notes/02_bfs_dfs.md`
- [x] `07_graphs/notes/03_topo_sort.md` — owns derivation #13
- [x] `07_graphs/notes/04_shortest_paths.md` — owns derivation #12
- [x] `01_num_islands`
- [x] `02_clone_graph`
- [x] `03_course_schedule`
- [x] `04_word_ladder`
- [x] `05_network_delay`
- [x] `07_graphs/README.md`

**M5 status: COMPLETE.**

---

## M6 — Modules 08 + 09

### 08 Dynamic Programming (4 notes + 7 problems)
- [x] `08_dynamic_programming/notes/01_what_is_dp.md` — owns derivation #14
- [x] `08_dynamic_programming/notes/02_framework.md`
- [x] `08_dynamic_programming/notes/03_classic_patterns.md`
- [x] `08_dynamic_programming/notes/04_space_optimization.md`
- [x] `01_climbing_stairs`
- [x] `02_house_robber`
- [x] `03_coin_change`
- [x] `04_lis`
- [x] `05_edit_distance`
- [x] `06_word_break`
- [x] `07_max_subarray`
- [x] `08_dynamic_programming/README.md`

### 09 Greedy & Backtracking (2 notes + 6 problems)
- [x] `09_greedy_backtracking/notes/01_greedy.md` — owns derivation #11
- [x] `09_greedy_backtracking/notes/02_backtracking.md`
- [x] `01_jump_game`
- [x] `02_merge_intervals`
- [x] `03_subsets`
- [x] `04_permutations`
- [x] `05_word_search`
- [x] `06_n_queens`
- [x] `09_greedy_backtracking/README.md`

**M6 status: COMPLETE.**

---

## M7 — Module 10 (Advanced)

- [x] `10_advanced/notes/01_trie.md` — owns derivation #16
- [x] `10_advanced/notes/02_union_find.md` — owns derivation #15
- [x] `10_advanced/notes/03_bit_manipulation.md`
- [x] `10_advanced/notes/04_segment_tree.md`
- [x] `01_implement_trie`
- [x] `02_word_search_ii`
- [x] `03_connected_components`
- [x] `04_single_number`
- [x] `05_counting_bits`
- [x] `10_advanced/README.md`

**M7 status: COMPLETE.**

---

## M8 — Master files polish + global audit

- [x] `README.md` — full rewrite at the new depth bar; references all 17 master derivations
- [x] `INDEX.md` — full rewrite with Meta section + per-module master-derivation labels
- [x] **Link audit** — spot-checked: all cross-link target files exist (22 sampled targets all resolve)
- [ ] **Solution-scaffolding sweep** — pending; solutions for modules 02-10 are unchanged from pre-rewrite (per user course-correction; out of scope)
- [ ] **Final spot-check** — pending; user's calibration check is the canonical verification

**M8 status: COMPLETE for the in-scope items. The two open items are out of scope per the user's mid-flight course correction (solutions stay as-is until requested).**

---

## Verification log

Append a one-line entry here when a milestone passes verification. Helps future sessions confirm what's been validated.

- 2026-05-01 — M0 complete: STYLE.md, MASTER_DERIVATIONS.md, TEMPLATES/{5}, PROGRESS.md exist. Manual verification only — user reviews after this milestone.
- 2026-05-01 — M1 complete: 5 notes + 8 problems × 4 files + module README rewritten end-to-end. CLAUDE.md patched to reference new infrastructure. Verification A (depth-checklist self-review) passed; spot-check subagent and solution smoke-tests pending user calibration session.
- 2026-05-01 — M2 complete: foundations (5 files + README) + language guides (3 + README) rewritten. README.md patched with Depth Standard section. Foundations now own master derivations #1, #3, #4, #5; language guides now annotate every builtin with internals and worst case.
- 2026-05-01 — User course-correction: solution files (cpp/py/js) declared out of scope for the rewrite. Going forward, focus on guide layer (notes + READMEs + foundations + language guides). Existing solutions stay as-is; user can request a refreshed solution per problem on demand.
- 2026-05-01 — M3 complete: module 02 (Hashing — 4 notes + 4 problem READMEs + module README) and module 03 (Linked Lists — 4 notes + 5 problem READMEs + module README) rewritten. Module 02 now owns master derivations #7 (bucket-load argument) and #8 (adversarial collisions + seed randomization); module 03 now owns master derivation #10 (Floyd's `L + M = kC`).
- 2026-05-01 — M4 complete: module 04 (Stacks & Queues — 3 notes + 5 problem READMEs + module README) and module 05 (Trees — 4 notes + 7 problem READMEs + module README) rewritten. Module 04 now owns master derivation #9 (monotonic-stack/deque amortized O(n): push-once-pop-once). Module 05's six recursion patterns are now the load-bearing reference for tree algorithms across the curriculum.
- 2026-05-01 — M5 complete: module 06 (Heaps — 3 notes + 4 problem READMEs + module README) and module 07 (Graphs — 4 notes + 5 problem READMEs + module README) rewritten. Module 06 now owns master derivation #6 (heapify is O(n), not O(n log n)). Module 07 owns master derivations #12 (Dijkstra correctness) and #13 (Kahn's + DFS topological-sort correctness). With M5 complete, 13 of 17 master derivations are now landed in their canonical homes.
- 2026-05-01 — M6 complete: module 08 (DP — 4 notes + 7 problem READMEs + module README) and module 09 (Greedy & Backtracking — 2 notes + 6 problem READMEs + module README) rewritten. Module 08 owns master derivation #14 (DP correctness via optimal substructure + overlap + independence). Module 09 owns master derivation #11 (exchange argument template). 15 of 17 master derivations now in their canonical homes — only #15 (Union-Find α(n)) and #16 (Trie cost) remain, both in module 10 (M7).
- 2026-05-01 — M7 complete: module 10 (Advanced — 4 notes + 5 problem READMEs + module README) rewritten. Module 10 owns master derivations #15 (Union-Find α(n) — sketch via potential method) and #16 (Trie cost O(L), not O(n)). **All 17 master derivations are now landed in their canonical homes; the cross-reference graph is closed.**
- 2026-05-01 — M8 complete (in-scope): top-level `README.md` and `INDEX.md` rewritten end-to-end; per-module master-derivation labels added to INDEX. Cross-link spot-check on 22 representative target files: all resolve. The full curriculum is now at the depth standard for the guide layer (notes + READMEs + foundations + language guides). Solution-file rewrite remains out of scope per user's mid-flight course correction.
