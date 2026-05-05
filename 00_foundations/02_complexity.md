# Complexity From First Principles

> Conforms to `TEMPLATES/foundations_note.md`. **Owns master derivations #1, #3, #4, #5** — the aggregate amortized method, why `log n` exists, the comparison-sort lower bound, and the master theorem.

## What this file is

Every algorithm comes with a price tag — how long it takes and how much memory it uses as the input grows. This file explains how to read and write those price tags accurately, and more importantly, how to *prove* them rather than guess. You'll leave with four techniques that cover every complexity claim in the rest of the curriculum.

## First-principles intuition

Imagine you have a black-box algorithm `A`. You run it on inputs of size 10, 100, 1000, 10000 and time each run. You plot the runtimes on a chart. The curve has a *shape*: maybe linear, maybe parabolic, maybe explosive.

Big-O is the language for describing **the shape of that curve as input grows large**, ignoring the irrelevant differences between machines (constants, units, cache effects). It says: "no matter the constant in front, no matter your CPU, this algorithm's curve is bounded above by `c × f(n)` for some constant `c` and all sufficiently large `n`."

The shape determines feasibility. An `O(n)` algorithm at `n = 10⁹` finishes in seconds. An `O(n²)` algorithm at the same `n` would need 30 years. The shape is what matters; the constant is decoration.

The simplest way to feel the difference between complexities: imagine doubling the size of your input. What happens to the runtime?

| Shape | Runtime when `n` doubles | Real-world feel |
|---|---|---|
| O(1) | unchanged | instant, regardless of input |
| O(log n) | adds one step (one extra halving) | "free" — billion-element binary search is 30 steps |
| O(n) | doubles | proportional, fine for everything |
| O(n log n) | a little more than doubles | the cost of "process each element while keeping order" |
| O(n²) | quadruples | painful past `n = 10⁴` |
| O(n³) | 8× | painful past `n = 500` |
| O(2ⁿ) | squares | dies at `n = 30` (one extra element doubles the work) |
| O(n!) | astronomical | dies at `n = 12` |

A modern CPU does roughly **10⁸ simple operations per second** — one to a few nanoseconds per op, give or take cache effects. That's your budget. Take your complexity, plug in the input size, and check whether the answer fits in the time you have.

## The formal statement

`f(n) = O(g(n))` means: there exist constants `c > 0` and `n₀ ≥ 0` such that for all `n ≥ n₀`, `f(n) ≤ c × g(n)`. In words: `f` grows no faster than `g`, eventually, ignoring constant factors.

Two siblings:

- `f(n) = Ω(g(n))` — `f` grows *at least as fast as* `g` (lower bound).
- `f(n) = Θ(g(n))` — `f` is *both* `O(g(n))` and `Ω(g(n))` (tight bound).

Most "this is O(n log n)" claims in this curriculum are actually Θ claims. We say O by convention.

The "for all `n ≥ n₀`" is what makes Big-O an *asymptotic* statement: it says nothing about behavior on tiny inputs. An `O(n²)` algorithm with a small constant really does beat an `O(n log n)` algorithm with a large constant for small `n`. This is why insertion sort beats quicksort for `n ≤ ~20` (and why every production sort hands off to insertion sort below some threshold).

## Derivation: the four master techniques

The rest of this file is the four master derivations. Each is a technique that proves a cost bound, and each is consumed by many later files.

### Master derivation #1 — Aggregate amortized analysis <a id="aggregate-amortized-analysis"></a>

Sometimes an operation is *usually* cheap but occasionally expensive. A dynamic array resizes rarely, but when it does, it copies everything. If you only measure the worst single operation, you get a misleading picture. The aggregate method says: add up all the work across `n` operations and divide — that's the real average cost.

**The technique.** When operations on a data structure are mostly cheap but occasionally expensive in a *predictable* pattern, the per-operation worst-case cost can be misleading. The **aggregate method** says: sum the *total* cost across `n` operations and divide by `n`. The result is the **amortized cost per operation**.

**Why it's valid.** If you perform `n` operations, what you care about is the total time, not the worst single operation. If `n` operations cost `≤ c × n` total, then you paid `c` per operation *on average*, regardless of which individual ones were expensive. The amortized cost predicts bulk behavior accurately even though no single operation may match it.

**Canonical example: dynamic-array `push`.** A dynamic array has capacity `c` and size `n`. When `n < c`, push writes one slot — O(1). When `n = c`, push allocates a buffer of capacity `2c`, copies `n` existing elements, then writes — O(n). What's the cost of `n` pushes from empty?

Capacity grows `1, 2, 4, 8, …` along the way. The grow that takes capacity from `k` to `2k` copies `k` elements. Sum of copy work across all grows:

