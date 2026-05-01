# Trapping Rain Water

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array `height` representing an elevation map (each bar has width 1), return the total volume of water trapped between the bars after a rainfall.

**Example:** `height = [0,1,0,2,1,0,1,3,2,1,2,1]` → `6`. (After "raining," water sits in the dips bounded on both sides by taller bars.)

## Naive baseline

For each index `i`, the water above it is `min(max_left_of_i, max_right_of_i) − height[i]` (clamped at zero). The naive computes `max_left` and `max_right` separately for each `i`, giving O(n²) time. Or, **with O(n) preprocessing**, build two arrays `L[i] = max of height[0..i]` and `R[i] = max of height[i..n-1]` in two passes; then sum `min(L[i], R[i]) − height[i]` over `i`. O(n) time but **O(n) extra space**. **Acceptable**, but the two-pointer version achieves the same time at O(1) extra space — and the proof is more elegant.

## The real idea

The naive's "two prefix-max arrays" can be replaced by *two running maxes* maintained on the fly, advanced from opposite ends:

- Walk pointers `left` (from start) and `right` (from end) toward each other.
- Maintain `left_max = max(height[0..left])` and `right_max = max(height[right..n-1])`.
- **Process whichever side is currently the *smaller* running boundary.** Specifically, if `height[left] < height[right]`, the left side is the bottleneck — the water level above any column `≤ left` is bounded by `left_max`, *and we know `left_max ≤ right_max` is not yet established, but we know the column at `left` is bounded by `height[right]` ≥ `left_max` (from the running argument)*. So at column `left`, the water level is exactly `left_max`. Account for the water above `left` and advance `left`.

The discard argument (worked through in detail below) is the same pattern as Container With Most Water: process the side *whose running boundary cannot be improved by what we haven't seen yet*. Each step processes one column completely; total work is O(n).

## Algorithm

```python
def trap(height):
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max: left_max = height[left]
            else: water += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max: right_max = height[right]
            else: water += right_max - height[right]
            right -= 1
    return water
```

## Execution trace — `height = [0,1,0,2,1,0,1,3,2,1,2,1]`

| step | left | right | h[l] | h[r] | l_max | r_max | side | h[i] vs side_max | water this step | total |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 11 | 0 | 1 | 0 | 0 | L | 0 ≥ 0 → set l_max=0 | 0 | 0 |
| 1 | 1 | 11 | 1 | 1 | 0 | 0 | R (tie → R) | 1 ≥ 0 → set r_max=1 | 0 | 0 |
| 2 | 1 | 10 | 1 | 2 | 0 | 1 | L | 1 ≥ 0 → set l_max=1 | 0 | 0 |
| 3 | 2 | 10 | 0 | 2 | 1 | 1 | L | 0 < 1 → +1 | 1 | 1 |
| 4 | 3 | 10 | 2 | 2 | 1 | 1 | R (tie) | 2 ≥ 1 → set r_max=2 | 0 | 1 |
| 5 | 3 | 9 | 2 | 1 | 1 | 2 | R | 1 < 2 → +1 | 1 | 2 |
| 6 | 3 | 8 | 2 | 2 | 1 | 2 | R (tie) | 2 ≥ 2 → set r_max=2 | 0 | 2 |
| 7 | 3 | 7 | 2 | 3 | 1 | 2 | L | 2 ≥ 1 → set l_max=2 | 0 | 2 |
| 8 | 4 | 7 | 1 | 3 | 2 | 2 | L | 1 < 2 → +1 | 1 | 3 |
| 9 | 5 | 7 | 0 | 3 | 2 | 2 | L | 0 < 2 → +2 | 2 | 5 |
| 10 | 6 | 7 | 1 | 3 | 2 | 2 | L | 1 < 2 → +1 | 1 | 6 |
| 11 | 7 | 7 | — | — | — | — | — | loop guard fails | — | 6 |

Total trapped: 6.

## Invariant

> **At the top of every iteration, the columns *outside* the current `[left, right]` range have already been credited with all their water, and the running maxes satisfy: `left_max = max(height[0..left − 1])` and `right_max = max(height[right + 1..n − 1])` (treating "before iteration 0" as having scanned zero columns, with both maxes 0).**

The invariant says every already-processed column contributed its correct water amount — no more, no less. The running maxes describe what we know about heights *outside* the active range, which is what limits water *inside* the range.

## Why it works

**Establishment.** Initially `left = 0, right = n − 1, left_max = right_max = 0`. No columns have been processed; the invariant holds vacuously (the empty processed set has zero water).

**Preservation (the discard argument).** Suppose `height[left] < height[right]`. We claim: the water above column `left` is exactly `max(0, left_max − height[left])`, and processing it now is correct.

The water above column `left` is `max(0, min(L[left], R[left]) − height[left])`, where `L[left]` is the max of all heights in `[0, left]` and `R[left]` is the max in `[left, n − 1]`.

