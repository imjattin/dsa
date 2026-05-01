# DP Space Optimization

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Many DPs build a table of size O(n) or O(n × m) but, when filling the next row, only need the *last one or two rows*. The rest of the table is dead weight — fill it, never read it again. Space optimization replaces the full table with a *rolling array* (one or two rows), reducing space from O(n × m) to O(m) or even O(1) for 1D DPs.

This file covers two main techniques:
- **Rolling array (1D from 2D).** Replace a 2D table with one or two 1D arrays.
- **Single variable (O(1) from 1D).** Replace a 1D array with one or two scalars when only the last 2 entries are needed.

The win is dramatic — for `n × m = 10⁶`, the table costs ~4 MB; the rolling array costs ~4 KB. Memory matters in production; for competitive judges, sometimes the difference between AC and MLE.

## First-principles construction

### Rolling array — 2D → 2-row

If `f[i][j]` only reads from `f[i-1][...]`, you only need *two rows*: `prev` (the previous `i`'s row) and `curr` (the current row being computed).

```python
# Knapsack — two rows
prev = [0] * (C + 1)
curr = [0] * (C + 1)
for i in range(n):
    for c in range(C + 1):
        curr[c] = prev[c]                          # exclude item i
        if w[i] <= c:
            curr[c] = max(curr[c], prev[c - w[i]] + v[i])    # include
    prev, curr = curr, [0] * (C + 1)
return max(prev)
```

Two rows. Space O(C), down from O(n × C). Time unchanged.

### Rolling array — 2D → 1-row (with directional iteration)

For knapsack, we can compress further: a single row, iterating `c` *backward*.

```python
# Knapsack — single row, iterate c BACKWARD
f = [0] * (C + 1)
for i in range(n):
    for c in range(C, w[i] - 1, -1):               # c from C down to w[i]
        f[c] = max(f[c], f[c - w[i]] + v[i])
return f[C]
```

The trick: when we read `f[c - w[i]]`, we want the *previous iteration's* value (corresponding to "exclude item i"). Iterating `c` *backward* ensures `f[c - w[i]]` (smaller c, computed *later* in the backward loop) still holds the previous-iteration value when we read it.

Iterating *forward* would let `f[c - w[i]]` be the *current iteration's* value, which is wrong for 0/1 knapsack — the item could be picked twice.

For *unbounded knapsack* (item reusable), iterate forward, deliberately allowing the item to be picked again.

### Single variable — 1D → O(1) { #single-variable--1d--o1 }

For Fibonacci-like recurrences (`f(i)` depends only on `f(i - 1)` and `f(i - 2)`), use two scalars.

```python
def fib(n):
    if n < 2: return n
    prev2, prev1 = 0, 1
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1
```

Space O(1). Time O(n).

For house robber, climbing stairs, max subarray (Kadane's) — same trick.

## The invariant

> **At the top of each iteration, the rolling array `prev` (or the scalars) holds the values that the recurrence will *read*. The next iteration's writes correctly populate `curr` (or update the scalars).**

Iteration order is critical — choosing wrong direction breaks the invariant.

## Mechanics with a trace — knapsack with single row, backward iteration

Items: `weights = [1, 3, 4]`, `values = [15, 20, 30]`, `C = 4`.

Initial: `f = [0, 0, 0, 0, 0]`.

i = 0 (w=1, v=15), iterate c from 4 down to 1:
- c=4: f[4] = max(0, f[3] + 15) = max(0, 15) = 15. f = [0, 0, 0, 0, 15].
- c=3: f[3] = max(0, f[2] + 15) = 15. f = [0, 0, 0, 15, 15].
- c=2: f[2] = max(0, f[1] + 15) = 15. f = [0, 0, 15, 15, 15].
- c=1: f[1] = max(0, f[0] + 15) = 15. f = [0, 15, 15, 15, 15].

i = 1 (w=3, v=20), iterate c from 4 down to 3:
- c=4: f[4] = max(15, f[1] + 20) = max(15, 35) = 35. (`f[1]` = 15 from i=0; we read the *old* value.) f = [0, 15, 15, 15, 35].
- c=3: f[3] = max(15, f[0] + 20) = max(15, 20) = 20. f = [0, 15, 15, 20, 35].

i = 2 (w=4, v=30), iterate c from 4 down to 4:
- c=4: f[4] = max(35, f[0] + 30) = max(35, 30) = 35. f = [0, 15, 15, 20, 35].

Final: `f[4] = 35` (items 0 and 1, weights 1 + 3 = 4, values 15 + 20 = 35). ✓

If we had iterated *forward*, when computing f[4] for i=0 (w=1), we'd already have set f[1] = 15. Then computing f[4] = max(f[4], f[3] + 15) might use a partially-updated f[3]. For 0/1 knapsack, this is wrong; for unbounded, it's exactly what we want.

## Why correct (the directional iteration)

**Backward iteration ensures `f[c - w[i]]` is the previous-iteration value.** When we compute `f[c]`, we read `f[c - w[i]]`. If we're iterating `c` from `C` down to `w[i]`, then `c - w[i] < c`, and `f[c - w[i]]` *hasn't been updated yet* in this iteration — it still holds the previous-iteration's value. Correct for 0/1 knapsack.

**Forward iteration uses the current-iteration value.** When we compute `f[c]`, `c - w[i] < c` and has *already been updated* in this iteration. So `f[c - w[i]]` reflects "this item already chosen." This is correct for unbounded knapsack (the item can be chosen multiple times).

The pattern: **direction of iteration determines which iteration's value is read.** Pick the direction that matches your problem's "include once vs include many" semantics.

## Why fast — same time, less space

Space optimization preserves the time complexity (every cell still needs O(1) work to compute). It only reduces space, often dramatically (from O(n × m) to O(m) or O(1)).

The constant-factor benefit: smaller arrays fit in CPU cache, improving real wall time. For huge tables that didn't fit in cache, the optimized version may be 5–10× faster despite the same asymptotic.

## Variations

**Two rows (when 1-row doesn't apply).** If the recurrence reads both `f[i-1][j-1]` and `f[i-1][j]` (e.g., LCS), one row isn't enough — you'd overwrite needed values. Use two rows.

```python
# LCS — two rows
prev = [0] * (m + 1)
curr = [0] * (m + 1)
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if A[i-1] == B[j-1]:
            curr[j] = prev[j-1] + 1
        else:
            curr[j] = max(prev[j], curr[j-1])
    prev, curr = curr, [0] * (m + 1)
return prev[m]
```

**Save the diagonal.** Some recurrences need both `f[i-1][j-1]` (the diagonal) and `f[i-1][j]` (above) on a single row. Save the diagonal to a temp variable before overwriting:

```python
f = [0] * (m + 1)
for i in range(1, n + 1):
    prev_diag = 0                                  # f[i-1][0] = 0 base case
    for j in range(1, m + 1):
        temp = f[j]                                # save current f[i-1][j] before overwrite
        if A[i-1] == B[j-1]:
            f[j] = prev_diag + 1
        else:
            f[j] = max(f[j], f[j-1])
        prev_diag = temp                           # this iteration's "above" becomes next iteration's "diagonal"
```

The pattern: **save the value you're about to overwrite, in case you need it next iteration.** Same shape as the [three-pointer linked-list reverse](../../03_linked_lists/notes/04_in_place_reverse.md) — save before overwrite.

**Bottom-up vs top-down.** Memoization (top-down) often can't be space-optimized as easily because the recursion's dependencies aren't ordered.

## Recognition triggers

- DP table is 2D but the recurrence reads only the previous row → rolling array (2 rows or 1 row).
- 1D DP where each `f(i)` reads only `f(i-1)` and `f(i-2)` → two scalars.
- Memory limit is tight (competitive judging) → reach for space optimization.
- Production code with large state space → space optimization can be the difference between fitting in RAM and OOM.

## Pitfalls

**Wrong iteration direction.**
*Why:* forward when backward is needed (or vice versa) gives wrong answers — the recurrence reads stale-or-fresh values incorrectly. *What to do:* trace the dependency on a 2-element example to verify.

**Forgetting to reset `curr` between rows.**
*Why:* leftover values from row `i - 2` can leak into row `i`. *What to do:* reinitialize `curr = [0] * (m + 1)` at the start of each `i` (or use the swap idiom: `prev, curr = curr, [0] * (m + 1)`).

**Confusing 0/1 with unbounded knapsack iteration direction.**
*Why:* same recurrence shape, *opposite* direction. 0/1: backward. Unbounded: forward. *What to do:* this is *the* trick for knapsack-family problems; memorize the direction.

**Optimizing prematurely.**
*Why:* the unoptimized version is easier to debug. Optimize after correctness is confirmed. *What to do:* write the 2D version first; once it works, replace with rolling array.

## Real-world

**Streaming algorithms** with bounded memory use space-optimized DPs. For example, online median ([`06_heaps/problems/04_median_stream`](../../06_heaps/problems/04_median_stream/)) is conceptually a streaming-DP — the rolling state replaces the full history.

**Database column-store engines** that compute aggregates over partitions use single-row DP-like accumulators; full per-row table would be infeasible at scale.

**Embedded systems** with kilobytes of RAM use the most aggressive space optimizations — sometimes computing in-place over the input array.

## Cross-references

**Sister notes:** [`01_what_is_dp.md`](01_what_is_dp.md), [`02_framework.md`](02_framework.md), [`03_classic_patterns.md`](03_classic_patterns.md).

**Master derivations consumed:** [DP correctness](01_what_is_dp.md#why-memoization-works-optimal-substructure-independence) — the optimization preserves the recurrence's correctness; only the storage changes.

**Related pointer-save technique:** [Three-pointer reverse](../../03_linked_lists/notes/04_in_place_reverse.md) — save before overwrite, applied to a different problem domain.
