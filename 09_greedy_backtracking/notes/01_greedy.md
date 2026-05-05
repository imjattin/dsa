# Greedy — When Local Optimality Wins

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #11 (exchange argument template for greedy correctness).

## Start with a failure

Coin change with denominations `[1, 3, 4]`, target = 6. Greedy says: pick the largest coin that fits. So pick 4, then 1, 1, 1 — total 4 coins. The optimal answer: pick 3, then 3 — 2 coins. Greedy got it wrong by 100%.

Greedy doesn't always work. The trick is knowing when it does — and when to use DP instead. This file explains the difference.

## What greedy is

A greedy algorithm walks the input once, and at every step picks whatever looks best *right now* — the locally best move, with no backtracking, no second-guessing. When greedy is correct, it beats DP by a wide margin (typically O(n log n) instead of O(n²) or worse) and the code is half the length. When greedy is wrong, it's *silently* wrong — you get a plausible-looking answer that's just worse than the optimum, with no error message.

The skill is recognizing when greedy applies. Two structural conditions need to hold:

1. **The greedy choice property.** There exists *some* globally optimal solution that includes the locally best choice. (Not every optimum — just at least one.)
2. **Optimal substructure.** Once you commit to that local choice, the leftover problem is a smaller instance of the same shape, and solving it optimally combined with the local choice gives a global optimum.

When both hold, greedy is correct. When either fails, greedy is wrong. The next section gives you the test for proving they hold — it's called the swap test, or more formally the exchange argument.

## The swap test (exchange argument) — master derivation #11 <a id="the-exchange-argument-template"></a>

To prove greedy is correct, take any optimal solution that differs from greedy at some step. Show that you can swap greedy's choice into that solution without making it worse. If you can always do that swap, greedy is safe. If there's any swap that hurts the solution, greedy is wrong.

That's the whole technique. Slightly more formally:

1. Let `G = (g₁, g₂, …)` be greedy's solution, in the order greedy made its choices.
2. Let `OPT = (o₁, o₂, …)` be any globally optimal solution. If `G = OPT`, done.
3. Otherwise, find the first step `k` where they disagree: `g_k ≠ o_k`.
4. **Swap.** Replace `o_k` with `g_k` in OPT. Call the result `OPT'`. You need to show two things:
   - `OPT'` is still **feasible** (no constraint broken).
   - `OPT'` is **no worse** than OPT under the objective.
5. Repeat at the next disagreement. After finitely many swaps, `OPT'` equals `G`. The objective never got worse along the way, so `G` is also optimal.

If you can carry out the swap-and-show-it's-fine step for *every* possible disagreement, greedy is provably correct. If you find a disagreement where the swap hurts the solution — or breaks feasibility — greedy is wrong, and you should reach for DP instead.

When you suspect greedy works, sketch the swap test *first*. If you can't write it in 30 seconds, distrust the greedy.

## Positive example — activity selection

> **Problem.** You have a list of meetings, each with a start and end time. Pick as many as possible such that no two overlap.

**Greedy rule:** sort meetings by *end time*; walk left to right; take each meeting that doesn't overlap with the last one you took.

Example. Meetings sorted by end time:

```
[(1,4), (3,5), (0,6), (5,7), (3,9), (5,9), (6,10), (8,11), (8,12), (2,14), (12,16)]
```

Trace:

| step | candidate | last end | accept? | selected |
|---|---|---|---|---|
| 0 | (1,4)  | -∞ | yes (nothing before)            | [(1,4)] |
| 1 | (3,5)  | 4  | no — starts at 3, before 4      | [(1,4)] |
| 2 | (0,6)  | 4  | no — starts at 0, before 4      | [(1,4)] |
| 3 | (5,7)  | 4  | yes — starts at 5, after 4      | [(1,4),(5,7)] |
| 7 | (8,11) | 7  | yes                             | [(1,4),(5,7),(8,11)] |
| 10| (12,16)| 11 | yes                             | [(1,4),(5,7),(8,11),(12,16)] |

Selected: 4 meetings.

**Why the swap test works here.** Suppose OPT disagrees with greedy at step `k`. Greedy picked `g_k`, the meeting with the *earliest* end time among those still compatible with the first `k-1` picks. OPT picked some other compatible meeting `o_k`. By greedy's rule, `end(g_k) ≤ end(o_k)`.

Now swap: replace `o_k` with `g_k` in OPT.

- *Feasible?* Yes. The first `k-1` choices are the same in OPT and greedy (k is the first disagreement), so `g_k` is compatible with them. Any OPT meeting after `o_k` starts strictly after `end(o_k)`, which is ≥ `end(g_k)` — so it's still compatible with `g_k` too.
- *No worse?* Yes. You replaced one meeting with one meeting; the count stayed the same. So `OPT'` has the same number of meetings as OPT, which is the maximum.

The swap works for every possible disagreement. Greedy is correct.

This same template proves Dijkstra, Huffman, Kruskal MST, Prim MST, and fractional knapsack. Once you've internalized the swap pattern, every greedy proof in the curriculum follows the same shape.

## Negative example — 0/1 knapsack

> **Problem.** You have items, each with a weight and a value. Pick a subset whose total weight is ≤ capacity, maximizing total value. Each item is either taken whole or not at all (no fractions).

A natural greedy: sort items by value-to-weight ratio, take them in order while capacity allows.

Concrete instance. Capacity = 10. Items (value, weight):

```
A: value 60, weight 5  → ratio 12
B: value 100, weight 6 → ratio 16.67
C: value 120, weight 4 → ratio 30
```

