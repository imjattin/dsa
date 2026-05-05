# Tree Basics

A tree is a way to represent hierarchical relationships — a file system (folders containing folders), an HTML document (elements containing elements), an org chart (managers with direct reports). In algorithms, trees show up because many problems have a naturally recursive structure: the answer for a node depends on the answers for its children.

A **binary tree** is a tree where each node has at most two children, called `left` and `right`. Most of what you'll do in this module is on binary trees.

## The shape of a binary tree

A binary tree is one of two things:

1. **Empty** (`null` / `None` / `nullptr`), or
2. A **node** with a value and two children, each of which is itself a binary tree.

That's it. The whole definition. In Python:

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

Because the definition refers to itself ("a tree is a node with two trees as children"), every algorithm you write on a tree will also refer to itself — it will recurse on the children. The structure of your code mirrors the structure of the data.

## Vocabulary you'll see throughout

- **Root** — the topmost node. It has no parent.
- **Leaf** — a node with no children. Both `left` and `right` are null.
- **Depth of a node** — how many edges from the root to that node. Root is depth 0.
- **Height of a tree** — the depth of the deepest leaf. An empty tree has height -1 by convention; a single node has height 0.
- **Balanced** — for every node, the left and right subtree heights differ by at most 1. Self-balancing trees (AVL, red-black) maintain this.
- **Complete binary tree** — every level is fully filled except possibly the last, and the last fills left to right. Heaps are complete binary trees (see [`06_heaps/notes/01_heap_internals.md`](../../06_heaps/notes/01_heap_internals.md)).
- **Binary search tree (BST)** — keys in the left subtree are less than the node, keys in the right subtree are greater. See [`03_bst_invariant.md`](03_bst_invariant.md).

## The recursion mantra — three questions

Almost every tree algorithm you'll write follows the same skeleton: handle the empty case, recurse on the children, combine. To write that skeleton you only need to answer three questions.

**1. What's the answer for a leaf (or for the empty tree)?**

This is your base case. For "height of the tree," the empty tree has height -1, so a leaf comes out to `1 + max(-1, -1) = 0`. For "sum of values," the empty tree sums to 0. For "does this tree contain x?" the empty tree contains nothing, so return false. Pick the base value that makes the next step come out right.

**2. How do I combine the children's answers?**

You assume — temporarily, on faith — that the recursive calls give you correct answers for the left and right subtrees. Now: how do you turn those two answers into the answer for this node? For height, it's `1 + max(left, right)`. For sum, it's `left + right + node.val`. For "does this tree contain x?", it's `left or right or node.val == x`. The combine step is the *whole idea* of the algorithm.

**3. What do I return?**

Usually it's whatever the parent above you needs. Sometimes the parent needs more than one piece of information — in that case you return a tuple. Sometimes you also need to update a global "best so far" while you're here. The patterns for each of these are spelled out in [`04_recursion_patterns.md`](04_recursion_patterns.md).

## A worked example — height of a tree

```python
def height(node):
    if not node: return -1                       # empty tree convention
    return 1 + max(height(node.left), height(node.right))
```

Trace on:

```
        5
       / \
      3   8
     / \   \
    1   4   9
```

- `height(5)` calls `height(3)` and `height(8)`.
  - `height(3)` calls `height(1)` and `height(4)`.
    - `height(1)` returns `1 + max(-1, -1) = 0`.
    - `height(4)` returns `0`.
  - `height(3)` returns `1 + max(0, 0) = 1`.
  - `height(8)` calls `height(null)` (returns -1) and `height(9)` (returns 0).
  - `height(8)` returns `1 + max(-1, 0) = 1`.
- `height(5)` returns `1 + max(1, 1) = 2`.

The tree has height 2. Each node was visited exactly once, so the work is **O(n)** in the number of nodes. The recursion stack went as deep as the tree, so peak memory is **O(h)** where `h` is the tree's height.

## Why the recursion is correct

You're proving the algorithm by induction on the structure of the tree:

- **Base case.** The empty tree's answer is correct by your chosen convention (height = -1, sum = 0, etc.).
- **Inductive step.** Assume the recursive calls return correct answers for the left and right subtrees (which are smaller than the whole tree). If your combine step turns those two correct answers into the correct answer for the whole tree, you're done.

