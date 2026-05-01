# BFS And DFS — The Two Fundamental Traversals

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Almost every graph algorithm is built on one of two traversal strategies: **DFS** (depth-first search) and **BFS** (breadth-first search). They share the same skeleton (visit neighbors of a popped vertex, mark visited, repeat) but differ in the data structure that holds *to-be-visited* vertices: a **stack** for DFS (LIFO; goes deep first) or a **queue** for BFS (FIFO; goes wide first).

Each shines for a different family of problems. The skill is recognizing which to reach for:

- **BFS** — shortest distance in an unweighted graph; level-by-level processing; "minimum number of steps."
- **DFS** — connected components; cycle detection; topological sort; tree-shaped recursion; "find any path."

## First-principles construction

The traversal skeleton — visit, mark, recurse/iterate — is identical for both. The only structural difference is the worklist:

```python
# DFS recursive
def dfs(graph, start):
    visited = set()
    def visit(u):
        if u in visited: return
        visited.add(u)
        for v in graph[u]:
            visit(v)
    visit(start)

# DFS iterative (explicit stack)
def dfs_iter(graph, start):
    visited = set()
    stack = [start]
    while stack:
        u = stack.pop()                       # LIFO
        if u in visited: continue
        visited.add(u)
        for v in graph[u]:
            if v not in visited:
                stack.append(v)

# BFS
from collections import deque
def bfs(graph, start):
    visited = {start}                          # mark at enqueue, not dequeue!
    q = deque([start])
    while q:
        u = q.popleft()                       # FIFO
        for v in graph[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)
```

Both are O(V + E) time, O(V) space.

## The invariant

> **DFS:** at the time `visit(u)` is called, `u` has been pushed onto the stack (or call stack) and marked as visited. The visit unwinds when `u`'s subtree (in the DFS tree) is fully explored.
>
> **BFS:** the queue contains all vertices at distances `[d, d+1]` from the source for some current "frontier" distance `d`. After processing the entire layer at distance `d`, the queue holds only distance `d+1` vertices.

The BFS layer invariant is what gives "first reach = shortest path" in unweighted graphs.

## Mechanics with a trace

For the graph `A → B, A → C, B → D, C → D, D → E`:

**DFS from A:**
```
Stack: [A]
Visit A → mark; push neighbors B, C → Stack: [B, C]
Visit C (LIFO from top); push D → Stack: [B, D]
Visit D; push E → Stack: [B, E]
Visit E; no neighbors → Stack: [B]
Visit B; D already visited → Stack: []
Order: A, C, D, E, B
```

DFS visits *deep* first.

**BFS from A:**
```
Queue: [A]
Visit A → mark; enqueue B, C → Queue: [B, C]
Visit B (FIFO from front); enqueue D → Queue: [C, D]
Visit C; D already enqueued → Queue: [D]
Visit D; enqueue E → Queue: [E]
Visit E → Queue: []
Order: A, B, C, D, E
```

BFS visits *level by level* — A at distance 0, B and C at distance 1, D at distance 2, E at distance 3.

## Why each is correct

**BFS shortest-path correctness.** When BFS first dequeues vertex `v`, `v`'s distance from the source is the BFS layer in which `v` appears. **Claim:** this is `v`'s true shortest-path distance.

*Proof.* By induction on layer:
- *Base:* the source is at layer 0 (distance 0). True.
- *Step:* assume all vertices at layers `0, …, k − 1` have correct distances. A vertex `v` enqueued at layer `k` was discovered as a neighbor of some `u` at layer `k − 1` (by the BFS exploration order). Therefore `v` has a path of length `k` from the source. Could `v` have a shorter path? A shorter path would consist of `≤ k − 1` edges, going through some `u' ∈ V` at layer `≤ k − 2`. But then `u'`'s exploration would have enqueued `v` *before* layer `k`, and `v` would already be marked visited at layer `k`'s exploration — contradicting `v` being enqueued *at* layer `k`. Therefore `v`'s shortest distance is exactly `k`.

The "marked visited at enqueue time" rule is what makes this argument go through — if we marked at dequeue, the same vertex could be enqueued multiple times before it's dequeued, breaking the layer correspondence.

**DFS correctness.** DFS explores all vertices reachable from the start (assuming a connected graph). By structural induction on the DFS tree: each `visit(u)` recursively visits all neighbors that haven't been visited; eventually all reachable vertices are marked. Cycles are handled by the visited-check.

For *cycle detection in directed graphs*, DFS uses a **three-color invariant**:
- **White** — not yet visited.
- **Gray** — currently in the DFS stack (being processed).
- **Black** — fully processed (exit from `visit` complete).

