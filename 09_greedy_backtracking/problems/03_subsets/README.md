# Subsets

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums` of *unique* elements, return all possible subsets (the **power set**). The order of subsets in the output and elements within each subset doesn't matter, but each subset must be unique.

**Example:** `nums = [1, 2, 3]` → `[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]` (8 subsets — the power set of size 2³).

## Naive baseline

Iterate through all `2^n` integers from 0 to `2^n − 1`; each integer is a bitmask deciding which elements are included. O(2^n × n).

This works correctly and is essentially optimal asymptotically (the output itself has size O(2^n × n), so any algorithm must be at least that). The backtracking version below has the same asymptotic but is the canonical structural template, which generalizes to many other problems.

## The real idea

**Backtracking.** State: a partial subset `cur`. At each level of recursion, decide to *include or exclude* each remaining element. Use a `start` index to avoid duplicate orderings (we generate `[1, 2]` once, not also as `[2, 1]`).

```python
def subsets(nums):
    res = []
    cur = []
    def backtrack(start):
        res.append(cur[:])                    # every state IS a valid subset
        for i in range(start, len(nums)):
            cur.append(nums[i])
            backtrack(i + 1)                  # next decisions start AFTER i
            cur.pop()                         # undo
    backtrack(0)
    return res
```

This is **Pattern 6 / backtracking with start-index** from [`02_backtracking.md`](../../notes/02_backtracking.md).

## Execution trace — `nums = [1, 2, 3]`

```
backtrack(0)
├── record []
├── append 1 → backtrack(1)
│   ├── record [1]
│   ├── append 2 → backtrack(2)
│   │   ├── record [1, 2]
│   │   └── append 3 → backtrack(3)
│   │       └── record [1, 2, 3]
│   └── append 3 → backtrack(3)
│       └── record [1, 3]
├── append 2 → backtrack(2)
│   ├── record [2]
│   └── append 3 → backtrack(3)
│       └── record [2, 3]
└── append 3 → backtrack(3)
    └── record [3]
```

Output: `[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]`. ✓

## Invariant

> **At the top of every recursive call: `cur` is a valid subset of `nums[0..start)`** (with elements taken in ascending index order). The `start` index marks "items at indices `< start` have been decided; only items at indices ≥ start are candidates for extension."

## Why it works

**Recurrence correctness.** Every subset corresponds to a *unique* recursion path, where at each level we either pick (recurse with `start = i + 1`) or skip (the `for` loop's natural increment). No subset is generated twice; every subset is generated once.

**Why `start = i + 1` avoids duplicates.** Subsets are *sets* — order doesn't matter. By always extending from `i + 1` upward, we generate each subset's elements in ascending index order, producing each subset exactly once.

**Why `res.append(cur[:])` (not `cur`).** `cur` is mutated across calls. Appending the reference would make every result entry the same (eventually-empty) list. Copying takes a snapshot. *What to do:* `cur[:]` (Python), `[...cur]` (JS), `std::vector<int>(cur)` (C++).

**Termination.** Recursion depth ≤ n. Total recursive calls = `2^n` (one per subset).

## Complexity

**Time: O(2^n × n).** `2^n` subsets × O(n) to copy each. The copy cost is unavoidable — the output itself has this size.

**Space: O(n)** for the recursion stack and `cur` (excluding output).

## Library calls used

- `cur[:]` (Python) / `cur.slice()` (JS) / `std::vector<int>(cur)` (C++) — O(k) copy where k is the partial size.

## Recognition signals

- "All subsets" / "power set" / "all combinations" → backtracking with start-index.
- "All combinations of size k" → same skeleton with size-check before recording.
- "Subsets where some property holds" → backtracking with the property check before recording.

## Pitfalls

**Recording `cur` (the live list) instead of a copy.**
*Why:* every result entry would point to the same list. *What to do:* always copy.

**Forgetting the start index.**
*Why:* without it, you'd generate `[1, 2]` and `[2, 1]` separately — duplicates. *What to do:* `start` for combinations / subsets; `used` array for permutations.

**Recording only at the leaves.**
*Why:* every state in the recursion is a valid subset (including the empty one and partial ones); they should all be recorded. *What to do:* `res.append(cur[:])` is the *first* line of `backtrack` — record everything.

**Off-by-one on `start`.**
*Why:* `backtrack(i)` (without the +1) would consider `nums[i]` again at the next level, generating duplicates. *What to do:* `backtrack(i + 1)`.

## Real-world

**Feature subset selection** in machine learning explores subsets of features for model fitting. The naive enumeration is O(2^n) — feasible for small n; for large n, heuristic search (forward / backward selection) replaces backtracking.

**Test-suite minimization** explores subsets of test cases to find a minimal failing set; backtracking with pruning (e.g., delta-debugging) makes this feasible.

**Configuration option enumeration** (compiler flags, build options) for benchmarking or A/B testing uses subset enumeration as a kernel.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
