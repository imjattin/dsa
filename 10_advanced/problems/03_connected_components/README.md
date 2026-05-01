# Number Of Connected Components In An Undirected Graph

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given `n` nodes labeled `0..n-1` and a list of `edges`, return the number of **connected components** in the resulting undirected graph.

**Example:** `n = 5, edges = [[0, 1], [1, 2], [3, 4]]` → `2` (component `{0, 1, 2}` and `{3, 4}`).

## Naive baseline

DFS / BFS from each unvisited node, marking all reachable nodes as visited. Each component is one DFS / BFS run; count the runs. **O(n + e)** time, O(n + e) space. **Acceptable** — same asymptotic as Union-Find. Trade-off is constant factor and code style.

## The real idea

**Union-Find** ([`02_union_find.md`](../../notes/02_union_find.md)). Initialize each node as its own component. For each edge `(u, v)`, union them. After processing all edges, the number of distinct roots is the number of components.

```python
def count_components(n, edges):
    uf = UnionFind(n)
    for u, v in edges:
        uf.union(u, v)
    return len(set(uf.find(i) for i in range(n)))
```

The Union-Find approach has two advantages over DFS / BFS:
- **Online / streaming.** If edges arrive over time, Union-Find updates the component count incrementally in O(α(n)) per edge. DFS would need to re-run from scratch per query.
- **Simpler code** (when Union-Find is already a primitive).

For static "all edges given upfront" problems, both approaches are fine.

## Algorithm — Union-Find variant

```python
def count_components(n, edges):
    parent = list(range(n))
    rank = [0] * n
    components = n                                # start: each node its own component

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]         # path halving (simpler than full compression)
            x = parent[x]
        return x

    def union(x, y):
        nonlocal components
        rx, ry = find(x), find(y)
        if rx == ry: return
        if rank[rx] < rank[ry]: rx, ry = ry, rx
        parent[ry] = rx
        if rank[rx] == rank[ry]: rank[rx] += 1
        components -= 1                           # merging two components reduces count by 1

    for u, v in edges:
        union(u, v)
    return components
```

The `components` counter avoids the post-loop "count distinct roots" step.

## Execution trace — `n = 5, edges = [[0, 1], [1, 2], [3, 4]]`

Initial: `parent = [0, 1, 2, 3, 4]`, components = 5.

| step | edge | find(u), find(v) | union? | components after |
|---|---|---|---|---|
| 0 | (0, 1) | 0, 1 | yes; parent[1] = 0 | 4 |
| 1 | (1, 2) | 0 (find 1 → 0), 2 | yes; parent[2] = 0 | 3 |
| 2 | (3, 4) | 3, 4 | yes; parent[4] = 3 | 2 |

Return 2. ✓

## Invariant

> **At any moment, `components` equals the number of distinct connected components, where two nodes are in the same component iff `find(x) == find(y)`.**

Each `union` of two distinct components decrements `components` by 1.

## Why it works

**Union-Find correctness** — see [master derivation #15](../../notes/02_union_find.md#why-an-the-path-compression-potential-argument-sketch). Each edge merges two components (if they're not already merged); the count decreases by exactly 1 per successful merge. After all edges, `components` equals the number of connected components.

**Why path halving (vs full path compression).** Slightly simpler code, same amortized bound. `parent[x] = parent[parent[x]]` walks one less level than full compression but is still O(α(n)) amortized.

**Termination.** O(edges) operations; each O(α(n)).

## Complexity

**Time: O((n + e) × α(n))** ≈ **O(n + e)** in practice.

**Space: O(n)** for `parent` and `rank`.

## Library calls used

- **Python `list` indexing** for `parent` and `rank`. O(1).
- **Python `nonlocal`** to mutate the `components` counter from the inner `union` function.

## Recognition signals

- "Number of connected components in an undirected graph" → Union-Find or DFS, both O(n + e).
- "Online / streaming connectivity" → Union-Find (incremental updates).
- "Components after each edge added" → Union-Find with `components` counter.
- "MST construction" → Kruskal's = sort edges + Union-Find.

## Pitfalls

**Forgetting to update `components` on union.**
*Why:* the count would stay at `n`. *What to do:* decrement on every successful merge (when `find(x) != find(y)`).

**Decrementing even when already-connected.**
*Why:* over-counts the merges. *What to do:* only decrement when `find(x) != find(y)`.

**Counting components by `len(set(find(i) for i in range(n)))` after the loop without amortizing the find.**
*Why:* each `find(i)` is O(α(n)); n calls is O(n α(n)) — fine asymptotically, but a counter is simpler. *What to do:* maintain `components` during unions; faster constant factor.

**Self-loops `(u, u)`.**
*Why:* `union(u, u)` checks `rx == ry` and skips. No change. *What to do:* the algorithm handles it correctly; no special case needed.

## Real-world

**Online social-graph friend-of-friend connectivity** uses Union-Find at scale to answer "are A and B in the same connected social cluster?" in O(α(n)) per query.

**Network-fault analysis** in routing detects partitioned subnetworks via connected-component analysis after link failures.

**Image segmentation** (felzenszwalb-style) builds a forest of pixel-similarity unions; components are visual segments.

**Equivalence-class management** in compiler optimization identifies "all values that the analyzer has proved equal" via Union-Find.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
