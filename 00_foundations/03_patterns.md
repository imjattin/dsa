# The 14 Patterns

> Conforms to `TEMPLATES/foundations_note.md`.

## What this file is

This file answers the question: *what's the smallest set of recognition templates I can carry into any new problem and still cover most of what I'll encounter?* By the end, you should be able to read a fresh problem statement, run the constraint and phrasing through 14 mental checks, and know within 30 seconds which one or two of them likely apply.

These aren't recipes — they're **taxonomies**. Each pattern is a *shape of structure-exploitation*: "the input has property X, so we can avoid checking Y by doing Z." The pattern's correctness depends on the structure; if the structure is missing, the pattern is wrong.

## First-principles intuition

Every algorithmic problem is a *search through a space of candidate answers*, with constraints that let you skip most of the space. Brute force enumerates every candidate. A clever algorithm uses the input's *structure* to **discard or summarize** large parts of the space without examining them individually.

The 14 patterns are the 14 main *kinds of structure* that admit such discards:

- Sorted? → discard via comparison (two pointers, binary search).
- Repeated subproblems? → cache and reuse (DP).
- Local choice provably optimal? → take it (greedy).
- Tree-like decomposition? → divide and conquer.
- Graph relationships? → BFS/DFS over the graph.
- Frequency / lookup → hash.
- Order matters with nesting? → stack.
- Top-K of streaming data? → heap.

Each pattern below names the structure it exploits, the discard it enables, and the proof that the discard is safe. Without that proof, the pattern isn't a pattern — it's a guess.

## The formal statement: 14 patterns

For each pattern: the structural signal, the algorithmic idea, the proof technique, the canonical complexity, and a one-line worked example.

### 1. Two pointers

**Structure exploited.** Sortedness (or analogous monotonicity) of the input.

**Discard.** From a candidate range `[l, r]`, the comparison `a[l]` vs `a[r]` (against a target, or against each other) lets you discard one of the two endpoints from any solution. The discard reduces the range by 1 per step.

