# Shortest Paths

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #12 (Dijkstra correctness under non-negative weights).

## What this concept is

The **shortest path problem** asks: given a graph, a source vertex, and (optionally) a destination, what's the minimum-cost path? "Cost" varies by problem — number of edges, sum of edge weights, count of toll booths along the way. The right answer depends on what kind of graph you have: an algorithm that's correct for one input is wrong for another.

Four canonical algorithms, each suited to a different graph shape:

| Algorithm | Edge weights | Source | Complexity |
|---|---|---|---|
| **BFS** | Unweighted (or all-equal) | Single | O(V + E) |
| **Dijkstra** | Non-negative | Single | O((V + E) log V) with heap |
| **Bellman-Ford** | Any (including negative); detects negative cycles | Single | O(V × E) |
| **Floyd-Warshall** | Any (no negative cycles) | All-pairs | O(V³) |

This file owns master derivation #12 — the proof of Dijkstra's correctness under non-negative weights, and the explanation of *why* it breaks when weights can go negative.

## First-principles construction — how each algorithm works

### BFS — for unweighted graphs

Already covered in [`02_bfs_dfs.md`](02_bfs_dfs.md). BFS implicitly assumes every edge has weight 1; "shortest path" means "fewest edges." Mark visited at enqueue time; the first reach is the shortest.

For "0-1 weights" (each edge is weight 0 or 1), use **0-1 BFS** with a deque: push 0-weight neighbors to the *front*, 1-weight to the *back*. The deque keeps "vertices in non-decreasing distance order" without a heap, hitting O(V + E).

### Dijkstra — non-negative weights

BFS finds the path with the fewest hops. But what if edges have different costs — some roads are longer than others? You want the path with the lowest total cost, not the fewest edges. **Dijkstra's algorithm** handles this by always extending the cheapest known path next.

The intuition: maintain a tentative distance for each vertex (start at ∞ for everyone except the source, which gets 0). At each step, pick the unsettled vertex with the smallest tentative distance — it has to be correct, because every other path to it has to be at least as long (every edge weight is non-negative, so detours only add cost). Then relax its outgoing edges: for each neighbor, check whether going through this vertex gives a shorter path; if so, update.

A min-heap keyed by tentative distance gives you the "extract cheapest" step in O(log V).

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

**Lazy deletion** (`if d > dist[u]: continue`) handles the fact that you don't decrease-key entries inside the heap; you just push fresh ones and ignore stale pops when they show up. Simpler than maintaining heap indices, and the asymptotic complexity is the same.

### Bellman-Ford — any weights, single source

For `V − 1` iterations, relax every edge in the graph. After `k` iterations, `dist[v]` is correct for every `v` reachable in at most `k` edges from the source.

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

