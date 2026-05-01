# Shortest Paths

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #12 (Dijkstra correctness under non-negative weights).

## What this concept is

The **shortest path problem** asks: given a graph, a source vertex, and (optionally) a destination, what's the minimum-cost path? "Cost" varies — number of edges, sum of edge weights, count of node-types-of-some-kind. The answer depends critically on the *kind* of graph: the right algorithm for one input is wrong for another.

Four canonical algorithms, each suited to a different graph shape:

| Algorithm | Edge weights | Source | Complexity |
|---|---|---|---|
| **BFS** | Unweighted (or all-equal) | Single | O(V + E) |
| **Dijkstra** | Non-negative | Single | O((V + E) log V) with heap |
| **Bellman-Ford** | Any (including negative); detects negative cycles | Single | O(V × E) |
| **Floyd-Warshall** | Any (no negative cycles) | All-pairs | O(V³) |

This file owns master derivation #12 — the proof of Dijkstra's correctness under non-negative weights, including *why* the algorithm fails when weights can be negative.

## First-principles construction — how each algorithm works

### BFS — for unweighted graphs

Already covered in [`02_bfs_dfs.md`](02_bfs_dfs.md). BFS implicitly assumes all edges have weight 1; "shortest path" = "fewest edges." Mark visited at enqueue time; the first reach is the shortest.

For "0-1 weights" (each edge is weight 0 or 1), use **0-1 BFS** with a deque: push 0-weight neighbors to the *front*, 1-weight to the *back*. The deque maintains "vertices in non-decreasing distance order" without a heap, achieving O(V + E).

### Dijkstra — non-negative weights

Maintain a tentative distance `dist[v]` for each vertex (initialized to ∞ except `dist[source] = 0`). Use a min-heap keyed by tentative distance. Repeatedly extract-min; for each neighbor of the extracted vertex, *relax* the edge: if a shorter path to the neighbor is now known, update `dist[neighbor]` and push.

```python
import heapq

def dijkstra(graph, source):                       # graph: {u: [(v, weight), ...]}
    dist = {u: float('inf') for u in graph}
    dist[source] = 0
    heap = [(0, source)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]: continue                   # stale entry — lazy deletion
        for v, w in graph[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(heap, (dist[v], v))
    return dist
```

**Lazy deletion** (`if d > dist[u]: continue`) handles the fact that we don't decrease-key entries in the heap; we just push fresh ones and ignore stale pops. Simpler than maintaining heap indices, with the same asymptotic complexity.

### Bellman-Ford — any weights, single source

For `V − 1` iterations, relax every edge in the graph. After `k` iterations, `dist[v]` is correct for all `v` reachable in ≤ `k` edges from the source.

```python
def bellman_ford(num_nodes, edges, source):       # edges: [(u, v, w), ...]
    dist = [float('inf')] * num_nodes
    dist[source] = 0
    for _ in range(num_nodes - 1):
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
    # one more pass to detect negative cycles
    for u, v, w in edges:
        if dist[u] + w < dist[v]:
            return None                            # negative cycle reachable from source
    return dist
```

**Why `V − 1` iterations:** any shortest path uses at most `V − 1` edges (no repeated vertices in a shortest path). After `i` iterations, all shortest paths of length ≤ `i` are correct. After `V − 1`, all are correct.

**Negative-cycle detection:** if a `V`-th iteration *still* relaxes some edge, a path can be made arbitrarily short by cycling — i.e., a negative cycle is reachable.

### Floyd-Warshall — all-pairs, any weights, no negative cycles

Triple-nested loop. `dist[i][j]` is the shortest path from `i` to `j` using only intermediates from `{0, 1, …, k}`. After `k = num_nodes − 1`, all intermediates are allowed.

```python
def floyd_warshall(num_nodes, weights):
    dist = [row[:] for row in weights]            # copy adjacency matrix
    for k in range(num_nodes):
        for i in range(num_nodes):
            for j in range(num_nodes):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    return dist
```

O(V³). Used for dense graphs needing all-pairs distances. For sparse graphs, run Dijkstra V times instead (O(V × (V + E) log V)).

## The invariant