Greedy by ratio: take C (value 120, weight 4 used, 6 left), take B (value 100, weight 6 used — fits exactly). Total value: 220, weight 10.

But the optimal subset is `{A, B}`: value 60 + 100 = 160 — wait, that's worse. Let me pick a sharper instance.

Capacity = 10. Items:

```
A: value 10, weight 5  → ratio 2.0
B: value 10, weight 5  → ratio 2.0
C: value 11, weight 6  → ratio 1.83
```

Greedy by ratio: take A (value 10, weight 5 used, 5 left), then B (value 10, fits exactly). Total: 20.

But also achievable: take A + B → 20. Or take C alone → 11. So greedy wins here. Try harder.

Capacity = 10. Items:

```
A: value 7, weight 5  → ratio 1.40
B: value 6, weight 4  → ratio 1.50
C: value 6, weight 4  → ratio 1.50
```

Greedy: take B (weight 4, 6 left), take C (weight 4, 2 left), can't take A (needs 5). Total: 12.

Optimal: take A + B = 7 + 6 = 13. Or A + C = 13. Greedy got 12; optimum is 13.

**Why the swap test fails.** Suppose OPT picks A and greedy picks B at step 1. Greedy's claim: `B` has higher ratio. But the swap (`B` for `A`) reduces capacity-after-pick differently — `B` leaves 6 units, `A` leaves 5 units, and the *future* problem changes shape. With only 5 units left after `A`, you can fit `B` (weight 4). With 6 units left after `B`, you can fit `C` (weight 4) but not `A` (weight 5). The swap *isn't free* — it changes what's takeable later, and the change can hurt.

That's the structural reason greedy fails on 0/1 knapsack: the discrete take-it-or-leave-it choice means the local pick rearranges what's reachable downstream in a way that can exclude a better total. The fractional version (you can take any fraction of an item) doesn't have this problem — there, greedy by ratio is optimal, and the swap test goes through cleanly.

## Speed — usually O(n log n)

A typical greedy: sort the input, then walk it once.

- **Sort.** O(n log n) — comparison sort.
- **Linear pass.** O(n) — constant-time decision per element.
- **Total.** O(n log n).

Some variants use a heap to extract the locally best element repeatedly (Dijkstra, Huffman). Each extract-min is O(log n), n extracts total → O(n log n) again.

## Famous wins

| Problem                | Greedy rule                            | Why it works               |
|------------------------|----------------------------------------|----------------------------|
| Activity selection     | sort by end time; pick compatible      | swap test (above)          |
| Huffman coding         | merge two least-frequent symbols       | tree-leaf swap             |
| Dijkstra               | settle nearest unsettled vertex        | master derivation #12      |
| Kruskal MST            | sort edges; add if no cycle            | cut property               |
| Prim MST               | grow tree by lightest crossing edge    | cut property               |
| Fractional knapsack    | sort by value/weight                   | swap test                  |

## Famous failures

| Problem                          | Naive greedy            | Why it fails                                                     |
|----------------------------------|-------------------------|------------------------------------------------------------------|
| 0/1 knapsack                     | by value/weight ratio   | discrete choice; local pick blocks better global combo           |
| Coin change `{1,3,4}` for 6      | largest coin first      | 4+1+1=3 vs optimum 3+3=2                                         |
| Longest path in a DAG            | longest edge first      | commits to a path that blocks longer ones                        |

These need DP. The structural common factor: a combinatorial choice where the local pick changes what's reachable later in a way that excludes the global optimum.

## Recognition triggers

- "Schedule activities / non-overlapping intervals" → sort + greedy.
- "Min/max with discrete choices and a sortable cost" → suspect greedy; verify with the swap test.
- "Shortest path / min spanning tree on a weighted graph" → Dijkstra / Prim / Kruskal.
- "Build a prefix-free code" → Huffman.

Always run the swap test before coding. If you can't, switch to DP.

## Pitfalls

**Trying greedy without proof.**
*Why:* greedy fails silently — wrong answer, no error. *What to do:* sketch the swap test first.

**Wrong sort key.**
*Why:* greedy's correctness depends on the order. Activity selection by *start time* is wrong; by *end time* is correct. *What to do:* let the swap test dictate the sort key — whichever key makes the swap go through.

**Confusing greedy with DP.**
*Why:* DP considers all sub-options at each step; greedy commits to one. *What to do:* default to DP when the swap test won't go through.

**Implementing Dijkstra without a heap.**
*Why:* O(V²) instead of O((V + E) log V) — quadratic when you could be near-linear. *What to do:* use a min-heap whenever "locally best" requires extracting the minimum.

## Real-world

**Network routing** (OSPF) uses Dijkstra to recompute shortest paths whenever topology changes — fast enough to run in real time.

**Huffman coding** powers the inner step of gzip and DEFLATE (after LZ77, which is itself a greedy parse).

**Job schedulers** use shortest-job-first (a greedy) to minimize average waiting time — provably optimal under the swap test.

**MST algorithms** (Kruskal, Prim) underpin network design, telecom backbone planning, image segmentation (Felzenszwalb), and certain clustering algorithms.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #11 — exchange argument (swap test) — section "[The swap test](#the-exchange-argument-template)" above.
- **Sister/applied:** [Master derivation #12 — Dijkstra correctness](../../07_graphs/notes/04_shortest_paths.md#why-dijkstra-works-and-why-it-needs-non-negative-weights).

**Sister note:** [`02_backtracking.md`](02_backtracking.md) — the opposite paradigm: search everything with pruning, instead of committing once.

**Problems applying greedy:** [`01_jump_game`](../problems/01_jump_game/), [`02_merge_intervals`](../problems/02_merge_intervals/).
