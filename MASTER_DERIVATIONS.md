# MASTER_DERIVATIONS.md — The Canonical Proof Index

A handful of derivations carry the weight of the entire curriculum. Each one is referenced by many files: the amortized-doubling argument is invoked every time a dynamic array, hash table, or `std::vector` appears; the aggregate-method template is used to prove the bound for monotonic stacks, two-stack queues, and sliding windows; the bucket-load proof for hash tables is cited by every `dict` / `unordered_map` / `Map` solution.

If we re-derived these in every file that uses them, the curriculum would drown in repetition, and small variations in phrasing across files would let the reader believe the proofs are problem-specific. They are not. They are general.

This file is the **index**. Each entry tells you:
1. **What the derivation proves**, in 2-3 sentences.
2. **Where the derivation actually lives** (the canonical home — that file owns the full proof).
3. **Which other files cite it** (the consumer list).

When writing a consumer file: link to the home, recap the result in 2-3 sentences, and apply it to your case. Do not re-prove the general statement.

When writing a home file: include the full derivation, named explicitly with the technique used (aggregate, potential, induction, exchange, etc.). Add an HTML anchor (`<a id="…"></a>` or markdown heading the link will land on) so consumers can deep-link.

---

## The 17 master derivations

### 1. Aggregate amortized analysis — the technique itself

Sum total work across `n` operations; divide by `n`; that's amortized cost per operation. Used whenever the *per-operation* cost is bursty but the *total* is predictable.

- **Home:** `00_foundations/02_complexity.md` — section "Amortized analysis: the aggregate method"
- **Consumers:** every file that uses the phrase "amortized O(…)". Specifically: `01_arrays_strings/notes/01_array_internals.md`, `02_hashing/notes/01_how_hashing_works.md`, `04_stacks_queues/notes/02_monotonic_stack.md`, `04_stacks_queues/notes/03_deque_tricks.md`, `06_heaps/notes/01_heap_internals.md`, `10_advanced/notes/02_union_find.md`, and most of the problem READMEs that use stacks/queues/hashes.

### 2. Dynamic-array doubling — total copy work ≤ 2n

When a dynamic array doubles its capacity on overflow, the total work over `n` pushes is `n` (the pushes themselves) plus the sum of all copy work `1 + 2 + 4 + … + n/2 + n` ≤ `2n`. Total ≤ `3n` ⟹ amortized O(1) per push. Linear growth (e.g., `+10` each time) gives `O(n²)` total → `O(n)` amortized — disastrous.

