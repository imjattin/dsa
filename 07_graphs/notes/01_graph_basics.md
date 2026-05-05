# Graph Basics — Representations And Terminology

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A graph is a set of things (vertices) connected by relationships (edges). Almost every system you've used is a graph: social networks (people connected by friendships), city maps (intersections connected by roads), web pages (linked by hyperlinks), package dependencies (libraries linked by imports). When a problem mentions any "connected to / depends on / linked with" relationship, you're looking at a graph problem.

This file is the prerequisite for the rest of the module. You'll pick up the vocabulary you need (vertex, edge, directed, weighted, DAG, connected, dense, sparse), the two main ways to store a graph in memory (adjacency list and adjacency matrix), and the trade-offs that decide which to use.

## First-principles construction

A graph is a pair `G = (V, E)`:

- `V` is a set of **vertices** (also called nodes — the "things").
- `E` is a set of **edges** — pairs `(u, v)` of vertices (the "relationships").

Graphs come in flavors that change how `E` behaves:

- **Directed vs undirected.** A directed edge is an ordered pair `(u, v)` — think one-way street. An undirected edge is unordered — think a friendship that goes both ways. Directed `A → B` does not imply `B → A`.
- **Weighted vs unweighted.** Each edge can carry a number — a cost, distance, capacity, latency. Unweighted just means every edge counts as 1.
- **Cyclic vs acyclic.** A cycle is a path that loops back to where it started. A **DAG** (directed acyclic graph) — a directed graph with no cycles — is the shape behind scheduling, dataflow, and dependency management.
- **Dense vs sparse.** Dense means lots of edges (close to V² of them); sparse means few. This drives the storage choice below.
- **Connected.** Every vertex reachable from every other. For directed graphs you can sharpen this into "weakly" (ignoring direction) or "strongly" (respecting it) connected.

## The invariant

> **Every edge `(u, v)` in `E` references vertices `u, v ∈ V`.** No dangling edges to vertices that don't exist.

When you add an edge, both endpoints must already be in `V`. When you remove a vertex, you must also remove every edge that touches it — otherwise you've broken the invariant.

## Mechanics — two representations

There are two ways to store a graph in memory.

**Adjacency matrix:** an n×n grid where cell `(i, j)` is 1 if there's an edge from `i` to `j`, 0 otherwise. Lookup "is there an edge?" in O(1) (a direct array index), but uses O(n²) space.

**Adjacency list:** for each vertex, store a list of its neighbors. Uses O(V + E) space — much smaller for sparse graphs (few edges per vertex). Most real-world graphs are sparse: in a city map, every intersection has only a handful of roads, not connections to every other intersection.

Use the adjacency list unless you specifically need O(1) edge lookup.

For the directed graph `A → B, A → C, B → D, C → D`:

```mermaid
graph LR
    A((A)) --> B((B))
    A --> C((C))
    B --> D((D))
    C --> D
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

### Adjacency list

```python
graph = {
    'A': ['B', 'C'],
    'B': ['D'],
    'C': ['D'],
    'D': []
}
# Or as list-of-lists if vertices are 0..n-1:
graph = [[1, 2], [3], [3], []]
```

- **Memory:** O(V + E) — you store each vertex once and each edge once.
- **Iterate neighbors of `v`:** O(degree(v)) — you walk exactly the data you need.
- **Check edge `(u, v)` exists:** O(degree(u)) — you scan `u`'s list looking for `v`.

Best for sparse graphs and almost every interview problem you'll see.

### Adjacency matrix

```
       A B C D
    A [0 1 1 0]
    B [0 0 0 1]
    C [0 0 0 1]
    D [0 0 0 0]
