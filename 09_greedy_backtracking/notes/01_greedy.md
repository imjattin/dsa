# Greedy — When Local Optimality Wins

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #11 (exchange argument template for greedy correctness).

## What this concept is

A **greedy algorithm** repeatedly makes the **locally optimal choice** and *hopes* the local choices add up to a globally optimal solution. When greedy works, it beats DP by orders of magnitude (O(n log n) vs. O(n²) typical) and produces simpler code. When it doesn't, greedy is *silently wrong* — gives a plausible but suboptimal answer with no error.

The skill is recognizing when greedy applies. The two structural conditions: the **greedy choice property** (a global optimum can include the local-optimal choice) and **optimal substructure** (after the choice, the remaining problem is smaller of the same kind). When both hold, greedy is correct; when either fails, greedy is wrong.

This file owns master derivation #11 — the **exchange argument template** for proving greedy correctness. It's a structural argument: assume an optimal solution differs from greedy's choice, and show that swapping greedy's choice into the optimal doesn't worsen the objective. This template is reusable across activity selection, Huffman, Dijkstra, MST algorithms, and many others.

## First-principles construction

Greedy is the simplest search strategy: pick the locally best option at each step; never revisit. The art is defining "locally best" so that the local optimum is provably part of *some* global optimum.

```
solution = []
remaining = problem
while remaining is non-empty:
    choice = locally_best(remaining)
    solution.append(choice)
    remaining = problem minus consequences of choice
return solution
```

The `locally_best` function is the algorithm-specific bit. For activity selection: "the activity ending earliest." For Dijkstra: "the unsettled vertex with smallest tentative distance." For Huffman: "the two least-frequent symbols, merged."

## The invariant

> **At the top of every iteration, the partial solution is a *prefix* of some globally optimal solution.**

