# Recognition — From Constraint to Pattern in 30 Seconds

> Conforms to `TEMPLATES/foundations_note.md`.

## What this file is

This file is a lookup table, not a lesson. When you're mid-problem and stuck on which approach to use, this is the file to open. Skim the left column for your constraint or the phrase in the problem, and read across. The deep explanations live in the module notes — those module links are at the end of each row.

## First-principles intuition

The problem-setter has a target complexity in mind. They chose `n ≤ 10⁵` because they wanted you to write `O(n log n)`. They chose `n ≤ 20` because they wanted bitmask DP. They chose "longest substring without repeating" because they wanted sliding window. **Constraints leak intent.** Phrasings leak intent. Read those first; the algorithm is mostly already chosen.

The 10⁸ ops/sec budget is your conversion factor: an algorithm that runs in `T(n)` ops finishes in `T(n) / 10⁸` seconds at standard speed. Time limit is usually 1 second, occasionally up to 4. Multiply your candidate complexity at `n` and check.

This file is mostly tables and one-line derivations. It's built to be **fast to consult mid-problem**, not to be read end-to-end on first sight.

## The formal table — constraint to required complexity

Standard 1-second budget, ~10⁸ simple ops per second (allow constant-factor variation).

| `n` is at most | Required complexity | Why this number? |
|---|---|---|
| 12 | O(n!) | 12! ≈ 5 × 10⁸; right at the budget |
| 20 | O(2ⁿ × n) | 2²⁰ × 20 ≈ 2 × 10⁷ — bitmask DP territory |
| 100 | O(n⁴) | 10⁸ exactly |
| 500 | O(n³) | 1.25 × 10⁸ |
| 5,000 | O(n²) | 2.5 × 10⁷ |
| 10⁵ | O(n log n) or O(n √n) | 10⁵ × 17 ≈ 2 × 10⁶ for log; n √n still fits |
| 10⁶ | O(n) or O(n log log n) | linear scan or sieve |
| 10⁹ | O(log n) or O(√n) or O(1) | binary search the answer; closed-form math |
| 10¹⁸ | O(log n) or formula | matrix exponentiation; never iterate the input |

A few specific constants: `2²⁰ = 1,048,576`. `log₂(10⁹) ≈ 30`. `√(10⁹) ≈ 31,623`. Memorize these — they appear constantly.

## Phrasing → pattern

Pattern names that aren't self-explanatory get a one-line gloss in parentheses so you don't have to chase a definition mid-problem.