> **Dijkstra:** at the moment a vertex `u` is popped from the heap, `dist[u]` is the *true* shortest-path distance from the source to `u`. (Master derivation #12; proof below.)
>
> **Bellman-Ford:** after `k` outer iterations, `dist[v]` is the shortest-path distance from source to `v` *using at most `k` edges*.
>
> **Floyd-Warshall:** after iteration `k`, `dist[i][j]` is the shortest path from `i` to `j` using only intermediates from `{0, 1, …, k}`.

## Master derivation #12 — Dijkstra correctness <a id="why-dijkstra-works-and-why-it-needs-non-negative-weights"></a>

**Claim:** when Dijkstra pops vertex `u` from the heap, `dist[u]` is the true shortest-path distance from the source.

**Setup.** Maintain a "settled" set `S` (vertices already popped). Tentative distances `dist[]` (∞ initially except source = 0). The heap holds `(distance, vertex)` pairs.

**Proof by induction on pop order.**

*Base case:* the first pop is the source itself, with `dist[source] = 0`. The shortest path from source to itself is trivially 0. ✓

*Inductive step:* assume every vertex popped so far has correct final `dist[]`. Now `u` is popped with tentative distance `dist[u]`. We show this is the true shortest distance.

Suppose, for contradiction, that `u`'s true shortest distance is `d* < dist[u]`. Take a true shortest path `P` from source to `u`. Walk `P` from source. Some prefix of `P` consists of already-settled vertices (in `S`); the remainder consists of unsettled vertices. Let `v` be the *first* unsettled vertex on `P` (so `v ∉ S`, but `v`'s predecessor on `P` is in `S` — or `v = source` if source is unsettled, but source is the first to be settled, so `v ≠ source`).

The path from source to `v` along `P` has length equal to `v`'s shortest-path distance (since `P` is a shortest path; prefixes of shortest paths are shortest paths). All vertices on this prefix except `v` are settled. By induction, their `dist[]` values are their true shortest distances. The relaxation of the edge `(predecessor_of_v, v)` (which happened when the predecessor was popped) has already updated `dist[v]` to *its* true shortest distance, call it `d_v`.

Now: `d_v ≤ d*` (because `v` is on the shortest path to `u`, and the prefix to `v` is shorter than or equal to the full path).

But `u` was popped *now*, with `dist[u]` being the smallest tentative distance among un-settled vertices. So `dist[u] ≤ dist[v] = d_v ≤ d*`.

Combining: `dist[u] ≤ d*`. But we assumed `d* < dist[u]`. Contradiction. Therefore `dist[u] = d*` — `u`'s tentative distance at pop is the true shortest distance. □

**Why non-negative weights are required.** The proof uses: "the prefix to `v` is shorter than or equal to the full path to `u`." This relies on **all edge weights being non-negative** (so adding edges to a path can only *increase* its total). With negative edges, an extension can *decrease* the total, breaking the argument: a longer path to `v` with a positive prefix and a negative suffix could be shorter than the prefix alone.