This invariant is what the [exchange argument](#the-exchange-argument-template) establishes inductively.

## Mechanics with a trace — Activity Selection

> **Problem.** Given activities with start/end times, select max number of mutually non-overlapping.

**Greedy rule:** sort by *end time*; pick the next compatible activity.

Activities (sorted by end): `[(1,4), (3,5), (0,6), (5,7), (3,9), (5,9), (6,10), (8,11), (8,12), (2,14), (12,16)]`.

| step | candidate | last end | accept? | selected |
|---|---|---|---|---|
| 0 | (1,4) | -∞ | yes | [(1,4)] |
| 1 | (3,5) | 4 | start 3 < 4 → no | [(1,4)] |
| 2 | (0,6) | 4 | no | [(1,4)] |
| 3 | (5,7) | 4 | yes | [(1,4),(5,7)] |
| ... | ... | ... | ... | ... |
| 7 | (8,11) | 7 | yes | [(1,4),(5,7),(8,11)] |
| ... | ... | ... | ... | ... |
| 10 | (12,16) | 11 | yes | [(1,4),(5,7),(8,11),(12,16)] |

Selected: 4 activities. Provably optimal — see derivation below.

## The exchange argument template — master derivation #11 <a id="the-exchange-argument-template"></a>

**The technique.** To prove greedy correct: **show that any optimal solution can be transformed into the greedy one without worsening the objective.** The transformation is an *exchange* — swap a greedy-disagreeing choice in OPT with the greedy choice — and repeat until OPT becomes greedy.

**General structure.**

1. Let `G = (g₁, g₂, …)` be greedy's solution (in choice order).
2. Let `OPT = (o₁, o₂, …)` be any global optimum.
3. If `G = OPT`, done.
4. Otherwise, find the first index `k` where they differ: `gₖ ≠ oₖ`.
5. **Exchange:** show that replacing `oₖ` with `gₖ` in OPT produces another solution OPT' that's:
   - **Feasible** (constraints still hold), and
   - **No worse** than OPT (objective ≥ OPT for max problems).
6. Repeat until OPT becomes G. Objective preserved at every step → G is optimal.

**Worked instance — activity selection.**

Greedy picks the *earliest-ending* compatible activity at each step. Suppose OPT differs first at the `k`-th pick: `oₖ` is some activity, `gₖ` is greedy's. By greedy's rule, `end(gₖ) ≤ end(oₖ)`.

*Exchange.* Replace `oₖ` with `gₖ` in OPT. Call the result OPT'.

*Feasibility.* `gₖ` is compatible with `o₁..oₖ₋₁` (which equal `g₁..gₖ₋₁` since k is the first disagreement, and greedy chose `gₖ` to be compatible with `g₁..gₖ₋₁`). `gₖ` ends *no later* than `oₖ`, so any later OPT activity (starting after `end(oₖ)`) starts after `end(gₖ)` — still compatible.

*Objective.* OPT' has the *same* number of activities as OPT (one-for-one swap). So OPT' is also optimal.

After this exchange, OPT' agrees with G on the first `k` choices. Repeat at the next disagreement. After finitely many exchanges, OPT' = G. **G is optimal.** □

This template is the canonical proof of greedy correctness across the curriculum. [Dijkstra correctness](../../07_graphs/notes/04_shortest_paths.md#why-dijkstra-works-and-why-it-needs-non-negative-weights), Huffman, Kruskal MST, Prim MST, fractional knapsack — all use exchange-style proofs.

When you suspect greedy, *first* try to write the exchange argument. If you can't sketch it in 30 seconds, distrust the greedy and switch to DP.

## Why fast — usually O(n log n)

A typical greedy: sort the input (O(n log n)) + linear scan with constant-time choice rule (O(n)) = **O(n log n)**.

Some variants use a heap for the "locally best" pick (Dijkstra, Huffman) — O(n log n) overall.

## Famous wins

| Problem | Greedy rule | Why it works |
|---|---|---|
| Activity selection | sort by end time; pick compatible | Exchange |
| Huffman coding | merge two least-frequent symbols | Tree-leaf exchange |
| Dijkstra | settle nearest unsettled | Master derivation #12 |
| Kruskal MST | sort edges; add if non-cycle | Cut property |
| Prim MST | grow tree by lightest edge | Cut property |
| Fractional knapsack | sort by value/weight | Exchange |

## Famous failures

| Problem | Naive greedy | Why it fails |
|---|---|---|
| 0/1 knapsack | by value/weight ratio | Discrete choice; can leave capacity unfilled |
| Coin change ({1,3,4} for 6) | largest coin first → 4+1+1=3 | Optimal: 3+3=2 |
| Longest path in DAG | longest edge first | Commits to a path that blocks longer ones |

These need DP. The structural difference: combinatorial choice space, where local-optimal commits to a future excluding global-optimal alternatives.

## Recognition triggers

- "Schedule activities / non-overlapping intervals" → sort + greedy.
- "Min/max with discrete choices and sortable cost" → suspect greedy; prove via exchange.
- "Path with priority over weighted graph" → Dijkstra/Prim/Kruskal.
- "Compress with prefix-free codes" → Huffman.

**Always prove via exchange before coding.** If you can't, switch to DP.

## Pitfalls

**Trying greedy without a proof.**
*Why:* silent failure on suboptimal answers. *What to do:* sketch the exchange first.

**Wrong sort key.**
*Why:* greedy's correctness depends on the sort. Activity selection by *start* is wrong; by *end* is correct. *What to do:* the exchange argument dictates the sort.

**Confusing greedy with DP.**
*Why:* DP considers all sub-options; greedy commits to one. *What to do:* default to DP when uncertain.

**Implementing Dijkstra without a heap.**
*Why:* O(V²) instead of O((V + E) log V). *What to do:* always use a heap when "locally best" requires min-extraction.

## Real-world

**Network routing** (OSPF) uses Dijkstra — real-time when topology changes.

**Huffman coding** powers gzip/deflate's inner step (after LZ77, itself a greedy parse).

**Job schedulers** use shortest-job-first (greedy) for minimum average waiting time — provably optimal.

**MST algorithms** (Kruskal/Prim) are used in network design, telecom planning, image segmentation (felzenszwalb), and clustering.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #11 — exchange argument template — section "[The exchange argument template](#the-exchange-argument-template)" above.
- **Sister/applied:** [Master derivation #12 — Dijkstra correctness](../../07_graphs/notes/04_shortest_paths.md#why-dijkstra-works-and-why-it-needs-non-negative-weights).

**Sister note:** [`02_backtracking.md`](02_backtracking.md) — search-with-pruning, opposite paradigm to greedy.

**Problems applying greedy:** [`01_jump_game`](../problems/01_jump_game/), [`02_merge_intervals`](../problems/02_merge_intervals/).
