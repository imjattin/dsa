# Topological Sort

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #13 (topological sort correctness — Kahn's + DFS post-order reverse).

## What this concept is

You have a list of tasks where some tasks must be completed before others — "install database before starting the server," "compile the library before linking the application," "take Algorithms before Operating Systems." You want to find an ordering that respects all dependencies. **Topological sort** is the algorithm that produces one.

Formally: given a **DAG** (directed acyclic graph), a **topological order** is a linear ordering of vertices such that for every directed edge `u → v`, `u` appears *before* `v`. Build systems (Make, Bazel), package managers (npm, pip), spreadsheet recalculation engines, and dataflow optimizers all run topological sort under the hood.

A DAG always admits at least one topological order. Cycles are the only obstruction: a graph with a cycle has *no* valid order — the cyclic vertices can't all come before each other. Both standard algorithms — **Kahn's** (BFS-flavored) and **DFS post-order reverse** — detect cycles for free as a side effect of failing to produce a complete order.

This file owns master derivation #13 — the correctness proofs for both algorithms.

## First-principles construction

Two algorithms, both O(V + E).

### Kahn's algorithm (BFS-based)

The key observation: in any collection of tasks with no circular dependencies, there's always at least one task with no prerequisites. If there weren't, every task would depend on something, which means following the dependency chain backward would loop forever — but that's the definition of a circular dependency. So as long as there are no cycles, you can always find a next task.

A vertex with **in-degree 0** has no unmet prerequisites — schedule it now. Take it; remove its outgoing edges; the in-degrees of its neighbors drop by one. Repeat until either every vertex is scheduled (success) or no zero-in-degree vertex remains (cycle found).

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

Run DFS over every vertex; emit each vertex *after* all its descendants are processed (post-order). Reverse the list at the end. By the time you finish processing a vertex's recursion, every vertex *reachable from it* has already been emitted; reversing puts each vertex *before* everything it can reach.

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

The three-color cycle detection (white → gray → black) makes this algorithm cycle-aware. White means "not yet visited," gray means "currently being explored — on the recursion stack right now," black means "fully explored, won't be revisited." A back edge to a gray vertex means you've reached a node you're still in the middle of — that's a cycle.

## The invariant

> **Kahn's:** at the top of every outer-loop iteration, `order` holds a valid topological prefix — every edge from a vertex in `order` either points to a later position in `order` or to a vertex that hasn't been scheduled yet. The remaining graph (unscheduled vertices plus their edges) is still a DAG.
>
> **DFS:** the moment vertex `u` is appended to `order` (post-order), every vertex *reachable from `u`* has already been appended. After you reverse, every vertex appears *before* every vertex it can reach.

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

Initial in-degrees: `[0: 0, 1: 1, 2: 1, 3: 2, 4: 1]`. Queue starts with `[0]` — the only vertex with no prerequisites.

| step | queue (front → back) | popped | append to `order` | in-degree updates | new zero-in-degree |
|---|---|---|---|---|---|
| 0 | [0] | 0 | order=[0] | indeg[1]=0, indeg[2]=0 | 1, 2 |
| 1 | [1, 2] | 1 | order=[0, 1] | indeg[3]=1 | — |
| 2 | [2] | 2 | order=[0, 1, 2] | indeg[3]=0 | 3 |
| 3 | [3] | 3 | order=[0, 1, 2, 3] | indeg[4]=0 | 4 |
| 4 | [4] | 4 | order=[0, 1, 2, 3, 4] | — | — |

`len(order) = 5 = num_vertices` → success. Return `[0, 1, 2, 3, 4]`.

(Other valid orders exist — `[0, 2, 1, 3, 4]`, for instance. The algorithm produces *one* of them, depending on tie-breaking inside the queue.)

## Why correct — master derivation #13 { #why-correct--master-derivation-13 }

### Kahn's correctness { #kahns-correctness }

**Claim:** Kahn's produces a valid topological order, and `len(order) < num_vertices` if and only if the graph has a cycle.

**Lemma (a zero-in-degree vertex exists in every non-empty DAG).** Take any vertex `v` in a non-empty DAG. If `v`'s in-degree is 0, you're done. Otherwise, follow an incoming edge to some predecessor; repeat. This walk can't revisit any vertex (the graph is acyclic) and can't continue forever (the vertex set is finite). So it must terminate at a vertex with no predecessors — a zero-in-degree vertex. □

**Correctness of Kahn's.** By induction on the size of the vertex set:

- *Base:* empty DAG → `order` is empty; trivially a valid topological order.
- *Step:* the lemma guarantees a zero-in-degree vertex `u` exists. Append `u` to `order`. Remove `u` from the graph (decrement its neighbors' in-degrees). The result is still a DAG (smaller, but removing a vertex preserves acyclicity). By induction, the algorithm produces a valid topological order on the smaller graph. Putting `u` in front of that order is also valid (no edge points *into* `u`, since you only removed edges going *out of* `u`). The concatenation is a valid topological order of the original.

**Cycle detection.** If a cycle exists, every vertex in the cycle has in-degree at least 1 (each receives an edge from the previous cycle vertex). None of them ever drops to zero in-degree. They never enter the queue, never make it into `order`. So `len(order) < num_vertices`, and the length check signals "cycle."

### DFS post-order reverse correctness

**Claim:** Reversing a DFS post-order produces a valid topological order.

**Proof.** Take any directed edge `u → v` in the DAG. You need to show `u` appears *before* `v` in the reversed post-order — equivalently, `u`'s post-order index is *greater* than `v`'s.

Two cases on the DFS exploration:

- **Case A: `u` is reached before `v` in the DFS.** Then DFS explores `u`, sees the edge `u → v`, and either:
  - Recurses into `v` (because `v` is white). The recursion finishes `v` first (`v` becomes black with some post-order index), then returns to `u` and finishes `u` (later post-order index). So `post(u) > post(v)`. ✓
  - Skips `v` (because `v` is already gray or black). If `v` is gray, that's a back edge — but the DAG has no cycles, so no back edges exist. Contradiction. If `v` is black, `v`'s post-order is already smaller than `u`'s pending post-order. ✓
- **Case B: `v` is reached before `u` in the DFS.** Then `v`'s entire subtree is fully processed (including any descendants reachable from `v`) before `u` is touched. `v`'s post-order index is smaller than `u`'s. ✓

In every case, `post(u) > post(v)` — i.e., `u` comes *later* in the post-order. After reversing, `u` comes *earlier* — a valid topological order. □

**Cycle detection in DFS.** Hitting a back edge to a gray vertex means the DAG assumption fails. The three-color invariant catches this; raise an exception or return an error code.

## Why fast — O(V + E)

Both algorithms are O(V + E). Each vertex is enqueued or visited at most once; each edge is processed at most once (Kahn's: when decrementing the neighbor's in-degree; DFS: when exploring outgoing edges).

Building the adjacency list and computing in-degrees are O(V + E) one-time costs.

## Variations

**Lexicographically smallest topological order.** Replace Kahn's queue with a *min-heap* keyed by vertex ID. Time becomes O((V + E) log V). Produces the unique lex-smallest order.

**Topological order on a graph with multiple connected components.** Both algorithms handle this for free — Kahn's starts with all in-degree-0 vertices (across components); DFS starts a new visit at each unvisited vertex via the outer loop.

**Detecting *which* vertices are in a cycle.** Kahn's tells you the cycle exists but not which vertices belong to it. To find the cycle, run DFS-based cycle detection; the vertex you hit while it was gray is part of a cycle, and walking the DFS stack gives you the entire cycle.

**Counting topological orders.** A DAG can have many valid orders; counting them is `#P`-hard in general (a hard counting problem — no known polynomial-time algorithm).

## Recognition triggers

- "Tasks with prerequisites" / "compile order" / "course schedule" → topological sort.
- "Detect cycle in directed graph" → DFS three-color or Kahn's.
- "Order of execution" / "dependency resolution" → topological sort.
- "Build system / package manager / Makefile" → topological sort under the hood.

## Pitfalls

**Forgetting the cycle check.**
*Why:* if the input might have cycles, the algorithm has to detect that and signal failure. Returning an incomplete order pretends success. *What to do:* always check `len(order) == num_vertices` (Kahn's) or use three-color DFS.

**Initializing Kahn's queue with the wrong starting set.**
*Why:* every zero-in-degree vertex is a valid starting point — *all of them*, not just one. *What to do:* `q = deque(u for u in range(n) if indeg[u] == 0)` initializes correctly.

**Picking arbitrary starting points in DFS.**
*Why:* DFS from a single source might not visit every vertex if the graph has multiple components or sources. *What to do:* outer loop over all vertices: `for u in range(n): if color[u] == 0: visit(u)`.

**Decrementing in-degree of an already-zero vertex.**
*Why:* it means the same edge is being processed twice. *What to do:* check your edge representation for duplicates.

## Real-world

**Build systems** (Make, Bazel, Ninja, Buck) topologically sort the build-action DAG. Each target depends on the targets producing its inputs. Build order = topological order. Cycles in dependencies are reported as errors.

**npm / pip / cargo** install packages in topological order — a package's dependencies are installed first. Dependency cycles get flagged (npm warns; pip historically allowed them with subtle behavior).

**Spreadsheet recalculation engines** (Excel, Google Sheets) topologically sort cell dependencies. When a cell changes, all transitively-dependent cells are recomputed in topological order, so each cell is recomputed *after* its inputs.

**Compiler instruction scheduling** uses topological sort over the dependency graph between instructions. An instruction can be issued only after all instructions producing its operands are complete. Topological order = a valid issue order.

**Database migration tools** (Flyway, Alembic) apply migrations in dependency order. The migration file's "depends on" header forms a DAG; the tool topo-sorts it and applies in order.

## Cross-references

**Master derivations:**

- **Owns:** Master derivation #13 — Kahn's correctness + DFS post-order reverse correctness — section "[Why correct](#why-correct--master-derivation-13)" above.

**Sister notes:** [`01_graph_basics.md`](01_graph_basics.md), [`02_bfs_dfs.md`](02_bfs_dfs.md), [`04_shortest_paths.md`](04_shortest_paths.md).

**Master derivations consumed:** none directly; uses the BFS-correctness style of arguments from [`02_bfs_dfs.md`](02_bfs_dfs.md).

**Problems applying these ideas:** [`03_course_schedule`](../problems/03_course_schedule/) (the canonical Kahn's example).
