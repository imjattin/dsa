# Tree Traversals

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A tree's nodes can be visited in many orders, but four are canonical: **pre-order, in-order, post-order, level-order.** The first three are *DFS* variants — they walk a path deep into the tree and backtrack, differing only in *when* the current node is visited relative to its subtrees. The fourth is *BFS* — visiting nodes level by level.

Each ordering exists because it makes a different family of problems trivial:

- **Pre-order** (root, left, right): natural for *copying* / *serializing* a tree.
- **In-order** (left, root, right): on a *binary search tree*, produces nodes in sorted order. The basis for "validate BST," "kth smallest in BST," "BST range sum."
- **Post-order** (left, right, root): visits children before the parent — used when the parent's computation *depends on* the children's results.
- **Level-order** (BFS): visits all distance-`k` nodes before any distance-`(k+1)`. Used for "minimum-depth path," "level summaries," "tree-width."

## First-principles construction

The three DFS orders share the same recursion skeleton; they differ only in *where* the `visit(node)` call appears.

```python
def preorder(node):
    if not node: return
    visit(node)               # before children
    preorder(node.left)
    preorder(node.right)

def inorder(node):
    if not node: return
    inorder(node.left)
    visit(node)               # between children
    inorder(node.right)

def postorder(node):
    if not node: return
    postorder(node.left)
    postorder(node.right)
    visit(node)               # after children
```

Level-order is fundamentally different — it can't be done by structural recursion (recursion goes depth-first); it needs a queue.

```python
from collections import deque

def levelorder(root):
    if not root: return
    q = deque([root])
    while q:
        node = q.popleft()
        visit(node)
        if node.left:  q.append(node.left)
        if node.right: q.append(node.right)
```

## The invariant

> **DFS:** at the moment `visit(node)` is called, the node's "visit position" relative to its subtrees is fixed (before/between/after).
>
> **BFS:** at the moment `visit(node)` is called, every node at depth less than `node`'s has already been visited.

These invariants are what make each ordering useful for its problem family.

## Mechanics with a trace

For the tree:

```mermaid
graph TD
    F[F]:::root --> B[B]
    F --> G[G]
    B --> A[A]
    B --> D[D]
    G --> nullL[" "]:::null
    G --> I[I]
    D --> C[C]
    D --> E[E]
    I --> H[H]
    I --> nullR[" "]:::null
    classDef root fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef null fill:transparent,stroke:transparent
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

| Order | Visit sequence |
|---|---|
| Pre-order | F, B, A, D, C, E, G, I, H |
| In-order | A, B, C, D, E, F, G, H, I (alphabetical — this happens to be a BST) |
| Post-order | A, C, E, D, B, H, I, G, F |
| Level-order | F, B, G, A, D, I, C, E, H |

## Why each ordering exists (correctness perspectives)

**Pre-order = "this node, then explore both subtrees."** Use when you need the parent's value *before* you've processed the children — e.g., serializing the tree (the root tells the consumer "I'm a node with these properties; now expect my left subtree, then my right").

**In-order = "process left subtree, this node, then right subtree."** On a BST (where left < node < right recursively), this enumerates nodes in sorted order — by structural induction:
- *Base:* empty tree emits nothing (sorted by convention).
- *Inductive step:* if the recursion correctly enumerates the left subtree (all values < node) in sorted order, then emits `node`, then enumerates the right subtree (all values > node) in sorted order, the concatenation is sorted by transitivity.

This is *the* killer property of BSTs and underwrites half the BST algorithms.

**Post-order = "explore both subtrees, then this node."** Use when the parent's computation depends on the children's results: subtree sums, max-depth, "is this subtree balanced?" The canonical recursion pattern (height, sum, count) is implicitly post-order — the recursive calls happen before the combine step.

**Level-order = "this node, then everything at the next depth."** The first time BFS reaches a node, it's via the *shortest* path from root. Used for shortest-distance / minimum-depth problems.

## Why fast — O(n) per traversal

Each node is visited exactly once; constant work per node (push to queue, pop from queue, or one comparison). **Total: O(n) time.**

Space:
- DFS recursive: O(h) for the call stack (h = tree height; balanced: log n; degenerate: n).
- DFS iterative with explicit stack: O(h) too.
- BFS: O(w) for the queue (w = max width; balanced: ~n/2 at the bottom level; degenerate path: 1).

## Variations

**Iterative in-order via explicit stack.** A common interview question. The state machine: walk left as far as possible (pushing each node), pop and visit, then move to the right subtree.

```python
def inorder_iter(root):
    stack = []
    node = root
    while node or stack:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        visit(node)
        node = node.right
```

The "walk left, push, pop-and-visit, go right" pattern emerges directly from the recursion's call-stack behavior.

**Morris traversal** (in-order without a stack, O(1) space). Use spare `null` right-pointers to temporarily store "thread" links back to in-order successors. Niche but useful for memory-constrained environments.

**Reverse level-order.** Push to a stack instead of visiting immediately; pop after BFS finishes.

**Zig-zag (boustrophedon) level-order.** Alternating left-to-right and right-to-left per level. BFS with a per-level list, reversing every other.

## Recognition triggers

- "Validate BST" / "kth smallest in BST" / "BST sorted iteration" → in-order.
- "Free / serialize / clone tree" → pre-order or post-order.
- "Compute property based on subtree results" → post-order (implicit in the recursion).
- "Level summaries" / "shortest path in tree" / "by depth" → level-order (BFS).

## Pitfalls

**Confusing in-order with sorted iteration on a non-BST.**
*Why:* in-order on a BST is sorted; on a general tree, it's just an arbitrary order. *What to do:* the "sorted" property is *only* a BST guarantee.

**Marking visited at dequeue time in BFS.**
*Why:* same node might be enqueued multiple times before it's dequeued. *What to do:* mark visited at *enqueue* time (this matters more in graphs than trees, but the rule is the same).

**Skipping the `if node.left: ...` check before enqueuing in BFS.**
*Why:* enqueueing `null` makes `popleft` return null and `visit(null)` crashes. *What to do:* always check before enqueuing.

**Using DFS recursion when the tree might be deep.**
*Why:* stack overflow. *What to do:* iterative DFS with explicit stack.

## Real-world

The **Linux `find` command** is a tree DFS, defaulting to pre-order. `find -depth` runs post-order — useful for "remove a directory and all its contents" (children removed before the parent).

**Compiler code generation** uses post-order on the AST: children's code emitted first; parent's combining instructions follow.

**Markdown / HTML rendering** uses pre-order: write the opening tag, recurse into children, write the closing tag.

**Web crawler frontiers** use BFS: shallow links before deep ones, so the most relevant pages are crawled first.

## Cross-references

**Master derivations consumed:** [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — correctness of in-order on BSTs.

**Sister notes:** [`01_tree_basics.md`](01_tree_basics.md), [`03_bst_invariant.md`](03_bst_invariant.md), [`04_recursion_patterns.md`](04_recursion_patterns.md).

**Problems applying these ideas:** [`04_level_order`](../problems/04_level_order/) (BFS), [`03_validate_bst`](../problems/03_validate_bst/) (in-order or bounds), [`07_serialize`](../problems/07_serialize/) (pre-order with null markers).
