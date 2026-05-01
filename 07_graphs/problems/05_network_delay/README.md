# Network Delay Time

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** A network of `n` nodes labeled `1..n`. Given `times`, a list of edges `[u, v, w]` meaning "a signal from `u` reaches `v` in time `w`," and a source node `k`, return the **time it takes for the signal to reach *all* nodes** — i.e., the maximum shortest-path distance from `k` to any node. If any node is unreachable, return `-1`.

**Example:** `times = [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n = 4, k = 2` → `2`. (From 2: dist[1] = 1, dist[3] = 1, dist[4] = 2. Max = 2.)

## Naive baseline

For each node, run BFS or DFS from `k` to compute its shortest-path distance, then take the max. With BFS-on-weighted-graph being incorrect (BFS assumes unit weights), and DFS-with-shortest-path being O(V × E) per node, the total cost is too high. **Rejected** in favor of one Dijkstra pass.

## The real idea

This is a **single-source shortest-path** problem with **non-negative weights** — exactly the shape Dijkstra solves. Run Dijkstra from `k`; the answer is the maximum tentative distance after all reachable nodes are settled. If any node remains at distance `∞`, return `-1`.

The algorithm derivation is in [`04_shortest_paths.md`](../../notes/04_shortest_paths.md), including [master derivation #12](../../notes/04_shortest_paths.md#why-dijkstra-works-and-why-it-needs-non-negative-weights) for Dijkstra's correctness.

## Algorithm

```python
import heapq
from collections import defaultdict

def network_delay(times, n, k):
    graph = defaultdict(list)
    for u, v, w in times:
        graph[u].append((v, w))

    dist = {i: float('inf') for i in range(1, n + 1)}
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]: continue                    # lazy deletion of stale entries
        for v, w in graph[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(heap, (dist[v], v))

    max_dist = max(dist.values())
    return max_dist if max_dist < float('inf') else -1
```

## Execution trace — the example

`times = [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n = 4, k = 2`. Adjacency: `2 → [(1, 1), (3, 1)]; 3 → [(4, 1)]`.

Initial: `dist = {1: ∞, 2: 0, 3: ∞, 4: ∞}`. Heap: `[(0, 2)]`.

| step | heap before | popped | settled? | relaxations | dist after |
|---|---|---|---|---|---|
| 0 | [(0, 2)] | (0, 2) | yes; not stale | 2→1 (w=1): dist[1]=1, push (1, 1). 2→3 (w=1): dist[3]=1, push (1, 3). | {1: 1, 2: 0, 3: 1, 4: ∞} |
| 1 | [(1, 1), (1, 3)] | (1, 1) | yes | (1 has no outgoing edges) | unchanged |
| 2 | [(1, 3)] | (1, 3) | yes | 3→4 (w=1): dist[4]=2, push (2, 4) | {1:1, 2:0, 3:1, 4:2} |
| 3 | [(2, 4)] | (2, 4) | yes | (4 has no outgoing edges) | unchanged |

Final `dist = {1: 1, 2: 0, 3: 1, 4: 2}`. Max = 2. ✓

## Invariant

> **At the moment a node `u` is popped from the heap (and not stale): `dist[u]` is the true shortest-path distance from `k` to `u`.**

This is master derivation #12 — see [`04_shortest_paths.md`](../../notes/04_shortest_paths.md#why-dijkstra-works-and-why-it-needs-non-negative-weights). The proof relies on non-negative edge weights.

## Why it works

Standard Dijkstra correctness. Each pop settles a node at its true shortest distance; relaxing outgoing edges potentially shortens neighbors' tentative distances; lazy deletion handles stale heap entries efficiently.

After all settled: `max(dist.values())` is the time to reach the farthest reachable node. If any value is `∞`, that node is unreachable; return `-1`.

**Termination.** Each node is settled at most once. Total pops bounded by V + E (reachable nodes + relaxations).

## Complexity

**Time: O((V + E) log V).** V pops, each O(log V). E relaxations, each potentially pushing to the heap (O(log V)).

**Space: O(V + E).** Adjacency list + dist map + heap.

## Library calls used

- **Python `heapq`** — min-heap; `heappush` and `heappop` both O(log n). See [`language_guides/python.md`](../../../language_guides/python.md).
- **Python `defaultdict(list)`** — auto-creates empty list for missing keys.
- **Python `float('inf')`** — IEEE 754 infinity for initial distances.
- **C++ `std::priority_queue<std::pair<int, int>, std::vector<std::pair<int,int>>, std::greater<>>`** — min-heap with `std::greater` flipping the default max-heap.
- **JavaScript** — hand-rolled min-heap class.

## Recognition signals

- "Shortest path / minimum time / earliest arrival" with **non-negative** weights → Dijkstra.
- "Time for all nodes to be reached" → run Dijkstra, take the max.
- "Network propagation delay" → same.
- If weights can be **negative**, switch to Bellman-Ford.

## Pitfalls

**Forgetting lazy deletion.**
*Why:* without `if d > dist[u]: continue`, stale heap entries are processed; relaxations on already-settled nodes are wasted work. *What to do:* always include the lazy-deletion guard.

**Using BFS instead of Dijkstra.**
*Why:* BFS assumes unit weights. With weights ≠ 1, BFS gives "fewest edges" not "shortest weighted distance." *What to do:* check the weights; non-uniform → Dijkstra.

**Returning `max(dist)` without checking for infinity.**
*Why:* if any node is unreachable, its `dist` is `∞`; `max` returns `∞`; the problem expects `-1`. *What to do:* explicit check.

**Incorrect adjacency-list construction.**
*Why:* edge direction matters. `[u, v, w]` is `u → v`. Reversing direction breaks correctness. *What to do:* match the problem's convention.

**Using `dist` indexed `0..n-1` when nodes are `1..n`.**
*Why:* off-by-one bugs. *What to do:* match the problem's labeling.

## Real-world

**Network routing protocols** (OSPF, IS-IS) compute shortest paths via Dijkstra — the algorithm is literally a primitive of the protocol. "Network delay time" is the OSPF "convergence time" question scaled down.

**Logistics and supply-chain optimization** for delivery routing uses Dijkstra (or A\* with geographic heuristic) to compute shortest delivery time. "Time for all customers to be served" is the network-delay analog.

**Power-grid simulation** uses shortest-path algorithms to estimate fault-propagation time across a network of substations.

**Game pathfinding** uses Dijkstra (or A\*) for minimum-time-to-target with weighted terrain.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