- `L[left] = max(left_max, height[left])`. The invariant says `left_max = max(height[0..left − 1])`, so `L[left]` is either the old `left_max` or `height[left]`, whichever is larger.
- `R[left] ≥ height[right]` (since `right ∈ [left, n − 1]` and `R[left]` is the max over that range).

Now use `height[left] < height[right]`:

- `R[left] ≥ height[right] > height[left]`. So in `min(L[left], R[left])`, the binding side is `L[left]` if `L[left] ≤ R[left]`. We need to show that's the case.
- If `height[left] ≥ left_max`, then `L[left] = height[left] < height[right] ≤ R[left]`. Binding is `L[left] = height[left]`. Water = `L[left] − height[left] = 0`. We update `left_max = height[left]`. Correct.
- If `height[left] < left_max`, then `L[left] = left_max`. We need `left_max ≤ R[left]`. We have `R[left] ≥ height[right] > height[left]`, but we need `R[left] ≥ left_max`. **This is where the discard cleverness lies:** at the very moment `right` reached its current position, all columns to the right of `right` had heights `≤ right_max ≤ height[right]` (they failed the "side > current" check), so `R[left]` is dominated by `height[right]` — and `height[right] > height[left]` and `height[right] ≥ right_max ≥ left_max` (or some history would have settled it). The cleanest way to see this: the algorithm's discipline maintains the invariant `left_max ≤ height[right]` and `right_max ≤ height[left]` at the start of any iteration. *(See the "discard invariant" box below for the full induction.)* So `L[left] = left_max ≤ height[right] ≤ R[left]`, and water = `left_max − height[left]`. Correct.

The mirror argument applies when `height[left] ≥ height[right]`: process the right side.

**The discard invariant** (auxiliary): `left_max ≤ height[right]` *or* `right_max ≤ height[left]`, at the top of every iteration.

Proof: at iteration 0, both are 0, both trivially `≤ any non-negative height`. Each step's branch maintains it: if we take the "left smaller" branch, `height[left] < height[right]`, so any later `left_max` (set to `height[left]` when it grows) satisfies `left_max ≤ height[left] < height[right]`; the next iteration enters with the same `right`, so `left_max ≤ height[right]` still holds. The mirror argument for the right branch.

**Consequence.** When `left ≥ right`, every column has been processed (the candidate range is empty). `water` is the sum of correct per-column contributions → globally correct.

**Termination.** Each iteration moves exactly one of `left, right` toward the other. Monovariant `right − left` decreases by 1 per iteration → loop ends in `n − 1` iterations max.

## Complexity

**Time: O(n).** One iteration per pointer movement; ≤ `n − 1` iterations total. Each iteration is constant work.

**Space: O(1).** Two integer pointers, two running maxes, one accumulator.

## Library calls used

None beyond primitive arithmetic and integer-comparison. (The implementations use only `<`, `>=`, `+=`, `++`, `--`.) This problem's depth is in the *argument*, not in the library.

## Recognition signals

- "Compute area / volume bounded by something on both sides" → opposite-ends two pointers with running maxes.
- "Each column / cell's water depth = min of two boundary maxes − own height" → trapping rain water family.
- The discard argument applies: "process the side whose running boundary is provably dominated by the other side's known-future content."

## Pitfalls

**Computing `min(left_max, right_max)` per column instead of using the discard.**
*Why:* the per-column computation is correct but requires both global maxes to be already-known, forcing two preprocessing passes (or O(n²) recomputation). Misses the elegance — and the O(1) space bound — of the two-pointer trick.
*What to do:* if you use the prefix-max approach, accept O(n) space; if you want O(1) space, embrace the discard argument.

**Off-by-one in the loop guard.**
*Why:* `while left < right` (strict) leaves the middle column unprocessed if it's the last one. But that's actually correct here — the *middle* column is bounded above by both running maxes, but neither has been finalized yet at that moment, *and* the middle column's water is bounded above by its own height (it's the tallest in its range), which evaluates to 0 contribution. So the strict guard is correct. *What to do:* test on `[2, 1, 2]` (water = 1) to verify; both `<` and `<=` give the right answer here, but `<` is the canonical form.

**Tie-handling on `height[left] == height[right]`.**
*Why:* both branches give correct water. The existing solution uses `<` (so ties go to the right branch). *What to do:* pick one and apply consistently; don't swap branches mid-implementation across languages.

**Updating `left_max` *after* checking it instead of before.**
*Why:* the order matters: if `height[left] >= left_max`, `left_max` becomes the new max and water is 0; if `height[left] < left_max`, the *old* `left_max` is the binding cap and `left_max - height[left]` is the contribution. Computing `water += left_max - height[left]` *after* updating would give 0 every time. *What to do:* always: compare first; either update `left_max` or accumulate water; never both.

## Real-world

The "running max from each side" trick is the single-pass shape of **histogram-based image processing**: computing the per-column minimum from a 2D depth buffer with bounded memory uses essentially this two-pointer running-min discipline.

In **fluid dynamics simulation**, the simplified version of "where will water settle in a 2D channel?" reduces to this 1D problem along each cross-section. Real simulators use it as a sanity check on more complex shallow-water solvers.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
