# Largest Rectangle In Histogram

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array `heights` of non-negative integers (each bar has width 1), return the area of the **largest rectangle** that fits inside the histogram (the rectangle's base is on the x-axis; its height is bounded by the *minimum* bar in the range it spans).

**Example:** `heights = [2, 1, 5, 6, 2, 3]` → `10`. (The rectangle of width 2 (indices 2 and 3) at height `min(5, 6) = 5` has area 10.)

## Naive baseline

For each bar `i`, expand left and right while the bars are ≥ `heights[i]`; the rectangle has height `heights[i]` and width = right boundary − left boundary − 1. O(n²) worst case (a strictly increasing histogram makes every `i`'s expansion go to the end).

A more nuanced O(n²): for each pair `(l, r)`, compute `(r − l + 1) × min(heights[l..r])`. Even worse — O(n²) with an extra inner min computation.

For `n = 10⁵`, both are infeasible. **Rejected** in favor of the monotonic-stack approach: O(n).

## The real idea

For each bar `i`, the *largest rectangle whose height is exactly `heights[i]`* extends:
- **Right** until the first bar strictly *shorter* than `heights[i]` (or the end).
- **Left** until the first bar strictly *shorter* than `heights[i]` (or the start).

If we knew, for each bar, its `next_smaller_right` and `previous_smaller_left`, the answer is the maximum over all `i` of `heights[i] × (next_smaller_right(i) − previous_smaller_left(i) − 1)`.

A single-pass [monotonic stack](../../notes/02_monotonic_stack.md) computes both bounds simultaneously — and at the moment we pop a bar from the stack, *both* its bounds are known.

The clever sentinel trick: append a `0` to `heights` at the end. This forces every remaining bar to be popped before the loop ends (since `0` is strictly smaller than every real bar), guaranteeing every bar's rectangle is computed.

## Algorithm

```python
def largest_rectangle(heights):
    stack = []                                # indices; bars increasing top→bottom
    heights = heights + [0]                   # sentinel: forces popping at end
    best = 0
    for i, h in enumerate(heights):
        while stack and heights[stack[-1]] > h:
            top = stack.pop()
            left = stack[-1] if stack else -1
            width = i - left - 1
            best = max(best, heights[top] * width)
        stack.append(i)
    return best
```

## Execution trace — `heights = [2, 1, 5, 6, 2, 3]`

After appending sentinel: `heights = [2, 1, 5, 6, 2, 3, 0]`.

| i | h | stack before | inner pops | rect computations | stack after | best |
|---|---|---|---|---|---|---|
| 0 | 2 | [] | none | — | [0] | 0 |
| 1 | 1 | [0] | h[0]=2 > 1 → pop 0; left=-1, width=1-(-1)-1=1, area=2*1=2 | best ← 2 | [1] | 2 |
| 2 | 5 | [1] | h[1]=1 not > 5 | — | [1, 2] | 2 |
| 3 | 6 | [1, 2] | h[2]=5 not > 6 | — | [1, 2, 3] | 2 |
| 4 | 2 | [1, 2, 3] | h[3]=6 > 2 → pop 3; left=2, width=4-2-1=1, area=6*1=6. h[2]=5 > 2 → pop 2; left=1, width=4-1-1=2, area=5*2=**10**. h[1]=1 not > 2 | best ← 10 | [1, 4] | 10 |
| 5 | 3 | [1, 4] | h[4]=2 not > 3 | — | [1, 4, 5] | 10 |
| 6 | 0 (sentinel) | [1, 4, 5] | h[5]=3 > 0 → pop 5; left=4, width=6-4-1=1, area=3*1=3. h[4]=2 > 0 → pop 4; left=1, width=6-1-1=4, area=2*4=8. h[1]=1 > 0 → pop 1; left=-1, width=6-(-1)-1=6, area=1*6=6 | best stays 10 | [6] | 10 |

Final: 10.

The "10" comes from index 4's iteration: when `top = 2` is popped (heights `5`), the surviving stack-top is `1` (`heights[1] = 1`, the previous-smaller-left). Width = 4 − 1 − 1 = 2. Area = `5 × 2 = 10`. ✓

## Invariant

> **At the top of every outer-loop iteration:** the indices in the stack store bars with **increasing heights from bottom to top** (any new bar that would violate this gets the existing top popped first).
>
> When we pop `top`:
> - `i` is the *next-smaller-right* of `top` (we're popping because `heights[i] < heights[top]`).
> - `stack[-1]` (after the pop) is the *previous-smaller-left* of `top` (everything between was popped earlier *because they were taller than top*; the new top is the first one shorter than `top`).
> - Therefore `top`'s rectangle has bounds `(stack[-1], i)` and width `i − stack[-1] − 1`.

## Why it works

**Establishment.** Empty stack; vacuously increasing.

**Preservation.** When we encounter `heights[i]`:
- *Pop loop:* every `top` in the stack with `heights[top] > h` finds its next-smaller-right (= `i`). Computing the rectangle is justified by the invariant: the previous-smaller-left is the new `stack[-1]` (or `-1` if the stack empties).
- *Push:* the surviving stack values are all ≤ `h`, so pushing `i` (with value `h`) keeps the stack increasing.

**Why the pop's "previous-smaller-left" is correct.** Suppose `top` was pushed at time `t_top`. After that, every index `j > top` that was pushed has `heights[j] ≥ heights[top]` (else it would have popped `top` at the time of its push). So at `top`'s pop, the surviving stack elements *below `top`* have indices `< top`, with `heights ≤ heights[top]`. The one immediately below `top` (the new top after the pop) is the *most recent index with `height ≤ heights[top]` that was pushed before `top`* — which is exactly the previous-smaller-left.

**Wait — `heights ≤ heights[top]` allows equality, but the rectangle requires strict.** If `heights[stack[-1]] == heights[top]`, the rectangle of `top` could include `stack[-1]` too. The algorithm handles this correctly because *equal-height* indices would have been popped: the stack maintains *strictly increasing* heights. So `stack[-1]` after a pop has a *strictly smaller* height than `top`. Width is correct.

(More precisely: when `heights[i] == heights[stack[-1]]`, the pop happens — the comparison is `heights[stack[-1]] > h`, which is `>`, not `≥`. Some implementations use `≥`; both are correct, but `>` lets equal-height bars stack.)

**Why the sentinel.** Without the trailing 0, bars not popped during the main loop never get their rectangle computed. With the sentinel `0`, every real bar is popped at `i = n` (the sentinel's index), and its rectangle is computed with `i = n` as the right boundary.

**Termination.** Loop runs `n + 1` times (including the sentinel).

## Complexity

**Time: O(n).** Each index is pushed once and popped once. Total work = O(n) by [master derivation #9](../../notes/02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once).

**Space: O(n).** Stack holds up to `n` indices.

## Library calls used

- **Python `list` as stack** — append/pop O(1) amortized.
- **C++ `std::stack<int>`** or `std::vector<int>` — same.
- **JavaScript `Array` as stack** — `push`/`pop` O(1).

## Recognition signals

- "Largest rectangle / maximal area in a histogram-like structure" → monotonic stack with sentinel.
- "Maximal rectangle in a binary matrix" reduces to this problem applied to each row's height-prefix.
- The phrase "minimum height in a range" times "width" — the monotonic stack computes the relevant ranges in O(n).

## Pitfalls

**Forgetting the sentinel.**
*Why:* bars not popped during the main loop don't get their rectangle computed. *What to do:* append `0` to `heights` (or post-loop drain the stack with `i = n` as the right bound).

**Off-by-one on width.**
*Why:* width = `i − stack[-1] − 1` because `stack[-1]` (after the pop) is *strictly smaller* and not part of `top`'s rectangle; `i` (the next-smaller-right) is also not part. So the bars in `top`'s rectangle are `(stack[-1] + 1, …, i − 1)`, count = `i − stack[-1] − 1`. *What to do:* trace on `[2, 1, 2]` to verify (correct answer: 3, achieved at the popped `1` with width 3).

**Storing heights instead of indices.**
*Why:* you need the *indices* to compute width (left boundary). With heights only, you don't know how far apart they are. *What to do:* always store indices.

**Using a strictly-decreasing stack.**
*Why:* the algorithm needs *increasing* heights so that the popped `top` has a known previous-smaller-left at the new stack top. Decreasing breaks the invariant. *What to do:* increasing.

## Real-world

This algorithm is the kernel of **"largest rectangle in a binary matrix"**: for each row, treat the column-heights of consecutive 1's ending at that row as a histogram; apply this algorithm to each row's heights. O(rows × cols) total.

In **histogram-based image processing**, finding the largest axis-aligned rectangle of a particular intensity value (or above a threshold) reduces to this problem repeatedly across image rows.

In **economic analysis**, finding the longest sustained-high period for a metric (with "high" defined as a threshold) is often phrased as a histogram-rectangle problem.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
