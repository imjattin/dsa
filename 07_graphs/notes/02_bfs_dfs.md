# BFS And DFS — The Two Fundamental Traversals

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

You're navigating a maze. Where's the shortest path from start to exit, counted in steps? **BFS** (breadth-first search) expands outward from the start, one layer at a time. The first time it reaches the exit, that distance is the shortest possible — because BFS has examined every shorter distance before reaching this one.

You're exploring a cave system. Where's the deepest point? **DFS** (depth-first search) goes as far as possible along one branch before backtracking. It's not optimal for shortest paths, but it's perfect for "explore everything" questions — connected components, cycle detection, topological sort, anything where you want to fully descend before moving on.

The two algorithms share the same skeleton (visit a vertex, mark it, push its neighbors onto a worklist, repeat). The only difference is what kind of worklist you use: a **stack** for DFS (last-in-first-out, so you keep going deep), a **queue** for BFS (first-in-first-out, so you sweep wide before going deeper).

The skill is recognizing which one to grab:

- **BFS** — shortest distance in an unweighted graph; level-by-level processing; "minimum number of steps."
- **DFS** — connected components; cycle detection; topological sort; tree-shaped recursion; "find any path."

## First-principles construction

The traversal skeleton — visit, mark, recurse or iterate — is identical for both. The only structural difference is the worklist:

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
        u = stack.pop()                       # LIFO — last pushed comes off first
        if u in visited: continue
        visited.add(u)
        for v in graph[u]:
            if v not in visited:
                stack.append(v)

# BFS
from collections import deque
def bfs(graph, start):
    visited = {start}                          # mark at enqueue, not dequeue
    q = deque([start])
    while q:
        u = q.popleft()                       # FIFO — first enqueued comes off first
        for v in graph[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)
