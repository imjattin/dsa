# Graph Basics — Representations And Terminology

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A **graph** is the most general data structure for "things related to other things." Almost every system that has *connectivity* — social networks, road maps, the internet, dependency graphs, file systems, neural networks — is a graph at heart. Understanding graphs as a data structure means understanding *which* representation to use, *which* traversal to choose, and *which* algorithm fits the constraint shape.

This file is the prerequisite for the rest of the module: vocabulary (vertex, edge, directed, weighted, DAG, connected, dense, sparse), the two main representations (adjacency list and adjacency matrix), and the trade-offs that drive the choice.

## First-principles construction

A graph is a pair `G = (V, E)`:
- **V** is a set of *vertices* (nodes).
- **E** is a set of *edges* — pairs `(u, v)` of vertices.

Variants of graphs differ in how `E` is structured:

- **Directed** vs **undirected.** A directed edge is an ordered pair `(u, v)`; undirected is unordered. Directed `A → B` does not imply `B → A`.
- **Weighted** vs **unweighted.** Each edge has a number (cost, distance, capacity).
- **Cyclic** vs **acyclic.** A cycle is a path that begins and ends at the same vertex. **DAG** (directed acyclic graph) is the most common variant in scheduling, dataflow, dependency management.
- **Dense** (E ≈ V²) vs **sparse** (E ≈ V). Affects representation choice.
- **Connected** (every vertex reachable from every other; for directed: weakly or strongly connected).

## The invariant

> **Every edge `(u, v)` in `E` references vertices `u, v ∈ V`.** No "dangling" edges to nonexistent vertices.

Operations like "add edge" or "remove vertex" must maintain this (e.g., removing a vertex requires removing all edges touching it).

## Mechanics — two representations

For directed graph `A → B, A → C, B → D, C → D`:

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

- **Memory:** O(V + E).
- **Iterate neighbors of `v`:** O(degree(v)) — exactly the data needed.
- **Check edge `(u, v)` exists:** O(degree(u)) — must scan `u`'s list.

Best for sparse graphs and almost all interview problems.

### Adjacency matrix

```
       A B C D
    A [0 1 1 0]
    B [0 0 0 1]
    C [0 0 0 1]
    D [0 0 0 0]
```

- **Memory:** O(V²). For V = 10⁴, that's 10⁸ cells.
- **Iterate neighbors of `v`:** O(V) — must scan the whole row.
- **Check edge `(u, v)` exists:** O(1) — direct lookup.

Best for dense graphs (E ≈ V²) and algorithms that frequently check edge existence (Floyd-Warshall, transitive closure).

## Why each is correct (they store the same information)

Both representations are *isomorphic* — they encode the same graph. Choice is purely about query patterns.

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
- Anything streaming / growing → adjacency list.

## Variations

**Edge list.** Flat list of `(u, v[, weight])` tuples. Useful for algorithms that process edges in some order (Kruskal's MST sorts edges; Bellman-Ford relaxes each edge V−1 times).

**Implicit graph.** The graph is *defined by a function* rather than stored. Example: Word Ladder's vertices are words; edges connect words differing by one letter. We generate neighbors on demand by trying each one-letter mutation. Saves O(V + E) memory.

**Weighted edges.** Store `(neighbor, weight)` tuples in the adjacency list, or the weight itself in the matrix (with `∞` or `0` for "no edge").

## Recognition triggers

- "Things connected to things" → graph.
- "Network / dependency / map / circuit / pipeline" → graph.
- "Find a path / cycle / shortest distance" → graph traversal.
- "Schedule with prerequisites" → DAG + topological sort.
- "Connected component" / "groups" → DFS or Union-Find.
- "Implicit graph" — vertices and edges defined by a function rather than stored.

## Pitfalls

**Adjacency matrix on a sparse graph.**
*Why:* O(V²) memory is wasteful when E ≪ V². *What to do:* default to adjacency list.

**Forgetting that undirected edges go both ways in adjacency list.**
*Why:* the edge `(A, B)` must appear as `B` in `A`'s list *and* `A` in `B`'s list. *What to do:* on insertion, add both directions.

**Implicit graphs that accidentally materialize.**
*Why:* `[w for w in dictionary if differs_by_one(v, w)]` materializes the entire dictionary scan per neighbor query. *What to do:* generate on demand (`yield`) or precompute a smarter structure (a pattern map for Word Ladder — see [`04_word_ladder`](../problems/04_word_ladder/)).

## Real-world

**Social network graphs** (LinkedIn, Facebook) are stored as adjacency lists at scale. ~10⁹ vertices, ~10¹¹ edges; matrices are infeasible.

**Road network graphs** (Google Maps, Waze) are weighted directed graphs (~10⁸ vertices). Adjacency lists with spatial indexes.

**Compiler control-flow graphs** are typically small (~10³ basic blocks per function); adjacency matrices are sometimes used because edge-existence is a hot operation.

**Database query optimizers** model the join-order space as a graph; vertices are sub-plans, edges are "join operations."

## Cross-references

**Sister notes:**
- [`02_bfs_dfs.md`](02_bfs_dfs.md) — the two fundamental traversals.
- [`03_topo_sort.md`](03_topo_sort.md) — DAG-specific ordering.
- [`04_shortest_paths.md`](04_shortest_paths.md) — BFS / Dijkstra / Bellman-Ford / Floyd-Warshall.

**Problems applying these ideas:** every problem in this module ([`problems/`](../problems/)).
