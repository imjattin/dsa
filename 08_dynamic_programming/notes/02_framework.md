# The 5-Step DP Framework

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A mechanical recipe for turning "this looks like a DP problem" into working code. There are five steps, and you do them in order:

1. **Define the function** — what answer are you trying to produce at each subproblem?
2. **Identify the state space** — what set of arguments labels every distinct subproblem?
3. **Write the recurrence** — how does the answer for one state combine answers from smaller states?
4. **Pin down base cases** — which states are correct by definition?
5. **Choose the evaluation order** — in what order do you fill the table so that every dependency is ready when you read it?

Apply them in this order and most DP problems convert to code in 10–15 minutes. Skip a step or do them out of order and you'll either write a recurrence that doesn't match what you're computing, or fill the table reading from cells that haven't been computed yet.

This file is the *meta-algorithm*. The correctness conditions behind it (optimal substructure, overlap, independence) are in [`01_what_is_dp.md`](01_what_is_dp.md). The classic patterns to match against are in [`03_classic_patterns.md`](03_classic_patterns.md). This file is the *how*.

## First-principles construction — the five steps

### Step 1 — Define the function

Decide what question you're answering at each subproblem, and pin it down as a function whose argument tuple uniquely identifies that subproblem.

```
f(i)        = min cost to climb to step i.
f(i, j)     = LCS of A[0..i] and B[0..j].
f(i, c)     = max value using items 0..i with capacity ≤ c.
f(i, k)     = min cost to paint house i with color k.
```

The function's signature pins down what the answer to a subproblem looks like. **Skip this step and you'll write a recurrence whose left-hand side is fuzzy** — you'll find yourself writing combinations of values that don't all mean the same thing, and the bug will hide until your edge cases blow up.

### Step 2 — Identify the state space

The states are all the possible argument tuples your function takes. Counting them tells you how many cache entries you need, and counting them × work-per-state tells you the total complexity.

```
f(i)     → n states.
f(i, j)  → n × m states.
f(i, c)  → n × C states.
```

Estimate `states × transitions-per-state`. If that exceeds your budget (roughly 10⁸ ops per second × time limit), the DP shape is wrong and you need a different state. **Skipping this step is how you ship a polynomial-looking DP that's actually exponential** — the classic case is "I added a parameter for the visited set" without noticing it pushed the state space to `2^n`.

### Step 3 — Write the recurrence

How does `f(state)` decompose into smaller `f(...)`s? This is the actual algorithmic insight; the rest of the framework is bookkeeping around it.

For climbing stairs:
```
f(i) = f(i - 1) + f(i - 2)
```
(You either took 1 step from `i - 1` or 2 from `i - 2`.)

For LCS:
```
f(i, j) = f(i - 1, j - 1) + 1                         if A[i] == B[j]
        = max(f(i - 1, j), f(i, j - 1))               else
```
(If the last characters match, both can be in the LCS; otherwise drop one of them and recurse.)

For knapsack:
```
f(i, c) = max(f(i - 1, c),                            // exclude item i
              f(i - 1, c - w[i]) + v[i])              // include item i
```

The recurrence is the load-bearing step — every DP's correctness rests on whether it captures the problem's optimal-substructure claim. **A wrong recurrence usually still runs and even produces *some* number; you only catch it on the edge cases that exercise the missing branch.**

### Step 4 — Pin down base cases

The simplest states — usually `f(0)`, `f(empty)`, or some other boundary — must be correct *by definition*. The recursion has to bottom out before it can read them.

```
f(0) = 0  (sum of empty array)
f(0, j) = j  (LCS with empty A is empty; edit-distance with empty A is j inserts)
f(i, 0) = 0  (knapsack with capacity 0 holds no items)
```

**Forgetting base cases is the #1 cause of "DP returns wrong answer for n = 0" bugs.** A missing base case usually shows up as either an out-of-range index or a recursion that bottoms out at the array's default value (0) instead of the correct answer.

### Step 5 — Choose the evaluation order

For tabulation: iterate the state space in a *topological order* on the dependency DAG, so that every state is computed *after* its dependencies. For memoization: the recursion handles ordering for you — you only have to think about it for the iterative version.

```
f(i) depends on f(i-1), f(i-2)             → iterate i from 0 upward.
f(i, j) depends on f(i-1, j-1) etc.        → iterate i and j outer→inner.
f(i, c) depends on f(i-1, c-w[i])          → iterate i outer; c can be either direction (but see knapsack space-opt).
```

