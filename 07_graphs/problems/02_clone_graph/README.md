# Clone Graph

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a reference to a node in a connected undirected graph, return a **deep copy** (clone) of the graph: a new set of nodes with the same values and the same adjacency structure, sharing no nodes with the original.

**Example:** the graph
```
1 — 2
|   |
4 — 3
```
should be cloned to a structurally-identical but distinct graph.

## Naive baseline

DFS, allocating a new node per visit and copying neighbors recursively. The naive issue: when a recursion encounters a *cycle* (e.g., when cloning node 1 we recurse into 2, then 3, then 4, then *back to 1*), naively allocating yet another copy of 1 starts an infinite recursion *and* breaks the structural correspondence (the new graph would have multiple "node 1"s).

The fix is to **memoize**: a hash map from original-node → cloned-node. Before recursing into a neighbor, check if it's already cloned. **The memoization is the entire algorithm.**

## The real idea

DFS (or BFS) over the graph, maintaining a hash map `cloned[original_node] = clone`. For each original node:
1. If already cloned (in the map), return its clone.
2. Otherwise, allocate a new clone with the original's value, store it in the map *before recursing* (so cycles terminate), then recursively clone neighbors and link.

The "store before recurse" order is the cycle-handling trick — same shape as the LCA recursion's "if found, return immediately" early return.

## Algorithm — DFS

```python
def clone_graph(node):
    if not node: return None
    cloned = {}                                    # original → clone
    def dfs(orig):
        if orig in cloned: return cloned[orig]
        copy = Node(orig.val)
        cloned[orig] = copy                        # store BEFORE recursing
        for neighbor in orig.neighbors:
            copy.neighbors.append(dfs(neighbor))
        return copy
    return dfs(node)
```

BFS variant works equally well and avoids the recursion stack:

```python
from collections import deque
def clone_graph_bfs(node):
    if not node: return None
    cloned = {node: Node(node.val)}
    q = deque([node])
    while q:
        u = q.popleft()
        for v in u.neighbors:
            if v not in cloned:
                cloned[v] = Node(v.val)
                q.append(v)
            cloned[u].neighbors.append(cloned[v])
    return cloned[node]
```

## Execution trace — the example graph (`1 — 2 — 3 — 4 — 1`)

DFS from node 1 (call it `n1`):

| step | call | cloned map (after) | neighbor recursion |
|---|---|---|---|
| 1 | dfs(n1) | {n1: c1} | recurse on n1's neighbors: n2, n4 |
| 2 | dfs(n2) | {n1: c1, n2: c2} | recurse on n2's neighbors: n1, n3 |
| 3 | dfs(n1) | (already cloned) | return c1 immediately |
| 4 | (back to dfs(n2)) | dfs(n3) | {n1: c1, n2: c2, n3: c3} |
| 5 | dfs(n3) | (in map) | recurse on n3's neighbors: n2, n4 |
| 6 | dfs(n2) | (already) → return c2 | — |
| 7 | dfs(n4) | {n1: c1, n2: c2, n3: c3, n4: c4} | recurse on n4: n1, n3 |
| 8 | dfs(n1), dfs(n3) | both already cloned | return c1, c3 |
| 9 | (unwinds) | — | c4.neighbors = [c1, c3]; c3.neighbors = [c2, c4]; c2.neighbors = [c1, c3]; c1.neighbors = [c2, c4] |

Result: a graph isomorphic to the original, with completely separate nodes.

## Invariant

> **At every moment during the traversal: `cloned[u]` exists for `u` *iff* `u` has been visited (or is currently being processed). The clones reflect the *partial* graph traversed so far — every cloned node's `.neighbors` field will eventually be filled to mirror the original's, but may be empty during recursion.**

The "store before recurse" order is what makes this invariant hold across the cycle-revisit case.

## Why it works

**Establishment.** `cloned = {}`; before the first call, no nodes visited.

**Preservation in `dfs(orig)`:**
1. If `orig` is in `cloned`, return its clone — no recursion, no work, just return the existing clone. Cycle handled.
2. Otherwise, allocate `copy = Node(orig.val)` and store `cloned[orig] = copy`. The "store before recurse" is the load-bearing step: any future recursion into `orig` (e.g., via a cycle) sees `orig in cloned` and short-circuits.
3. Recursively clone each neighbor and append to `copy.neighbors`. By structural induction, each neighbor's clone is correctly built (and its `.neighbors` will be filled by the same recursive process).

**Why "store before recurse" is essential.** If we stored *after* the recursive calls, the cycle case `dfs(n1) → dfs(n2) → dfs(n1)` would never terminate — `n1` isn't in the map yet when we re-enter, so we'd allocate again, recurse again, etc. With store-before-recurse, the second `dfs(n1)` short-circuits.

**Consequence.** After the top-level call returns, every node reachable from the input has a clone, and every clone's neighbors point to clones (not originals). The cloned graph is structurally identical but disjoint from the original.

**Termination.** Each original node is processed at most once (map entry prevents revisit). The recursion depth is bounded by the graph's diameter.

## Complexity

**Time: O(V + E).** Each node is visited once; each edge is traversed once.

**Space: O(V).** Hash map + recursion stack (or BFS queue).

## Library calls used

- **Python `dict`** — open-addressing hash table with random seed; O(1) avg get/set ([why](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)).
- **C++ `std::unordered_map<Node*, Node*>`** — chained hash table; O(1) avg.
- **JavaScript `Map`** — engine-defined hash; O(1) avg. Important: use `Map` not `Object` because the keys are object references, not strings — `Object` would coerce.

## Recognition signals

- "Deep copy of a graph / tree with cycles" → memoized DFS or BFS.
- "Clone X with shared structure" → memoization keyed by original.
- More general: any graph operation that needs "have I processed this node?" → hash map.

## Pitfalls

**Storing the clone *after* recursing.**
*Why:* infinite recursion on cycles. *What to do:* always allocate-and-store before recursing into neighbors.

**Forgetting that the graph might be empty.**
*Why:* `dfs(None)` would attempt to access `None.val`. *What to do:* `if not node: return None` at the start.

**Returning the original node by accident.**
*Why:* if `cloned[node] = node` (instead of `cloned[node] = copy`), the "clone" is the original — no actual cloning. *What to do:* always allocate a *new* `Node(orig.val)`.

**Comparing clones by value, not identity.**
*Why:* if the original graph has two nodes with the same value, they should produce *two distinct clones*. The map keys must be original-node *references*, not values. *What to do:* the map's key is `Node` (or `Node*`), comparing by identity. Most languages do this naturally; Python's `dict` uses `__hash__` and `__eq__` of `Node` — by default, identity-based.

## Real-world

**Database query plan cloning** for parallel evaluation: each worker clones the plan (which is a DAG of operators) so it can mutate execution state without affecting siblings. Deep copy with shared structure is the canonical algorithm.

**Compiler IR transformations** clone the control-flow graph for speculative optimizations (try a transform; if it doesn't help, revert by discarding the clone). The clone-with-cycles algorithm is exactly this.

**Game-state forking** (e.g., for AI lookahead) clones the world-state graph for hypothetical exploration. Same algorithm with game-objects as nodes.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
