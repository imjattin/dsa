# 07 — Graphs

A graph is the most general data structure for "things related to other things." Trees and linked lists are special cases (a tree is an acyclic connected graph; a linked list is a tree with one branching factor). Almost every system you'll work on can be modeled as a graph: web pages and links, cities and roads, classes and inheritance, processes and dependencies, neurons and synapses, packets and routers.

This module owns *two* master derivations — both load-bearing for the rest of the curriculum:

- **Master derivation #12 — Dijkstra correctness under non-negative weights** ([`notes/04_shortest_paths.md`](notes/04_shortest_paths.md#why-dijkstra-works-and-why-it-needs-non-negative-weights)). The induction-on-pop-order proof, plus the explicit failure mode for negative weights. Cited from network-delay, MST discussion, A\* generalizations.
- **Master derivation #13 — Topological sort correctness** ([`notes/03_topo_sort.md`](notes/03_topo_sort.md#kahns-correctness)). Both Kahn's (BFS-based) and DFS post-order reverse, with cycle detection as a free byproduct. Cited from course-schedule, build-system discussions, DP-on-DAG.

The module also covers BFS and DFS as the two fundamental traversals — every later graph algorithm reduces to one or the other.

## Notes

- [`notes/01_graph_basics.md`](notes/01_graph_basics.md) — representations (adjacency list vs matrix), terminology (DAG, density, connectedness), implicit graphs.
- [`notes/02_bfs_dfs.md`](notes/02_bfs_dfs.md) — DFS / BFS fundamentals; the BFS-first-reach-is-shortest proof; three-color cycle detection.
- [`notes/03_topo_sort.md`](notes/03_topo_sort.md) — Kahn's + DFS post-order reverse. Owns master derivation #13.
- [`notes/04_shortest_paths.md`](notes/04_shortest_paths.md) — BFS / Dijkstra / Bellman-Ford / Floyd-Warshall. Owns master derivation #12.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Number Of Islands](problems/01_num_islands/) | DFS flood-fill on a grid | Implicit graph; mark visited at entry |
| 02 | [Clone Graph](problems/02_clone_graph/) | Memoized DFS / BFS | "Store before recurse" handles cycles |
| 03 | [Course Schedule](problems/03_course_schedule/) | Kahn's topological sort | Cycle detection comes free; check `processed == n` |
| 04 | [Word Ladder](problems/04_word_ladder/) | BFS on implicit graph | Pattern map for O(N × L²) neighbor lookup |
| 05 | [Network Delay Time](problems/05_network_delay/) | Dijkstra | Lazy deletion of stale heap entries; non-negative weights mandatory |

## How this module fits in

- **Heap dependency:** Dijkstra uses a min-heap exactly as in [`06_heaps/notes/01_heap_internals.md`](../06_heaps/notes/01_heap_internals.md). Lazy deletion is the standard pattern for the priority-queue-without-decrease-key idiom.
- **DP-on-DAG** in module 08 builds on master derivation #13 — once you have a topological order on a DAG, DP transitions can be evaluated in that order, removing the need for memoization.
- **The implicit-graph framing** from `01_graph_basics.md` and `04_word_ladder` is reused in module 09's backtracking problems and in many module-10 problems (e.g., word search II, where the implicit graph is the grid and the trie is the search constraint).
- The **DFS three-color invariant** from `02_bfs_dfs.md` underpins cycle detection in directed graphs, which appears in module 09's backtracking-with-pruning discussions.

If you're going to read just two notes from this module, read [`03_topo_sort.md`](notes/03_topo_sort.md) and [`04_shortest_paths.md`](notes/04_shortest_paths.md) — the master derivations they own are cited from many later problems.
