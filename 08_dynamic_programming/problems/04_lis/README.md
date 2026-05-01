# Longest Increasing Subsequence

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums`, return the length of the **longest strictly increasing subsequence** (LIS). The subsequence need not be contiguous; only relative order matters.

**Example:** `nums = [10, 9, 2, 5, 3, 7, 101, 18]` → `4` (e.g., `[2, 3, 7, 18]` or `[2, 3, 7, 101]`).

## Naive baseline

Try every subset; check increasing; take the longest. O(2^n) — infeasible past `n = 30`. **Rejected.**

## The real idea

Two viable approaches:

### Approach A — DP, O(n²)

`f(i) = LIS ending at index i` (so `nums[i]` is the last element of the subsequence). For each `j < i` with `nums[j] < nums[i]`, the LIS ending at `i` can extend the LIS ending at `j` by one. Take the max:

```
f(i) = 1 + max(f(j) for j < i with nums[j] < nums[i])
LIS = max(f(i))
```

If no `j < i` satisfies the condition, `f(i) = 1` (the LIS is just `nums[i]` itself).

Time: O(n²). Space: O(n).

### Approach B — Patience sort, O(n log n)

Maintain a list `piles` where `piles[k]` is the *smallest tail* of any increasing subsequence of length `k + 1` seen so far. Process `nums` left to right; for each `x`, binary-search for the leftmost `piles[k] >= x` and replace it with `x`. If no such `k` exists, append `x` (extending the LIS).

`len(piles)` at the end is the LIS length.

The binary search is O(log n); n iterations → O(n log n) total.

```python
import bisect

def length_of_lis(nums):
    piles = []
    for x in nums:
        i = bisect.bisect_left(piles, x)
        if i == len(piles):
            piles.append(x)
        else:
            piles[i] = x
    return len(piles)
```

For "non-strict increasing" (≤ instead of <), use `bisect_right`.

## Execution trace — patience sort on `[10, 9, 2, 5, 3, 7, 101, 18]`

| step | x | piles before | bisect_left | action | piles after |
|---|---|---|---|---|---|
| 0 | 10 | [] | 0 | append | [10] |
| 1 | 9 | [10] | 0 | replace | [9] |
| 2 | 2 | [9] | 0 | replace | [2] |
| 3 | 5 | [2] | 1 | append | [2, 5] |
| 4 | 3 | [2, 5] | 1 | replace | [2, 3] |
| 5 | 7 | [2, 3] | 2 | append | [2, 3, 7] |
| 6 | 101 | [2, 3, 7] | 3 | append | [2, 3, 7, 101] |
| 7 | 18 | [2, 3, 7, 101] | 3 | replace | [2, 3, 7, 18] |

Final: `len(piles) = 4`. ✓

## Invariant

> **(Patience sort.) At the top of every iteration: `piles[k]` is the smallest possible last element of any increasing subsequence of length `k + 1` ending in (or before) the current position.**

The replacement rule preserves this: if a smaller element can be placed in the same "pile slot" (extending the same length subsequence), updating to the smaller value enables longer future extensions.

## Why it works

### Approach A — DP correctness

Standard structural induction. `f(i) = 1 + max(f(j))` over valid predecessors. Correct because: any LIS ending at `i` either has length 1 (just `nums[i]`) or length `1 + f(j)` for some `j < i` where `nums[j] < nums[i]` and `f(j)` is the LIS ending at `j`.

### Approach B — Patience sort correctness

Subtle but elegant. `piles[k]`'s value being "smallest tail of length-`(k + 1)` increasing subsequence" means: if we replace `piles[k]` with a smaller `x`, *every future element that could extend `piles[k]` can still extend `x`*, because `x < piles[k]`. So the replacement doesn't lose any extension opportunity; it gains some (any future element ≥ `x` and < `piles[k]` can now extend `piles`).

**Why `bisect_left` is correct:** we want the leftmost `piles[k] ≥ x`. Replacing it with `x` keeps `piles` strictly increasing (the values to the left are `< x`; the value at index `k` becomes `x`; the values to the right are `> piles[k] ≥ x`).

**The length matches the LIS.** Every element is processed; appending happens iff the element is strictly larger than `piles[-1]` (i.e., it extends the longest subsequence). Length monotonically grows.

**Termination.** Both approaches process `n` elements.

## Complexity

| Approach | Time | Space |
|---|---|---|
| DP | O(n²) | O(n) |
| Patience sort | **O(n log n)** | O(n) |

For `n = 10⁵`, DP is 10¹⁰ ops (TLE); patience sort is 10⁵ × 17 ≈ 2 × 10⁶ ops (fast).

## Library calls used

- **Python `bisect.bisect_left(arr, x)`** — binary search returning the leftmost index `i` such that `arr[i] >= x`. O(log n) on a sorted array. **Note:** `bisect.insort` is O(n) (insertion shifts elements), but we don't use it here — we just *index-replace* in O(1).
- **C++ `std::lower_bound`** — equivalent.
- **JavaScript** — no built-in binary search; hand-roll.

## Recognition signals

- "Longest increasing / decreasing subsequence" → LIS.
- "Largest subset where order is preserved and a property holds" → LIS-style DP.
- "Stack heights / record-breaking days" → variants on LIS.

## Pitfalls

**Confusing "subsequence" with "substring."**
*Why:* substring is contiguous; subsequence is not. The longest increasing *substring* problem is O(n) (just scan); LIS is O(n log n) optimal.
*What to do:* read the problem statement carefully.

**Using `bisect_right` for strict-increasing.**
*Why:* `bisect_right(arr, x)` finds the first index *after* equal values; with strict-increasing, `x = piles[k]` means we shouldn't extend (would create equal-equal). `bisect_left` returns the index *of* the equal value, which we replace with `x` (no-op for strict equality, harmless). For *non-strict* (≤), use `bisect_right` to allow equal extensions.

**Trying to recover the LIS itself from `piles`.**
*Why:* `piles` doesn't store the actual subsequence — only the smallest tails. *What to do:* if the actual subsequence is needed, augment with a parent pointer per element; reconstruct at the end.

**O(n²) DP when n is too large.**
*Why:* TLE for `n ≥ 10⁴`. *What to do:* learn patience sort.

## Real-world

**Stock-trading "longest run of higher closes"** is LIS on a price series — useful in technical analysis and trend detection.

**Box-stacking / nested-envelope problems** generalize LIS to higher dimensions.

In **bioinformatics**, the "longest common subsequence" problem (LCS) is LIS's cousin; LIS-like algorithms are used in sequence alignment when only one sequence is involved.

**Patience sort** itself was named because it mimics the card game; computer scientists rediscovered it as a fast LIS algorithm in the 1960s.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
