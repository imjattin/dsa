# What Dynamic Programming Actually Is

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #14 (DP correctness — overlapping subproblems + optimal substructure + independence).

## What this concept is

You have a recursive algorithm. The recursion works, but it's painfully slow because the same subproblem keeps coming back across different branches of the tree. **Dynamic programming** is the fix: solve each subproblem once, write the answer down, and look it up next time you need it. If the problem has the right shape, that turns an exponential-time recursion into a polynomial-time algorithm.

The idea is mechanical — recursion plus a cache, or, equivalently, fill a table from the bottom up. The mystery around DP comes from two places:

1. People learn it backward — they're shown tabulation tricks before they understand the recursion.
2. The structural conditions that make DP correct (the answer to a big problem is built from optimal answers to smaller pieces; the same smaller pieces show up over and over; each piece's answer doesn't depend on context) are subtle.

By the end of this file:

- You can recognize when a recursive solution can become a DP.
- You can articulate the three structural conditions and explain *why* DP is correct.
- You can point at problems where DP *fails* (longest simple path) and say why.

## First-principles construction

Start with a recursive solution. If `solve(state)` calls `solve(smaller_state)` repeatedly with the *same* smaller state across different branches, you're doing redundant work — exponential time even though there are only polynomially many *distinct* states.

The classic example is Fibonacci:

```python
def fib(n):
    if n < 2: return n
    return fib(n - 1) + fib(n - 2)
```

`fib(40)` takes seconds even though there are only 40 distinct subproblems. The exponential cost comes from re-computing the same call across different branches of the recursion tree — `fib(3)` is computed many times.

**Fix it by caching.** The first time you compute `fib(3)`, store the answer. The next time something asks for `fib(3)`, hand it back from the cache:

```python
cache = {}
def fib(n):
    if n < 2: return n
    if n in cache: return cache[n]
    cache[n] = fib(n - 1) + fib(n - 2)
    return cache[n]
```

`fib(40)` is now instant. Each subproblem is computed exactly once. **O(n) time** (n distinct calls, O(1) work each on cache hits) and **O(n) space** (one cache entry per subproblem).

That's DP. Recursion plus a cache. Tabulation (the bottom-up version) is the same idea written iteratively — fill the cache in the right order so that each entry's dependencies are already filled before you read them.

## The invariant

> **Once `cache[s]` has been computed, it holds the correct answer to subproblem `s` — the same answer fresh recursion would produce.**

The "same answer fresh recursion would produce" half is what's load-bearing. It only holds because the answer to a subproblem doesn't depend on the path the recursion took to get there. That property is what the next section unpacks.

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

Six unique compute calls; everything else is a cache hit. **O(n) total work** because there are n distinct subproblems and each does O(1) work outside its recursive calls.

## Why correct — master derivation #14 <a id="why-memoization-works-optimal-substructure-independence"></a>

DP works when the problem has three structural properties. Each one has a plain-English version and a name; the name is shorthand, not the explanation.

### 1. The big answer is built from the best small answers

> The optimal solution to a big problem is assembled from optimal solutions to smaller problems. If the best way to make $11 in change uses some set of coins for the first $5, those coins must be the *best* way to make $5 — because if they weren't, you'd swap in the better solution and improve the $11 answer. This property — the big answer is built from the best small answers — is called **optimal substructure**.

For Fibonacci this is trivial — `fib(n) = fib(n − 1) + fib(n − 2)` is the definition. For non-trivial DPs, optimal substructure is the *non-obvious* claim, and you prove it via an exchange-style argument:

> Suppose an optimal full solution `S = combine(S₁, S₂, …)` where each `Sᵢ` is a sub-solution. If some `Sᵢ` were not optimal — that is, a strictly better `Sᵢ'` existed — you could swap it in. The new full solution `combine(S₁, …, Sᵢ', …)` would beat `S`, contradicting `S`'s optimality. So each `Sᵢ` has to be optimal for its subproblem.

This is the same exchange shape as the [greedy proof](../../09_greedy_backtracking/notes/01_greedy.md) — except DP doesn't *commit* to one sub-choice up front. It tries them all and takes the best.

### 2. The same small problem comes up over and over

> The same smaller problem comes up over and over in the natural recursion. That is what makes the cache pay off — every time you hit a cached entry, you skip a whole subtree of redundant work. This property is called **overlapping subproblems**.

If there's no overlap, memoization just adds memory cost without saving any time. Fibonacci has overlap (every `fib(k)` is needed by `fib(k+1)` and `fib(k+2)`). LCS has overlap. Pure tree recursions usually *don't* have overlap (each subtree is unique to one path) — those are recursion, not DP.

### 3. The answer to a small problem doesn't depend on how you got there

> The optimal solution to a subproblem must not depend on what other subproblems have been solved or on which path through the recursion brought you here. This property is called **independence of subproblems**.

Memoization only works because `solve(s)` returns the *same* answer regardless of which call invoked it. If the answer depended on context — on which decisions had been made earlier — the cache would be unsound, because the cached answer for one path's `s` could be wrong for another path's `s`.

**Concrete failure: longest *simple* path in a graph.** "Simple" means no repeated vertices. The natural recurrence

> longest simple path from `u` to `v` = max over neighbors `w` of (edge(u, w) + longest simple path from `w` to `v`)

doesn't work. The longest simple path from `w` to `v` depends on which vertices have *already* been visited on the way from `u` to `w` — those vertices aren't allowed to appear again. Without that path-state context, the subproblem `solve(w, v)` isn't even well-defined.

