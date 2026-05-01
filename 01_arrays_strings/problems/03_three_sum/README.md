# 3Sum

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums`, return all *unique* triplets `[a, b, c]` (as values, not indices) such that `a + b + c = 0`. The result must not contain duplicate triplets.

**Example:** `nums = [-1, 0, 1, 2, -1, -4]` → `[[-1, -1, 2], [-1, 0, 1]]`. The triplets are unique by value: `(-1, -1, 2)` once, `(-1, 0, 1)` once.

## Naive baseline

Three nested loops. For each `(i, j, k)` with `i < j < k`, check whether `nums[i] + nums[j] + nums[k] = 0`. O(n³) time, plus a hash set to deduplicate the by-value triplets — extra O(n³) space in the worst case. For `n = 3000` (the LeetCode constraint), that's `2.7 × 10¹⁰` triples — completely infeasible. **Rejected.** We can shave the inner loop with the two-pointer trick from sorted arrays.

## The real idea

**Sort the array once.** Then for each `i`, the question "is there `(j, k)` with `j > i, k > i, nums[j] + nums[k] = −nums[i]`?" is exactly the [opposite-ends two-pointer pair-sum problem](../../notes/02_two_pointers.md) on the suffix `nums[i+1..n−1]` — solvable in O(n) per `i`.

Total: one sort (O(n log n)) + n outer iterations × O(n) inner two-pointer = O(n²) time. Sorting buys us the discard-by-monotonicity argument the inner two-pointer needs.

The duplicate-by-value requirement is handled by **skipping equal-valued positions at three places**: skip duplicate `i` (so we don't fix the same first value twice); after finding a triplet, skip duplicates at `left` and `right` before advancing. The proof that this is safe is in [`02_two_pointers.md`](../../notes/02_two_pointers.md) ("Skipping duplicates in 3Sum — why it's safe").

## Algorithm

```python
def three_sum(nums):
    nums.sort()
    result = []
    n = len(nums)
    for i in range(n - 2):
        if nums[i] > 0: break                       # all later are larger; can't sum to 0
        if i > 0 and nums[i] == nums[i-1]: continue # skip duplicate first
        left, right = i + 1, n - 1
        target = -nums[i]
        while left < right:
            s = nums[left] + nums[right]
            if s == target:
                result.append([nums[i], nums[left], nums[right]])
                while left < right and nums[left] == nums[left+1]: left += 1
                while left < right and nums[right] == nums[right-1]: right -= 1
                left += 1; right -= 1
            elif s < target: left += 1
            else: right -= 1
    return result
```

## Execution trace — `nums = [-1, 0, 1, 2, -1, -4]`

After sorting: `[-4, -1, -1, 0, 1, 2]`. Outer index `i`:

| i | nums[i] | break? | dup-skip? | target = −nums[i] | inner two-pointer |
|---|---|---|---|---|---|
| 0 | −4 | no | no (i=0) | 4 | search suffix `[-1,-1,0,1,2]` for pair summing to 4. Pairs tried: (−1,2)=1, (−1,2)=1 [no progress, advance left], (0,2)=2, (1,2)=3. No hit. |
| 1 | −1 | no | no | 1 | search `[-1,0,1,2]`. Pairs: (−1,2)=1 ✓ → emit `[-1,-1,2]`, skip dup-left, advance to (0,1)=1 ✓ → emit `[-1,0,1]`, advance to (1,1) → loop end. |
| 2 | −1 | no | **yes** (= nums[1]) | — | skip; would re-find the triplets above |
| 3 | 0 | no | no | 0 | search `[1,2]`. Pair (1,2)=3 > 0 → right−−, loop end. |
| 4 | 1 | **yes** (>0) | — | — | break — no triplet sums to 0 with first ≥ 1 |

Result: `[[-1,-1,2], [-1,0,1]]`.

## Invariant

> **Outer loop:** at the top of iteration `i`, every triplet whose smallest value is `nums[k]` for some `k ∈ [0, i)` has been considered (either emitted or proven not to sum to 0).
>
> **Inner two-pointer (during a fixed `i`):** the answer (if it exists for this `target = −nums[i]`) lies in the closed range `[nums[left], nums[right]]` — same opposite-ends two-pointer invariant as in [`02_two_pointers.md`](../../notes/02_two_pointers.md).

The outer invariant is what justifies the duplicate-skip: if `nums[i] = nums[i−1]`, every triplet with first-value `nums[i]` has already been considered when first-value `nums[i−1]` was being processed; reprocessing would emit duplicates by value.

## Why it works

**Outer correctness.** Sorting puts equal values adjacent. Skipping `i` when `nums[i] = nums[i−1]` skips a *value* we've already used as the first element. Any triplet at the new `i` would be a value-duplicate of one we've already emitted (the duplicate triplet's first-element `nums[i]` matches the previous `nums[i−1]`; the two-pointer search on `nums[i+1..n−1]` is a *suffix* of the search at `i−1`, and the same triplets-by-value are still findable from the larger search space — so no triplet is missed by the skip).

**Inner correctness.** For a fixed `i`, the two-pointer search on the sorted suffix is exactly the discard-by-monotonicity argument from [`02_two_pointers.md`](../../notes/02_two_pointers.md): if `nums[left] + nums[right] < target`, `nums[left]` cannot pair with anything in the remaining range (every remaining `right' ≤ right` gives a smaller sum); advance `left`. Similarly for `>`. Skipping duplicates after a hit is safe because each subsequent equal-valued triplet would be a value-duplicate of the just-emitted one.