```

Both are O(V + E) time and O(V) space — explanation in "Why fast" below.

## The invariant

> **DFS:** when `visit(u)` is called, `u` has been marked and is sitting on the call stack. The call returns only when every vertex reachable from `u` (through still-white neighbors) has also been visited.
>
> **BFS:** the queue holds vertices at distances `[d, d+1]` from the source for some current "frontier" distance `d`. After you process the entire layer at distance `d`, the queue holds only distance `d+1` vertices.

The BFS layer invariant is what gives you "first reach = shortest path" in unweighted graphs.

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

**BFS shortest-path correctness.** When BFS first dequeues vertex `v`, claim: `v`'s distance from the source is exactly the BFS layer in which `v` appears.

*Proof.* By induction on the layer:

- *Base:* the source sits at layer 0, distance 0. True by definition.
- *Step:* assume every vertex at layers `0, …, k − 1` has its correct shortest distance. A vertex `v` enqueued at layer `k` got there because some `u` at layer `k − 1` had `v` as a neighbor. So there's a path of length `k` from source to `v`. Could `v` have a shorter path? A shorter path would need at most `k − 1` edges, going through some `u'` at layer at most `k − 2`. But when `u'` was being processed (at an earlier layer), its scan over neighbors would have enqueued `v` then — and `v` would be already-visited by the time we got to layer `k`. Contradiction. So `v`'s shortest distance is exactly `k`.

The "mark visited at enqueue time" rule is what makes this argument hold. If you mark at dequeue instead, the same vertex can be enqueued multiple times before it's dequeued, breaking the layer correspondence.

**DFS correctness.** DFS visits every vertex reachable from the start. By structural induction on the DFS tree: each `visit(u)` recursively visits every still-white neighbor; eventually all reachable vertices are marked. Cycles don't cause infinite loops because the visited check stops you at any vertex you've already seen.

For *cycle detection in directed graphs*, DFS uses a **three-color invariant**. Imagine each node has a color:

- **White** — not yet visited.
- **Gray** — currently being explored (sitting on the recursion stack).
- **Black** — fully explored, won't be visited again.

A cycle exists if and only if you ever encounter a gray node — that means you've come back to a node you're still in the middle of exploring. (A back edge to a black node is fine; that's just a cross edge in some other DFS branch.) See [`03_topo_sort.md`](03_topo_sort.md) for the full algorithm.

## Why fast — O(V + E)

Each vertex is pushed/enqueued at most once (the visited check prevents duplicates) and dequeued/popped at most once. For each vertex, the inner `for v in graph[u]` runs `degree(u)` times. Sum over all vertices: total work = O(V + Σ degree(v)) = O(V + 2E) for undirected (each undirected edge contributes 2 to the degree sum) or O(V + E) for directed. Either way: O(V + E).

## Variations

**Multi-source BFS.** Instead of one source, enqueue *all* sources at once; the BFS distance from a vertex to its nearest source is computed in a single pass. Used when you ask "shortest distance from any of K starting points."

```python
q = deque(starts)                              # all sources at once
visited = set(starts)
# ... rest is standard BFS
```

**0-1 BFS.** When edges have weights of 0 or 1, push 0-weight neighbors to the *front* of a deque, 1-weight neighbors to the *back*. The deque keeps "vertices in non-decreasing distance order" without needing a heap. Total time stays O(V + E) — beating Dijkstra's O((V + E) log V) for this special case.

**DFS-based cycle detection** uses three colors (white / gray / black). See [`03_topo_sort.md`](03_topo_sort.md).

**Iterative deepening DFS.** Run DFS with an increasing depth limit `d = 1, 2, 3, …` until you find the goal. You get DFS's small memory footprint (O(d)) plus BFS's optimality (you find the shallowest goal). Used in game-tree search.

**Bidirectional BFS.** Run BFS from both source and goal at the same time; stop when the two frontiers touch. Halves the search depth — for a graph with branching factor `b` at depth `d`, naive BFS visits roughly `b^d` vertices, bidirectional visits roughly `2 × b^(d/2)`. Big speedup. Used in Word Ladder optimizations.

## Recognition triggers

- **BFS:** "shortest path in *unweighted* graph," "minimum number of steps / moves / mutations," "level-by-level process," "any → goal in fewest hops."
- **DFS:** "connected components," "find any path," "cycle detection," "topological sort," "tree-shaped recursion fits."
- **Both work, but pick:** BFS for shortest-path; DFS for everything else.
- **Specific BFS variants:** "0-1 weights" → 0-1 BFS; "many sources" → multi-source BFS; "huge state space, you want to meet in the middle" → bidirectional.

## Pitfalls

**Marking visited at dequeue time in BFS.**
*Why:* the same vertex can land in the queue many times before its first dequeue; if you mark at dequeue, you waste work and risk breaking the layer correspondence. *What to do:* mark at enqueue time. Always.

**DFS recursion-stack overflow on deep graphs.**
*Why:* Python's default recursion limit is 1000. A 10⁶-deep DFS overflows long before that. *What to do:* iterative DFS with an explicit stack, or `sys.setrecursionlimit(10**6)` (still bounded by your OS thread stack size).

**Forgetting the visited check.**
*Why:* without it, traversal loops forever in cyclic graphs, or revisits the same subtree exponentially in DAGs with diamond shapes. *What to do:* always `if u in visited: continue` (DFS) or `if v in visited: skip` (BFS).

**Using BFS for shortest path on a *weighted* graph.**
*Why:* BFS assumes every edge counts as 1. With non-unit weights, BFS gives "fewest edges" but not "smallest weight sum." *What to do:* Dijkstra (non-negative weights) or Bellman-Ford (any weights).

**Marking visited *before* checking if you've found the goal.**
*Why:* if the start equals the goal, marking-then-checking still works; the order matters only if your goal check is expensive and you want to short-circuit. *What to do:* either order works — pick whichever reads cleanly.

## Real-world

**Web crawlers** are BFS over the web graph. Enqueue URLs to visit, dequeue, fetch, parse, enqueue newly-found URLs. The crawl frontier *is* the queue.

**Network broadcast** algorithms work in waves: a router floods to its immediate neighbors; those flood to *their* neighbors. Each wave is one BFS layer.

**Filesystem walks** (Linux `find`, Java `Files.walk`) default to DFS — each directory is fully descended into before its siblings. `find -depth` is post-order DFS.

**Compiler dataflow analysis** uses both DFS (for traversing the control-flow graph in topological order) and BFS (for fixed-point computations that propagate by layer).

**Game-tree search** (chess, Go) uses iterative-deepening DFS — find the best move at depth `d`, increment `d`, repeat — combining DFS's memory frugality with BFS's optimality.

## Cross-references

**Master derivations consumed:**

- [Loop invariant](../../STYLE.md#glossary-of-recurring-proof-techniques) — the BFS layer-invariant proof above.
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — DFS correctness.

**Sister notes:** [`01_graph_basics.md`](01_graph_basics.md), [`03_topo_sort.md`](03_topo_sort.md), [`04_shortest_paths.md`](04_shortest_paths.md).

**Problems applying these ideas:** [`01_num_islands`](../problems/01_num_islands/) (DFS or BFS), [`02_clone_graph`](../problems/02_clone_graph/) (DFS or BFS), [`03_course_schedule`](../problems/03_course_schedule/) (BFS / Kahn's), [`04_word_ladder`](../problems/04_word_ladder/) (BFS).