**Wrong order is the bug where the code runs and the answer is silently zero (or whatever you initialized the table with), because the cells you're reading haven't been filled yet.** Always trace one or two dependencies on paper before writing the loops.

## The invariant

> **At any moment during DP execution, every table entry that has been computed correctly satisfies the recurrence with respect to its already-computed dependencies.** Tabulation orders ensure those dependencies are computed first; memoization recurses into them on demand.

## Mechanics with a trace — coin change worked end-to-end

> **Problem:** given coins `c = [1, 2, 5]` and amount `7`, find the min number of coins summing to 7.

### Step 1 — Define
`f(amount) = min number of coins summing to exactly amount` (or ∞ if impossible). The function takes one parameter — the remaining amount — and returns one number.

### Step 2 — State space
A single index `amount ∈ [0, 7]` → 8 states. Work per state is O(|coins|) = O(3). Total work is bounded by 24 operations — well within budget.

### Step 3 — Recurrence
`f(amount) = 1 + min over coins c of f(amount - c)` — try each coin as the "last coin you placed"; whichever choice minimizes the count wins. When `amount - c < 0`, that coin is invalid; skip it.

### Step 4 — Base case
`f(0) = 0` — zero coins for zero amount. Without this, the recursion never stops.

### Step 5 — Evaluation order
`f(amount)` depends on `f(amount - c)` for each coin `c`, all strictly smaller amounts. Iterate `amount` from 0 upward.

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

Final answer: `f(7) = 2` (e.g., 5 + 2). Notice how each row only needed earlier rows — that's why the upward-iteration evaluation order works.

## Why the framework works (correctness summary)

- **Step 1 (function definition)** establishes what the recurrence has to produce.
- **Step 2 (state space)** ensures the cache size is bounded → polynomial space.
- **Step 3 (recurrence)** must capture the optimal-substructure claim — proved per problem.
- **Step 4 (base cases)** are correct by definition.
- **Step 5 (evaluation order)** ensures every dependency is computed before its consumer.

By structural induction over the dependency DAG (topologically ordered by step 5), every state's value is correct, given that the base cases (step 4) are correct and the recurrence (step 3) is correct.

## Why fast — states × work-per-state

The framework computes the complexity directly:

- **Time** = O(|states| × work-per-state). Each state is computed exactly once and its computation looks at a fixed number of dependencies.
- **Space** = O(|states|) for the table — one cell per distinct subproblem (often reducible to O(some sub-dimension) via space optimization, see [`04_space_optimization.md`](04_space_optimization.md)).

For coin change above: |states| = amount + 1, work per state = O(|coins|), so total time is O(amount × |coins|) and space is O(amount).

## Variations

**Memoization-style top-down.** Skip the explicit table; write a recursive function with `@lru_cache`. Easier to write; uses recursion stack.

**Iterative tabulation.** Skip recursion; fill a 2D table. Smaller constant factor; iterative; can be space-optimized.

**Multi-dimensional state.** Some problems need 2 or 3 dimensions (e.g., interval DP: `f(i, j) = optimal answer for subarray [i, j]`). Same framework — just more dimensions in step 1.

**State compression / bitmask DP.** When the state involves "which subset of K elements with K ≤ 20 has been used," encode the subset as a bitmask (an integer with K bits). State space is O(2^K); transitions are bit-manipulation operations.

## Recognition triggers

- A problem statement that fits one of the [classic patterns](03_classic_patterns.md) → apply the framework.
- A natural recursive decomposition exists → apply the framework.
- "Min / max / count" with overlapping subproblems → apply the framework.

## Pitfalls

**Skipping step 1.**
*Why:* if you don't define the function precisely, the recurrence is hard to write correctly — you'll mix sub-answers that mean different things. *What to do:* always write the function signature first.

**State that's too rich (exponential).**
*Why:* "longest simple path" needs the visited-set as state, which is `2^V` states — exponential. *What to do:* if your state has exponential size, DP isn't the right shape.

**Wrong recurrence — fails on edge cases.**
*Why:* the recurrence might miss a case (e.g., LCS without the equality short-circuit) or include an invalid one. *What to do:* test on `n = 0, 1, 2` mentally before coding.

**Off-by-one in indexing.**
*Why:* mixing 0-indexed and 1-indexed in the same DP. *What to do:* pick one convention; document it; check the base case alignment.

**Wrong evaluation order.**
*Why:* iterating `amount` from `n` down to `0` would compute `f(n)` before its dependencies — they'd still be at their initial value (0), so you'd get 0 as the answer. *What to do:* trace dependencies before writing loops.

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