```
1 + 2 + 4 + 8 + … + n/2 + n  ≤  2n
```

(Geometric series with ratio 2 sums to less than twice the largest term.) Add the `n` push writes themselves: total ≤ `3n`. **Per push, amortized: 3 = O(1).**

This is one of the most-cited derivations in the curriculum. The full development with the *why-doubling-not-arithmetic-growth* contrast lives in the array internals note (linked at the end).

You'll see this technique applied to many later patterns — anywhere we claim something is amortized O(...).

**Companion technique: the potential method.** When the aggregate method is too coarse, you can define a non-negative potential `Φ(state)` that grows when expensive work is being "prepaid" and drops when expensive work actually happens. Amortized cost = actual cost + ΔΦ. This shows up later in the Union-Find `α(n)` bound.

### Master derivation #3 — Why `log n` exists <a id="why-log-n-exists"></a>

Whenever you see `log n` in an algorithm's runtime, there's always a halving happening somewhere. Binary search halves the candidate range at each step. A balanced tree halves the remaining nodes. A heap sifts through half the remaining levels. Find the halving, and the `log n` falls out automatically.

**The claim.** If each step of an algorithm eliminates a constant fraction `α ∈ (0, 1)` of the remaining work, the algorithm finishes in `⌈log₁/α(n)⌉` steps.

**The argument.** Let `W₀ = n` be the work to do initially. After step 1, `W₁ ≤ α × W₀`. After step 2, `W₂ ≤ α × W₁ ≤ α² × W₀`. After step `k`, `W_k ≤ α^k × n`. We finish when `W_k < 1`, i.e., when `α^k × n < 1`, i.e., when `k > log_(1/α)(n)`. Therefore `k = ⌈log_(1/α)(n)⌉` steps suffice.

For halving (`α = 1/2`), this is `log₂(n)`. For `α = 1/10`, it's `log₁₀(n)`. The base of the log is determined by the elimination ratio — but **all log bases are within constant factors of each other**, so Big-O treats them as the same and we say "O(log n)" with no base.

**Why this matters.** Every time you see `log n` in a runtime, ask yourself: **what's getting halved?** Binary search halves the candidate range. BST operations halve the tree (when balanced). Heap operations halve the depth on each level descent. The recipe is the same — find the halving, prove it, and the log falls out.

This derivation gets consumed everywhere log shows up: binary search, BSTs, heaps, and the heap-based shortest-path algorithms.

### Master derivation #4 — Comparison-sort lower bound `Ω(n log n)` <a id="why-n-log-n-is-the-wall-for-comparison-sorts"></a>

Sorting `n` items means deciding which of `n!` possible orderings is correct. Each comparison gives you one yes/no answer — one bit of information. How many yes/no questions do you need to pick one answer out of `n!` possibilities? At least `log₂(n!)`. That's the floor no comparison sort can go below.

**The claim.** No comparison-based sorting algorithm can sort `n` elements faster than `Ω(n log n)` in the worst case.

**The argument (information-theoretic).** A comparison sort on `n` distinct elements must produce one of `n!` possible output orderings — one for each permutation of the input. Every comparison the algorithm makes returns one of two outcomes (`<` or `≥`), giving 1 bit of information.

Model the algorithm as a **decision tree** where each internal node is a comparison and each leaf is one of the `n!` output orderings. To distinguish `n!` distinct outcomes, the tree must have at least `n!` leaves. A binary tree with `L` leaves has depth `≥ ⌈log₂ L⌉`. So the worst-case path length (= worst-case number of comparisons) is at least `log₂(n!)`.

By Stirling's approximation:

```
log₂(n!)  =  log₂(1) + log₂(2) + … + log₂(n)
          ≥  ∫₁ⁿ log₂(x) dx
          =  (n ln n − n + 1) / ln 2
          =  Θ(n log n)
```

(More precisely, `log₂(n!) = n log₂ n − n / ln 2 + O(log n)`.)

Therefore any comparison-based sort takes `Ω(n log n)` comparisons in the worst case. Any algorithm achieving `O(n log n)` is asymptotically optimal among comparison sorts. Quicksort, merge sort, heap sort, Timsort, introsort all hit this bound. You cannot do better with comparisons alone.

**The escape hatch.** Algorithms that don't *compare* — counting sort, radix sort, bucket sort — can beat this bound, but only under restricted-input assumptions (small key range, fixed-width keys). They're not "fast comparison sorts"; they're "non-comparison sorts that exploit input structure."

