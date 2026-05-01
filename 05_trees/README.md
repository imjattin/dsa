# 05 — Trees

Trees are recursion's natural habitat. The data structure is *itself* defined recursively (a tree is either empty or a root with subtrees), and that property propagates: most tree algorithms have a 3–6 line recursive solution that mirrors the definition. The hard part of tree problems is rarely the algorithm; it's *recognizing the shape of the recursion* — picking from the six canonical patterns in [`04_recursion_patterns.md`](notes/04_recursion_patterns.md).

This module doesn't own a master derivation of its own, but it consumes:

- [Why log n exists](../00_foundations/02_complexity.md#why-log-n-exists) — for balanced-BST O(log n) operations.
- [Structural induction](../STYLE.md#glossary-of-recurring-proof-techniques) — the universal correctness technique for tree recursions.

The module's central insight: **most tree problems are one of six recursion shapes**. Read [`04_recursion_patterns.md`](notes/04_recursion_patterns.md) carefully and the seven problems in this module become applications of those shapes.

## Notes

- [`notes/01_tree_basics.md`](notes/01_tree_basics.md) — anatomy, the recursion mantra (3 questions to ask of every tree algorithm).
- [`notes/02_traversals.md`](notes/02_traversals.md) — pre/in/post/level-order; when each is right.
- [`notes/03_bst_invariant.md`](notes/03_bst_invariant.md) — BST, in-order-is-sorted, the bounds-validation technique.
- [`notes/04_recursion_patterns.md`](notes/04_recursion_patterns.md) — six canonical recursion shapes.

## Problems

| # | Problem | Pattern (from `04_recursion_patterns.md`) | Key takeaway |
|---|---|---|---|
| 01 | [Max Depth Of Binary Tree](problems/01_max_depth/) | 1 — compute and combine | Every tree problem starts here |
| 02 | [Invert Binary Tree](problems/02_invert/) | 5 — mutate | Swap children recursively |
| 03 | [Validate BST](problems/03_validate_bst/) | 3 — pass info down (bounds) | Local check is wrong; bounds are right |
| 04 | [Level Order Traversal](problems/04_level_order/) | (BFS, not Pattern 1-6) | Snapshot queue size before iterating |
| 05 | [Lowest Common Ancestor](problems/05_lca/) | 4 — tuple-style return | Early-return on hit handles ancestor-of-target case |
| 06 | [Diameter Of Binary Tree](problems/06_diameter/) | 2 — compute + global update | Different combinations for return vs. global |
| 07 | [Serialize / Deserialize](problems/07_serialize/) | 6 — build/serialize | Null markers are non-negotiable |

## How this module fits in

- The recursion patterns from [`04_recursion_patterns.md`](notes/04_recursion_patterns.md) reappear in module 07 (Graphs, especially DFS) and module 08 (DP on trees).
- The BST invariant from [`03_bst_invariant.md`](notes/03_bst_invariant.md) is the shape that makes [`std::map`](../language_guides/cpp.md) and [`SortedDict`](../language_guides/python.md) O(log n).
- The level-order BFS from [`02_traversals.md`](notes/02_traversals.md) is the same algorithm BFS uses on graphs (module 07) — extended with a visited set.

Read [`04_recursion_patterns.md`](notes/04_recursion_patterns.md) once, *carefully*, and you've internalized 90% of the module's content.