Concrete failure: `source → A (weight 5), source → B (weight 1), B → A (weight −10)`. Dijkstra pops source (dist 0), then `B` (dist 1), then `A` (dist 5 — since the relaxation A's distance to 5 happens when source is popped). But the real shortest distance to `A` is `1 + (−10) = −9` via B. Dijkstra returns 5 — wrong.

For graphs with possibly-negative weights, use **Bellman-Ford**.

**Consumers of this derivation:** [`05_network_delay`](../problems/05_network_delay/) (Dijkstra application), discussion of greedy correctness in [`09_greedy_backtracking/`](../../09_greedy_backtracking/), language guides' priority-queue rows.

## Why fast — heap-based Dijkstra is O((V + E) log V)

Dijkstra's main loop: each vertex is popped at most once (O(V) pops total, each O(log V) for the extract-min). Each edge is relaxed at most once per push (O(E) relaxations, each O(log V) for the push). Total: O((V + E) log V).

(With Fibonacci heaps, decrease-key is O(1) amortized; total becomes O(V log V + E). In practice, the binary-heap version with lazy deletion is fastest due to the constant factor.)

Bellman-Ford: V − 1 iterations × E relaxations per iteration = O(V × E). For dense graphs (E ≈ V²), that's O(V³) — same as Floyd-Warshall.

Floyd-Warshall: triple-nested loop = O(V³). Memory O(V²) for the distance matrix.

## Variations

**A\* (informed search).** Dijkstra plus a *heuristic* `h(u, goal)` that estimates the remaining distance. Priority key = `dist[u] + h(u, goal)`. With an *admissible* heuristic (never overestimates), A\* finds the optimal path while exploring far fewer vertices than Dijkstra. Used in pathfinding for games (Manhattan-distance heuristic) and maps (great-circle-distance heuristic).

**Bidirectional Dijkstra.** Run Dijkstra from both source and goal; stop when their frontiers meet. Roughly halves the explored region. Used in routing where source and goal are both known up front.

**Dijkstra with multiple sources.** Initialize the heap with all sources at distance 0. The first pop of any vertex is its distance from the *nearest* source.

**Topological-order DP for DAGs.** A DAG with weighted edges admits shortest-path computation via topological sort + a single pass of edge relaxations. O(V + E). Dijkstra also works (and is robust to non-DAG inputs); the topological version is simpler when you know the graph is a DAG.

**Negative-edge handling on a known acyclic graph.** Bellman-Ford or topological-DAG-DP. Don't use Dijkstra.

## Recognition triggers

- "Shortest path in *unweighted* graph" → BFS.
- "Shortest path with *non-negative* weights" → Dijkstra.
- "Shortest path with possibly-*negative* weights" → Bellman-Ford.
- "All pairs of vertices" + small V → Floyd-Warshall.
- "All pairs" + sparse + non-negative → V × Dijkstra.
- "Shortest path with goal-distance heuristic" → A\*.

## Pitfalls

**Using Dijkstra on a graph with negative weights.**
*Why:* incorrect results, as shown above. *What to do:* check edge weights; if any negative, switch to Bellman-Ford.

**Forgetting lazy deletion in Dijkstra.**
*Why:* without `if d > dist[u]: continue`, stale heap entries are processed, slowing the algorithm. Correctness is preserved (stale entries' relaxations don't help, since `dist[]` already has the better value), but the inner loop does redundant work. *What to do:* always include the lazy-deletion guard.

**Using `dist[v] = dist[u] + w` without `if dist[u] + w < dist[v]`.**
*Why:* unconditionally writing the new distance overwrites a possibly-better existing one. *What to do:* always relax conditionally.

**Bellman-Ford without the V-th iteration for negative-cycle detection.**
*Why:* a graph with negative cycles makes the "shortest path" undefined (infinitely negative). Without detection, you return some arbitrary finite-but-wrong distance. *What to do:* always run the extra iteration; if any edge can still be relaxed, return error / signal cycle.

**Floyd-Warshall on a graph with negative cycles.**
*Why:* `dist[i][i] < 0` after the algorithm signals a negative cycle through `i`. The algorithm doesn't crash but the values are meaningless. *What to do:* check `dist[i][i] < 0` for any `i`; if true, error.

## Real-world

**Google Maps and Waze** use A\* on the road network with traffic-adjusted edge weights and great-circle-distance heuristic. The performance gap between plain Dijkstra and A\* on continental-scale graphs is the difference between "minutes" and "milliseconds."

**Network routing protocols** (OSPF) run Dijkstra over the network topology. Each router computes its shortest paths to all destinations; updates propagate when topology changes.

**Robotic motion planning** uses A\* (or RRT, a randomized variant) over a discretized state space.

**Puzzle solvers** (15-puzzle, Rubik's Cube) use IDA\* (iterative-deepening A\*) — Dijkstra/A\* applied to puzzle states with the "permutation distance" as the heuristic.

**Currency arbitrage detection** uses Bellman-Ford on log-rate graphs: a negative cycle in the log-rate graph corresponds to a profitable arbitrage opportunity in the original currency graph.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #12 — Dijkstra correctness — section "[Master derivation #12](#why-dijkstra-works-and-why-it-needs-non-negative-weights)" above.
- **Uses:** [Loop invariant](../../STYLE.md#glossary-of-recurring-proof-techniques) (Bellman-Ford after `k` iterations).

**Sister notes:** [`01_graph_basics.md`](01_graph_basics.md), [`02_bfs_dfs.md`](02_bfs_dfs.md), [`03_topo_sort.md`](03_topo_sort.md).

**Heap dependency:** Dijkstra's priority queue is exactly the heap from [`06_heaps/notes/01_heap_internals.md`](../../06_heaps/notes/01_heap_internals.md). Lazy deletion is the standard pattern.

**Problems applying these ideas:** [`04_word_ladder`](../problems/04_word_ladder/) (BFS — unit weights), [`05_network_delay`](../problems/05_network_delay/) (Dijkstra).
