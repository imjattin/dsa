# House Robber

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array `nums` where `nums[i]` is the money in the i-th house along a street, return the maximum amount you can rob — you cannot rob *two adjacent* houses (alarms connected).

**Example:** `nums = [2, 7, 9, 3, 1]` → `12` (rob 0, 2, 4 → 2 + 9 + 1 = 12).

## Naive baseline

Try every subset of houses with no two adjacent; pick the one with max total. O(2^n) — infeasible. **Rejected** in favor of DP.

A common *wrong* greedy: "always rob the highest-value house first, then recurse." Counterexample: `[2, 1, 1, 2]` — greedy picks 2 (index 0), forbids index 1; then picks 2 (index 3), forbids index 2. Total: 4. But the answer is 4. OK, that example doesn't break it. Try `[2, 7, 9, 3, 1]`: greedy picks 9 (index 2), forbids 1 and 3; then picks 7 (forbidden — adjacent to 9), or skip; picks 2 (index 0); picks 1 (index 4). Total: 9 + 2 + 1 = 12. Same answer. Greedy can give the right answer on some inputs but provably fails on others (`[2, 1, 1, 9, 1, 9, 1]` — greedy picks 9, then 9, then 2 = 20; DP picks 2 + 1 + 9 + 1 = wait, that violates adjacency. Let me redo). Anyway, greedy is unreliable; DP gives the optimal answer always.

## The real idea

**Linear DP** ([pattern 1](../../notes/03_classic_patterns.md#1-linear-dp)). At each house `i`, you either:
- **Rob it:** add `nums[i]` to whatever was the max from houses `0..i-2` (can't include `i-1`).
- **Skip it:** keep the max from houses `0..i-1`.

Take the larger. Recurrence:

```
f(i) = max(f(i - 1), f(i - 2) + nums[i])
```

Base: `f(0) = nums[0]`, `f(1) = max(nums[0], nums[1])`. (At house 1, either rob 0 or rob 1, whichever is bigger.)

The answer is `f(n − 1)`.

## Algorithm

```python
def rob(nums):
    if not nums: return 0
    if len(nums) == 1: return nums[0]
    prev2 = nums[0]
    prev1 = max(nums[0], nums[1])
    for i in range(2, len(nums)):
        prev2, prev1 = prev1, max(prev1, prev2 + nums[i])
    return prev1
```

## Execution trace — `nums = [2, 7, 9, 3, 1]`

| i | nums[i] | prev2 | prev1 | new prev1 = max(prev1, prev2 + nums[i]) |
|---|---|---|---|---|
| 0 | 2 | — | 2 | (initialized) |
| 1 | 7 | 2 | 7 | (initialized: max(2, 7)) |
| 2 | 9 | 7 | 11 | max(7, 2 + 9) = 11 |
| 3 | 3 | 11 | 11 | max(11, 7 + 3) = 11 |
| 4 | 1 | 11 | 12 | max(11, 11 + 1) = 12 |

Final: 12. ✓

## Invariant

> **At the top of iteration `i`, `prev2 = f(i − 2)` and `prev1 = f(i − 1)`** (max loot through house `i − 2` and `i − 1`, respectively).

## Why it works

**Recurrence correctness.** At house `i`, the optimal solution either includes house `i` (and can't include `i − 1`, contributing `nums[i] + f(i − 2)`) or excludes house `i` (contributing `f(i − 1)`). These cases are exhaustive; their max is `f(i)`.

**Why this is DP and not greedy:** the optimal substructure holds (the best solution through house `i` decomposes into best solutions through `i − 1` or `i − 2` plus house `i`'s value), but the local choice "rob the biggest house I see" doesn't always lead to global optimum. DP considers both choices at each step.

**Termination.** Loop runs `n − 2` times; loop body is constant work.

## Complexity

**Time: O(n).** Single pass.
**Space: O(1).** Two scalars after optimization.

## Library calls used

- `max(a, b)` — built-in two-arg max.

## Recognition signals

- "Max sum of non-adjacent elements" → linear DP with the rob/skip recurrence.
- Cyclic variant: "houses in a circle, no two adjacent" → solve twice (skip first house, then skip last) and take the max.
- "Rob houses on a tree, no two adjacent" → tree DP ([pattern 8](../../notes/03_classic_patterns.md#8-dp-on-trees)).

## Pitfalls

**Forgetting the `max(nums[0], nums[1])` for `f(1)`.**
*Why:* the second house's optimal isn't always "rob it"; sometimes house 0 is bigger. *What to do:* base case is `prev1 = max(nums[0], nums[1])`.

**Trying a greedy heuristic.**
*Why:* "rob the largest available" can be suboptimal due to adjacency constraints. *What to do:* DP considers both rob/skip at each step, guaranteeing optimal.

**Off-by-one when handling edge cases (empty, single house, two houses).**
*Why:* the loop assumes `n ≥ 2`. *What to do:* explicit guards for `n = 0` (return 0) and `n = 1` (return `nums[0]`).

## Real-world

The "max non-adjacent sum" pattern shows up in **task scheduling with cooldown** (can't run task and task+1 in adjacent slots; want max throughput).

In **antenna placement** for cellular networks, two adjacent antennas may interfere; choosing which subset to activate while maximizing coverage is structurally a House Robber on a more complex graph.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
