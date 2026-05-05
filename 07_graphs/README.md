# 07 — Graphs

Graphs are the most general data structure — almost every system you've used is a graph. Once you can see the graph in a problem (which is the hardest part), BFS and DFS solve a huge fraction of what looks unsolvable.

Web pages and links, cities and roads, classes and inheritance, packages and dependencies, processes and pipes, neurons and synapses — all graphs. Trees are graphs that don't loop back; linked lists are graphs with a branching factor of one. Once you internalize that, the trick becomes recognizing the graph hiding inside a problem ("the cells of this grid are nodes, neighbors are edges"). Once you've named it as a graph, the algorithm choice is usually obvious: BFS for shortest unweighted paths, DFS for "explore everything," topological sort for "what order can I do these in," Dijkstra for shortest weighted paths.

## Notes — read in this order

1. [`notes/01_graph_basics.md`](notes/01_graph_basics.md) — adjacency lists vs matrices, what "DAG" and "density" actually mean, and the trick of recognizing implicit graphs (grids, word-ladder, state machines).
2. [`notes/02_bfs_dfs.md`](notes/02_bfs_dfs.md) — the two fundamental traversals. Why BFS gives you shortest paths in unweighted graphs, and the three-color trick for cycle detection.
3. [`notes/03_topo_sort.md`](notes/03_topo_sort.md) — Kahn's algorithm and DFS post-order reverse. Cycle detection comes free with both.
4. [`notes/04_shortest_paths.md`](notes/04_shortest_paths.md) — BFS, Dijkstra, Bellman-Ford, Floyd-Warshall. Includes the proof of why Dijkstra needs non-negative weights, and the explicit failure mode when it doesn't get them.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Number Of Islands](problems/01_num_islands/) | DFS flood-fill on a grid. Marking visited *at entry* — the bug nobody makes twice. |
| 02 | [Clone Graph](problems/02_clone_graph/) | "Store before recurse." The pattern that handles cycles in recursive graph traversal. |
| 03 | [Course Schedule](problems/03_course_schedule/) | Kahn's topological sort. If `processed != n`, there's a cycle — for free. |
| 04 | [Word Ladder](problems/04_word_ladder/) | BFS on an implicit graph, with a pattern map for O(N · L²) neighbor lookup. |
| 05 | [Network Delay Time](problems/05_network_delay/) | Dijkstra with lazy deletion — the standard idiom when your priority queue can't decrease-key. |

## Where this fits

Dijkstra's heap is the same heap you built in module 06 — `(distance, vertex)` pairs, lazy deletion of stale entries. Topological sort underwrites DP-on-DAG in module 08; once you have an order, transitions can be evaluated without memoization. The implicit-graph framing reappears in module 09's backtracking problems and in module 10's Word Search II. And the DFS three-color invariant is the foundation of cycle detection in directed graphs everywhere.

If you read just two notes, read topological sort and shortest paths — they're cited from many later problems.
