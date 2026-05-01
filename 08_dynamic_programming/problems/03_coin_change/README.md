# Coin Change

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given coin denominations `coins` (positive integers) and a target `amount`, return the minimum number of coins needed to make `amount`. Return `-1` if it's impossible. You can use each coin denomination any number of times.

**Example:** `coins = [1, 2, 5], amount = 11` → `3` (5 + 5 + 1).

## Naive baseline

Recurse: `f(amount) = 1 + min over coins of f(amount − coin)`. Without memoization, exponential. **Rejected** in favor of DP.

A common *wrong greedy*: "use the largest coin that fits." Counterexample: `coins = [1, 3, 4], amount = 6` — greedy picks 4, then 1 + 1 = 3 coins. DP picks 3 + 3 = 2 coins. Greedy fails when the denominations don't form a *canonical* coin system (US currency happens to be canonical; arbitrary denominations are not).

## The real idea

**Unbounded knapsack** ([pattern 3 in `03_classic_patterns.md`](../../notes/03_classic_patterns.md#3-unbounded-knapsack)). Each coin can be used many times. State: `f(a) = min coins to sum to amount a`. Transition: try each coin, take the min:

```
f(a) = 1 + min over coins c of f(a - c)    if a - c ≥ 0 and f(a - c) is valid
f(0) = 0    (zero coins for zero amount)
f(a) = ∞    if unreachable
```

The answer is `f(amount)` if it's < ∞, else `-1`.

## Algorithm

```python
def coin_change(coins, amount):
    INF = amount + 1                            # any value > amount is "impossible" sentinel
    f = [INF] * (amount + 1)
    f[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and f[a - c] + 1 < f[a]:
                f[a] = f[a - c] + 1
    return f[amount] if f[amount] <= amount else -1
```

## Execution trace — `coins = [1, 2, 5], amount = 7`

| a | computation | f[a] |
|---|---|---|
| 0 | base | 0 |
| 1 | 1 + min(f[0]) = 1 | 1 |
| 2 | 1 + min(f[1], f[0]) = 1 + 0 = 1 | 1 |
| 3 | 1 + min(f[2], f[1]) = 1 + 1 = 2 | 2 |
| 4 | 1 + min(f[3], f[2]) = 1 + 1 = 2 | 2 |
| 5 | 1 + min(f[4], f[3], f[0]) = 1 + 0 = 1 | 1 |
| 6 | 1 + min(f[5], f[4], f[1]) = 1 + 1 = 2 | 2 |
| 7 | 1 + min(f[6], f[5], f[2]) = 1 + 1 = 2 | 2 |

Final: 2. ✓ (e.g., 5 + 2)

## Invariant

> **At the top of iteration `a`, `f[a']` for all `a' < a` is correct.** The DP fills the table in order; each entry's dependencies are previously computed.

## Why it works

**Recurrence correctness.** The optimal solution to make `amount = a` uses *some* last coin `c`; the rest of the coins must make `a − c` optimally. So `f(a) = 1 + f(a − c)` for the choice of `c`. We take the minimum over all valid `c`.

**Optimal substructure** holds: if the rest of the coins (totaling `a − c`) weren't optimal, we could replace them with a smaller coin set, contradicting `f(a)`'s optimality.

**Why unbounded works.** The recurrence is `f(a) = 1 + f(a − c)`, *not* `f(a) = 1 + f(a − c, fewer items)`. The same coin can be used again — that's the "unbounded" property.

**Why iteration order is forward.** `f[a]` reads `f[a − c]` for `c > 0` — i.e., a smaller index. Iterating `a` from 1 upward ensures `f[a − c]` is already computed.

**Termination.** Loop runs `amount × |coins|` times.

## Complexity

**Time: O(amount × |coins|).**
**Space: O(amount).**

## Library calls used

- `min` — built-in.
- `INF` — we use `amount + 1` as a sentinel (any minimum-coin count must be ≤ amount; if `f[amount] > amount`, it's unreachable).

## Recognition signals

- "Min coins / steps / operations to reach X with reusable choices" → unbounded knapsack.
- "Number of ways to make X" → unbounded knapsack with sum (replace `min` with `sum`).
- "Each item used at most once" → 0/1 knapsack instead.

## Pitfalls

**Wrong recurrence: `f(i, c) = max(f(i-1, c), f(i-1, c - w[i]) + v[i])`.**
*Why:* this is *0/1* knapsack — each item used at most once. *What to do:* unbounded knapsack uses `f(i, c - w[i])` (the *current* item's row, allowing it to be reused), or in 1D form, iterate forward (so `f[a - c]` reflects the same iteration, allowing reuse).

**Wrong sentinel.**
*Why:* using `INT_MAX` for "impossible" can overflow (`INT_MAX + 1` wraps in C++); using `0` is wrong (a real answer of 0 is `f(0) = 0`). *What to do:* use `amount + 1` as the impossible sentinel — strictly greater than any real answer.

**Greedy heuristic.**
*Why:* fails on non-canonical coin systems. *What to do:* DP unconditionally.

**Off-by-one in the impossibility check.**
*Why:* `if f[amount] == INF` works; `if f[amount] > amount` works; `if f[amount] >= INF` works. Mixing them gives off-by-one. *What to do:* pick one and apply consistently.

## Real-world

**Currency-change machines** in vending machines and ATMs solve this problem (with the constraint that the coin set is finite and known up front). For canonical currency systems (US, EU, JPY), greedy works; for non-canonical (some historical or game systems), DP is required.

**Resource allocation** with reusable units (e.g., "min number of trucks to deliver X tons, where each truck can carry one of {1, 3, 5} tons") is structurally identical.

**Dynamic programming for "number of ways"** problems (count of compositions, integer partitions) is the same shape with `+` replacing `min`.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