**Proof technique.** [Discard-by-monotonicity](../01_arrays_strings/notes/02_two_pointers.md#why-correct-the-discard-is-proved-not-asserted) (master derivation #17). Termination by the [monovariant](../STYLE.md#glossary-of-recurring-proof-techniques) `right − left`.

**Complexity.** O(n).

**Example.** Two-sum on a sorted array: `[-2, -1, 0, 1, 3, 4, 5, 7]`, target 4. Pointers at `(0, 7)` give sum 5; discard `7`. `(0, 6)` gives 3; discard `-2`. `(1, 6)` gives 4; return.

### 2. Sliding window

**Structure exploited.** A property monotone in window length: extending the window cannot fix a previously-broken invariant.

**Discard.** Once an invariant is broken at `[l, r]`, no window `[l, r']` with `r' ≥ r` can be valid (extending only makes it worse). So `l` must advance — and after each `l` advance, `[l+1, r], [l+2, r], …` are *prefixes* of subwindows of the original, so the validity check resumes from where shrinking restored it.

**Proof technique.** [Aggregate amortized argument](02_complexity.md#aggregate-amortized-analysis) — both pointers move forward only, ≤ `2n` total advances.

**Complexity.** O(n).

**Counterexample.** "Subarray sum = K" with possibly-negative values is *not* monotone in length: adding a negative can fix a too-large sum. Sliding window fails. Use [prefix sums + hash](../01_arrays_strings/notes/04_prefix_sums.md) instead.

### 3. Fast / slow pointers (Floyd's)

**Structure exploited.** A linked structure where pointers can move at different speeds; cycles, if present, are reachable from both pointers.

**Discard.** No discard per se; the *speed differential* guarantees a meeting inside any cycle. The math (`L + M ≡ 0 mod C`) lets you walk to the cycle entry from the meeting point.

**Proof technique.** [Pigeonhole](../STYLE.md#glossary-of-recurring-proof-techniques) (a cycle of length `C` forces a collision within `C` steps once both pointers are inside it) plus the meet-point math derivation.

**Complexity.** O(n).

**Canonical example.** [Linked list cycle II](../03_linked_lists/problems/02_cycle_detect/) — find the *start* of a cycle, not just whether one exists.

### 4. Prefix sums / difference arrays

**Structure exploited.** Telescoping: `sum(a[l..r]) = P[r+1] − P[l]` where `P` is the prefix-sum array. Range queries become point differences.

**Discard.** No element is discarded; the *recomputation* is discarded. After O(n) preprocessing, every range query is O(1) instead of O(r − l).

**Proof technique.** [Algebraic identity](../01_arrays_strings/notes/04_prefix_sums.md#why-correct-the-prefix-difference-identity) (no induction needed — it's literally substitution).

**Complexity.** O(n) preprocessing, O(1) per query.

**Critical use.** Subarray-sum-equals-K with negatives: hash map of prefix sums to counts gives O(n). The reason this beats sliding window is precisely that prefix sums *don't require monotonicity*.

### 5. Hash map / set

**Structure exploited.** A "have I seen X before?" or "what's the count of X?" question over a finite domain.

**Discard.** For any pair-search question, instead of scanning all earlier positions, look up in O(1) expected time.

**Proof technique.** [Bucket-load argument](../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) (master derivation #7) for the O(1) expected per operation. Worst case is O(n), prevented in practice by [seed randomization](../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization).

**Complexity.** O(n) expected per scan.

**Pitfall.** Hash maps don't preserve order (unless the language guarantees insertion-order, like Python 3.7+ `dict` and JS `Map`). Custom keys need a hash function. Mutable keys break hashing.

### 6. Binary search

**Structure exploited.** A monotone predicate `cond(i)` over a sorted index range — once `cond` becomes true, it stays true (or vice versa).

**Discard.** At each step, check `cond(mid)`. The answer is in one half of the current range; discard the other.

**Proof technique.** [Why log n exists](02_complexity.md#why-log-n-exists) (master derivation #3) — each step halves the candidate range.

**Complexity.** O(log n).

**Generalization: binary search on the answer.** When the answer space (not the input) admits a monotone feasibility check, binary-search-on-the-answer applies. "Minimum capacity to ship in D days" — the answer lies in `[max(weights), sum(weights)]`; feasibility is monotone in capacity. Binary search the answer with O(log(answer_range) × O(check)) cost.

### 7. Recursion and backtracking

**Structure exploited.** A combinatorial search space that decomposes recursively into smaller, independent sub-spaces — usually with a "tried this prefix; what suffixes complete it?" structure.

**Discard.** Pruning. If the partial solution's prefix can be proven infeasible, skip its entire suffix subtree.

**Proof technique.** [Structural induction](../STYLE.md#glossary-of-recurring-proof-techniques) on the search tree.

**Complexity.** Worst case combinatorial (`2^n`, `n!`); practical performance dominated by pruning.

**Skeleton.**
```
def backtrack(state):
    if is_complete(state):
        record(state); return
    for choice in choices(state):
        if is_valid(state, choice):    # the prune
            apply(state, choice)
            backtrack(state)
            undo(state, choice)        # the "back"
```

**Pruning is everything.** N-Queens with row/diagonal pruning solves `n = 20` in milliseconds; without pruning, `n = 12` already times out.

### 8. BFS

**Structure exploited.** Distance from a source in an unweighted graph (or any graph with all edges of equal weight).

**Discard.** When you first reach a vertex, you've reached it via the shortest path; future reachings are longer and can be ignored. Mark visited *at enqueue time* to enforce this.

**Proof technique.** [Loop invariant](../STYLE.md#glossary-of-recurring-proof-techniques): "after processing the queue's current layer, every vertex at distance ≤ k has been settled with its true shortest distance."

**Complexity.** O(V + E).

**Pitfall.** Marking visited at *dequeue* time (instead of enqueue) lets the same vertex be enqueued multiple times — same asymptotic cost but messier and depending on the graph density, can spike memory.

### 9. DFS

**Structure exploited.** Tree-or-graph structure that the recursion can ride along (each call processes one node and recurses on neighbors).

**Discard.** A visited-set prevents re-exploration of already-finished subtrees.

**Proof technique.** Structural induction (for trees) or [three-color invariant](../07_graphs/notes/02_bfs_dfs.md) for cycle detection in directed graphs.

**Complexity.** O(V + E).

**Pitfall.** Stack overflow on deep recursion (Python's default 1000-frame limit; deep trees of 10⁶ nodes will crash). Switch to an explicit stack for arbitrarily deep DFS.

### 10. Topological sort

**Structure exploited.** A DAG (no cycles) — if cycles exist, no topological order exists.

**Discard.** A vertex with no incoming edges has no unmet dependencies; emit it now and remove its outgoing edges from consideration.

**Proof technique.** [Kahn's correctness + DFS post-order reverse](../07_graphs/notes/03_topo_sort.md#kahns-correctness) (master derivation #13).

**Complexity.** O(V + E).

**Cycle detection is free.** Kahn's emits fewer than `n` vertices iff the graph has a cycle. DFS detects cycles via a back edge to a gray (in-stack) vertex.

### 11. Heap / priority queue

**Structure exploited.** Need fast access to the *minimum* (or maximum) of a dynamic collection, plus insert / extract — but you don't need the full sorted order.

**Discard.** A heap is a *partial* order — just enough invariant (`parent ≤ children`) to find the min in O(1) and update it in O(log n), without paying for sort's `O(n log n)`.

**Proof technique.** [Why log n exists](02_complexity.md#why-log-n-exists) (sift-up/sift-down halve the depth). [Heapify O(n) sum](../06_heaps/notes/01_heap_internals.md#heapify-is-on-not-on-log-n) is master derivation #6.

**Complexity.** O(log n) per insert/extract; O(n) for build-from-scratch.

**Top-K trick.** Maintain a min-heap of size `k`. For each new element, push then pop if size > k. The heap holds the K *largest*. O(n log k) total — beats `O(n log n)` full sort when `k ≪ n`.

### 12. Dynamic programming

**Structure exploited.** Optimal substructure (the optimal whole is built from optimal parts) and overlapping subproblems (the same subproblem is encountered multiple times in the naive recursion).

**Discard.** Memoization — once a subproblem is solved, never re-solve it. Convert exponential recursion into polynomial work over the state space.

**Proof technique.** [DP correctness](../08_dynamic_programming/notes/01_what_is_dp.md#why-memoization-works-optimal-substructure-independence) (master derivation #14).

**Complexity.** O(states × transition_cost). With state of dimension `d` and value range `r`, total time is O(r^d × t).

**Two phrasings.**
- **Memoization** (top-down): write the natural recursion, add a cache. Easier to think through; uses recursion stack.
- **Tabulation** (bottom-up): identify the dependency order; fill a table. Faster constant factor; iterative.

Pick whichever you can write correctly. Same asymptotics.

### 13. Greedy

**Structure exploited.** A greedy choice property — the locally optimal choice is part of *some* globally optimal solution.

**Discard.** No backtracking, no DP table — just take the greedy choice and commit.

**Proof technique.** [Exchange argument](../09_greedy_backtracking/notes/01_greedy.md#the-exchange-argument-template) (master derivation #11). Show that any non-greedy optimal solution can be "fixed" to look like the greedy one without worsening the objective.

**Complexity.** Usually O(n log n) (sort + linear scan) or O(n).

**Famous wins.** Activity selection (sort by end time), Huffman coding, Dijkstra (greedy + priority queue), Kruskal/Prim, fractional knapsack, gas-station.

**Famous failures.** 0/1 knapsack (greedy by value/weight ratio doesn't always win), longest path in DAG, coin change with arbitrary denominations.

**Rule.** If you suspect greedy, *prove it via exchange argument* before coding. If you can't sketch the proof in 30 seconds, distrust it and try DP.

### 14. Bit manipulation

**Structure exploited.** Integers are arrays of bits; bitwise operations parallelize across all bits at once.

**Discard.** Counting set bits, isolating low bits, XOR cancellation — primitive operations that replace explicit loops with one machine instruction.

**Proof technique.** Mostly direct algebraic manipulation; [pigeonhole](../STYLE.md#glossary-of-recurring-proof-techniques) for "find duplicate via XOR" arguments.

**Complexity.** O(1) per operation; O(2^n) for bitmask DP over `n` ≤ 20 elements.

**Killer tricks** (each fully derived in [`10_advanced/notes/03_bit_manipulation.md`](../10_advanced/notes/03_bit_manipulation.md)):
- `x & (x − 1)` — clears the lowest set bit; iterating until zero counts the bits.
- `x & −x` — isolates the lowest set bit (relies on two's-complement).
- XOR is its own inverse: `a ⊕ b ⊕ b = a` — find the unique element when others appear twice.
- `1 << i` — the i-th bit. Iterate subsets of a mask: `for s = mask; s > 0; s = (s − 1) & mask`.

## Recognition triggers — phrasing → pattern

| Phrase or constraint | First instinct |
|---|---|
| "all pairs / two numbers that..." | hash map or two pointers |
| "longest / shortest substring or subarray with property" | sliding window (if monotone) or prefix sums (otherwise) |
| "sorted array" | binary search or two pointers |
| "kth smallest / k most frequent" | heap of size k or quickselect |
| "all permutations / combinations / subsets" | backtracking |
| "minimum / maximum cost path / value" | DP or Dijkstra |
| "is it possible to..." | DFS/BFS or DP |
| "in-order / level-order" | tree traversal |
| "next greater / smaller" | monotonic stack |
| "shortest path in unweighted graph" | BFS |
| "topological order / dependencies" | topological sort |
| "groups / connected components" | Union-Find or DFS |
| "running median / streaming top-K" | heap (one or two) |
| "matching parentheses / nested structure" | stack |
| "rate limit / window of time" | sliding window |

## Canonical examples and counterexamples

**Canonical: pattern recognition is the hard part.** Once you've matched the pattern, the algorithm follows. Senior engineers spend 80% of their time on the *match* step and 20% on the *implement* step. Juniors invert that ratio.

**Counterexample: forcing a pattern that doesn't fit.** "Subarray sum = K with negatives" looks like a sliding-window problem (it's a contiguous-subarray problem on an array). But the [monotonicity requirement](../01_arrays_strings/notes/03_sliding_window.md#the-monotonicity-requirement) fails — sliding window is wrong. Reach for prefix sums + hash. Trying to force the wrong pattern wastes 30 minutes; correctly diagnosing the constraint that disqualifies it takes 30 seconds.

**Counterexample: greedy looks tempting, isn't.** 0/1 knapsack with weight constraint. "Take the highest value-to-weight ratio item first" is greedy. But once you can't take a fraction, the discrete choice can leave capacity unfilled in ways the ratio doesn't see. Use DP.

## Cross-references

Each pattern has a deep-dive note (or owns a master derivation that anchors it):

- 1, 2, 4 — [`01_arrays_strings/notes/`](../01_arrays_strings/notes/)
- 3 — [`03_linked_lists/notes/03_fast_slow.md`](../03_linked_lists/notes/03_fast_slow.md)
- 5 — [`02_hashing/notes/`](../02_hashing/notes/)
- 6 — covered in module 06's heap context (binary search note pending)
- 7 — [`09_greedy_backtracking/notes/02_backtracking.md`](../09_greedy_backtracking/notes/02_backtracking.md)
- 8, 9, 10 — [`07_graphs/notes/`](../07_graphs/notes/)
- 11 — [`06_heaps/notes/`](../06_heaps/notes/)
- 12 — [`08_dynamic_programming/notes/`](../08_dynamic_programming/notes/)
- 13 — [`09_greedy_backtracking/notes/01_greedy.md`](../09_greedy_backtracking/notes/01_greedy.md)
- 14 — [`10_advanced/notes/03_bit_manipulation.md`](../10_advanced/notes/03_bit_manipulation.md)

Recognition cheat sheet by constraint and phrasing: [`04_recognition.md`](04_recognition.md).

## Recap

- **A pattern is a way to exploit a specific structural property of the input.** Without that property, the pattern is wrong.
- **The 14 patterns cover ~90% of typical interview problems.** Memorize the *signal-pattern-proof* triple for each — that's all you need to recognize them in the wild.
- **Each pattern has a proof technique** (monotonicity discard, aggregate amortized, exchange argument, structural induction, halving, pigeonhole). The pattern is "valid" only because the proof goes through.
- **Run constraints + phrasing through the 14 mental checks before reading the problem in detail.** It saves time and converges on the right approach faster than re-reading the problem twice.
- **Pruning, monotonicity, and amortization are the three reasons brute force becomes polynomial.** Almost every speedup in this catalog is one of those three.
