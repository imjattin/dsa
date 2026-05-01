# Invert Binary Tree

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the root of a binary tree, *mirror* it: swap each node's left and right children, recursively.

**Example:** input
```
    4
   / \
  2   7
 / \ / \
1  3 6  9
```
output
```
    4
   / \
  7   2
 / \ / \
9  6 3  1
```

## Naive baseline

Build a new mirrored tree, allocating new nodes. O(n) time, **O(n) extra space**. Correct but wasteful — we can mutate in place.

## The real idea

**Pattern 5 from [`04_recursion_patterns.md`](../../notes/04_recursion_patterns.md)** (mutate the tree). At every node, swap `left` and `right`, then recurse into each child. Order doesn't matter (you can swap before or after recursing) — the net effect is the same.

## Algorithm

```python
def invert(node):
    if not node: return None
    node.left, node.right = invert(node.right), invert(node.left)
    return node
```

The Python tuple-assignment makes the swap-and-recurse a single line. Equivalent verbose form:

```python
def invert(node):
    if not node: return None
    left  = invert(node.left)
    right = invert(node.right)
    node.left  = right
    node.right = left
    return node
```

## Execution trace — the example tree

Recursion bottoms out at leaves (no swap needed; their children are null). On the way back up:

- invert(1): no children, return 1.
- invert(3): no children, return 3.
- invert(2): swap children → `2.left = 3, 2.right = 1`. Return 2.
- invert(6), invert(9): leaves, return.
- invert(7): swap children → `7.left = 9, 7.right = 6`. Return 7.
- invert(4): swap children → `4.left = (inverted 7) = 7→(9,6), 4.right = (inverted 2) = 2→(3,1)`.

Final structure: matches the expected mirror.

## Invariant

> **After invert(node) returns, the subtree rooted at node is the mirror of the original subtree.**

Structural induction.

## Why it works

**Establishment.** `invert(null) = null` — empty subtree's mirror is itself. Correct.

**Preservation.** Assume `invert(node.left)` returns the mirror of the original left subtree, and `invert(node.right)` returns the mirror of the original right subtree. Setting `node.left = mirror_of_original_right` and `node.right = mirror_of_original_left` produces the mirror of the original whole subtree. Correct.

**Consequence.** At the root, the entire tree has been inverted in place.

**Termination.** Each call processes a strictly-smaller subtree.

## Complexity

**Time: O(n).** Each node processed once.

**Space: O(h).** Recursion stack; balanced: O(log n), degenerate: O(n).

**No extra memory for new nodes** — we mutate in place.

## Library calls used

None. Pure pointer manipulation.

## Recognition signals

- "Mirror" / "invert" / "reflect" a tree → swap children recursively.
- "Apply uniform transformation to every node" → Pattern 5.

## Pitfalls

**Forgetting to return the node.**
*Why:* Python's tuple assignment doesn't return; the recursion needs `return node` so the caller can use it. *What to do:* always return the (possibly modified) node.

**Swapping after the recursion in a way that double-inverts.**
*Why:* if you swap after recursion, you swap the *already-inverted* children, which un-inverts them. The net effect depends on whether you swap before or after — both work *if you're consistent*; mixing them is the bug. *What to do:* pick one order (e.g., recurse first, then swap), and the recursion's return value is the inverted subtree.

**Trying to invert in BFS without a queue of node-references.**
*Why:* BFS in a queue, swapping children as you go, also works — but it's no faster and the recursion is shorter. *What to do:* recursion is the natural fit.

## Real-world

The "invert binary tree" problem is most famous for being the reason Max Howell (creator of Homebrew) tweeted about a Google interview rejection. *Use case in actual production:* almost none. Trees in production have semantics — left and right typically mean different things (e.g., < and > in a BST), and swapping them is destructive, not structural.

That said, **mirror operations on data structures** show up: DOM mirroring for RTL languages (transforming a layout tree from left-to-right to right-to-left), tree-isomorphism checks (where mirror-equivalence is part of the equivalence), and graphical mirror operations on structured 2D layouts.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