Consumers: every language guide's sort entry ([`language_guides/cpp.md`](../language_guides/cpp.md), `python.md`, `javascript.md`); 3Sum's "sort first" justification; [`02_hashing/problems/01_group_anagrams`](../02_hashing/problems/01_group_anagrams/) (anagram-by-counts beats anagram-by-sort because it sidesteps comparison); [`05_trees/notes/03_bst_invariant.md`](../05_trees/notes/03_bst_invariant.md) (BST in-order is `O(n log n)` total — same wall).

### Master derivation #5 — The master theorem <a id="the-master-theorem"></a>

Divide-and-conquer algorithms split a problem into smaller copies of itself, solve each copy, and combine the results. The master theorem is a formula that tells you the total cost by answering one question: where does most of the work happen — at the top level, spread evenly across all levels, or at the bottom?

**The setup.** Many divide-and-conquer algorithms produce a recurrence of the form

```
T(n)  =  a · T(n/b) + f(n)
```

where `a ≥ 1` is the number of recursive subproblems, `b > 1` is the factor by which input size shrinks per call, and `f(n)` is the non-recursive work per level (typically the "combine" step).

**The three cases.** Let `n^c = n^(log_b a)`, the "critical exponent." Compare `f(n)` to `n^c`:

- **Case 1.** If `f(n) = O(n^(c − ε))` for some `ε > 0` (the combine work is asymptotically smaller than recursion), then `T(n) = Θ(n^c)`. The recursion dominates.
- **Case 2.** If `f(n) = Θ(n^c · log^k n)` for some `k ≥ 0` (combine work matches the recursion), then `T(n) = Θ(n^c · log^(k+1) n)`. Each level contributes equally; multiply by depth.
- **Case 3.** If `f(n) = Ω(n^(c + ε))` for some `ε > 0` *and* `a · f(n/b) ≤ k · f(n)` for some `k < 1` (the combine work dominates and shrinks under recursion — the *regularity condition*), then `T(n) = Θ(f(n))`. The combine work dominates.

In plain English:

- **Case 1** = The recursive calls dominate — most work happens deep in the recursion tree.
- **Case 2** = Every level of the recursion tree does roughly equal work — multiply level cost by depth.
- **Case 3** = The combine step dominates — most work happens at the top.

**Why it works (intuition).** The recursion forms a tree of depth `log_b n`. The work at depth `d` is `a^d × f(n / b^d)`. Total work across all levels is the sum over `d`. The three cases correspond to where the geometric series concentrates: at the bottom of the tree (case 1, the recursion dominates), spread evenly across all levels (case 2), or at the top (case 3, the combine work dominates — guaranteed to stay there by the regularity condition).

**Worked examples.**

- **Merge sort:** `T(n) = 2 T(n/2) + n`. Here `a = 2, b = 2`, so `n^c = n^1 = n`. `f(n) = n = Θ(n^1 × log^0 n)` — case 2 with `k = 0`. So `T(n) = Θ(n log n)`. ✓
- **Binary search:** `T(n) = T(n/2) + 1`. `a = 1, b = 2`, `n^c = n^0 = 1`. `f(n) = 1 = Θ(1)` — case 2 with `k = 0`. `T(n) = Θ(log n)`. ✓
- **Strassen's matrix multiply:** `T(n) = 7 T(n/2) + n²`. `a = 7, b = 2`, `n^c = n^(log₂ 7) ≈ n^2.807`. `f(n) = n² = O(n^(2.807 − ε))` — case 1. `T(n) = Θ(n^2.807)`. ✓

**When the master theorem doesn't apply.** Recurrences with non-uniform subproblem sizes (`T(n) = T(n/3) + T(2n/3) + n`), with `a` not constant (`T(n) = n · T(n−1)`), or that don't fit the divide-and-conquer template. These need the recurrence-tree method or generating functions — out of scope here.

## Recognizing complexity from code shape

These four derivations cover the proofs. Most everyday work is recognizing which proof applies. A short cheat sheet:

```
for x in arr:                       # 1 loop = O(n)
    do_constant_work()

for x in arr:                       # 2 loops = O(n²)
    for y in arr:
        do_constant_work()

while lo < hi:                      # halving each step = O(log n) by master derivation #3
    mid = (lo + hi) // 2
    if cond: lo = mid + 1
    else:    hi = mid

def f(n):                           # one recursive call, halving = O(log n)
    if n == 0: return
    f(n // 2)

def f(arr):                         # T(n) = 2T(n/2) + n  → master theorem case 2 → O(n log n)
    if len(arr) <= 1: return
    f(arr[:len(arr)//2])
    f(arr[len(arr)//2:])
    merge(...)
```

The trap: nested loops where one of them is bounded by *something other than the input size* are not always `O(n²)`. The sliding-window inner `while` looks nested but is *aggregate-bounded* — `n` total advances across the entire outer loop, so it's `O(n)` total by master derivation #1, not `O(n²)`.

