# Permutations

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array of *distinct* integers, return **all** possible permutations of the array. Each permutation is a sequence using *every* element exactly once. Order of permutations in the output doesn't matter.

**Example:** `nums = [1, 2, 3]` → `[[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]` (3! = 6 permutations).

## Naive baseline

For each first element, recurse on the rest. Without bookkeeping, this works but is awkward — you keep slicing the array. **Backtracking with a `used` boolean array** is cleaner.

## The real idea

**Backtracking with `used` array.** Unlike subsets (which use `start` to enforce ascending index order), permutations need *every* unused element as a candidate at each level. Track which elements have been picked with a boolean array.

```python
def permute(nums):
    res = []
    cur = []
    used = [False] * len(nums)
    def backtrack():
        if len(cur) == len(nums):
            res.append(cur[:])
            return
        for i in range(len(nums)):
            if used[i]: continue
            cur.append(nums[i])
            used[i] = True
            backtrack()
            cur.pop()
            used[i] = False                   # undo
    backtrack()
    return res
```

This is **Pattern 4 / permutations** from [`02_backtracking.md`](../../notes/02_backtracking.md). The structural difference from subsets: order matters here, so we use `used` (not `start`); we record only at the leaves (when `cur` is a complete permutation).

## Execution trace — `nums = [1, 2, 3]`

Recursion explores all 3 × 2 × 1 = 6 leaves:

```
[1] → [1,2] → [1,2,3] ✓
            → ([1,2,3] is full; record. unwind.)
       [1,3] → [1,3,2] ✓
[2] → [2,1] → [2,1,3] ✓
       [2,3] → [2,3,1] ✓
[3] → [3,1] → [3,1,2] ✓
       [3,2] → [3,2,1] ✓
```

Output: `[[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]]`. ✓

## Invariant

> **At every recursive call: `cur` is a valid prefix of a permutation (the elements in `cur` are distinct and a subset of `nums`); `used[i]` is `true` iff `nums[i]` is currently in `cur`.**

The two pieces of state — `cur` (the prefix) and `used` (the membership array) — must always agree.

## Why it works

**Exhaustive enumeration.** At each level, the `for` loop iterates all `n` elements; the `if used[i]: continue` skips already-picked ones, leaving the unused ones as candidates. Every permutation is reached by some sequence of choices; no permutation is reached twice (because each level's choice is from a *distinct* set of unused elements).

**Why a `used` array, not a `start` index.** With `start`, we'd only consider elements at indices ≥ start, which would miss permutations like `[3, 1, 2]` (where 3 is picked first but 1 has lower index). The `used` array allows free choice from all unused elements at each level — which is exactly what permutations need.

**Why we record only at leaves.** A permutation is a *complete* arrangement of all elements. Partial states aren't permutations. Record when `len(cur) == len(nums)`.

**Termination.** Recursion depth = n. Total recursive calls = O(n!) (one per leaf, plus internal nodes).

## Complexity

**Time: O(n × n!).** `n!` permutations × O(n) to copy each.

**Space: O(n)** for the recursion stack and `used` (excluding output).

## Library calls used

None beyond list operations and the boolean array.

## Recognition signals

- "All permutations" → backtracking with `used` array.
- "Permutations of size k" (some elements unused) → same skeleton, record when `len(cur) == k`.
- "Permutations with duplicates" → sort + dedup at each level (skip equal-valued unused elements after the first).
- "Distinguish permutations from combinations" — order matters → permutations; order doesn't → combinations.

## Pitfalls

**Using `start` for permutations.**
*Why:* misses permutations where elements appear out of input order. *What to do:* `used` array for permutations; `start` for subsets/combinations.

**Forgetting to undo `used[i]`.**
*Why:* element marked used persists through later iterations of the same level, blocking valid permutations. *What to do:* always pair `used[i] = True` with `used[i] = False` after the recursion.

**Recording at every level (not just leaves).**
*Why:* would record partials, not complete permutations. *What to do:* check `len(cur) == n` and record-then-return.

**Permutations of size n with `for i in range(n - len(cur))`.**
*Why:* this is wrong — the inner loop should iterate *all* indices, with the `used` check skipping picked ones. The "unpicked count" is implicit in `used`. *What to do:* always loop over all indices; let `used` filter.

## Real-world

**Anagram generation** (find all anagrams of a word) is exactly this algorithm with the alphabet as `nums`.

**Tour planning / TSP brute-force** explores all permutations of cities. For `n ≥ 12`, this becomes infeasible; bitmask DP ([`08_dynamic_programming/notes/03_classic_patterns.md`](../../../08_dynamic_programming/notes/03_classic_patterns.md#power-tool--bitmask-dp)) handles `n ≤ 20`.

**Test-case ordering** in fuzz testing sometimes enumerates permutations of seed inputs to maximize coverage.

**Permutation generation** is the *kernel* of many randomized algorithms: shuffle a list (Fisher-Yates), generate random permutations for testing, etc.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
