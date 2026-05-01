# Maximum Depth Of Binary Tree

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the root of a binary tree, return its maximum depth — the number of *nodes* along the longest path from the root down to the farthest leaf.

**Example:** for `root = [3, 9, 20, null, null, 15, 7]` the tree is
```
    3
   / \
  9  20
     / \
    15  7
```
Max depth = `3` (path `3 → 20 → 15` or `3 → 20 → 7` has 3 nodes).

## Naive baseline

For each leaf, count its depth from root; return the max. With parent pointers, O(n) — but trees usually don't have parent pointers, so we'd need to enumerate root-to-leaf paths or BFS-from-each-leaf. Wasteful. **Rejected** in favor of the natural recursion which does it in one O(n) pass.

## The real idea

**Pattern 1 from [`04_recursion_patterns.md`](../../notes/04_recursion_patterns.md)**: each node returns *its subtree's* max depth, computed as `1 + max(left depth, right depth)`. Empty subtrees return 0. The root's return value is the answer.

Three lines of recursion, one O(n) pass.

## Algorithm

```python
def max_depth(node):
    if not node: return 0
    return 1 + max(max_depth(node.left), max_depth(node.right))
```

## Execution trace — the example tree

| call | left depth | right depth | return |
|---|---|---|---|
| max_depth(15) | 0 | 0 | 1 |
| max_depth(7) | 0 | 0 | 1 |
| max_depth(20) | 1 (from 15) | 1 (from 7) | 2 |
| max_depth(9) | 0 | 0 | 1 |
| max_depth(3) | 1 (from 9) | 2 (from 20) | **3** |

## Invariant

> **At every recursive call's return, the function returns the max depth of the subtree rooted at the given node** (empty subtree = depth 0).

Structural induction on the tree.

## Why it works

**Establishment.** Empty subtree returns 0 — correct.

**Preservation.** Assume the recursive calls correctly return left/right subtree depths. The longest root-to-leaf path through `node` goes through one of the children (the deeper one); its length is `1 + max(left_depth, right_depth)`. Combine. Correct.

**Consequence.** At the root, the returned value is the max depth of the entire tree.

**Termination.** Each recursive call processes a strictly-smaller subtree.

## Complexity

**Time: O(n).** Each node processed once.

**Space: O(h).** Recursion stack; `h` = tree height. Balanced: O(log n). Degenerate: O(n).

## Library calls used

- **Python `max(a, b)`** — built-in, O(1) for two args.
- **C++ `std::max(a, b)`** — `<algorithm>`; one comparison.
- **JavaScript `Math.max(a, b)`** — built-in static method.

## Recognition signals

- "Max depth / height of a binary tree" → Pattern 1.
- "Subtree property = combination of children's properties" → Pattern 1 generally.

## Pitfalls

**Mismatched convention (depth in nodes vs. edges).**
*Why:* "depth = number of nodes" gives leaf depth 1, empty depth 0. "Height = number of edges" gives leaf 0, empty -1. *What to do:* match the problem's definition; this problem counts nodes.

**Forgetting the empty-subtree base case.**
*Why:* `node.left` may be null; recursing without a guard crashes. *What to do:* `if not node: return 0` is the universal first line.

## Real-world

`find -maxdepth N` (Linux) truncates traversal at depth N; the per-subdirectory depth computation is this algorithm.

**Machine-learning decision trees** prune by max depth as a regularization; the pruning step computes per-node depths exactly this way.

**Lighthouse audits** ("deeply nested DOM" warnings) compute DOM-tree depth using the same algorithm with DOM nodes.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
