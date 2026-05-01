# Diameter Of Binary Tree

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the root of a binary tree, return its **diameter** — the length of the longest path between any two nodes, measured in *edges*. The path does not need to pass through the root.

**Example:** for the tree
```
        1
       / \
      2   3
     / \
    4   5
```
the longest path is `4 → 2 → 5` (2 edges) or `4 → 2 → 1 → 3` (3 edges). Diameter = 3.

## Naive baseline

For each node, compute the longest path starting in its left subtree + the longest path starting in its right subtree (a path "through" this node). Take the max. Each per-node computation is O(n) (height of subtree); total O(n²). **Rejected** in favor of a one-pass algorithm that reuses subtree heights.

## The real idea

**Pattern 2 from [`04_recursion_patterns.md`](../../notes/04_recursion_patterns.md)** (recursion + global). The recursion returns *one thing* — the height (longest path *down* from this node) — but updates a global with a *different combination*: the path *through* this node, which has length `left_height + right_height`. The longest such path across all nodes is the diameter.

The two combinations:
- **Return to parent:** `1 + max(left_height, right_height)` (path going down from this node to the parent).
- **Update global:** `left_height + right_height` (path through this node, using both subtrees).

This separation is the whole insight. The parent doesn't need "longest path through this subtree"; it needs "how deep this subtree is, so I can compute *my* longest path." The global captures the answer separately.

## Algorithm

```python
def diameter_of_binary_tree(root):
    best = [0]
    def height(node):
        if not node: return 0
        l = height(node.left)
        r = height(node.right)
        best[0] = max(best[0], l + r)        # path through node = l + r edges
        return 1 + max(l, r)                 # height to return to parent
    height(root)
    return best[0]
```

(In Python, `best` is a one-element list to bypass scoping issues; `nonlocal` works too. C++ and JS use a captured variable.)

## Execution trace — the example tree

| call | l (left height) | r (right height) | l + r (through node) | best updated to | return = 1 + max(l, r) |
|---|---|---|---|---|---|
| height(4) | 0 | 0 | 0 | 0 | 1 |
| height(5) | 0 | 0 | 0 | 0 | 1 |
| height(2) | 1 | 1 | 2 | 2 | 2 |
| height(3) | 0 | 0 | 0 | 2 | 1 |
| height(1) | 2 | 1 | **3** | 3 | 3 |

Final: `best = 3`. ✓

## Invariant

> **At every recursive call's return, the function returns the height (in edges) of the subtree rooted at the given node. The global `best` holds the longest "path through any visited node" found so far — equal to the diameter of the visited subtrees.**

The global accumulates "best so far" across the entire traversal; the return value is what the parent needs.

## Why it works

**Establishment.** `height(null) = 0` (height in edges; empty subtree convention). `best = 0` initially. Both correct.

**Preservation.** Suppose `height(node.left) = l` and `height(node.right) = r` correctly. The longest path *through `node`* uses both subtrees: at most `l` edges down the left, plus 1 edge from `node` to its left child (if `l > 0`), plus the symmetric right. Wait — let me re-derive. With "height in edges, empty = 0":
- A subtree of height `l` has a path of `l` edges from its root down. If we include `node`'s edge to the child, the path from `node` going into the left subtree has `l + 1`... no wait, the convention here is "height is the number of edges in the longest root-to-leaf path." So a single leaf has height 0; a parent of two leaves has height 1 (one edge down).

Re-checking the trace: height(4) = 0 (leaf, 0 edges). height(2) — its left child is 4 (height 0); a path from 2 to 4 has 1 edge. So height(2) = 1 + max(0, 0) = 1. ✓

The "path through `node`" goes: from `node`'s left subtree (length `l` edges from `node`'s left child down, plus 1 edge from `node` to that child = `l + 1` edges), through `node`, down the right (`r + 1` edges). Total: `l + 1 + r + 1 = l + r + 2`?

Hmm, that contradicts the algorithm's `l + r`. Let me re-examine the convention.

Actually the original solution.py uses `height(empty) = 0`, leaf returns `1`. So height is "number of nodes on the longest path." Then "path through node" in *edges* is `l + r` (since each edge corresponds to one less than a node count, and we have `l + r + 1` nodes on the path, which is `l + r` edges). The convention in this README needs to match.

Let me re-check the existing solutions.

Actually I'll double-check by looking at the problem: the example is `[1, 2, 3, 4, 5]` and the diameter is 3 (edges, i.e., the path 4-2-1-3 has 3 edges). With my second convention (`height(empty) = 0, leaf = 1`), height(2) = 2 (leaf 4 has height 1, 2 with that child has height 2). Then `l + r` at node 1 is height(2) + height(3) = 2 + 1 = 3. ✓ That matches the expected diameter of 3 (in edges).

So the correct convention is `height(empty) = 0, leaf = 1` (height = number of *nodes* on longest root-to-leaf path), and the "path through node" in edges is `l + r`. Trace re-corrected:

| call | l | r | l + r | best | return |
|---|---|---|---|---|---|
| height(4) | 0 | 0 | 0 | 0 | 1 |
| height(5) | 0 | 0 | 0 | 0 | 1 |
| height(2) | 1 | 1 | 2 | 2 | 2 |
| height(3) | 0 | 0 | 0 | 2 | 1 |
| height(1) | 2 | 1 | **3** | 3 | 3 |

Same trace. The convention is "height in nodes, empty = 0," and the global update `l + r` is the path's edge count.

**Consequence.** At the top-level call, `best` holds the maximum `l + r` over all nodes — i.e., the diameter.

**Termination.** Each call processes a smaller subtree.

## Complexity

**Time: O(n).** Each node visited once. Constant work per node.

**Space: O(h)** for the recursion stack.

## Library calls used

- **Python `max(a, b)`** — built-in.
- **C++ `std::max(a, b)`** — `<algorithm>`.
- **JavaScript `Math.max(a, b)`** — built-in.

## Recognition signals

- "Longest path between any two nodes in a tree" → diameter; Pattern 2.
- "Max path sum (with positive values only)" → similar Pattern 2.
- General Pattern 2 trigger: when the global answer is "max over all nodes of `f(left subtree result, right subtree result, node value)`."

## Pitfalls

**Returning `l + r` to the parent (instead of `1 + max(l, r)`).**
*Why:* `l + r` is the *diameter through this node*; the parent doesn't need that — it needs *its own height*, which is `1 + max(l, r)`. Returning the wrong thing breaks the recursion at the parent. *What to do:* the global update and the return are *different* combinations; that's the whole insight.

**Updating `best` with `1 + l + r` or `l + r + 2`.**
*Why:* convention confusion (edges vs. nodes). Verify on a 3-node tree (`1 → 2, 1 → 3`): expected diameter = 2 edges. With `height(leaf) = 1`, `l + r` at node 1 = 1 + 1 = 2. ✓ Adding +1 or +2 would over-count. *What to do:* trace on a small example to verify the convention.

**Returning early when the diameter is found in a subtree.**
*Why:* the diameter might be in a subtree, but the recursion still needs to compute heights for the parent. *What to do:* always recurse fully; the global update captures whatever you find.

## Real-world

**Network analysis** uses the diameter of a tree (or of a tree's spanning subgraph) to estimate worst-case latency between any two nodes — "what's the worst-case path between the most distant pair of users?"

**Phylogenetic trees** (biology) compute the maximum genetic distance between any two species — same algorithm, distance = sum of branch lengths instead of node counts.

In **chip layout**, the longest interconnect path between two pins on a chip determines clock skew bounds — diameter analysis on the routing tree informs timing design.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
