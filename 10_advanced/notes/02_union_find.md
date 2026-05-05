# Union-Find (Disjoint Set Union)

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #15 (Union-Find α(n) bound — sketch via path compression + union by rank).

## What this concept is

Imagine tracking which employees belong to which team as company mergers happen. You need to answer "are these two people on the same team?" fast, and handle "these two teams just merged" fast. Union-Find solves exactly this. It's also called DSU (Disjoint Set Union).

It supports two operations on a partition of `n` elements:

- **`find(x)`** — return a representative of `x`'s group. Two elements are in the same group if and only if they share a representative.
- **`union(x, y)`** — merge `x`'s group with `y`'s group.

With two small optimizations (path compression and union by rank — both explained below in plain English), every operation costs essentially constant time. The exact bound is O(α(n)), where α is a function that grows so slowly that for any input you'll ever see, α(n) ≤ 4. Treat it as O(1) in practice.

This file owns master derivation #15 — a sketch of why α(n) is the right bound. The full proof is famously subtle (Tarjan, 1975).

## First-principles construction

Each group is represented as a tree of pointers. Every element points to a parent; the root of the tree is the group's representative. The root points to itself.

- `find(x)`: follow parent pointers up until you hit a self-loop. That's the root.
- `union(x, y)`: find both roots; if they differ, attach one root under the other. Now both groups share a single root.

Initially every element is alone, so `parent[i] = i` for all `i` — `n` trees, each with one node.

```python
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))                # each element initially its own group
        self.rank = [0] * n                         # upper bound on tree height

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])    # path compression (see below)
        return self.parent[x]

    def union(self, x, y):
        rx, ry = self.find(x), self.find(y)
        if rx == ry: return False                   # already in the same group
        if self.rank[rx] < self.rank[ry]:
            rx, ry = ry, rx                         # union by rank: smaller tree under larger
        self.parent[ry] = rx
        if self.rank[rx] == self.rank[ry]:
            self.rank[rx] += 1
        return True
```

## Path compression in plain English

When you call `find(x)` and walk all the way up to the root, on the way back you can flatten the path: point every node you passed through directly at the root. The next `find` on any of those nodes returns in one step.

The recursive `find` above does this implicitly: after the recursive call returns the root, it writes the root into `self.parent[x]` before returning.

## Union by rank in plain English

When merging two groups, you have to attach one root under the other. Which way? Always attach the *shorter* tree under the *taller* tree's root. This way the merged tree's height stays the same as the taller one (it grows by 1 only when both had equal height).

