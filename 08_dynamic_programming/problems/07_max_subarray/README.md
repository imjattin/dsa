# Maximum Subarray (Kadane's Algorithm)

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums` (with possible negatives), return the maximum sum of a contiguous (non-empty) subarray.

**Example:** `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]` → `6` (subarray `[4, -1, 2, 1]`).

## Naive baseline

For each pair `(i, j)`, compute the sum of `nums[i..j]` and track the max. With prefix-sum reuse, O(n²). For `n = 10⁵`, that's 10¹⁰ — TLE. **Rejected** in favor of Kadane's O(n) algorithm.

## The real idea

**Linear DP** ([pattern 1](../../notes/03_classic_patterns.md#1-linear-dp)). `f(i) = maximum sum of a subarray ending at index i`. Transition: at index `i`, either:

- **Start a new subarray** at `i` — sum = `nums[i]`.
- **Extend the previous subarray** — sum = `f(i - 1) + nums[i]`.

Take the larger:

```
f(i) = max(nums[i], f(i - 1) + nums[i])
```

The answer is `max(f(i))` over all `i`.

The decision "extend or restart" is local: extend if `f(i - 1) > 0` (positive contribution); restart otherwise. This is **Kadane's algorithm** — one of the cleanest DPs in the curriculum.

## Algorithm

```python
def max_subarray(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)              # extend or restart
        best = max(best, current)                  # update global max
    return best
```

## Execution trace — `nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]`

| i | nums[i] | current (extend or restart) | best |
|---|---|---|---|
| 0 | -2 | -2 (start) | -2 |
| 1 | 1 | max(1, -2 + 1) = 1 (restart) | 1 |
| 2 | -3 | max(-3, 1 + (-3)) = -2 (extend, but bad) | 1 |
| 3 | 4 | max(4, -2 + 4) = 4 (restart) | 4 |
| 4 | -1 | max(-1, 4 + (-1)) = 3 (extend) | 4 |
| 5 | 2 | max(2, 3 + 2) = 5 (extend) | 5 |
| 6 | 1 | max(1, 5 + 1) = 6 (extend) | **6** |
| 7 | -5 | max(-5, 6 + (-5)) = 1 (extend) | 6 |
| 8 | 4 | max(4, 1 + 4) = 5 (extend) | 6 |

Final: 6. ✓ (subarray `[4, -1, 2, 1]` from indices 3 to 6.)

## Invariant

> **At the top of iteration `i`:**
> - `current = f(i - 1) = max sum of a contiguous subarray ending at index i - 1`.
> - `best = max over j ∈ [0, i - 1] of f(j) = the global max-subarray-sum-so-far`.

## Why it works

**Recurrence correctness.** Any subarray ending at `i` is either just `nums[i]` (length 1) or `nums[i]` appended to some subarray ending at `i - 1`. The latter's max sum is `f(i - 1) + nums[i]`. Take the larger.

**Why "extend if f(i - 1) > 0, restart otherwise."** `max(nums[i], f(i - 1) + nums[i]) = nums[i] + max(0, f(i - 1))`. So extending is beneficial iff `f(i - 1)` is positive (it adds positive value to `nums[i]`). The DP doesn't need an explicit branch; the `max` handles it implicitly.

**Optimal substructure.** Trivially holds — the max subarray ending at `i` either includes the max subarray ending at `i - 1` (extending) or doesn't (restarting).

**Termination.** Single pass.

## Complexity

**Time: O(n).** One pass.

**Space: O(1).** Two scalars (`current`, `best`).

## Library calls used

- `max(a, b)` — built-in two-arg max.

## Recognition signals

- "Maximum sum of contiguous subarray" → Kadane's.
- "Maximum subarray *product*" → similar DP, but track *both* max and min ending at each position (negative × negative → positive).
- "All non-negative elements" → use sliding window or full sum.
- Negatives present → Kadane's, not sliding window.

## Pitfalls

**Initializing `best = 0` instead of `nums[0]`.**
*Why:* if all elements are negative, the max subarray is the largest single element (negative). With `best = 0`, you'd return 0 — wrong (a non-empty subarray is required). *What to do:* initialize with `nums[0]`.

**Returning `current` instead of `best`.**
*Why:* `current` is the max subarray ending at the *last* index, not the global max. *What to do:* track `best` separately.

**Confusing "subarray" (contiguous) with "subsequence" (any).**
*Why:* the maximum subsequence is just the sum of all positive elements (trivial); the maximum subarray is constrained by contiguity. *What to do:* read carefully.

**Using O(n²) divide-and-conquer when O(n) Kadane's exists.**
*Why:* an O(n log n) D&C solution exists ("max subarray crossing the midpoint" via two scans), but Kadane's is simpler and faster. *What to do:* default to Kadane's for the 1D version. (D&C generalizes to 2D and parallel settings.)

## Real-world

**Stock-trading "max profit single transaction"** is a Kadane variant: profit per day = price[i] - price[i - 1]; max contiguous sum of daily profits = max single-transaction profit. Reformulated as Kadane's on diffs.

**Genomic GC content peaks** (regions of a DNA sequence with abnormally high or low GC content) use Kadane-like algorithms on transformed sequences.

**Anomaly detection in time series**: cumulative deviations from a baseline are summed; Kadane's finds the longest contiguous "anomalous" run.

Kadane's is the "Hello, World!" of dynamic programming — the simplest and most-used DP in production.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
