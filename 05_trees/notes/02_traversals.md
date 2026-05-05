# Tree Traversals

A tree's nodes can be visited in many orders, but four of them come up over and over again: **pre-order, in-order, post-order, and level-order.** The first three are depth-first — you walk down a path as far as you can, then backtrack — and they differ only in *when* you visit the current node relative to its subtrees. The fourth is breadth-first — you sweep across one whole level before moving to the next.

Each ordering exists because it makes a different family of problems easy.

## The four traversals in plain English

**Pre-order.** You visit the node before its children. Useful for making a copy of the tree or serializing it — you write out the parent, then everything below it. The reader sees "I'm a node with this value; now expect my left subtree, then my right."

**In-order.** You visit the left subtree, then the node, then the right subtree. For a BST, this visits nodes in sorted order. Useful when the tree's structure encodes order — validating a BST, finding the kth-smallest value, doing a range query.

**Post-order.** Children before the node. Useful when a node's value depends on its children's values — like computing the size or sum of each subtree. The recursive calls already happened by the time you do the combine step, so the children's answers are sitting right there.

**Level-order (BFS).** Visit all nodes at depth 1, then all at depth 2, and so on. Useful for shortest path or layer-by-layer processing — the first time you see a node, you've reached it via the shortest path.

## The recursive skeletons

The three depth-first orders share the same recursion. They differ only in *where* the `visit(node)` call sits.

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

Level-order is different. Recursion is depth-first by nature, so you can't get level-order out of a recursive walk. You need a queue.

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

The queue holds the "frontier" — every node we've seen but not yet visited. Each iteration pops the oldest one (FIFO), visits it, and pushes its children to the back. Because children go in after every node already in the queue, you never visit a deeper node before a shallower one.

## What each traversal guarantees

- **Pre-order:** by the time you visit a node, you haven't yet visited any of its descendants.
- **In-order:** by the time you visit a node, you've visited every node in its left subtree but none in its right.
- **Post-order:** by the time you visit a node, you've already visited every one of its descendants.
- **Level-order:** by the time you visit a node, you've visited every node at a smaller depth.

These guarantees are what make each ordering useful for its problem family.

## A worked example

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
| In-order | A, B, C, D, E, F, G, H, I (alphabetical — this is a BST) |
| Post-order | A, C, E, D, B, H, I, G, F |
| Level-order | F, B, G, A, D, I, C, E, H |

Notice that in-order on this tree comes out alphabetical: that's because the tree happens to satisfy the BST invariant, and in-order on a BST is always sorted (proved below).

## Why each ordering is useful

**Pre-order — "this node, then explore both subtrees."** Use when the parent's value needs to come out before anything below it. Serializing a tree to a string, writing out a Markdown document tag-first, copying a tree to a new structure — all natural in pre-order.

**In-order — "left subtree, this node, right subtree."** On a BST (where left < node < right at every node), this enumerates keys in sorted order. The proof is by induction on the tree structure:
- Empty tree emits nothing — sorted vacuously.
- Non-empty: the recursion emits the left subtree (all values less than `node.val`) in sorted order, then `node.val`, then the right subtree (all values greater than `node.val`) in sorted order. Concatenated, that's sorted.

This single fact powers half the BST algorithms — validation, kth-smallest, range queries.

**Post-order — "explore both subtrees, then this node."** Use when the parent's computation needs the children's results. Subtree sums, max depth, "is this subtree balanced?", "delete this directory and everything below it" (you remove the contents before the directory itself). Most of the standard recursive tree algorithms (height, sum, count) are implicitly post-order — the recursive calls happen before the combine step.

**Level-order — "this node, then everything at the next depth."** The first time BFS reaches a node, it's via the shortest path from the root. Used for "minimum depth," "level summaries," "cousins in a tree," "tree width."

## How fast and how much memory

Each of the four traversals visits every node exactly once, doing constant work per node, so they're all **O(n)** in time.

Memory is where they differ:

- **Recursive DFS:** O(h) for the call stack, where `h` is the tree's height. A balanced tree gives O(log n); a tree that's degenerated into a chain gives O(n).
- **Iterative DFS with an explicit stack:** also O(h) — you're storing the same path of ancestors, just on the heap instead of the call stack.
- **BFS:** O(w) for the queue, where `w` is the tree's maximum width. For a balanced binary tree the bottom level has roughly n/2 nodes, so BFS uses around n/2 memory; for a degenerate chain the queue never holds more than 1 or 2 nodes at a time.

So balanced trees: DFS uses O(log n), BFS uses O(n). Degenerate trees: DFS uses O(n), BFS uses O(1). Pick based on which you expect.

## Iterative in-order with an explicit stack

A common interview question. You can do in-order iteratively by reproducing what the recursive call stack would do — walk left as far as you can (pushing each node), then pop, visit, and move to the right child.