| Phrase | Translation | First-instinct pattern | Why this match |
|---|---|---|---|
| "longest substring with at most K distinct" | variable window with a count map | **sliding window** (grow the window's right end, shrink the left end when a condition breaks) | Property "≤ K distinct" is monotone in window length |
| "longest substring without repeating" | variable window with a presence map | **sliding window + map** | "No repeats" is monotone in length |
| "shortest subarray with sum ≥ K" (positives) | variable window | **sliding window** | Sum is monotone with non-negative values |
| "subarray sum equals K" (any signs) | prefix-difference identity | **prefix sums + hash** (running totals stored in a map so any range sum is one subtraction) | Sliding window fails on negatives |
| "two numbers that sum to target" | "have I seen the complement?" | **hash map** (or sort + two pointers) | Output indices → can't sort if the problem returns indices |
| "three numbers that sum to zero" | fix one, solve 2-sum | **sort + two pointers** | Sort buys monotonicity for the inner two |
| "kth largest / smallest" | partial order | **heap of size k** or **quickselect** (partition-based selection — average O(n)) | Don't fully sort if you only need top-K |
| "top K frequent" | hash to count, then partial sort | **hash + heap** or **bucket sort** (when keys are small integers, group them into buckets — O(n)) | Counts are bounded, enables bucketing |
| "merge K sorted lists" | k-way merge | **min-heap** | Heap finds the next-smallest across K streams in O(log K) |
| "median of data stream" | running median | **two heaps** | Min-heap for upper half, max-heap for lower half |
| "next greater element" | nearest-future-larger | **monotonic stack** (a stack kept in sorted order — each push pops anything that breaks the order) | Each element pushed/popped once → O(n) amortized |
| "largest rectangle in histogram" | bounded by smallest in range | **monotonic stack** | Same amortized bound; sentinels handle boundaries |
| "valid parentheses" | nested matching | **stack** | LIFO matches the natural pairing |
| "number of islands" | connected regions in grid | **BFS / DFS / Union-Find** (a data structure for tracking which items belong to the same group) | Pick by problem flavor (mutation OK? grid bounded? streaming?) |
| "shortest path unweighted" | min hops | **BFS** (breadth-first search — explore by distance from the start) | First-reach via shortest path |
| "shortest path weighted (non-negative)" | min sum | **Dijkstra's algorithm** (BFS with a priority queue, for shortest paths in weighted graphs) | Greedy correctness needs non-negative weights |
| "shortest path with negatives" | min sum | **Bellman-Ford** (handles negative edges; relaxes all edges n times) | Relaxation works for negatives; detects negative cycles |
| "course schedule / task ordering" | DAG | **topological sort** (ordering tasks so every dependency comes before what needs it) | Cycle ⇒ no valid order; Kahn's algorithm detects this for free |
| "min/max cost / count of ways" | optimal substructure + overlap | **DP** (dynamic programming — solve once, reuse the answer) | Memoize / tabulate the recurrence |
| "longest common / increasing subseq" | sequence alignment | **DP** | 2D table (LCS) or 1D + binary search (LIS) |
| "all permutations / combinations" | enumerate solutions | **backtracking** (try a choice, recurse, undo it on the way back) | Try / undo; pruning reduces real-world cost |
| "N-queens / sudoku" | constraint satisfaction | **backtracking + pruning** | The pruning is what makes it tractable |
| "k closest points to origin" | partial order by distance | **heap** | Same shape as top-K |
| "find duplicate in [1, N+1]" | cycle in mapping | **fast / slow pointers** (two pointers moving at different speeds; they meet inside any cycle) | Treat array as a function `f(i) = a[i]`; cycle marks duplicate |
| "trapping rain water" | bounded by max-left and max-right | **two pointers with running maxes** | Process the side with the smaller bound (it's dominated) |
| "implement LRU cache" | recency + O(1) | **hash + doubly linked list** | Hash for O(1) lookup; DLL for O(1) recency reorder |
| "word search in grid" | path enumeration | **DFS + backtracking** (depth-first search — go deep first, undo on the way back) | Mark visited; unmark on return |
| "regex / wildcard match" | string + state | **DP or recursion + memo** | State is `(string index, pattern index)` |
| "minimum window substring" | smallest containing all | **sliding window with counts** | Use a `formed` counter to avoid map equality checks |
| "serialize / deserialize tree" | tree → string → tree | **DFS pre-order + null markers** | Pre-order with sentinels uniquely encodes the structure |
| "lowest common ancestor" | meet point of two paths | **DFS** | Single-pass post-order returns the LCA |
| "minimum spanning tree" | connect all with min weight | **Kruskal (Union-Find) or Prim (heap)** (two ways to greedily build the cheapest connecting tree) | Both run in O(E log V) |
| "find articulation points / bridges" | critical vertices/edges | **DFS with low-link values** (Tarjan's algorithm — track the earliest reachable ancestor) | Tarjan's algorithm |
| "max flow / min cut" | flow networks | **Edmonds-Karp / Dinic's** (push flow along shortest augmenting paths until none remain) | Augmenting paths via BFS or DFS |

## Data structure given → first instinct

| Input | First instinct | Reason |
|---|---|---|
| Sorted array | binary search, two pointers | The structure that monotonicity exploits |
| Unsorted integers | hash map, sort first, prefix sum | Sort if O(n log n) is in budget; hash if not |
| String | sliding window, count map, KMP/Z, trie | Pick by what's being asked |
| Linked list | fast/slow pointers, dummy head, in-place reverse | The standard linked-list playbook |
| Binary tree | recursion (almost always), BFS for levels, Morris for O(1) space | Trees are recursion's natural habitat |
| BST | in-order = sorted; recursion with bounds | The in-order trick is the BST's superpower |
| Graph (adj list) | DFS/BFS, topological sort, Dijkstra | Adj list is sparse-friendly |
| Graph (edge list) | Kruskal (Union-Find), Bellman-Ford | Edge list shape suits these |
| Grid (matrix) | DFS/BFS treating cells as nodes, DP, monotonic stack on rows | Grids are graphs with a fixed neighborhood |
| Intervals | sort by start (or end), sweep line, merge | Sort first; the rest is greedy or stack |
| Stream | running window, heap, reservoir sampling | One pass is the budget |

## Recognition triggers

These are the *signal phrases* that should make a pattern light up before you finish reading the problem:

- **"contiguous subarray / substring"** → sliding window or prefix sums
- **"k-th"** → heap or quickselect
- **"all valid X"** → backtracking
- **"shortest path"** + unweighted → BFS; weighted positive → Dijkstra; weighted any → Bellman-Ford
- **"prerequisites / dependencies"** → topological sort
- **"is it possible / how many ways"** → DP (count) or DFS/BFS (decision)
- **"min cost / max value of"** → DP (cost) or greedy (if exchange argument applies)
- **"connected"** → DFS / BFS / Union-Find
- **"single number" / "appearing once"** → bit manipulation (XOR)
- **"prefix" / "starts with"** → trie (a tree of characters; each path from the root spells a stored string)

## Canonical examples and counterexamples

**Canonical: constraints alone tell you the answer.**
*"Find the longest substring with property X. n ≤ 10⁵."* The constraint forbids `O(n²)`; the phrasing forbids prefix sums (it's about *length*, not sum). Sliding window is essentially forced.

**Canonical: re-read the problem when patterns conflict.**
*"Find two numbers that sum to target. Return values."* Looks like Two Sum. But "return values" means you *can* sort. Sorted + two pointers is now in play, beating hash on space.

**Counterexample: phrase says one thing, constraint says another.**
*"All permutations of n. n ≤ 100."* Phrase says backtracking (`n!`). Constraint forbids it (`100!` is astronomical). Resolution: probably "next permutation" or "permutation rank," which has linear / log algorithms — re-read for the actual question.

**Counterexample: the wrong pattern's keyword.**
*"Subarray sum equals K"* triggers "subarray → sliding window" — but the problem also says negatives are allowed, which disqualifies sliding window. Reach for prefix sums + hash. The constraint check is what catches this.

## When you have no idea

If after 5 minutes nothing pattern-matches, run this checklist:

1. **Solve it brute force.** Get *any* working solution. Often the optimal version is brute force with one redundancy eliminated.
2. **Look at what work the brute force repeats.** Repeated subproblems → DP. Repeated linear scans → hash. Recomputing a sum/min/max → prefix sum / monotonic stack.
3. **Sort the input.** A surprising number of problems become trivial after sorting. Even if it costs O(n log n), it's free if your final algorithm is at least that slow.
4. **Reverse the question.** Instead of "min cost to do X," ask "max savings from path Y." Sometimes the dual is easier.
5. **Try smaller inputs.** Solve `n = 2`, `n = 3` by hand. Look for the recurrence — it tells you the DP transition or the structural pattern.

## The "I'm stuck" diagnostic

In order:

1. **Did I miss a constraint?** Re-read the problem.
2. **Is there an implicit ordering?** If yes, sort.
3. **Is there an implicit graph?** Cells with neighbors, states with transitions, anagrams as nodes — many problems are graphs in disguise.
4. **Am I recomputing something?** Cache it.
5. **Am I checking too many candidates?** Prune them, or use a smarter structure.

90% of stuck moments resolve in one of these.

## Cross-references

This file is a navigational aid; the depth lives in the pattern-specific notes. Use this file to *find* the right note, not to learn the pattern from it.

- The 14 patterns: [`03_patterns.md`](03_patterns.md).
- Complexity classes and the 10⁸ budget: [`02_complexity.md`](02_complexity.md).
- Per-language idioms when you've matched a pattern: [`language_guides/`](../language_guides/).

## Recap

- **Constraints leak intent.** Read them first; the target complexity follows; the algorithm shortlist follows from that.
- **Phrases are pattern triggers.** "Subarray," "k-th," "shortest path," "prerequisites" each map to a specific pattern with a specific proof.
- **Match before reading.** The 30-second skim of `n` and the first-line phrasing should put 1–2 patterns at the top of your mind before you've understood the full statement.
- **When stuck, run the diagnostic.** Brute force first; identify repeated work; sort; reverse the question. Most stuck moments are one of these.
- **The constraints can disqualify a pattern as fast as they enable one.** "Subarray sum = K with negatives" disqualifies sliding window. Always sanity-check your candidate against the constraints before committing.
