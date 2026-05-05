# 05 — Trees

Trees are recursion's natural habitat. Once you can recognize the six recursion shapes that cover most tree problems, the algorithm almost writes itself. This module is half about the data structure and half about a way of thinking.

A tree is defined recursively — empty, or a root with subtrees — and that property propagates straight into the algorithms: most tree problems have a 3-to-6-line recursive solution that mirrors the definition. The hard part isn't the code; it's recognizing *which* of the six recursion shapes a problem fits. Once you can name the shape (compute and combine, compute with a global update, pass info down, return a tuple, mutate, build) the structure of your solution is decided before you've written a line.

## Notes — read in this order

1. [`notes/01_tree_basics.md`](notes/01_tree_basics.md) — anatomy and the three questions you ask of every tree algorithm before writing it.
2. [`notes/02_traversals.md`](notes/02_traversals.md) — pre-, in-, post-, and level-order. When you'd choose each, and why.
3. [`notes/03_bst_invariant.md`](notes/03_bst_invariant.md) — what the BST invariant actually buys you, and why "in-order is sorted" is the most useful one-liner in tree land.
4. [`notes/04_recursion_patterns.md`](notes/04_recursion_patterns.md) — the six recursion shapes. This is the load-bearing note for the module; spend extra time here.

## Problems — what each one teaches you

| # | Problem | Recursion shape | What it builds |
|---|---|---|---|
| 01 | [Max Depth Of Binary Tree](problems/01_max_depth/) | 1 — compute and combine | The Hello World of tree recursion. |
| 02 | [Invert Binary Tree](problems/02_invert/) | 5 — mutate | Recursive mutation. Swap children, recurse. |
| 03 | [Validate BST](problems/03_validate_bst/) | 3 — pass info down | Why a local left-vs-right check is wrong, and why bounds are right. |
| 04 | [Level Order Traversal](problems/04_level_order/) | BFS, not 1–6 | The "snapshot the queue size" trick that gives you per-level grouping. |
| 05 | [Lowest Common Ancestor](problems/05_lca/) | 4 — tuple return | Early returns elegantly handle the "ancestor is itself a target" case. |
| 06 | [Diameter Of Binary Tree](problems/06_diameter/) | 2 — compute + global update | When what you return up isn't what you compare globally. |
| 07 | [Serialize / Deserialize](problems/07_serialize/) | 6 — build/serialize | Why null markers aren't optional. |

## Where this fits

The six recursion shapes reappear in graph DFS (module 07) and in DP-on-trees (module 08). The BST invariant is the shape that makes `std::map` and Python's sorted-tree variants O(log n). And the level-order BFS here is the same algorithm graphs use — just add a visited set and you've got the foundation of module 07. Read the recursion-patterns note carefully; it's the highest-leverage 30 minutes in this module.
