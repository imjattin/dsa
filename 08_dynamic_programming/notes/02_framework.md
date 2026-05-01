# The 5-Step DP Framework

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A mechanical procedure for converting "this looks like a DP problem" into a working algorithm. The five steps are: define the function, identify the state space, write the recurrence, pin down base cases, choose the evaluation order. Apply them in order, and most DP problems convert to code in 10–15 minutes.

This file is the *meta-algorithm* for DPs. The detailed correctness conditions (optimal substructure, overlap, independence) are in [`01_what_is_dp.md`](01_what_is_dp.md). The classic patterns to match against are in [`03_classic_patterns.md`](03_classic_patterns.md). This file is the *how*.

## First-principles construction — the five steps

### Step 1 — Define the function

What problem do you want to solve at each state? Write it as a function with parameters whose argument tuple uniquely identifies a subproblem.

```
f(i)        = min cost to climb to step i.
f(i, j)     = LCS of A[0..i] and B[0..j].
f(i, c)     = max value using items 0..i with capacity ≤ c.
f(i, k)     = min cost to paint house i with color k.
```

The function's *signature* pins down what the answer to a subproblem looks like.

### Step 2 — Identify the state space

The states are all possible argument tuples. Their count × work-per-state = total complexity.

```
f(i)     → n states.
f(i, j)  → n × m states.
f(i, c)  → n × C states.
```

Estimate the total: states × transitions-per-state. If that exceeds your budget (~10⁸ ops / second × time limit), the DP shape is wrong; pick a different state.

### Step 3 — Write the recurrence

How does `f(state)` decompose into `f(smaller_state)`s? This is the algorithmic insight.

For climbing stairs:
```
f(i) = f(i - 1) + f(i - 2)
```
(I either took 1 step from `i - 1` or 2 from `i - 2`.)

For LCS:
```
f(i, j) = f(i - 1, j - 1) + 1                         if A[i] == B[j]
        = max(f(i - 1, j), f(i, j - 1))               else
```
(If the characters match, both can be in the LCS; else, drop one of them and recurse.)

For knapsack:
```
f(i, c) = max(f(i - 1, c),                            // exclude item i
              f(i - 1, c - w[i]) + v[i])              // include item i
```

Writing the recurrence is **the** load-bearing step. Every DP's correctness depends on whether the recurrence captures the problem's optimal-substructure claim.

### Step 4 — Pin down base cases

What's the simplest state? Usually `f(0)`, `f(empty)`, or `f(some boundary)`. The base case must be correct *as a definition* — no recursion bottoms out below it.

```
f(0) = 0  (sum of empty array)
f(0, j) = j  (LCS with empty A is empty; edit-distance with empty A is j inserts)
f(i, 0) = 0  (knapsack with capacity 0 holds no items)
```

Forgetting base cases is the #1 source of "DP returns wrong answer for n=0" bugs.

### Step 5 — Choose the evaluation order

For tabulation: iterate the state space in a *topological order* on the dependency DAG (each state computed *after* its dependencies). For memoization: the recursion handles ordering implicitly.

```
f(i) depends on f(i-1), f(i-2)             → iterate i from 0 upward.
f(i, j) depends on f(i-1, j-1) etc.        → iterate i and j outer→inner.
f(i, c) depends on f(i-1, c-w[i])          → iterate i outer; c can be either direction (but see knapsack space-opt).
```

Wrong order = stale or unfilled values when reading. **Always trace dependencies before writing the loops.**

## The invariant

> **At any moment during DP execution, the table entries that have been computed correctly satisfy the recurrence with respect to their already-computed dependencies.** Tabulation orders ensure the dependencies are computed first; memoization recurs into them on demand.

## Mechanics with a trace — coin change worked end-to-end

> **Problem:** given coins `c = [1, 2, 5]` and amount `7`, find the min number of coins summing to 7.

### Step 1 — Define
`f(amount) = min number of coins summing to exactly amount` (or ∞ if impossible).

### Step 2 — State space
Single index `amount ∈ [0, 7]` → 8 states.

### Step 3 — Recurrence
`f(amount) = 1 + min over coins c of f(amount - c)` (try each coin; pick the best). When `amount - c < 0`, that coin is invalid; skip.

### Step 4 — Base case
`f(0) = 0` (zero coins for zero amount).

### Step 5 — Evaluation order
`f(amount)` depends on `f(amount - c)` for each coin `c`, all smaller. Iterate `amount` from 0 upward.

### Tabulation:

| amount | f(amount) computation | result |
|---|---|---|
| 0 | base | 0 |
| 1 | 1 + min(f(0)) = 1 + 0 = 1 | 1 |
| 2 | 1 + min(f(1), f(0)) = 1 + 0 = 1 | 1 |
| 3 | 1 + min(f(2), f(1)) = 1 + 1 = 2 | 2 |
| 4 | 1 + min(f(3), f(2)) = 1 + 1 = 2 | 2 |
| 5 | 1 + min(f(4), f(3), f(0)) = 1 + 0 = 1 | 1 |
| 6 | 1 + min(f(5), f(4), f(1)) = 1 + 1 = 2 | 2 |
| 7 | 1 + min(f(6), f(5), f(2)) = 1 + 1 = 2 | 2 |

Final answer: `f(7) = 2` (e.g., 5 + 2).

## Why the framework works (correctness summary)

- **Step 1 (function definition)** establishes what the recurrence must produce.
- **Step 2 (state space)** ensures the cache size is bounded → polynomial space.
- **Step 3 (recurrence)** must capture the optimal-substructure claim — proved per-problem.
- **Step 4 (base cases)** are correct by definition.
- **Step 5 (evaluation order)** ensures dependencies are computed before consumers.

By structural induction over the dependency DAG (topologically ordered by step 5), every state's value is correct given its base cases (step 4) are correct and its recurrence (step 3) is correct.

## Why fast — states × work-per-state

The framework directly computes the complexity:

- **Time** = `O(|states| × work_per_state)`.
- **Space** = `O(|states|)` for the table (often reducible to `O(some_subdimension)` via space optimization, see [`04_space_optimization.md`](04_space_optimization.md)).

For the coin-change example: `|states| = amount + 1`, work per state = `O(|coins|)`, total = `O(amount × |coins|)`.

## Variations

**Memoization-style top-down.** Skip the explicit table; use a recursive function with `@lru_cache`. Easier to write; uses recursion stack.

**Iterative tabulation.** Skip recursion; fill a 2D table. Faster constant factor; iterative; can be space-optimized.

**Multi-dimensional state.** Some problems need 2 or 3 dimensions in the state (e.g., interval DP: `f(i, j) = optimal answer for subarray [i, j]`). Same framework; just more dimensions.

**State compression / bitmask DP.** When the state involves "which subset of K elements" with K ≤ 20, encode the subset as a bitmask (an integer). State space `O(2^K)`; transitions are bit-manipulation operations.

## Recognition triggers

- A problem statement that fits one of the [classic patterns](03_classic_patterns.md) → apply the framework.
- A natural recursive decomposition exists → apply the framework.
- "Min / max / count" with overlapping subproblems → apply the framework.

## Pitfalls

**Skipping step 1.**
*Why:* if you don't define the function precisely, the recurrence is hard to write correctly. *What to do:* always write the function signature first.

**State that's too rich (exponential).**
*Why:* "longest simple path" needs the visited-set as state; that's `2^V` states — exponential. *What to do:* if your state has exponential size, DP isn't the right shape.

**Wrong recurrence — fails on edge cases.**
*Why:* the recurrence might miss a case (e.g., LCS without the equality short-circuit) or include an invalid one. *What to do:* test on `n = 0, 1, 2` mentally before coding.

**Off-by-one in indexing.**
*Why:* mixing 0-indexed and 1-indexed in the same DP. *What to do:* pick one convention; document it; check the base case alignment.

**Wrong evaluation order.**
*Why:* iterating `amount` from `n` *down* to `0` would compute `f(n)` before its dependencies — they'd still be 0 (initial value), giving 0 as the answer. *What to do:* trace dependencies before writing loops.

**Insufficient state.**
*Why:* sometimes a 1D state misses information; the recurrence is wrong because the state doesn't fully characterize the subproblem. *What to do:* ask "do I need more parameters?" If the answer to a subproblem depends on something beyond the current state, add a dimension.

## Real-world

**Compiler optimization passes** systematically apply DP frameworks: register allocation (state = "which registers are live"), instruction scheduling (state = "which instructions have been issued"). The framework structure is identical to the LeetCode versions; the state spaces are larger and domain-specific.

**Database query optimization** (Selinger's algorithm) is a DP over the join-order space: `f(S) = min cost to join the tables in subset S`. Bitmask DP with state = subset of tables joined.

**Reinforcement learning's value iteration** is the framework applied to (state, action) Markov decision processes: `V(s) = max over actions of E[reward + γ V(next state)]`.

## Cross-references

**Master derivations consumed:** [DP correctness](01_what_is_dp.md#why-memoization-works-optimal-substructure-independence) (master derivation #14) — the *why* behind the *how*.

**Sister notes:** [`01_what_is_dp.md`](01_what_is_dp.md), [`03_classic_patterns.md`](03_classic_patterns.md), [`04_space_optimization.md`](04_space_optimization.md).

**Problems applying this framework:** every problem in this module ([`problems/`](../problems/)).
