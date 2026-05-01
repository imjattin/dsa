# Climbing Stairs

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** You can climb a staircase with `n` steps. At each step, advance 1 or 2 steps. How many distinct ways to reach the top?

**Example:** `n = 5` → `8`.

## Naive baseline

Recurse: `ways(n) = ways(n − 1) + ways(n − 2)`. Without memoization, exponential time. **Rejected** in favor of DP.

## The real idea

**Fibonacci recurrence.** From step `n`, the last move was +1 (from `n − 1`) or +2 (from `n − 2`). These cases partition the paths to `n`. So `f(n) = f(n − 1) + f(n − 2)` with `f(0) = 1, f(1) = 1`.

This is **linear DP** ([pattern 1 in `03_classic_patterns.md`](../../notes/03_classic_patterns.md#1-linear-dp)). With memoization: O(n) time, O(n) space. With [single-variable space optimization](../../notes/04_space_optimization.md#single-variable--1d--o1): O(1) space.

## Algorithm

```python
def climb_stairs(n):
    if n < 2: return 1
    prev2, prev1 = 1, 1
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1
```

## Execution trace — `n = 5`

| step | prev2 | prev1 | new prev1 |
|---|---|---|---|
| init | 1 | 1 | — |
| i=2 | 1 | 1 | 1 + 1 = 2 |
| i=3 | 1 | 2 | 1 + 2 = 3 |
| i=4 | 2 | 3 | 2 + 3 = 5 |
| i=5 | 3 | 5 | 3 + 5 = 8 |

Final: 8. ✓

## Invariant

> **At the top of iteration `i`, `prev2 = f(i − 2)` and `prev1 = f(i − 1)`.**

## Why it works

Every path to step `n` ends with either a +1 (from `n − 1`) or +2 (from `n − 2`); these partition the paths. So `f(n) = f(n − 1) + f(n − 2)`. Base: `f(0) = 1` (empty path), `f(1) = 1` (single step). Loop runs `n − 1` times; final `prev1 = f(n)`.

## Complexity

**Time: O(n).** Single pass.
**Space: O(1).** Two scalars after optimization.

## Library calls used

None.

## Recognition signals

- "Number of ways to reach state X with constrained moves" → linear DP.
- "+1 or +2" moves → Fibonacci recurrence specifically.

## Pitfalls

**Off-by-one base case.** *Why:* `f(0) = 1` (the empty path) is non-obvious. *What to do:* trace `n = 1, 2, 3`.

**Using O(n) memory unnecessarily.** *Why:* two scalars suffice. *What to do:* always optimize linear DP space.

## Real-world

Fibonacci appears in **biological growth** (rabbit populations, leaf arrangement) and **Pingala's prosody** (counting metric syllable patterns). The "linear DP with O(1) space" pattern is the same shape as Kadane's algorithm and running statistics.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