```

- **Memory:** O(V²) — every possible pair gets a cell. For V = 10⁴, that's 10⁸ cells.
- **Iterate neighbors of `v`:** O(V) — you scan an entire row to find the 1s.
- **Check edge `(u, v)` exists:** O(1) — read the cell, done.

Best for dense graphs (E close to V²) and algorithms that ask "is there an edge?" constantly (Floyd-Warshall, transitive closure).

## Why each is correct (they store the same information)

Both representations encode the same graph — given one, you can mechanically rebuild the other. The choice is purely about which queries you'll run most often.

## Why fast — picking the right representation

| Operation | Adjacency list | Adjacency matrix |
|---|---|---|
| Iterate neighbors of `v` | O(degree(v)) | O(V) |
| Check edge `(u, v)` exists | O(degree(u)) | O(1) |
| Iterate all edges | O(V + E) | O(V²) |
| Memory | O(V + E) | O(V²) |

**Rule of thumb.** For interview problems and most production graphs:

- Vertices ≤ 10³ and dense → matrix is fine.
- Anything sparse → adjacency list.
- Anything streaming or growing → adjacency list.

## Variations

**Edge list.** A flat list of `(u, v[, weight])` tuples. Useful for algorithms that process edges in some order — Kruskal's MST sorts edges by weight; Bellman-Ford relaxes each edge V−1 times.

**Implicit graph.** The graph isn't stored anywhere — it's *defined by a function*. Take Word Ladder: vertices are words, and there's an edge between two words that differ by exactly one letter. Nobody hands you the edge list. You generate neighbors on demand by trying each one-letter mutation. This saves O(V + E) memory because you never materialize the full graph. Other examples: a chess position graph (vertices are positions, edges are legal moves), a Rubik's cube state graph (vertices are cube states, edges are face turns). When the problem describes a rule that connects states rather than handing you edges, you're working with an implicit graph.

**Weighted edges.** Store `(neighbor, weight)` tuples in the adjacency list, or put the weight itself in the matrix (with `∞` or `0` standing in for "no edge").

## Recognition triggers

- "Things connected to things" → graph.
- "Network / dependency / map / circuit / pipeline" → graph.
- "Find a path / cycle / shortest distance" → graph traversal.
- "Schedule with prerequisites" → DAG plus topological sort.
- "Connected component" / "groups" → DFS or Union-Find.
- "Connected by a rule rather than a stored edge list" → implicit graph; generate neighbors on demand.

## Pitfalls

**Reaching for an adjacency matrix on a sparse graph.**
*Why:* O(V²) memory wastes space when E is much smaller than V². *What to do:* default to adjacency list unless edge lookup is your hot path.

**Forgetting that undirected edges go both ways in an adjacency list.**
*Why:* the edge `(A, B)` must appear as `B` in `A`'s list *and* `A` in `B`'s list. If you only add one side, traversals from `B` won't find `A`. *What to do:* on insertion, add both directions.

**Implicit graphs that accidentally materialize.**
*Why:* `[w for w in dictionary if differs_by_one(v, w)]` rescans the entire dictionary every time you ask for one vertex's neighbors — that's O(|dictionary|) per query. *What to do:* generate on demand with `yield`, or precompute a smarter index (the pattern map for Word Ladder — see [`04_word_ladder`](../problems/04_word_ladder/)).

## Real-world

**Social network graphs** (LinkedIn, Facebook) live as adjacency lists at scale — roughly 10⁹ vertices and 10¹¹ edges. A matrix would be 10¹⁸ cells, which isn't going to fit anywhere.

**Road network graphs** (Google Maps, Waze) are weighted directed graphs with around 10⁸ vertices. Adjacency lists with spatial indexes on top.

**Compiler control-flow graphs** are typically small (around 10³ basic blocks per function); adjacency matrices show up here because edge-existence queries are extremely hot during analysis.

**Database query optimizers** model the join-order space as a graph — vertices are sub-plans, edges are "join this sub-plan with that one."

## Cross-references

**Sister notes:**

- [`02_bfs_dfs.md`](02_bfs_dfs.md) — the two fundamental traversals.
- [`03_topo_sort.md`](03_topo_sort.md) — DAG-specific ordering.
- [`04_shortest_paths.md`](04_shortest_paths.md) — BFS / Dijkstra / Bellman-Ford / Floyd-Warshall.

**Problems applying these ideas:** every problem in this module ([`problems/`](../problems/)).