**Why `V − 1` iterations:** any shortest path uses at most `V − 1` edges (a shortest path can't repeat vertices, and there are only `V` of them). After `i` iterations, every shortest path of length up to `i` is correct. After `V − 1`, you're done.

**Negative-cycle detection:** if a `V`-th iteration *still* relaxes some edge, that means you can keep going around a cycle to make the distance ever smaller — a negative cycle is reachable.

### Floyd-Warshall — all-pairs, any weights, no negative cycles

Triple-nested loop. After iteration `k`, `dist[i][j]` holds the shortest path from `i` to `j` using only intermediates from `{0, 1, …, k}`. After `k = num_nodes − 1`, all intermediates are allowed, and you have the true shortest paths.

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

O(V³) time — the triple loop. Used for dense graphs where you need all-pairs distances. For sparse graphs, run Dijkstra `V` times instead — that's O(V × (V + E) log V), much faster when E is small.

## The invariant

> **Dijkstra:** the moment a vertex `u` is popped from the heap, `dist[u]` is the *true* shortest-path distance from the source to `u`. (Master derivation #12; proof below.)
>
> **Bellman-Ford:** after `k` outer iterations, `dist[v]` is the shortest-path distance from source to `v` *using at most `k` edges*.
>
> **Floyd-Warshall:** after iteration `k`, `dist[i][j]` is the shortest path from `i` to `j` using only intermediates from `{0, 1, …, k}`.

## Master derivation #12 — Dijkstra correctness <a id="why-dijkstra-works-and-why-it-needs-non-negative-weights"></a>

**Claim:** when Dijkstra pops vertex `u` from the heap, `dist[u]` is the true shortest-path distance from the source.

**Setup.** Maintain a "settled" set `S` of vertices already popped. Tentative distances `dist[]` (∞ for everyone except the source = 0 to start). The heap holds `(distance, vertex)` pairs.

**Proof by induction on pop order.**

*Base case:* the first pop is the source itself, with `dist[source] = 0`. The shortest path from the source to itself is trivially 0. ✓

*Inductive step:* assume every vertex popped so far has its correct final `dist[]`. Now `u` is popped with tentative distance `dist[u]`. You need to show this is the true shortest distance.

Suppose, for contradiction, that `u`'s true shortest distance is `d* < dist[u]`. Take a true shortest path `P` from source to `u`. Walk `P` from the source. Some prefix consists of already-settled vertices (vertices in `S`); the rest are unsettled. Let `v` be the *first* unsettled vertex on `P` (so `v` is not in `S`, but `v`'s predecessor on `P` is — except in the trivial case `v = source`, but the source was the first to be settled).

The path along `P` from source to `v` has length equal to `v`'s shortest-path distance — prefixes of shortest paths are themselves shortest paths. Every vertex on this prefix except `v` is settled. By induction their `dist[]` values are correct. The relaxation of the edge `(predecessor_of_v, v)`, which happened when the predecessor was popped, has already updated `dist[v]` to its true shortest distance — call it `d_v`.

Now: `d_v ≤ d*` (because `v` lies on the shortest path to `u`, and the prefix to `v` is no longer than the full path to `u` — adding more edges with non-negative weights can only keep the total the same or grow it).

But `u` was popped *now*, with `dist[u]` being the smallest tentative distance among unsettled vertices. So `dist[u] ≤ dist[v] = d_v ≤ d*`.

Combining: `dist[u] ≤ d*`. But you assumed `d* < dist[u]`. Contradiction. So `dist[u] = d*` — `u`'s tentative distance at pop time *is* the true shortest distance. □

**Why non-negative weights are required.** If edges can be negative, a longer path might end up cheaper. Dijkstra commits to the cheapest known path early — it can't undo that decision when a negative edge surfaces later. Concretely, the proof above used "the prefix to `v` is no longer than the full path to `u`," which only holds because adding edges (with non-negative weights) can't decrease the total. Throw in a negative edge and a longer path can become a shorter one — the argument falls apart.

Concrete failure: `source → A` with weight 5, `source → B` with weight 1, `B → A` with weight −10. Dijkstra pops source (dist 0), then B (dist 1), then A (dist 5 — because A's distance was set to 5 when source was popped, and the heap entry for A through B comes through `1 + (−10) = −9`, but by the time it's processed A has already been popped and settled). The true shortest distance to A is `−9` via B. Dijkstra returns 5 — wrong.

For graphs with negative edges, use **Bellman-Ford**.

**Consumers of this derivation:** [`05_network_delay`](../problems/05_network_delay/) (Dijkstra application), discussion of greedy correctness in [`09_greedy_backtracking/`](../../09_greedy_backtracking/), language guides' priority-queue rows.

## Why fast — heap-based Dijkstra is O((V + E) log V)

Each vertex is popped from the heap at most once — that's V pops, each O(log V) for the extract-min, giving O(V log V). Each edge gets relaxed at most once per push — that's E relaxations, each followed by an O(log V) heap push, giving O(E log V). Total: O((V + E) log V).

(With Fibonacci heaps, decrease-key is O(1) amortized, and the total drops to O(V log V + E). In practice the binary-heap version with lazy deletion is fastest because of constant factors.)

Bellman-Ford: V − 1 iterations × E relaxations each = O(V × E). For dense graphs (E close to V²), that's O(V³) — same as Floyd-Warshall.

Floyd-Warshall: triple-nested loop = O(V³). Memory is O(V²) for the distance matrix.

## Variations

**A\* (informed search).** Dijkstra plus a *heuristic* `h(u, goal)` that estimates the remaining distance to the goal. Priority key = `dist[u] + h(u, goal)`. With an *admissible* heuristic (one that never overestimates), A\* finds the optimal path while exploring far fewer vertices than Dijkstra. Used in pathfinding for games (Manhattan distance) and maps (great-circle distance).

**Bidirectional Dijkstra.** Run Dijkstra from both source and goal at once; stop when the two frontiers meet. Roughly halves the explored region. Used when source and goal are both known up front.

**Dijkstra with multiple sources.** Initialize the heap with every source at distance 0. The first pop of any vertex is that vertex's distance from the *nearest* source.

**Topological-order DP for DAGs.** A DAG with weighted edges admits shortest-path computation via topological sort plus a single pass of edge relaxations. O(V + E). Dijkstra also works (and is robust to non-DAG inputs); the topological version is simpler when you know the graph is a DAG.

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
*Why:* incorrect results, as shown in the proof above. *What to do:* check edge weights; if any are negative, switch to Bellman-Ford.

**Forgetting lazy deletion in Dijkstra.**
*Why:* without `if d > dist[u]: continue`, stale heap entries get processed, slowing the algorithm. Correctness is preserved (stale entries' relaxations don't help, since `dist[]` already holds the better value), but the inner loop does redundant work. *What to do:* always include the lazy-deletion guard.

**Using `dist[v] = dist[u] + w` without `if dist[u] + w < dist[v]`.**
*Why:* unconditionally writing the new distance can overwrite an existing better one. *What to do:* always relax conditionally.

**Bellman-Ford without the V-th iteration for negative-cycle detection.**
*Why:* a graph with a negative cycle makes "shortest path" undefined (infinitely negative — keep looping). Without detection, you return some arbitrary finite-but-wrong distance. *What to do:* always run the extra iteration; if any edge can still be relaxed, return error or signal a cycle.

**Floyd-Warshall on a graph with negative cycles.**
*Why:* `dist[i][i] < 0` after the algorithm runs signals a negative cycle through `i`. The algorithm doesn't crash, but the values it returns are meaningless. *What to do:* check `dist[i][i] < 0` for every `i` after the run; if true, error.

## Real-world

**Google Maps and Waze** run A\* on the road network with traffic-adjusted edge weights and a great-circle-distance heuristic. The performance gap between plain Dijkstra and A\* on continental-scale graphs is the difference between "minutes" and "milliseconds."

**Network routing protocols** (OSPF) run Dijkstra over the network topology. Each router computes its shortest paths to all destinations; updates propagate when topology changes.

**Robotic motion planning** uses A\* (or RRT, a randomized variant) over a discretized state space.

**Puzzle solvers** (15-puzzle, Rubik's Cube) use IDA\* (iterative-deepening A\*) — Dijkstra/A\* applied to puzzle states with a "permutation distance" heuristic.

**Currency arbitrage detection** uses Bellman-Ford on log-rate graphs: a negative cycle in the log-rate graph corresponds to a profitable arbitrage opportunity in the original currency graph.

## Cross-references

**Master derivations:**

- **Owns:** Master derivation #12 — Dijkstra correctness — section "[Master derivation #12](#why-dijkstra-works-and-why-it-needs-non-negative-weights)" above.
- **Uses:** [Loop invariant](../../STYLE.md#glossary-of-recurring-proof-techniques) (Bellman-Ford after `k` iterations).

**Sister notes:** [`01_graph_basics.md`](01_graph_basics.md), [`02_bfs_dfs.md`](02_bfs_dfs.md), [`03_topo_sort.md`](03_topo_sort.md).

**Heap dependency:** Dijkstra's priority queue is exactly the heap from [`06_heaps/notes/01_heap_internals.md`](../../06_heaps/notes/01_heap_internals.md). Lazy deletion is the standard pattern.

**Problems applying these ideas:** [`04_word_ladder`](../problems/04_word_ladder/) (BFS — unit weights), [`05_network_delay`](../problems/05_network_delay/) (Dijkstra).