**The early break `if nums[i] > 0`.** After sorting, `nums[i+1..]` are all `≥ nums[i] > 0`. Three positives can't sum to 0. So any further triplets are impossible; we can break the outer loop entirely. (This is a constant-factor optimization, not a correctness requirement.)

**Termination.** Outer loop has `n − 2` iterations. Each inner two-pointer terminates in O(n) by the [monovariant `right − left`](../../notes/02_two_pointers.md#why-fast--on-by-monovariant). Total iterations: O(n²).

## Complexity

**Time: O(n²).** Sort is O(n log n). The outer loop runs `n − 2` times. Each iteration runs an inner two-pointer in O(n). Total: O(n log n) + O(n²) = **O(n²)**.

The inner two-pointer's O(n) bound holds even though it does duplicate-skipping inside the "hit" branch, because the duplicate-skip moves *the same pointers* that the outer two-pointer moves; their total advances per inner-loop run is still ≤ n. Summed across outer iterations: ≤ n × n = n². The duplicate skipping does not add a factor.

**Space: O(1) extra**, excluding the output. The sort is in-place (Python's Timsort uses O(n) auxiliary, but it's standard convention to count only post-sort space). The two-pointer state is two integers. The output list size depends on input — up to O(n²) triplets in pathological cases, but that's *output*, not auxiliary.

## Library calls used

- **Python `list.sort()`** — Timsort: stable hybrid of merge sort and insertion sort; O(n log n) worst case, O(n) on already-sorted or run-rich inputs ([why O(n log n) is the wall](../../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts)).
- **C++ `std::sort`** — introsort: median-of-three quicksort that switches to heapsort at recursion depth `2 log n`; O(n log n) worst case, in-place, **unstable**.
- **JavaScript `Array.prototype.sort((a, b) => a - b)`** — V8's Timsort (since 2018); the `(a, b) => a - b` comparator is mandatory because the default sort is *lexicographic on stringified values* (a notorious gotcha — `[10, 2].sort()` gives `[10, 2]` because `"10" < "2"` lexicographically).

See [`language_guides/{python,cpp,javascript}.md`](../../../language_guides/) for full operations tables.

## Recognition signals

- "Find all triplets / quadruplets / k-tuples summing to T" → sort + (k−1) nested loops + two-pointer for the innermost two.
- Output is **values**, not indices → sorting is allowed (sorting destroys index correspondence; that's only OK if values are returned).
- "Unique triplets by value" → duplicate-skip at fixed-index and at both pointers after a hit.
- If output were *indices*, the algorithm changes entirely — sorting would destroy the answer; reach for hashing instead.

## Pitfalls

**Skipping `i` *before* the loop body instead of at the start of the next iteration.**
*Why:* skipping the first occurrence of a value would miss its triplets. *What to do:* skip only when `i > 0` (the first occurrence is always processed) and `nums[i] = nums[i−1]` (subsequent occurrences are the value-duplicates).

**Not skipping duplicates inside the inner loop after a hit.**
*Why:* if `nums = [-2, 0, 0, 2, 2]` and we find triplet `(-2, 0, 2)`, advancing `left` and `right` by exactly 1 lands on `(0, 2)` again — same triplet by value, emitted twice. *What to do:* after recording, advance past all equal values on both sides.

**Forgetting JS's lexicographic default sort.**
*Why:* `[10, 2, 1].sort()` returns `["1", "10", "2"]` (compared as strings). On numeric arrays, all 3Sum reasoning collapses. *What to do:* always pass `(a, b) => a - b` for numeric sort. **Never omit the comparator on a numeric array.** This is in [`language_guides/javascript.md`](../../../language_guides/javascript.md) under the "common pitfalls" section.

**Trying to use a hash map instead of two-pointer.**
*Why:* hash-map approach exists ("for each i, find pair summing to −nums[i] with hash map") but does not handle the value-deduplication elegantly without an extra hash set, and the constant factor is worse. *What to do:* sort + two-pointer is the canonical answer — read the problem statement; "all unique triplets" rules in the sort-then-two-pointer pattern.

## Real-world

Cryptocurrency arbitrage detection across three exchanges is structurally a 3Sum: given currency rates `r₁, r₂, r₃` connecting four pairs, the round-trip multiplier is `r₁ × r₂ × r₃`, and arbitrage exists when this exceeds 1 (or, in log-space, when log-rates sum to a positive number). Production arbitrage scanners over thousands of currency triplets use the sorted-input + two-pointer trick to bring search from O(n³) down to O(n²) per snapshot.

In computational geometry, the **3SUM problem** (this problem, exactly) is suspected to require Ω(n²) — the so-called "3SUM-hardness" hypothesis is the basis for conditional lower bounds on collinear-points detection, geometric segment intersection, and many "all-pairs-with-property" algorithms. If 3SUM had a sub-quadratic solution, dozens of well-studied problems would too — and they don't, after decades. So the O(n²) here is not just an artifact; under standard hardness assumptions, **you cannot do better in the worst case.**

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
