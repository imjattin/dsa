# Jump Game

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums` where `nums[i]` is the maximum jump length from index `i`, return `true` if you can reach the last index starting from index 0.

**Example:** `nums = [2, 3, 1, 1, 4]` → `true`. `nums = [3, 2, 1, 0, 4]` → `false`.

## Naive baseline

DFS / BFS exploring all reachable jumps. O(n²) worst case. Memoization → O(n²) DP. Both feasible but more work than needed.

## The real idea

**Greedy.** Track the **farthest reachable index** as we walk left to right. At each index `i`:
- If `i > farthest`, we can't reach `i` → return `false`.
- Otherwise, update `farthest = max(farthest, i + nums[i])`.

If we make it through the loop without failing, the last index is reachable.

**Why greedy works** (exchange argument from [`01_greedy.md`](../../notes/01_greedy.md)): if any index ≤ `farthest` is reachable, then *every* index ≤ `farthest` is reachable. We never need to "save" reachability for later — extending the frontier eagerly is safe.

## Algorithm

```python
def can_jump(nums):
    farthest = 0
    for i in range(len(nums)):
        if i > farthest: return False
        farthest = max(farthest, i + nums[i])
    return True
```

## Execution trace — `nums = [2, 3, 1, 1, 4]`

| i | farthest before | i ≤ farthest? | farthest after |
|---|---|---|---|
| 0 | 0 | yes | max(0, 0+2) = 2 |
| 1 | 2 | yes | max(2, 1+3) = 4 |
| 2 | 4 | yes | max(4, 2+1) = 4 |
| 3 | 4 | yes | max(4, 3+1) = 4 |
| 4 | 4 | yes | max(4, 4+4) = 8 |

Loop completes. Return `true`.

For `nums = [3, 2, 1, 0, 4]`: by `i = 4`, farthest = 3 < 4 → return `false`.

## Invariant

> **At the top of every iteration, `farthest` is the maximum index reachable from `nums[0..i)`.** If `i > farthest`, no path from index 0 reaches `i`.

## Why it works

**Exchange argument.** Suppose an optimal path reaches `n − 1` via indices `i₀ = 0, i₁, …, i_k = n − 1`. At each step, it jumps to some `iⱼ₊₁ ∈ [iⱼ + 1, iⱼ + nums[iⱼ]]`.

Greedy's claim: extending `farthest` to the maximum at each step doesn't lose the path. **Why:** the greedy's `farthest` after position `iⱼ` covers *every* index in `[iⱼ + 1, iⱼ + nums[iⱼ]]`. So any optimal path's choice is included; reachability is preserved.

**Why "if `i > farthest` return false" is correct.** `farthest` is the supremum of indices reachable from `[0, i)`. If `i > farthest`, the array's tail is unreachable.

**Termination.** Loop runs `n` times.

## Complexity

**Time: O(n).**
**Space: O(1).**

## Library calls used

- `max(a, b)` — built-in.

## Recognition signals

- "Reach end with jumps" / "min jumps to reach end" → greedy frontier.
- "Frontier-extending" problems where local max is provably safe → greedy.

## Pitfalls

**Trying DP without checking greedy.**
*Why:* DP gives O(n²); greedy gives O(n). *What to do:* exchange argument first.

**Confusing with "Jump Game II" (min jumps).**
*Why:* same input, different question. Min jumps uses a current/next frontier greedy. *What to do:* read carefully.

## Real-world

**Network throughput-frontier estimation** uses the same shape: best-served-frontier per timestep.

**Scheduling with deadlines** uses earliest-deadline-first greedy for feasibility checks — same shape: extend the frontier eagerly.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