Concretely: take a graph with vertices `u, w, x, v` and edges `u-w`, `u-x`, `w-x`, `w-v`, `x-v`. The longest simple path from `w` to `v` is 2 if you took the direct edge `u-w` to get there (you can detour through `x`: `w → x → v`). It's 1 if you got to `w` via `u → x → w` (now `x` is forbidden, so you have to take `w → v` directly). The "answer" to the `(w, v)` subproblem changes based on history. No fixed cache value can be right.

By contrast, **longest path in a DAG** (no cycles → "simple" is automatic, since you can never revisit a vertex anyway) has no path-state issue. The subproblem is well-defined and DP works.

**Putting it together.** When all three conditions hold, DP is correct by structural induction over the dependency DAG: the base cases are correct by definition; each transition computes its answer from already-correct cached sub-answers; therefore every cache entry is correct, including the one for the full problem.

When any condition fails, DP doesn't apply — fall back to brute force or pick a different paradigm.

## Why fast — number of subproblems × work per subproblem

If the state space has `S` distinct states and each state's transition costs `O(t)` work (typically O(1), or O(branching factor) when the recurrence picks the best of several sub-options), the DP runs in **O(S × t)** time and **O(S)** space (one cache entry per state).

- Fibonacci: `S = n`, `t = O(1)` → O(n) time and space.
- LCS of strings of length `n` and `m`: `S = n × m`, `t = O(1)` → O(n × m) time.
- 0/1 knapsack with capacity C: `S = n × C`, `t = O(1)` → O(n × C) time.

The asymptotic comes straight from "count the states; multiply by work per state."

## Variations

**Memoization (top-down).** Write the natural recursion; bolt on a cache. Easier to think through; uses the recursion stack. Python's `@functools.lru_cache(None)` is one-line memoization.

**Tabulation (bottom-up).** Figure out the dependency order; fill a table iteratively. Smaller constant factor (no recursion overhead); doesn't risk a stack overflow.

Both: same asymptotic complexity. Pick whichever you can write correctly the first time.

**Subproblem dependency DAG.** Every DP corresponds to a DAG whose vertices are subproblem states and whose edges mean "this state depends on those." Tabulation is just filling the table in topological order on this DAG.

**DP on actual DAGs (course prereqs, file dependencies).** Topological-sort plus relax-in-order. No memoization needed; the order takes care of dependencies for you.

**DP on trees.** Tree-shaped subproblem graphs let you memoize implicitly through the recursion structure. The state is usually `(node, flag)`; transitions roll up answers from children.

## Recognition triggers

- "Number of ways to ..." / "min / max cost ..." / "is it possible to ..." / "longest / shortest sequence ..." → DP candidate.
- A natural recursion that *re-computes* the same subproblem across branches → DP almost certainly.
- The subproblem's answer would change depending on which vertices or items have already been used → DP probably *doesn't* apply (longest simple path territory).
- State space is polynomial (n, n × m, n × c) and transitions are O(1) or small → DP gives the right asymptotic.

## Pitfalls

**Confusing greedy with DP.**
*Why:* greedy commits to one choice and moves on; DP considers all sub-options and picks the best. Greedy fails whenever the locally best choice isn't globally best (0/1 knapsack is the canonical example). *What to do:* if you suspect greedy works, prove it via an exchange argument; if you can't, switch to DP.

**Subproblem whose answer depends on history.**
*Why:* longest simple path is the canonical case — the answer depends on which vertices are already visited. *What to do:* if your subproblem needs path context to be well-defined, the state space is exponential and DP isn't the right shape.

**Forgetting base cases.**
*Why:* recursion has to bottom out somewhere. Without base cases the recursion runs off the end and the table never gets seeded. *What to do:* every DP starts with "base cases: ..." — write them down before the recurrence.

**Wrong evaluation order in tabulation.**
*Why:* if `dp[i]` depends on `dp[i-1]`, you have to compute `dp[i-1]` first. Reading an unfilled cell gives you whatever the array was initialized to (usually 0), and the answer is silently wrong. *What to do:* identify the dependency DAG and iterate in a topological order.

**Off-by-one between 1D and 0-indexed.**
*Why:* `f(i)` could mean "prefix of length i" (1-indexed) or "ending at position i" (0-indexed). Mixing the two within one DP corrupts the base case. *What to do:* fix one convention per problem and stick to it.

## Real-world

**Sequence alignment in bioinformatics** (BLAST, Smith-Waterman) is a 2D DP — every modern genome tool uses some flavor of it.

**Diff algorithms** (`git diff`, Myers' diff) are LCS-variant DPs.

**Speech recognition's HMM Viterbi** is a 2D DP over (state, time) — it finds the most likely hidden-state sequence for a given audio signal.

**Compiler register allocation** uses DP over interference graphs (when they're tree-decomposable).

**Reinforcement learning's value iteration / policy iteration** are DPs over the state-action space.

**Dynamic time warping** for time-series alignment is a 2D DP.

DP is *the* algorithmic shape for "optimal sequence / structure" problems across domains.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #14 — DP correctness — section "[Why correct](#why-memoization-works-optimal-substructure-independence)" above.

**Sister notes:** [`02_framework.md`](02_framework.md), [`03_classic_patterns.md`](03_classic_patterns.md), [`04_space_optimization.md`](04_space_optimization.md).

**Master derivations consumed:**
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — DP correctness over the subproblem DAG.
- [Topological sort](../../07_graphs/notes/03_topo_sort.md#kahns-correctness) — DP-on-DAGs.

**Problems applying these ideas:** every problem in this module ([`problems/`](../problems/)).
