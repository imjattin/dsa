# What Dynamic Programming Actually Is

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #14 (DP correctness — overlapping subproblems + optimal substructure + independence).

## What this concept is

**Dynamic programming** is the answer to: *I have a recursive algorithm whose calls revisit the same subproblems many times. Can I make it polynomial by remembering the answers?* The answer: yes, if the problem has the right structure.

DP is mechanically simple — **recursion + memoization**, or equivalently **bottom-up table-filling**. The mystery surrounding DP comes from two sources: (1) people learn it backward (tabulation tricks before the recursion intuition), and (2) the structural conditions for DP (optimal substructure + overlapping subproblems + independence) are subtle.

By the end of this file:
- You should recognize when a recursive solution admits DP.
- You should be able to articulate the structural conditions (master derivation #14) and explain *why* DP is correct.
- You should be able to point at problems where DP *fails* (longest *simple* path) and explain why.

## First-principles construction

Try a recursive solution. If `solve(state)` calls `solve(smaller_state)` repeatedly with the *same* smaller_state across different branches, the recursion does redundant work — exponential time despite a polynomial number of *distinct* states.

Canonical example — Fibonacci:

```python
def fib(n):
    if n < 2: return n
    return fib(n - 1) + fib(n - 2)
```

`fib(40)` takes seconds despite only 40 distinct subproblems. The redundancy is the recursion tree's exponential growth: `fib(3)` is computed many times across different branches.

**Memoize.** Once `fib(3)` is computed, store the answer. Next time it's needed, look it up.

```python
cache = {}
def fib(n):
    if n < 2: return n
    if n in cache: return cache[n]
    cache[n] = fib(n - 1) + fib(n - 2)
    return cache[n]
```

`fib(40)` is now instant. Each subproblem is computed exactly once. **O(n) time, O(n) space.**

That's DP. Recursion + cache. Tabulation (bottom-up) is the same idea expressed iteratively, filling the cache in a topological order on the dependency DAG.

## The invariant

> **`cache[s]` correctly stores the answer to subproblem `s` once `s` has been computed.** Memoization preserves correctness: the cached answer is the same as what fresh recursion would produce.

The "memoization preserves correctness" half is the load-bearing claim. It holds because subproblems are *independent of the path taken to reach them* (master derivation #14 below).

## Mechanics with a trace — `fib(5)` with memoization

Without memoization: 15 recursive calls, exponential blowup.

With memoization:

| call | cache before | result | cache after |
|---|---|---|---|
| fib(5) | {} | recurse → 5 | — |
| fib(4) | {} | recurse → 3 | — |
| fib(3) | {} | recurse → 2 | — |
| fib(2) | {} | recurse → 1 | — |
| fib(1) | {} | base = 1 | {1: 1} |
| fib(0) | {1:1} | base = 0 | {0: 0, 1: 1} |
| fib(2) | {0:0, 1:1} | 1 + 0 = 1 | {0: 0, 1: 1, 2: 1} |
| fib(3) | … | fib(2) + fib(1) = 2 (both cache hits) | {…, 3: 2} |
| fib(4) | … | fib(3) + fib(2) = 3 (both cache hits) | {…, 4: 3} |
| fib(5) | … | fib(4) + fib(3) = 5 (both cache hits) | {…, 5: 5} |

6 unique compute calls; the rest are cache hits. **O(n) total work.**

## Why correct — master derivation #14 <a id="why-memoization-works-optimal-substructure-independence"></a>

DP applies when the problem has three structural properties:

### 1. Optimal substructure

> **An optimal solution to the full problem is built from optimal solutions to its subproblems.**

For Fibonacci, this is trivial: `fib(n) = fib(n − 1) + fib(n − 2)` *by definition*. For non-trivial DPs, optimal substructure is the *non-obvious* claim, proved via an exchange-style argument:

> Suppose an optimal solution `S = combine(S₁, S₂, …)` where each `Sᵢ` is a sub-solution. If any `Sᵢ` were not optimal — i.e., a strictly-better `Sᵢ'` existed — then `combine(S₁, …, Sᵢ', …)` would be a better full solution, contradicting `S`'s optimality. Each `Sᵢ` must be optimal for its subproblem.

This is the same exchange shape as the [greedy proof](../../09_greedy_backtracking/notes/01_greedy.md) — except DP doesn't *commit* to one subproblem; it considers all of them.

### 2. Overlapping subproblems

> **The same subproblem is encountered multiple times in the natural recursion.**

This makes memoization beneficial — cached subproblems are reused. Without overlap, memoization adds memory cost without time savings.

Fibonacci has overlap (every `fib(k)` is needed by `fib(k+1)` and `fib(k+2)`). LCS has overlap. Pure tree recursions usually *don't* have overlap (each subtree unique to one path) — they're recursion, not DP.

### 3. Independence of subproblems (the subtle one)

> **The optimal solution to a subproblem does not depend on what other subproblems were solved or how the recursion got there.**

Memoization works because `solve(s)` returns the *same* answer regardless of which call invoked it. If the answer depended on context (e.g., which decisions were made earlier), caching is unsound — the cached answer for one path's `s` might be wrong for another path's `s`.

**Classic failure: longest *simple* path in a graph.** "Simple" means no repeated vertices. The recurrence "longest simple path from `u` to `v` = max over neighbors `w` of (edge(u, w) + longest simple path from `w` to `v`)" *fails* — the longest simple path from `w` to `v` depends on which vertices are *already visited* on the way to `w`. The subproblem `solve(w, v)` isn't well-defined without path-state context.

For *longest path in a DAG* (no cycles → "simple" is automatic), the subproblem *is* well-defined and DP works.

**Consequence.** When all three conditions hold, DP is *correct* by structural induction over the dependency DAG: base cases correct; each transition uses already-correct (memoized) sub-answers; full problem's answer correct.

When any condition fails, DP doesn't apply — back to brute force or a different paradigm.

## Why fast — number of subproblems × work per subproblem

If the state space has `S` distinct states and the transition costs `O(t)` per state (typically O(1) or O(degree of recursion)), DP runs in **O(S × t)** time and **O(S)** space (memo).

- Fibonacci: `S = n`, `t = O(1)` → O(n) time/space.
- LCS of strings of length `n` and `m`: `S = n × m`, `t = O(1)` → O(n × m).
- 0/1 knapsack: `S = n × C`, `t = O(1)` → O(n × C).

The asymptotic comes directly from "count the states; multiply by transition cost."

## Variations

**Memoization (top-down).** Write the natural recursion; add a cache. Easier to think through; uses recursion stack. Python's `@functools.lru_cache(None)` is one-line memoization.

**Tabulation (bottom-up).** Identify the dependency order; fill a table iteratively. Faster constant factor (no recursion overhead); avoids stack overflow.

Both: same asymptotic complexity; pick whichever you write correctly.

**Subproblem dependency DAG.** Every DP corresponds to a DAG where vertices are subproblem states and edges represent "this depends on those." Tabulation = filling the table in topological order on this DAG.

**DP on actual DAGs (e.g., course-prereq, file-dependency).** Topological-sort + relax-in-order. No memoization needed; the order takes care of dependencies.

**DP on trees.** Tree-shaped subproblem DAGs allow memoization implicitly via the recursion structure. State is usually `(node, flag)`; transitions roll up children's results.

## Recognition triggers

- "Number of ways to ..." / "min / max cost ..." / "is it possible to ..." / "longest / shortest sequence ..." → DP candidate.
- A natural recursion that *re-computes* the same subproblem across branches → DP almost certainly.
- "Constraint forbids state-affecting context" (e.g., longest simple path) → DP probably *doesn't* apply.
- State space polynomial (n, n × m, n × c), transition O(1) or O(transitions) → DP is the right asymptotic.

## Pitfalls

**Confusing greedy with DP.**
*Why:* greedy commits to one choice; DP considers all sub-options. Greedy fails when local-best ≠ global-best (0/1 knapsack). *What to do:* if you suspect greedy, prove via exchange argument; if you can't, switch to DP.

**Subproblem with state-dependent independence.**
*Why:* "longest simple path" — answer depends on already-visited vertices. *What to do:* if the subproblem needs path context, state space is exponential; DP doesn't apply.

**Forgetting base cases.**
*Why:* recursion needs to bottom out. *What to do:* every DP starts with "base cases: ...".

**Wrong evaluation order in tabulation.**
*Why:* if `dp[i]` depends on `dp[i-1]`, you must compute `dp[i-1]` first. *What to do:* identify the dependency DAG; iterate in a topological order.

**Off-by-one in 1D vs 0-indexed.**
*Why:* `f(i)` could mean "prefix of length i" (1-indexed) or "ending at position i" (0-indexed). *What to do:* fix one convention per problem.

## Real-world

**Sequence alignment in bioinformatics** (BLAST, Smith-Waterman) is a 2D DP — every modern genome tool uses some flavor of it.

**Diff algorithms** (`git diff`, Myers' diff) are LCS-variant DPs.

**Speech recognition's HMM Viterbi** is a 2D DP over (state, time) — finding the most likely hidden-state sequence.

**Compiler register allocation** uses DP over interference graphs (when tree-decomposable).

**Reinforcement learning's value iteration / policy iteration** are DPs over the state-action space.

**Dynamic time warping** for time-series alignment is a 2D DP.

DP is *the* algorithmic shape for "optimal sequence / structure" problems across domains.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #14 — DP correctness — section "[Why correct](#why-memoization-works-optimal-substructure-independence)" above.

**Sister notes:** [`02_framework.md`](02_framework.md), [`03_classic_patterns.md`](03_classic_patterns.md), [`04_space_optimization.md`](04_space_optimization.md).

**Master derivations consumed:**
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — DP correctness over subproblem DAG.
- [Topological sort](../../07_graphs/notes/03_topo_sort.md#kahns-correctness) — DP-on-DAGs.

**Problems applying these ideas:** every problem in this module ([`problems/`](../problems/)).
