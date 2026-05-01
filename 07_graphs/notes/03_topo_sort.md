# Topological Sort

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #13 (topological sort correctness — Kahn's + DFS post-order reverse).

## What this concept is

Given a **DAG** (directed acyclic graph), a **topological order** is a linear ordering of vertices such that for every directed edge `u → v`, `u` appears *before* `v` in the order. Topological sort is the algorithm that produces such an order.

The classic application: scheduling tasks with prerequisites. If `u → v` means "task `u` must complete before task `v` can start," a topological order tells you a valid execution sequence. Build systems (Make, Bazel), package managers (npm, pip), university course-prerequisite graphs, and dataflow optimizations all use topological sort.

A DAG always admits at least one topological order. Cycles are the obstruction: a graph with a cycle has *no* topological order (the cyclic vertices can't all come before each other). Both standard algorithms — **Kahn's** and **DFS-based post-order reverse** — detect cycles for free as a byproduct of failing to produce a valid order.

This file owns master derivation #13 — the correctness proofs of both algorithms.

## First-principles construction

Two algorithms, both O(V + E).

### Kahn's algorithm (BFS-based)

A vertex with **in-degree 0** has no unmet prerequisites — it can be scheduled now. Take it; remove its outgoing edges; the in-degrees of its neighbors drop. Repeat until either all vertices are scheduled (success) or no zero-in-degree vertex remains (cycle).

```python
from collections import deque, defaultdict

def topo_sort(num_vertices, edges):
    indeg = [0] * num_vertices
    graph = defaultdict(list)
    for u, v in edges:
        graph[u].append(v)
        indeg[v] += 1

    q = deque(u for u in range(num_vertices) if indeg[u] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in graph[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)

    return order if len(order) == num_vertices else []   # empty = cycle exists
```

### DFS-based (post-order reverse)

Run DFS over all vertices; emit each vertex *after* all its descendants are processed (post-order). Reverse the list at the end. By the time you finish processing a vertex's recursion, every vertex *reachable from it* has already been emitted; reversing puts each vertex *before* everything it can reach.

```python
def topo_sort_dfs(num_vertices, edges):
    graph = defaultdict(list)
    for u, v in edges:
        graph[u].append(v)
    color = [0] * num_vertices                  # 0=white, 1=gray, 2=black
    order = []
    def visit(u):
        if color[u] == 1: raise Exception("cycle")  # back edge to gray ancestor
        if color[u] == 2: return
        color[u] = 1
        for v in graph[u]: visit(v)
        color[u] = 2
        order.append(u)
    for u in range(num_vertices):
        if color[u] == 0: visit(u)
    return order[::-1]
```

The three-color cycle detection (white → gray → black) makes this algorithm cycle-aware: a back edge to a gray vertex means we've reached an ancestor in the DFS tree, which is a cycle.

## The invariant

> **Kahn's:** at the top of every outer-loop iteration, `order` contains a valid topological prefix (every edge from a vertex in `order` to another goes to a later position in `order`, or hasn't been "scheduled" yet). The remaining graph (vertices not yet in `order`, plus their edges) is still a DAG.
>
> **DFS:** at the moment a vertex `u` is appended to `order` (post-order), every vertex *reachable from `u`* has already been appended. After reversing, every vertex appears *before* every vertex it can reach.

## Mechanics with a trace — Kahn's on a small DAG

Graph: `0 → 1, 0 → 2, 1 → 3, 2 → 3, 3 → 4`.