A back edge to a gray vertex indicates a cycle (we've found an ancestor in the DFS tree, going against tree-edge direction). See [`03_topo_sort.md`](03_topo_sort.md).

## Why fast — O(V + E)

Each vertex is pushed/enqueued at most once (visited check prevents duplicates) and dequeued/popped at most once. For each vertex, the inner `for v in graph[u]` runs `degree(u)` times. Sum over all vertices: total work = O(V + Σ degree(v)) = O(V + 2E) (each undirected edge contributes 2 to the degree sum) = O(V + E).

## Variations

**Multi-source BFS.** Instead of one source, enqueue *all* sources initially; the BFS distance from a vertex to its nearest source is computed in one pass. Used in "shortest distance from any of K starting points."

```python
q = deque(starts)                              # all sources
visited = set(starts)
# ... rest is standard BFS
```

**0-1 BFS.** When edges have weights 0 or 1, push 0-weight neighbors to the *front* of a deque, 1-weight to the back. The deque maintains "vertices in non-decreasing distance order" without needing a heap. O(V + E) — same as BFS, beating Dijkstra's O((V + E) log V) for this special case.

**DFS-based cycle detection** uses three colors (white / gray / black). See above and [`03_topo_sort.md`](03_topo_sort.md).

**Iterative deepening DFS.** Run DFS with increasing depth limit `d = 1, 2, 3, …` until the goal is found. Combines DFS's memory efficiency (O(d)) with BFS's optimality. Used in game-tree search.

**Bidirectional BFS.** Run BFS from both source and goal simultaneously; stop when they meet. Halves the search depth — for a graph with branching factor `b` at depth `d`, naive BFS visits `b^d`, bidirectional visits `2 × b^(d/2)`. Substantial speedup. Used in Word Ladder optimizations.

## Recognition triggers

- **BFS:** "shortest path in *unweighted* graph," "minimum number of steps / moves / mutations," "level-by-level process," "any → goal in fewest hops."
- **DFS:** "connected components," "find any path," "cycle detection," "topological sort," "tree-shaped recursion fits."
- **Both work, but pick:** BFS for shortest-path; DFS for everything else.
- **Specific BFS variant:** "0-1 weights" → 0-1 BFS; "many sources" → multi-source BFS; "huge state space, want to meet in middle" → bidirectional.

## Pitfalls

**Marking visited at dequeue time in BFS.**
*Why:* the same vertex can be enqueued multiple times before being dequeued; if marked at dequeue, the algorithm enqueues duplicates wastefully (and may break the layer correspondence). *What to do:* mark at enqueue time. Always.

**DFS recursion-stack overflow on deep graphs.**
*Why:* Python's default recursion limit is 1000. A 10⁶-deep DFS overflows. *What to do:* iterative DFS with explicit stack, or `sys.setrecursionlimit(10**6)` (still bounded by OS thread stack size).

**Forgetting to handle the visited check.**
*Why:* without it, traversal loops forever in cyclic graphs, or revisits the same subtree exponentially. *What to do:* always `if u in visited: continue` (DFS) or `if v in visited: skip` (BFS).

**Using BFS for shortest path on a *weighted* graph.**
*Why:* BFS assumes unit edge weights. With non-unit weights, BFS gives "fewest edges" but not "shortest weight-sum." *What to do:* Dijkstra (non-negative weights) or Bellman-Ford (any weights).

**Marking visited *before* checking if the goal is found.**
*Why:* if the goal is the start, marking-then-checking still works; the order matters only if your "goal check" is expensive and you'd want to short-circuit. *What to do:* either order works; pick the one that reads cleanly.

## Real-world

**Web crawlers** are BFS over the web graph: enqueue URLs to visit, dequeue, fetch, parse, enqueue newly-found URLs. The crawl frontier is a queue.

**Network broadcast** algorithms work in waves: a router floods to immediate neighbors; those flood to *their* neighbors. Each wave is a BFS layer.

**Filesystem walks** (Linux `find`, Java `Files.walk`) default to DFS — each directory is recursively descended into before its siblings. `find -depth` is post-order DFS.

**Compiler dataflow analysis** uses both DFS (for traversing the control-flow graph in topological order) and BFS (for fixed-point computations that propagate by layer).

**Game-tree search** (chess, Go) uses iterative-deepening DFS — find the best move at depth `d`, increment `d`, repeat — combining DFS's memory frugality with BFS's optimality.

## Cross-references

**Master derivations consumed:**
- [Loop invariant](../../STYLE.md#glossary-of-recurring-proof-techniques) — the BFS layer-invariant proof above.
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — DFS correctness.

**Sister notes:** [`01_graph_basics.md`](01_graph_basics.md), [`03_topo_sort.md`](03_topo_sort.md), [`04_shortest_paths.md`](04_shortest_paths.md).

**Problems applying these ideas:** [`01_num_islands`](../problems/01_num_islands/) (DFS or BFS), [`02_clone_graph`](../problems/02_clone_graph/) (DFS or BFS), [`03_course_schedule`](../problems/03_course_schedule/) (BFS / Kahn's), [`04_word_ladder`](../problems/04_word_ladder/) (BFS).