`rank` is an upper bound on a tree's height — initialized to 0 for singletons, and incremented only when you union two trees of equal rank. It isn't kept exact (path compression flattens trees but doesn't update rank), but it stays a valid upper bound, which is all the analysis needs.

## The invariants

> **Reachability.** For every element `x`, walking parent pointers reaches the root in finitely many steps. The root is its own parent.
>
> **After path compression in a `find`:** every node on the find-path now points directly to the root.
>
> **Union by rank:** every tree's actual height is at most `rank[root]`.

## Mechanics with a trace — `find` with path compression

Initial: `parent = [4, 0, 1, 2, 4]`. The pointers form a chain `3 → 2 → 1 → 0 → 4`:

```mermaid
graph TD
    n4[4]:::root --> n0[0]
    n0 --> n1[1]
    n1 --> n2[2]
    n2 --> n3[3]:::query
    classDef root fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef query fill:#ff9800,color:#fff,stroke:#e65100,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

Call `find(3)`:
- `parent[3] = 2` → recurse on 2.
  - `parent[2] = 1` → recurse on 1.
    - `parent[1] = 0` → recurse on 0.
      - `parent[0] = 4` → recurse on 4.
        - `parent[4] = 4` → return 4.
      - Set `parent[0] = 4`. Return 4.
    - Set `parent[1] = 4`. Return 4.
  - Set `parent[2] = 4`. Return 4.
- Set `parent[3] = 4`. Return 4.

After: `parent = [4, 4, 4, 4, 4]`. Every node now points directly at the root. The chain has collapsed into a star:

```mermaid
graph TD
    n4[4]:::root --> n0[0]
    n4 --> n1[1]
    n4 --> n2[2]
    n4 --> n3[3]:::query
    classDef root fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef query fill:#ff9800,color:#fff,stroke:#e65100,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

Future `find` calls on any of these nodes return in one step.

## Why correct

**`find`.** Walking parent pointers eventually reaches the root (which points to itself). Path compression rewrites parent pointers but only along the find-path — every rewritten pointer still points within the same tree, so the *group* doesn't change.

**`union`.** Attaching one root under another merges two trees into one; walking from any node now reaches the new shared root. Doing nothing when the roots are already equal is correct — they're already in the same group.

**Union by rank.** Without it, a chain of unions could create a tree of depth O(n) (every union extends the chain). With it, depth stays O(log n) even *without* path compression. With both optimizations, the amortized cost drops to O(α(n)).

**Termination.** Parent pointers form a forest (no cycles, by construction). Walking up the forest must hit a self-loop in finitely many steps.

## Why fast — master derivation #15 <a id="why-an-the-path-compression-potential-argument-sketch"></a>

**The claim.** Each `find` and `union` runs in **O(α(n))** amortized — effectively a small constant ≤ 4 for any input you'll ever see.

**Sketch.** Without optimizations, `find` is O(depth) = O(n) in the worst case. Path compression alone gives O(log n) amortized; union by rank alone gives O(log n) per op. Combining both drops the amortized cost to O(α(n)).

What is α(n)? It's the inverse Ackermann function. The Ackermann function grows so fast that A(4, 4) is far larger than the number of atoms in the observable universe. Its inverse correspondingly grows incredibly slowly: α(n) ≤ 4 for all `n` up to roughly 2^65536. For any practical input, treat it as constant.

The full proof (Tarjan, 1975) uses an accounting argument that assigns each node a "level" tied to its rank, and shows that path compression spends a budget proportional to those levels. The detail is genuinely subtle and out of scope for this curriculum — what matters operationally:

- For all practical `n`, α(n) ≤ 4.
- `find` and `union` are essentially O(1) in real wall time.
- The constant factor is small — Union-Find is fast, not just asymptotically cheap.

**Why both optimizations matter together.** Union by rank keeps trees shallow as you build them. Path compression flattens any path you actually visit. A shallow tree gets even flatter; a heavily-queried subtree degenerates into a star.

**Consumers.** Connected Components, Number of Islands (alternative approach), Kruskal's MST, online connectivity, equivalence classes.

## Variations

- **Iterative `find`** (no recursion overhead): walk to the root once, then make a second pass to point every node on the path at the root.
- **Path halving:** during the walk, set each node's parent to its grandparent. Same amortized bound, simpler code, single pass.
- **Union by size** (instead of rank): attach the smaller subtree under the larger. Same asymptotic bound.
- **Weighted Union-Find** (with relative weights between elements): supports "what's the weight ratio between x and y?" queries.
- **Persistent Union-Find:** supports rollback. Used in some constraint-propagation algorithms.

## Recognition triggers

- "Online connectivity" — "are A and B connected after these edges?" → Union-Find.
- "Connected components in a static graph" — DFS or Union-Find both work; Union-Find when the graph is built incrementally.
- "Kruskal's MST" — sort edges; for each, union the endpoints (skip if already connected). The "skip" check is `find(u) == find(v)`.
- "Equivalence classes" — partitioning under some equal-up-to-relation predicate.

## Pitfalls

**Skipping path compression.**
*Why:* the tree degenerates to depth O(n); ops slow to O(n).
*What to do:* always implement it. The single line `self.parent[x] = self.find(self.parent[x])` is enough.

**Skipping union by rank.**
*Why:* path compression alone gives O(log n) amortized — much worse than O(α(n)).
*What to do:* implement both. They're cheap.

**Forgetting `find` inside `union`.**
*Why:* you must merge *roots*, not the elements themselves. Attaching `parent[y] = x` directly leaves `y`'s old subtree disconnected from the merge.
*What to do:* always call `find(x)` and `find(y)` first.

**Writing `return self.find(self.parent[x])` without assigning back.**
*Why:* the recursive call returns the right answer but doesn't actually compress the path — `parent[x]` still points at the old level.
*What to do:* `self.parent[x] = self.find(self.parent[x])`. Assign first, then return.

## Real-world

**Photoshop's magic wand** uses Union-Find on pixels — pixels with similar color get unioned, and the wand selects the connected component containing the click.

**Kruskal's MST** in network design — sort edges by weight; for each edge, take it if it connects two not-yet-connected components.

**Online connectivity in dynamic graphs** — used in social-network friend-graph engines and circuit verification.

**Equivalence-class tracking** in compiler static analysis: when "x and y are always equal" is determined, union their classes; subsequent equality queries are O(α(n)).

**Image segmentation** (Felzenszwalb, watershed) scales to gigapixel images via Union-Find.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #15 — Union-Find α(n) bound (sketch) — section "[Why fast](#why-an-the-path-compression-potential-argument-sketch)" above.

**Sister notes:** [`01_trie.md`](01_trie.md), [`03_bit_manipulation.md`](03_bit_manipulation.md), [`04_segment_tree.md`](04_segment_tree.md).

**Problems applying these ideas:** [`03_connected_components`](../problems/03_connected_components/); [`07_graphs/problems/01_num_islands`](../../07_graphs/problems/01_num_islands/) (alternative approach).