## Recognition triggers — what cost should I expect?

| Constraint | Acceptable complexity | Example shapes |
|---|---|---|
| `n ≤ 10` | `O(n!)` | brute permutations, branch-and-bound |
| `n ≤ 20` | `O(2ⁿ × n)` | bitmask DP, subset enumeration |
| `n ≤ 100` | `O(n⁴)` | 4D DP |
| `n ≤ 500` | `O(n³)` | Floyd-Warshall, matrix-chain DP |
| `n ≤ 5,000` | `O(n²)` | nested-loop DP, edit distance |
| `n ≤ 10⁵` | `O(n log n)` or `O(n √n)` | sort + linear, heap, segment tree |
| `n ≤ 10⁶` | `O(n)` | linear scan, sliding window, hash |
| `n ≤ 10⁹` | `O(log n)` or `O(√n)` | binary search, math closed form |
| `n ≤ 10¹⁸` | `O(log n)` or formula | matrix exponentiation, math |

The constants assume ~10⁸ simple ops per second. Hash operations, branch mispredictions, and cache misses each cost 5–100 of those simple ops; tight loops can be much faster than the budget suggests, and bad-cache code can be 10× slower than the budget suggests.

## Canonical examples and counterexamples

**Canonical: amortized O(1) push wins despite O(n) worst case.** A `vector::push_back` inside a tight loop is not slowed down by the doubling — across `n` pushes, you pay an amortized 3 ops per push, period. If you reach for "linked list, no resizing" because you fear the resize cost, you're choosing a structure that's 5–10× slower in practice (cache misses) without earning anything in return.

**Canonical: log n dominates n if n is small enough.** "O(n) is faster than O(n log n) because the log adds work" is true asymptotically — and false for `n ≤ 10⁴` if the linear constant is comparable. Always check the constants for small inputs.

**Counterexample: nested loop ≠ O(n²) when bounded by aggregate budget.** The sliding-window inner `while` loop looks nested but is O(n) total — you'll see this proved when you reach the sliding window notes. Misreading it as O(n²) is the most common complexity error in interview practice. Apply master derivation #1.

**Counterexample: `Counter(t).most_common(k)` is not `O(n log k)`.** It's `O(n + k log k)` — internally a heap-of-`n` operation. Using a black-box library function without checking what it actually does is the easy way to get this wrong; the language guides spell out the real cost.

## Cross-references

This file owns four master derivations. Every later file links *here*:

- **#1 (aggregate amortized) → see [`01_arrays_strings/notes/01_array_internals.md`](../01_arrays_strings/notes/01_array_internals.md)** for the canonical example (dynamic-array doubling). Also consumed by stacks/queues, sliding window, hashing, monotonic-stack patterns.
- **#3 (log n) → see [`05_trees/notes/03_bst_invariant.md`](../05_trees/notes/03_bst_invariant.md), [`06_heaps/notes/01_heap_internals.md`](../06_heaps/notes/01_heap_internals.md)** for canonical halving structures.
- **#4 (comparison-sort lower bound) → see [`language_guides/python.md`](../language_guides/python.md), `cpp.md`, `javascript.md`** for the "why is sort O(n log n)?" rows.
- **#5 (master theorem) → see merge-sort discussion** (in module 06 or wherever introduced).

The fifth foundational technique, the **monovariant / progress measure**, lives in `STYLE.md`'s glossary. It's the cleanest possible runtime argument and is used in [`01_arrays_strings/notes/02_two_pointers.md`](../01_arrays_strings/notes/02_two_pointers.md) and across BFS/DFS proofs.

## Recap

- **Big-O is the asymptotic shape**, not the constant. The shape is what makes algorithms feasible or not.
- **Four techniques** prove every cost claim later in the curriculum: **aggregate amortized**, **why log n exists** (constant-fraction elimination), **comparison-sort lower bound** (information theory), and the **master theorem** (divide-and-conquer recurrences).
- **Don't assert complexity, justify it.** Every "O(...)" claim should point at one of these techniques — or to a place where it's already been worked out.
- **The 10⁸ ops/sec budget plus the input constraints** tell you the intended complexity before you've even read the problem statement carefully. Use it as a navigational aid.
- **Constants matter for small `n`.** Asymptotically dominated solutions can win below the breakeven point. This is why introsort hands off to insertion sort below 16 elements.
- **The aggregate method beats per-iteration counting** for any nested loop where the inner work is *globally bounded*, not per-outer-iteration bounded. If a sliding window's O(n) doesn't yet feel obvious to you, re-read derivation #1.