- **Home:** `01_arrays_strings/notes/01_array_internals.md` — section "Why doubling: the amortization proof"
- **Consumers:** `00_foundations/02_complexity.md` (linkback as the canonical aggregate-method example), `language_guides/{cpp,python,javascript}.md` (each language's growable list/array/vector references this), most problem READMEs that mutate arrays in a loop and want to claim O(1) push.

### 3. Why log n exists — constant-fraction elimination

If each step eliminates a constant fraction `α` of the remaining work, you finish in `⌈log₁/α(n)⌉` steps. Halving (`α = 1/2`) gives `log₂ n`. This is the ONE reason `log n` ever appears in algorithms; everywhere you see it, look for a halving.

- **Home:** `00_foundations/02_complexity.md` — section "Why log n exists"
- **Consumers:** binary search notes (whichever module covers it), `05_trees/notes/03_bst_invariant.md` (BST height under balance), `06_heaps/notes/01_heap_internals.md` (heap height), `07_graphs/notes/04_shortest_paths.md` (Dijkstra heap operations), `10_advanced/notes/04_segment_tree.md`, `03_linked_lists/notes/03_fast_slow.md` (Floyd's cycle math reuses divisor logic).

### 4. Comparison-sort lower bound — Ω(n log n) via log₂(n!)

Any comparison-based sorting algorithm corresponds to a binary decision tree with `n!` leaves (one per permutation). A tree with `n!` leaves has depth ≥ `log₂(n!)`. By Stirling, `log₂(n!) ≈ n log₂ n − n / ln 2 = Θ(n log n)`. So no comparison sort beats `Ω(n log n)`.

- **Home:** `00_foundations/02_complexity.md` — section "Why n log n is the wall for comparison sorts"
- **Consumers:** `language_guides/cpp.md` (introsort discussion), `language_guides/python.md` (Timsort), `language_guides/javascript.md` (`Array.prototype.sort`), any problem README whose solution begins "sort first" and wants to say *why* O(n log n) is the floor.

### 5. Master theorem — divide-and-conquer recurrences (3 cases)

For `T(n) = a · T(n/b) + f(n)` with `a ≥ 1`, `b > 1`: compare `f(n)` to `n^(log_b a)`.
- Case 1: `f(n) = O(n^(log_b a − ε))` ⟹ `T(n) = Θ(n^(log_b a))`
- Case 2: `f(n) = Θ(n^(log_b a) · log^k n)` ⟹ `T(n) = Θ(n^(log_b a) · log^(k+1) n)`
- Case 3: `f(n) = Ω(n^(log_b a + ε))` *and* regularity ⟹ `T(n) = Θ(f(n))`

- **Home:** `00_foundations/02_complexity.md` — section "The master theorem"
- **Consumers:** merge-sort discussion (any module that introduces it), `06_heaps/notes/01_heap_internals.md` (Floyd's build-heap recurrence as a sanity check), divide-and-conquer DPs in `08_dynamic_programming/notes/`, `10_advanced/notes/04_segment_tree.md` (build cost).

### 6. Heapify in O(n) — non-uniform-depth sum

A heap of `n` elements has ≈ `n/2` leaves, `n/4` nodes one level above, `n/8` two levels above, etc. Sift-down from level `i` (leaves at level 0) costs O(i). Total work: `Σ (n / 2^(i+1)) · i`, which sums to `O(n)` — not `O(n log n)`. The reason: most nodes are near the bottom and have nothing to sift down.

- **Home:** `06_heaps/notes/01_heap_internals.md` — section "Heapify is O(n), not O(n log n)"
- **Consumers:** `language_guides/python.md` (`heapq.heapify`), `language_guides/cpp.md` (`std::make_heap`), `06_heaps/problems/02_k_closest/README.md` (heapify-then-pop variant), bucket-sort discussion in `02_hashing/problems/02_top_k_frequent/README.md` (when comparing to heap-based top-K).

### 7. Hash map O(1) expected — bucket-load argument

With `n` items in `m` buckets and a hash function that distributes uniformly, the expected number of items in a bucket is the load factor `α = n/m`. With a resize policy keeping `α < threshold` (typically `0.75`), expected probe count per operation is bounded by a constant. Therefore expected get/set is O(1).

- **Home:** `02_hashing/notes/01_how_hashing_works.md` — section "Why O(1) expected: the bucket-load argument"
- **Consumers:** every problem README that uses a hash map (Two Sum, Group Anagrams, LRU Cache, Subarray Sum K, Longest Substring, Word Ladder, …), `language_guides/{cpp,python,javascript}.md` (each `dict` / `unordered_map` / `Map` row recaps this and points here).

### 8. Hash map O(n) worst case + seed randomization

If an adversary chooses keys that all hash to the same bucket (possible if the hash function is deterministic and known), every operation degrades to O(n). Real implementations defend by **randomizing the hash seed at startup**, so the adversary cannot precompute a colliding set. This is why `dict` / `unordered_map` / `Map` give O(n) worst case in theory but never in practice.

- **Home:** `02_hashing/notes/04_collisions_and_attacks.md` — section "Adversarial collisions and seed randomization"
- **Consumers:** every language guide's hash-map section, every problem README's "Library calls used" entry that mentions a hash map, `02_hashing/notes/01_how_hashing_works.md` (linkback for "worst case").

### 9. Monotonic stack/deque amortized O(n) — push-once-pop-once

In any monotonic-stack algorithm with input size `n`, each element is pushed at most once and popped at most once across the entire run. The inner `while` loop's total iterations across the outer loop sum to ≤ `n` (it pops, never pushes). Total work: `n` outer iterations + `n` pushes + `n` pops = `3n` = O(n). The aggregate-method bound is *tight*: there are inputs that force exactly `n` pops.

- **Home:** `04_stacks_queues/notes/02_monotonic_stack.md` — section "Why O(n): each element pushed once, popped once"
- **Consumers:** Daily Temperatures, Next Greater II, Largest Rectangle, Sliding Window Maximum (deque variant), Trapping Rain Water (alt approach), any problem README that uses the pattern.

### 10. Floyd's cycle detection — L + M = kC and the reset proof

Let the linked list have a non-cyclic prefix of length `L` and a cycle of length `C`. Slow advances 1 per step; fast advances 2. They meet inside the cycle after slow has taken `t` steps. At that point: slow has taken `t` steps, fast has taken `2t`, and the gap closes inside the cycle. The meeting point `M` (steps into the cycle from cycle entry) satisfies `L + M ≡ 0 (mod C)`. Therefore `L = kC − M` for some `k ≥ 1`. Reset slow to head; advance both at speed 1; slow reaches cycle entry after `L` steps; fast (starting at distance `M` from entry) reaches cycle entry after `kC − M` steps = `L`. They meet exactly at the entry.

- **Home:** `03_linked_lists/notes/03_fast_slow.md` — section "The math: why L + M = kC"
- **Consumers:** `03_linked_lists/problems/02_cycle_detect/README.md`, `03_linked_lists/problems/05_reorder_list/README.md` (only the find-middle half, not the full proof), `00_foundations/03_patterns.md` (linkback for the fast/slow pattern entry).

### 11. Exchange argument template — proving greedy correctness

To prove a greedy choice is optimal: assume an optimal solution OPT differs from greedy at the first step `k` where they diverge. Replace OPT's choice at step `k` with greedy's choice. Show (a) the replacement is feasible — the remaining problem can still be solved; (b) the replacement does not worsen the objective. Iterate until OPT becomes greedy. Therefore greedy is optimal.

- **Home:** `09_greedy_backtracking/notes/01_greedy.md` — section "The exchange argument template"
- **Consumers:** `09_greedy_backtracking/problems/02_merge_intervals/README.md`, `09_greedy_backtracking/problems/01_jump_game/README.md`, `00_foundations/03_patterns.md` (greedy entry — linkback only), `07_graphs/notes/04_shortest_paths.md` (Dijkstra's correctness uses the same flavor), Huffman discussion (if added).

### 12. Dijkstra correctness under non-negative weights

Maintain a "settled" set `S` and a distance estimate `d[v]` for every vertex. At each step, extract the unsettled vertex `u` with minimum `d[u]` and settle it. **Claim:** `d[u]` at the moment `u` is settled is the true shortest-path distance. **Proof by induction on settle order:** at the time `u` is extracted, any path to `u` not using already-settled vertices must leave `S` at some vertex `v ∉ S` with `d[v] ≥ d[u]` (else `v` would have been chosen). Adding the path's remaining (non-negative) edges only increases the cost. Therefore `d[u]` is final.

The non-negativity is essential: a negative edge after `v` could lower the total below `d[u]`, breaking the argument.

- **Home:** `07_graphs/notes/04_shortest_paths.md` — section "Why Dijkstra works (and why it needs non-negative weights)"
- **Consumers:** `07_graphs/problems/05_network_delay/README.md`, `00_foundations/03_patterns.md` (shortest-paths entry), language guides where `priority_queue` is exemplified by Dijkstra.

### 13. Topological sort correctness — Kahn + DFS post-order reverse

**Kahn's algorithm:** at every step, a non-empty DAG contains at least one zero-in-degree vertex (proof: follow predecessor edges; in a DAG, the chain cannot loop, so it terminates at a sourceless vertex). Remove that vertex; the rest is still a DAG. Repeat. The order of removal is a topological order. Cycle detection is free: if the algorithm gets stuck before processing all vertices, the remaining graph has no zero-in-degree vertex, which means a cycle.

**DFS post-order reverse:** by structural induction on the DFS tree, every vertex is appended to the post-order list *after* all its descendants. Reversing puts each vertex *before* all its descendants — i.e., before all vertices it can reach. That is the topological order.

- **Home:** `07_graphs/notes/03_topo_sort.md` — sections "Kahn's correctness" and "DFS post-order reverse"
- **Consumers:** `07_graphs/problems/03_course_schedule/README.md`, `08_dynamic_programming/notes/` (DP-on-DAG when added), `00_foundations/03_patterns.md` (topo-sort entry).

### 14. DP correctness — overlapping subproblems + optimal substructure

A problem admits dynamic programming iff (a) **optimal substructure**: an optimal solution to the problem contains optimal solutions to its subproblems, and (b) **overlapping subproblems**: the same subproblem is encountered multiple times in the recursion tree.

(a) gives the recurrence; (b) gives the speedup. Memoization preserves correctness because each subproblem is solved once and its answer reused. Induction on the partial order of states (smaller depends only on smaller) shows the table is filled correctly.

The classic failure mode: **longest *simple* path** has optimal substructure on paths but the subproblems aren't independent — the path used to reach a vertex affects which vertices remain available. Without independence, DP fails.

- **Home:** `08_dynamic_programming/notes/01_what_is_dp.md` — section "Why memoization works: optimal substructure + independence"
- **Consumers:** every problem README in `08_dynamic_programming/`, `00_foundations/03_patterns.md` (DP entry).

### 15. Union-Find α(n) — path compression + union by rank (sketch)

With both **path compression** (every find flattens the queried subtree) and **union by rank** (smaller tree's root attaches to larger tree's root), the amortized cost per operation is `O(α(n))`, where `α` is the inverse Ackermann function. For all practical `n` (up to roughly `2^65536`), `α(n) ≤ 4`.

A full proof uses the potential method with a carefully designed `Φ`. Sketch: each node's "level" measures how many times its rank can grow before its grandparent's rank exceeds it; path compression moves nodes through levels at a controlled rate; the total level transitions across `m` operations is bounded by `O(m · α(n))`. The detail is genuinely subtle; we sketch the intuition and link to Tarjan's original paper for the full argument.

- **Home:** `10_advanced/notes/02_union_find.md` — section "Why α(n): the path-compression potential argument (sketch)"
- **Consumers:** `10_advanced/problems/03_connected_components/README.md`, `07_graphs/problems/01_num_islands/README.md` (alt approach), Kruskal MST discussion (if added).

### 16. Trie cost — O(|word|), not O(n)

A trie of `n` strings supports insert and lookup in O(L), where `L` is the length of the queried word. The cost is independent of `n`. **Why:** insert and lookup walk one root-to-node path of length `L`. The total memory is bounded by the sum of unique prefixes — at most `Σ |word_i|` characters, often much less due to prefix sharing.

This is the killer feature: a hash-map of `n` strings has hash-cost O(L) per lookup *plus* potential collision costs; a trie has O(L) deterministic, with the bonus of cheap prefix-aware operations (autocomplete, prefix counting) the hash cannot match.

- **Home:** `10_advanced/notes/01_trie.md` — section "Why O(L): one root-to-leaf walk"
- **Consumers:** `10_advanced/problems/01_implement_trie/README.md`, `10_advanced/problems/02_word_search_ii/README.md`, `00_foundations/03_patterns.md` (trie entry, if added).

### 17. Two-pointer monotonicity — discarding the wrong pointer

In opposite-ends two-pointers on a sorted array seeking a target sum: if `a[lo] + a[hi] > target`, moving `lo` right keeps `hi` paired with a *larger* lo, raising the sum further from target — useless. So `hi` must move left, and `a[hi]` cannot appear in any solution. Symmetric argument for `<`.

In sliding window: if a window `[l, r]` is valid and the property is monotone (extending right preserves invalidity once broken; shrinking left can restore validity), then for each `r` there is at most one `l` worth considering, namely the leftmost that keeps the window valid. The two pointers each move forward at most `n` times across the whole run. Total work: `2n` = O(n).

- **Home:** `01_arrays_strings/notes/02_two_pointers.md` (opposite-ends version) and `01_arrays_strings/notes/03_sliding_window.md` (variable-window version)
- **Consumers:** Container With Most Water, 3Sum, Valid Palindrome, Longest Substring Without Repeating Chars, Minimum Window Substring, Trapping Rain Water (alt approach), every problem README that opens with "two pointers" or "sliding window."

---

## How to write a consumer reference

A consumer file should look like this when invoking a master derivation:

> Each index is pushed onto the stack at most once and popped at most once. By the [aggregate amortized argument](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) — sum total work across all iterations — the inner `while` does ≤ `n` pops in total, so the algorithm is O(n).

Three things happened:
1. The link names what's being invoked.
2. The argument is recapped in one clause so the reader can stay in flow.
3. The application to *this* problem is stated explicitly (≤ `n` pops here).

Do not write:
> The amortized analysis gives O(n).

That sentence cites nothing, recaps nothing, and applies nothing.

---

## Maintenance

When you add a new master derivation:
1. Add the entry here.
2. Pick a canonical home file.
3. Write the full derivation in the home file with a unique anchor heading.
4. Find every existing consumer and replace any inline re-derivation with a link.

When you discover a re-derivation in a consumer file, the consumer is wrong — fix it by linking up.
