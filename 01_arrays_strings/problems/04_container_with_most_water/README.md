# Container With Most Water

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given `n` non-negative integers `height[0..n-1]` representing the heights of vertical lines on the x-axis (line `i` from `(i, 0)` to `(i, height[i])`), find two lines that, together with the x-axis, form a container holding the most water. Return the maximum area.

**Example:** `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]` → `49`. (Lines at indices 1 and 8 have heights 8 and 7; the container's water level is `min(8, 7) = 7`, the width is `8 - 1 = 7`, area = `49`.)

## Naive baseline

For every pair `(i, j)` with `i < j`, compute `min(height[i], height[j]) × (j − i)` and track the max. O(n²) time. For LeetCode's `n ≤ 10⁵`, that's `10¹⁰` operations — five orders of magnitude too slow. **Rejected.** The two-pointer trick brings it to O(n) by an argument that's prettier than the algorithm has any right to be.

## The real idea

Place pointers at the two ends. The current container's area is `min(h_left, h_right) × (right − left)`. Now: **the shorter of the two walls is the bottleneck.** The water level cannot exceed it. So if we keep the shorter wall and try any narrower container by moving the *other* (taller) wall inward, two things change: width decreases, *and* the water level cannot increase (because it's still capped by the unchanged shorter wall, possibly now even lower). The area cannot improve.

Therefore the shorter wall **cannot be part of any optimal solution larger than the current one** — discard it. Move the shorter pointer inward. Re-evaluate. Repeat until the pointers meet.

This is exactly the [discard-by-monotonicity argument](../../notes/02_two_pointers.md#why-correct-the-discard-is-proved-not-asserted) from the two-pointer note, applied to a different objective function (`min × distance` instead of `sum`).

## Algorithm

```python
def max_area(height):
    left, right = 0, len(height) - 1
    best = 0
    while left < right:
        h = min(height[left], height[right])
        best = max(best, h * (right - left))
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    return best
```

## Execution trace — `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]`

| step | left | right | h_left | h_right | area = min × (r-l) | best | move |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 8 | 1 | 7 | 1 × 8 = 8 | 8 | left++ (h_left smaller) |
| 1 | 1 | 8 | 8 | 7 | 7 × 7 = 49 | 49 | right−− (h_right smaller) |
| 2 | 1 | 7 | 8 | 3 | 3 × 6 = 18 | 49 | right−− |
| 3 | 1 | 6 | 8 | 8 | 8 × 5 = 40 | 49 | right−− (tie, choose right) |
| 4 | 1 | 5 | 8 | 4 | 4 × 4 = 16 | 49 | right−− |
| 5 | 1 | 4 | 8 | 5 | 5 × 3 = 15 | 49 | right−− |
| 6 | 1 | 3 | 8 | 2 | 2 × 2 = 4 | 49 | right−− |
| 7 | 1 | 2 | 8 | 6 | 6 × 1 = 6 | 49 | right−− |

Loop exits when `left ≥ right`. Best = 49.

## Invariant

> **The maximum-area container that uses any pair of lines `(i, j)` with `left ≤ i < j ≤ right` is at least as large as the best container using any pair we've discarded.**

In other words: `best` plus everything left to scan still contains the global optimum. Each discard step provably preserves this.

## Why it works

**Establishment.** Initially `best = 0` and the candidate range is `[0, n − 1]` — the entire array. No discards have happened. The invariant holds vacuously (we haven't excluded anything).

**Preservation (the key claim).** Suppose `height[left] < height[right]` at the top of an iteration; the algorithm advances `left`. We claim: every container `(left, j)` with `left < j ≤ right` (i.e., pairing the *current* `left` with any wall still in the candidate range) has area `≤ height[left] × (right − left)`, which is the area we just recorded.

Proof: for any `j` with `left < j ≤ right`,

```
area(left, j)  =  min(height[left], height[j]) × (j − left)
              ≤  height[left] × (j − left)              (min ≤ first arg)
              ≤  height[left] × (right − left)          (j − left ≤ right − left)
              =  the area we just recorded
```

So no container using the current `left` against any *closer* `j` can be better than what we already have. The current `left` is *dominated* by the just-recorded area as far as containers in `[left, right]` are concerned. Discard it: advance `left`.

The mirror argument applies when `height[left] ≥ height[right]`: the current `right` is dominated; discard it. (The "tie" case can pick either side; we picked `right` — the proof goes through.)

**Consequence.** When the loop exits with `left ≥ right`, the candidate range is empty. The invariant says `best` is at least as large as any container we discarded, and every container has been considered (recorded as a candidate or discarded as dominated). So `best` is globally optimal.

**Termination.** The monovariant `right − left` is non-negative and strictly decreases by 1 per iteration (one pointer moves by 1; the other stays). Loop exits when the monovariant reaches 0 → at most `n − 1` iterations.

## Complexity

**Time: O(n).** The loop runs at most `n − 1` times (by the monovariant). Each iteration does constant work. Total: O(n).

**Space: O(1).** Two integer pointers and one running max. No allocations.

## Library calls used

- **Python `min` / `max`** — built-in functions, written in C; constant cost on two arguments. They are *not* the same as the more general `min(iterable)` form, which is O(n) — for two args, both forms degenerate to a single comparison.
- **C++ `std::min` / `std::max`** — function templates from `<algorithm>`; on two scalar arguments, they expand to a single comparison and conditional move. O(1).
- **JavaScript `Math.min` / `Math.max`** — built-in static methods; for two numeric args, a single comparison.

These are not really "library calls" in the depth-of-discussion sense; the cost is the same as a hand-written `if`. They're listed for completeness of the section.

## Recognition signals

- "Find a maximum-area / minimum-distance / largest-product over pairs of indices in a sequence."
- The objective involves `min`, `max`, or some bottleneck-style aggregation across the pair.
- A monotone *discard* argument applies: "the smaller side is dominated; advancing the larger side cannot improve the answer."

When the discard argument doesn't apply (e.g., the objective is `sum` and the array is unsorted), this trick fails — reach for prefix sums or hashing.

## Pitfalls

**Moving both pointers when heights are equal.**
*Why:* it seems symmetric, so why not? Because moving both might skip a maximum-area container that pairs the current taller-or-equal wall with something further inside. Stick to "move exactly one — the shorter, with ties broken either way." The proof holds; the both-move shortcut breaks it.
*What to do:* always move exactly one pointer. The choice on ties doesn't matter — the proof admits either.

**Computing `min × distance` *after* moving the pointer.**
*Why:* you'd be reporting the area of the *next* candidate, missing the current one. *What to do:* always compute the area *before* the move.

**Treating `height[left] < height[right]` as `height[left] ≤ height[right]`.**
*Why:* the strict-vs-non-strict choice affects the tie-handling, but both are correct. The mistake is to mix them inconsistently across two languages — then the cpp/py/js solutions might process tied cases differently. *What to do:* pick one (the existing solutions use strict `<` for "shorter"), apply consistently across all three implementations.

## Real-world

This problem's "shorter wall is the bottleneck" is the same logic as **flow control between two TCP endpoints**: the effective throughput is bounded by the receiver's advertised window *or* the sender's congestion window, whichever is smaller. Increasing the larger doesn't help; only relieving the smaller does. Network engineers call this "bottleneck identification" and it drives both performance tuning and load balancing.

In **water resource engineering**, the same shape — "depth equals minimum of two boundaries; volume equals depth times width" — appears in computing reservoir capacity from elevation profiles. The monotone discard ("move the lower side toward the deeper part of the basin") is a standard optimization in DEM-based flood modeling.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