```mermaid
graph LR
    n0((0)):::source --> n1((1))
    n0 --> n2((2))
    n1 --> n3((3))
    n2 --> n3
    n3 --> n4((4))
    classDef source fill:#43a047,color:#fff,stroke:#1b5e20,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

Initial in-degrees: `[0: 0, 1: 1, 2: 1, 3: 2, 4: 1]`. Queue starts with `[0]` (the only zero-in-degree vertex).

| step | queue (front → back) | popped | append to `order` | in-degree updates | new zero-in-degree |
|---|---|---|---|---|---|
| 0 | [0] | 0 | order=[0] | indeg[1]=0, indeg[2]=0 | 1, 2 |
| 1 | [1, 2] | 1 | order=[0, 1] | indeg[3]=1 | — |
| 2 | [2] | 2 | order=[0, 1, 2] | indeg[3]=0 | 3 |
| 3 | [3] | 3 | order=[0, 1, 2, 3] | indeg[4]=0 | 4 |
| 4 | [4] | 4 | order=[0, 1, 2, 3, 4] | — | — |

`len(order) = 5 = num_vertices` → success. Return `[0, 1, 2, 3, 4]`.

(Other valid orders exist — `[0, 2, 1, 3, 4]`, etc. The algorithm produces *one* of them, depending on tie-breaking.)

## Why correct — master derivation #13 { #why-correct--master-derivation-13 }

### Kahn's correctness { #kahns-correctness }

**Claim:** Kahn's produces a valid topological order, and `len(order) < num_vertices` iff the graph has a cycle.

**Lemma (zero-in-degree exists in every non-empty DAG).** Suppose a DAG has a non-empty vertex set. Pick any vertex `v`. If `v`'s in-degree is 0, done. Otherwise, follow an incoming edge to some predecessor; repeat. This walk cannot revisit any vertex (the graph is acyclic) and cannot continue forever (vertex set is finite). It must terminate at a vertex with no predecessors — a zero-in-degree vertex. □

**Correctness of Kahn's.** By induction on the vertex set's size:
- *Base:* empty DAG → `order` is empty; valid topological order.
- *Step:* the lemma guarantees a zero-in-degree vertex `u` exists. Append `u` to `order`. Remove `u` from the graph (decrement neighbors' in-degrees). The resulting graph is still a DAG (smaller, but still acyclic — removing a vertex preserves acyclicity). By induction, the algorithm produces a valid topological order on the smaller graph. Prepending `u` to that order is also valid (no edge goes from a later vertex *into* `u`, since we only removed edges *out of* `u`). The concatenation is a valid topological order of the original.

**Cycle detection.** If a cycle exists, every vertex in the cycle has in-degree ≥ 1 (each receives an edge from the previous cycle vertex). None of them is ever zero-in-degree. They never enter the queue; never get appended to `order`. Therefore `len(order) < num_vertices`. The algorithm signals "cycle" by checking length.

### DFS post-order reverse correctness

**Claim:** Reversing a DFS post-order produces a valid topological order.

**Proof.** Consider any directed edge `u → v` in the DAG. We need to show `u` appears *before* `v` in the reversed post-order — equivalently, `u`'s post-order index is *greater* than `v`'s.

Two cases on the DFS exploration:
- **Case A: `u` is reached before `v` in the DFS.** Then DFS explores `u`, sees the edge `u → v`, and either:
  - Recurses into `v` (if `v` is white). The recursion finishes `v` first (`v` becomes black with some post-order index), then returns to `u` and finishes `u` (later post-order index). So `post(u) > post(v)`. ✓
  - Skips `v` (because `v` is already gray or black). If `v` is gray, that's a back edge — but the DAG has no cycles, so no back edges. Contradiction. If `v` is black, `v`'s post-order is already < `u`'s pending post-order. ✓
- **Case B: `v` is reached before `u` in the DFS.** Then `v`'s entire subtree is fully processed (including any descendants reachable from `v`) before `u` is touched. `v`'s post-order index is less than `u`'s. ✓

In all cases, `post(u) > post(v)` — i.e., `u` appears *later* in the post-order. After reversing, `u` appears *earlier* — a valid topological order. □

**Cycle detection in DFS.** If a back edge to a gray vertex is encountered, the DAG assumption fails. The three-color invariant catches this; raise an exception (or return an error code).

## Why fast — O(V + E)

Both algorithms are O(V + E). Each vertex is enqueued/visited at most once; each edge is traversed at most once (Kahn's: when decrementing the neighbor's in-degree; DFS: when exploring outgoing edges).

Building the adjacency list and computing in-degrees are O(V + E) one-time costs.

## Variations

**Lexicographically smallest topological order.** Replace Kahn's queue with a *min-heap* (priority queue keyed by vertex ID). Time becomes O((V + E) log V). Produces the unique lex-smallest order.

**Topological order in a graph with multiple connected components.** Both algorithms handle this naturally — Kahn's starts with all in-degree-0 vertices (across components); DFS starts a new visit at each unvisited vertex.

**Detecting *which* vertices are in a cycle.** Kahn's tells you the cycle exists but not which vertices. To find the cycle, run DFS-based cycle detection (three colors); the gray-on-back-edge vertex is part of a cycle. Walk the DFS stack to find the entire cycle.

**Counting topological orders.** A DAG can have many valid topological orders; counting them is `#P`-hard in general (a hard counting problem).

## Recognition triggers

- "Tasks with prerequisites" / "compile order" / "course schedule" → topological sort.
- "Detect cycle in directed graph" → DFS three-color or Kahn's.
- "Order of execution" / "dependency resolution" → topological sort.
- "Build system / package manager / Makefile" → topological sort under the hood.

## Pitfalls

**Forgetting the cycle check.**
*Why:* if the input might have cycles, the algorithm must detect that and signal failure. Returning an incomplete order pretends success. *What to do:* always check `len(order) == num_vertices` (Kahn's) or use three-color DFS.

**Initializing Kahn's queue with the wrong starting set.**
*Why:* every zero-in-degree vertex is a valid starting point — *all of them*, not just one. *What to do:* `q = deque(u for u in range(n) if indeg[u] == 0)` initializes correctly.

**Choosing arbitrary starting points in DFS.**
*Why:* DFS from a single source might not visit every vertex if the graph has multiple connected components or sources. *What to do:* outer loop over all vertices: `for u in range(n): if color[u] == 0: visit(u)`.

**Decrementing in-degree of an already-zero vertex.**
*Why:* implies the same edge is being processed twice. *What to do:* edge representation is the issue; ensure no duplicates.

## Real-world

**Build systems** (Make, Bazel, Ninja, Buck) topologically sort the build-action DAG: each target depends on the targets producing its inputs. Build order = topological order. Cycles in dependencies are reported as errors.

**npm / pip / cargo** install packages in topological order: a package's dependencies are installed first. Dependency cycles are flagged (npm warns; pip historically allowed them with subtle behavior).

**Spreadsheet recalculation engines** (Excel, Google Sheets) topologically sort cell dependencies: when a cell changes, all transitively-dependent cells are recomputed in topological order, ensuring each is recomputed *after* its inputs.

**Compiler instruction scheduling** uses topological sort over the dependency graph between instructions: an instruction can be issued after all instructions producing its operands are complete. Topological order = a valid issue order.

**Database migration tools** (Flyway, Alembic) apply migrations in dependency order. The migration file's "depends on" header forms a DAG; the tool topo-sorts and applies.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #13 — Kahn's correctness + DFS post-order reverse correctness — section "[Why correct](#why-correct--master-derivation-13)" above.

**Sister notes:** [`01_graph_basics.md`](01_graph_basics.md), [`02_bfs_dfs.md`](02_bfs_dfs.md), [`04_shortest_paths.md`](04_shortest_paths.md).

**Master derivations consumed:** none directly; uses the BFS-correctness style of arguments from [`02_bfs_dfs.md`](02_bfs_dfs.md).

**Problems applying these ideas:** [`03_course_schedule`](../problems/03_course_schedule/) (the canonical Kahn's example).