That's it. Every tree-recursion correctness argument has this exact shape.

## Speed — when it's O(n), when it's O(h)

If your algorithm visits every node (height, sum, traversal, "does this contain x?" in the worst case), you do constant work per node, so total time is **O(n)**.

If your algorithm descends only one path (BST search, "find this specific key"), each step moves to a child, so total time is **O(h)**. For a balanced tree, `h = O(log n)`. For a tree that has degenerated into a chain, `h = n` and the savings disappear.

This is why balance matters. A balanced BST gives you O(log n) lookup; an unbalanced one gives you O(n). The whole point of self-balancing trees (AVL, red-black, B-trees) is to keep `h` close to `log n` no matter what order you insert in.

## Variations

- **N-ary tree.** Each node has any number of children, stored in a list. Replace the `recurse(left); recurse(right)` lines with `for c in node.children: recurse(c)`.
- **Threaded binary tree.** Leaves' null `right` pointers are replaced with pointers to the in-order successor. This lets you do in-order traversal without a stack. The Morris traversal in [`02_traversals.md`](02_traversals.md) is a temporary version of the same trick.
- **Persistent tree.** Operations don't modify the tree; they return a new tree that shares most of its structure with the old one. Used in functional languages and in git's content-addressable storage.
- **Self-balancing BSTs.** AVL, red-black, splay, B-tree. All give O(log n) operations; they differ in how aggressively they rebalance.

## Recognition signals

- "Hierarchical / nested / parent-child" data → tree.
- "Sorted lookup with O(log n) operations" → BST or balanced variant.
- "All paths from root to leaf" / "depth" / "balanced?" → tree DFS.
- "Level-by-level" / "shortest path in a tree" → tree BFS.
- "The answer for this node depends on its subtrees" → recursion that follows the structure.

## Pitfalls

**Forgetting the empty-tree base case.** Every recursion needs a stopping condition. `if not node: return base_value` is the universal first line. Without it, you'll dereference `None.left` and crash.

**Picking the wrong base value.** `height(empty) = -1` so a single leaf returns 0. `count(empty) = 0`. `sum(empty) = 0`. `max_path_sum(empty)` is 0 if negative paths are forbidden, `-inf` otherwise. Pick the base value that makes the combine step come out right on a one-node tree, then test it.

**Stack overflow on a deep tree.** Python's default recursion limit is 1000. A million-deep chain blows it up. Either convert to iterative DFS with an explicit stack, or `sys.setrecursionlimit(10**6)` (but you're still bounded by the OS thread stack, usually around 8 MB on macOS / Linux).

**A "BST check" that only looks at immediate children.** Checking `left.val < node.val < right.val` recursively isn't enough — a node deep in the left subtree might still violate the invariant against an ancestor. See [`03_bst_invariant.md`](03_bst_invariant.md) for the bounds-based fix.

**Mutating the tree during traversal.** If your recursion modifies a node and then keeps recursing, later calls may see corrupted state. Either traverse first and mutate after, or do mutation strictly post-order so children are done before you touch the parent.

## Real-world

**File systems** are trees: each directory has children. `find` walks the tree (DFS by default). `du` is a post-order traversal — it sums each subtree's size before the parent.

**Compiler ASTs** (abstract syntax trees) represent program structure: a function is a node, its body is a list of statements, each statement is a subtree. Code generation walks the AST post-order — a `+` node emits the code for its left operand, then its right, then the add instruction.

**The DOM** in a browser is a tree of elements. CSS selectors like `div > p > span` walk relationships in the tree. `document.querySelector` is a tree search.

**Database B-tree indexes** are trees with very high branching factor (often around 100). A billion-row table has an index only about 4 levels deep, so a lookup costs around 4 disk reads.

## Cross-references

**Sister notes:**
- [`02_traversals.md`](02_traversals.md) — pre-, in-, post-, and level-order traversals.
- [`03_bst_invariant.md`](03_bst_invariant.md) — BSTs and the in-order trick.
- [`04_recursion_patterns.md`](04_recursion_patterns.md) — the six recursion shapes.

**Foundations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — for balanced-tree O(log n).
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — the correctness shape for tree recursions.

**Problems applying these ideas:** every problem in this module's [`problems/`](../problems/).