```python
def inorder_iter(root):
    stack = []
    node = root
    while node or stack:
        while node:           # walk left as far as possible
            stack.append(node)
            node = node.left
        node = stack.pop()    # leftmost unvisited
        visit(node)
        node = node.right     # now do the right subtree
```

The pattern is "walk left, push, pop-and-visit, go right." It's exactly what the recursion does — the inner `while node` loop is the chain of recursive calls into the left subtree; the pop is the return from those calls; the move to `node.right` is the in-order recursion's third step. Time is O(n), space is O(h) for the stack.

## Morris traversal — in-order in O(1) space

If you want in-order without a recursion stack and without an explicit stack — say, you're memory-constrained, or you want to avoid the recursion overhead in a tight loop — there's a clever trick called Morris traversal that uses **O(1) extra space** by temporarily borrowing the tree's own null pointers.

The idea: in any subtree, the node visited just before the current one (in in-order) is the *rightmost* node of the current node's left subtree (its in-order predecessor). That predecessor's `right` pointer is null. So before descending into the left subtree, set the predecessor's `right` to point back to the current node — that's a "thread" you'll use to climb back. After visiting the left subtree, you'll arrive at the current node via that thread; restore the thread to null and move right.

```python
def inorder_morris(root):
    node = root
    while node:
        if not node.left:
            visit(node)
            node = node.right
        else:
            # find in-order predecessor (rightmost in left subtree)
            pred = node.left
            while pred.right and pred.right is not node:
                pred = pred.right
            if not pred.right:
                pred.right = node           # set the thread, descend left
                node = node.left
            else:
                pred.right = None           # thread already used; restore and visit
                visit(node)
                node = node.right
```

You're worth knowing about because it shows how the standard "stack" trick can sometimes be replaced with structural rewiring. Time is still O(n) (each edge is traversed at most twice — once descending, once via a thread).

## Other useful variations

**Reverse level-order.** Push nodes onto a stack as BFS visits them; pop the stack at the end. You get bottom level first.

**Zig-zag level-order.** Alternate left-to-right and right-to-left at each level. Easiest to do BFS one level at a time and reverse every other level's list.

**Iterative pre-order and post-order.** Pre-order with a stack: push root, then in the loop pop, visit, push right, push left (right pushed first so left comes out first). Post-order is trickier; the cleanest version is "modified pre-order" (root, right, left) reversed.

## Recognition signals

- "Validate BST," "kth smallest in BST," "BST sorted iteration" → in-order.
- "Serialize / clone / pretty-print tree" → pre-order or post-order, depending on whether the parent's data should come before or after the children's.
- "Compute a property of each subtree" → post-order (often implicit in the recursive call).
- "Level summaries," "shortest path in a tree," "by depth" → level-order (BFS).

## Pitfalls

**Expecting in-order to give sorted output on a non-BST.** In-order on a BST is sorted. On any other tree, it's just an arbitrary order determined by the tree's shape. The "sorted" property is purely a BST guarantee.

**Marking visited at dequeue time in BFS.** If you mark a node visited only when you pop it, you may have already enqueued it multiple times. Mark it visited *when you enqueue it*. (This matters more in graphs than in trees, but the rule is the same.)

**Pushing null children to the BFS queue.** If you skip the `if node.left:` check and unconditionally enqueue, you'll later pop a null and crash. Always guard the enqueue.

**Recursive DFS on a tree that might be very deep.** You'll blow the call stack. Either switch to iterative DFS, or raise the recursion limit, or convert to BFS (which doesn't use the call stack).

## Real-world

**The Linux `find` command** is a tree DFS, defaulting to pre-order. `find -depth` runs post-order — necessary for "remove a directory and its contents," because the directory itself can't be removed until it's empty.

**Compiler code generation** uses post-order on the AST. To emit code for `a + b`, you first emit code for `a`, then for `b`, then the add instruction — children before the combining step, exactly post-order.

**HTML and Markdown rendering** use pre-order: write the opening tag, recurse into the children, write the closing tag.

**Web crawler frontiers** are typically BFS-based: shallow links explored before deep ones, so the most relevant pages are discovered first within a budget.

## Cross-references

**Sister notes:** [`01_tree_basics.md`](01_tree_basics.md), [`03_bst_invariant.md`](03_bst_invariant.md), [`04_recursion_patterns.md`](04_recursion_patterns.md).

**Foundations consumed:** [structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — the proof that in-order on a BST is sorted.

**Problems applying these ideas:** [`04_level_order`](../problems/04_level_order/) (BFS), [`03_validate_bst`](../problems/03_validate_bst/) (in-order or bounds), [`07_serialize`](../problems/07_serialize/) (pre-order with null markers).
