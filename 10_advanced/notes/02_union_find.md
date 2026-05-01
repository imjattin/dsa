# Union-Find (Disjoint Set Union)

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #15 (Union-Find α(n) bound — sketch via path compression + union by rank).

## What this concept is

**Union-Find** (also called **Disjoint Set Union**, DSU) tracks a partition of `n` elements into disjoint sets, supporting two operations:

- **`find(x)`** — return the representative of `x`'s set.
- **`union(x, y)`** — merge `x`'s set with `y`'s set.

With two optimizations (**path compression** and **union by rank**), both operations run in **O(α(n))** amortized — where α is the inverse Ackermann function. For all practical `n` (up to ~2^65536), α(n) ≤ 4 — essentially **constant**.

Union-Find is *the* data structure for dynamic connectivity. Used in Kruskal's MST, image segmentation, online connectivity tracking, equivalence-class management. The α(n) bound is one of the most surprising results in classical data-structure theory — faster than O(log n), faster than O(log* n), and indistinguishable from O(1) in practice.

This file owns master derivation #15 — a *sketch* of the proof. The full proof (Tarjan, 1975) is famously subtle.

## First-principles construction

Each set is a tree. Elements point to their parent. The tree's root is the *representative*; `parent[root] == root`.

`find(x)`: walk parent pointers to the root.
`union(x, y)`: find both roots; if different, attach one under the other.

```python
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))                # each element initially its own set
        self.rank = [0] * n                         # tree depth bound

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])    # path compression
        return self.parent[x]

    def union(self, x, y):
        rx, ry = self.find(x), self.find(y)
        if rx == ry: return False                   # already in same set
        if self.rank[rx] < self.rank[ry]:
            rx, ry = ry, rx                         # union by rank: smaller under larger
        self.parent[ry] = rx
        if self.rank[rx] == self.rank[ry]:
            self.rank[rx] += 1
        return True
```

## The invariant

> **For every element `x`, walking parent pointers reaches the root in finitely many steps. The root is its own parent.**
>
> **Path compression invariant (after a `find`):** every node on the find-path has its parent set directly to the root.
>
> **Union by rank invariant:** every tree's height is at most `rank[root]`.

## Mechanics with a trace — `find` with path compression

Initial: `parent = [4, 0, 1, 2, 4]`. Tree (a chain):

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
- `parent[3] = 2 ≠ 3` → recurse on 2.
  - `parent[2] = 1 ≠ 2` → recurse on 1.
    - `parent[1] = 0 ≠ 1` → recurse on 0.
      - `parent[0] = 4 ≠ 0` → recurse on 4.
        - `parent[4] = 4` → return 4.
      - `parent[0] = 4`. Return 4.
    - `parent[1] = 4`. Return 4.
  - `parent[2] = 4`. Return 4.
- `parent[3] = 4`. Return 4.

After: `parent = [4, 4, 4, 4, 4]`. The tree is **flattened** — every node points directly at the root.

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

Future `find(*)` returns in one step. **A linear chain has been compressed to a star.**

## Why correct

**`find` correctness.** Walking parent pointers reaches the root (which points to itself). Path compression doesn't change the *set* — it just shortens the path.

**`union` correctness.** Two sets merged by attaching one root under the other. Walking from any node reaches the new common root.

**Path compression preserves correctness** because it changes only parent pointers on the find-path; all such pointers stay within the same set.

**Union by rank's role.** Without it, a chain of unions could create depth O(n). Union by rank guarantees depth O(log n) even *without* path compression. With both, amortized O(α(n)).

**Termination.** Parent pointers form a tree (acyclic by construction).

## Why fast — master derivation #15 <a id="why-an-the-path-compression-potential-argument-sketch"></a>

**The claim.** Each `find` and `union` runs in **O(α(n))** amortized — effectively a small constant ≤ 4.

**Sketch.** Without optimizations, `find` is O(depth) = O(n) worst case. Path compression alone: O(log n) amortized. Union by rank alone: O(log n) per op. **Combining both** brings amortized to O(α(n)).

The proof (Tarjan 1975) uses the **potential method**:
1. Define `Φ` assigning a non-negative score to each node based on its rank-hierarchy position.
2. Path compression *decreases* Φ — flattening drops nodes to lower potential levels.
3. Amortized cost (actual + ΔΦ) is bounded by O(α(n)).

The detail is genuinely subtle (the potential involves "levels of indirection" tied to Ackermann's function). For the curriculum, the *operational guarantee*:

- For all practical `n` (up to roughly `2^(2^65536)`), **α(n) ≤ 4**.
- `find` and `union` are **essentially O(1)** in practice.
- Constant factor is small — Union-Find is fast in real wall time too.

**Why both optimizations matter.** Union by rank keeps trees shallow; path compression flattens *visited* paths to direct-root pointers. A shallow tree gets flatter; a frequently-visited tree becomes a star.

**Consumers.** Connected Components, Number of Islands (alt), Kruskal's MST, online connectivity, equivalence classes.

## Variations

- **Iterative `find`** (no recursion overhead): walk to find the root; second pass to point all path nodes at root.
- **Path halving:** during the walk, set each node's parent to its *grandparent*. Same amortized bound, simpler code.
- **Union by size** (instead of rank): same asymptotic.
- **Weighted Union-Find** (with relative weights between elements): supports "what's the weight ratio between x and y?" queries.
- **Persistent Union-Find:** supports rollback. Used in some constraint-propagation algorithms.

## Recognition triggers

- "Online connectivity" — "are A and B connected after these edges?" → Union-Find.
- "Connected components in a static graph" — DFS or Union-Find both work; UF for dynamic.
- "Kruskal's MST" — sort edges; for each, union the endpoints (skip if already connected). "Skip" check is `find(u) == find(v)`.
- "Equivalence classes" — partitioning under some equal-up-to-relation predicate.

## Pitfalls

**Skipping path compression.**
*Why:* tree degenerates to depth O(n); ops slow to O(n). *What to do:* always implement.

**Skipping union by rank.**
*Why:* path compression alone gives O(log n) amortized; both together give O(α(n)). *What to do:* implement both.

**Forgetting `find` in `union`.**
*Why:* must merge *roots*, not the elements themselves. *What to do:* `union` starts with `find(x)` and `find(y)`.

**`return self.find(self.parent[x])` without assignment.**
*Why:* doesn't actually compress the path; the parent pointer stays at the old level. *What to do:* `self.parent[x] = self.find(self.parent[x])`.

## Real-world

**Photoshop's magic wand** uses Union-Find on pixels — pixels with similar color get unioned; the wand selects the connected component containing the click.

**Kruskal's MST** in network design — sort edges; take if it connects two not-yet-connected components.

**Online connectivity in dynamic graphs** — used in social-network friend-graph engines and circuit verification.

**Equivalence-class tracking** in compiler static analysis: when "x and y always equal" is determined, union their classes; subsequent equality queries are O(α(n)).

**Image segmentation** (felzenszwalb, watershed) scales to gigapixel images via Union-Find.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #15 — Union-Find α(n) bound (sketch) — section "[Why fast](#why-an-the-path-compression-potential-argument-sketch)" above.

**Sister notes:** [`01_trie.md`](01_trie.md), [`03_bit_manipulation.md`](03_bit_manipulation.md), [`04_segment_tree.md`](04_segment_tree.md).

**Problems applying these ideas:** [`03_connected_components`](../problems/03_connected_components/); [`07_graphs/problems/01_num_islands`](../../07_graphs/problems/01_num_islands/) (alternative approach).
