# Tree Basics — Anatomy And The Recursive Mindset

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A **tree** is the answer to the question: *what's the right shape for representing data with hierarchical, branching relationships — file systems, expression syntax, organizational charts, decision processes?* The defining feature: each element has at most one *parent* and any number of *children*; there are no cycles. A **binary tree** restricts each node to at most two children (left and right); most algorithmic content in this module is about binary trees.

The reason trees matter algorithmically: they are **inductively defined** (a tree is either empty or a root with subtrees), and inductively-defined structures admit *structural recursion*. Once you internalize "a tree is either nothing or a node with two trees as children," every standard tree problem has a 3–6 line recursive solution that mirrors the definition. The hard part of tree problems is rarely the algorithm; it's *recognizing the shape of the recursion*.

## First-principles construction

A binary tree is one of:

1. **Empty** (`null` / `None` / `nullptr`), or
2. A **node** with a value and two children, each of which is itself a binary tree.

That's the entire definition. The Python class is three lines:

```python
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
```

The C++ and JS equivalents are similar. From this primitive, an entire module of algorithms.

**Vocabulary** (used throughout the module):

- **Root** — the topmost node (no parent).
- **Leaf** — a node with no children (`left = right = null`).
- **Depth of a node** — distance from the root, root has depth 0.
- **Height of a tree** — max depth across all nodes; an empty tree has height -1 by convention, a single-node tree has height 0.
- **Balanced** — heights of left and right subtrees of every node differ by at most 1. AVL and red-black trees enforce this.
- **Complete binary tree** — every level fully filled except possibly the last, which fills left to right. Heaps are complete binary trees ([`06_heaps/notes/01_heap_internals.md`](../../06_heaps/notes/01_heap_internals.md)).
- **Binary search tree (BST)** — keys in left subtree < node, keys in right subtree > node, recursively. See [`03_bst_invariant.md`](03_bst_invariant.md).

## The invariant

> **Every node's `left` and `right` either point at a valid `TreeNode` or are `null`. The tree has *no cycles*** (no node is reachable from itself via `left` / `right` traversals).

Acyclicity is what makes recursion terminate: every recursive descent reduces the size of the subtree being processed. Without it, recursion would loop forever.

## Mechanics with a trace — recursion mirrors structure

The canonical first tree algorithm: compute the height of a tree.

```python
def height(node):
    if not node: return -1                   # empty tree convention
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

- `height(5)` → `1 + max(height(3), height(8))`
  - `height(3)` → `1 + max(height(1), height(4))`
    - `height(1)` → `1 + max(-1, -1)` = **0**
    - `height(4)` → `1 + max(-1, -1)` = **0**
  - → `1 + max(0, 0)` = **1**
  - `height(8)` → `1 + max(height(null), height(9))`
    - `height(9)` → **0**
  - → `1 + max(-1, 0)` = **1**
- → `1 + max(1, 1)` = **2**

Final height: 2. Each call processes one node and recurses on its children; total calls = number of nodes (`n`); total work = O(n).

## Why correct (the recursion mantra)

Three questions to ask of every recursive tree algorithm. Answer them, and the code writes itself.

1. **What's the trivial case?** Almost always `if not node: return some_base_value`. The base case is dictated by the empty-tree convention (depth -1, count 0, sum 0, max path -∞).
2. **What do I want from the children?** The recursive calls compute *exactly that thing* on the subtrees. (Height: heights. Sum: sums. Path-existence: booleans.)
3. **How do I combine the children's results with my own value?** Usually `max`, `sum`, or `+1`. The combination is the *whole insight* of the algorithm.

This is **structural induction**:
- *Base case:* the empty tree's answer is correct by convention.
- *Inductive step:* assume the recursion produces correct answers on smaller trees (the subtrees). Combine those with the node's own value to produce the correct answer for the full tree.

If the combination is correct, the recursion is correct. End of proof.

## Why fast — O(n) for full traversal, O(h) for guided descent

For algorithms that visit every node (height, sum, traversal), each node is visited once → **O(n)** total work, plus O(h) recursion-stack space (h = height).

For algorithms that descend only one path (BST search, LCA when both targets are in the same subtree), each call moves to a child → **O(h)** total. Balanced trees: `h = O(log n)`; degenerate trees (a chain): `h = n`.

This is why **balance matters**: balanced BSTs give O(log n) operations; degenerate ones give O(n). AVL, red-black, and B-trees enforce balance during updates.

## Variations

- **N-ary tree** — each node has any number of children. Generalize `recurse(left); recurse(right)` to `for c in node.children: recurse(c)`.
- **Threaded binary tree** — leaves' null pointers replaced with in-order-successor pointers. Allows O(1)-space in-order (Morris traversal).
- **Persistent tree** — operations return a *new* tree sharing structure with the old. Used in functional languages, in git's content-addressable tree.
- **Self-balancing BSTs** — AVL, red-black, splay, B-tree. All O(log n); differ in rebalance constant.

## Recognition triggers

- "Hierarchical / branching / nested" data → tree.
- "Sorted lookup with O(log n) operations" → BST or balanced variant.
- "All paths from root to leaf" / "depth" / "balanced?" → tree DFS.
- "Level-by-level processing" → tree BFS.
- "Recursive structure with subtrees" → structural recursion.

## Pitfalls

**Forgetting the empty-tree base case.**
*Why:* every recursion needs a stopping condition. *What to do:* `if not node: return base_value` is the universal first line.

**Recursing with the wrong base value.**
*Why:* `height(empty) = -1` so a single leaf returns `0`. `count(empty) = 0`. `sum(empty) = 0`. `max_path(empty) = 0 or -∞` depending on whether negative paths are forbidden. *What to do:* pick the base value that makes the *combine* step correct on the empty case.

**Stack overflow on deep recursion.**
*Why:* Python's default recursion limit is 1000. A 10⁶-deep chain overflows. *What to do:* convert to iterative DFS with an explicit stack; or `sys.setrecursionlimit(10**6)` (still bounded by OS).

**Local-only "BST check" instead of bounds.**
*Why:* checking `left.val < node.val < right.val` recursively doesn't enforce the BST invariant globally — a left subtree might have a node larger than the *grandparent's* key. *What to do:* see [`03_bst_invariant.md`](03_bst_invariant.md) for the bounds-based validation.

**Mutating during traversal.**
*Why:* if recursion modifies the tree, later recursive calls may see a corrupted state. *What to do:* traverse first, mutate after; or make the mutation explicitly post-order so children are done before the parent.

## Real-world

**File systems** are trees: each directory has children. `find` walks recursively; `du` is a post-order traversal computing each subtree's total size.

**Compiler abstract syntax trees** represent program structure: a function is a node, its body a list of statements, each statement a sub-tree. Code generation walks the AST post-order (children's code emitted before the parent's combining logic).

**The DOM** in a browser is a tree of elements; CSS selectors `descendant > child > another` walk the tree per the relationship operators. `document.querySelector` is a tree-search.

**Database B-tree indexes** are trees with high branching factor (~100); a billion-row table has a 4-deep index, 4 disk reads per query.

## Cross-references

**Sister notes:**
- [`02_traversals.md`](02_traversals.md) — pre/in/post/level-order traversals.
- [`03_bst_invariant.md`](03_bst_invariant.md) — BST and the in-order trick.
- [`04_recursion_patterns.md`](04_recursion_patterns.md) — six common return-shape patterns.

**Master derivations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — balanced-tree O(log n).
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — the correctness shape for tree recursions.

**Problems applying these ideas:** every problem in this module's [`problems/`](../problems/).
