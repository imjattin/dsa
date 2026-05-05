# The BST Invariant

A binary search tree has one rule: for every node, everything in its left subtree is smaller, and everything in its right subtree is larger. This rule is what makes BSTs useful — it lets you search, insert, and delete in O(log n) on a balanced tree, because at each node you can eliminate half the remaining candidates.

The "for every node" part is recursive. The rule has to hold at the root, *and* at every descendant, all the way down. A tree where it only holds at the immediate parent-child level is not a BST, even if it looks like one locally.

## The invariant, written down

For every node `n` with key `k`:

```
every key in n.left  < k
every key in n.right > k
```

In the strict variant, equality is forbidden (no duplicates). Some BST variants allow duplicates by routing them consistently to one side; pick a convention and stick to it.

## Why this rule gives you O(log n) search

```python
def search(node, target):
    if not node: return None
    if node.val == target: return node
    if target < node.val:  return search(node.left, target)
    else:                  return search(node.right, target)
```

At each node you do one comparison. That comparison eliminates a whole subtree — by the invariant, every key in the unchosen subtree is on the wrong side of `node.val`, so none of them can equal `target`. You discard half the remaining candidates per step.

Halving the candidate space gives you log₂ n steps, so search costs **O(log n)** when the tree is balanced (height roughly `log n`). On an unbalanced tree, all bets are off — see below.

## A worked example

```mermaid
graph TD
    A["8"]:::root --> B["3"]
    A --> C["10"]
    B --> D["1"]
    B --> E["6"]
    C --> F[" "]:::null
    C --> G["14"]
    E --> H["4"]
    E --> I["7"]:::target
    G --> J["13"]
    G --> K[" "]:::null
    classDef root fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef target fill:#ff9800,color:#fff,stroke:#e65100,stroke-width:2px
    classDef null fill:transparent,stroke:transparent
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

Search for 7 (highlighted):

- At 8: 7 < 8, go left.
- At 3: 7 > 3, go right.
- At 6: 7 > 6, go right.
- At 7: match.

Three comparisons for 9 nodes. log₂(9) is about 3.17 — matches.

Search for 5:

- At 8: 5 < 8, left.
- At 3: 5 > 3, right.
- At 6: 5 < 6, left.
- At 4: 5 > 4, right.
- Null. Not found.

## In-order is sorted — the killer property

If you do an in-order traversal of a BST (left subtree, then node, then right subtree), the keys come out in sorted order. The proof is by induction:

- Empty tree emits nothing — sorted vacuously.
- Non-empty: the recursion emits the left subtree (every key less than `node.val`) in sorted order, then `node.val`, then the right subtree (every key greater than `node.val`) in sorted order. Concatenated, that's sorted.

This single fact powers most of the standard BST algorithms — validation, kth-smallest, range queries, predecessor and successor lookups.

## Validating a BST — and why the obvious check is wrong

The naive validation says "at every node, left.val < node.val < right.val, recursively." This is **not enough**. Here's a tree that passes the naive check but isn't a BST:

```
        10
       /  \
      5    15
          /  \
         6    20
```

At node 15, the immediate children are `6 < 15 < 20` — locally fine. But the BST invariant says every key in 10's right subtree must be greater than 10, and 6 is less than 10. The local check missed it because it never compared 6 to 10.

**The fix: pass bounds down the recursion.** Each recursive call carries a `(lo, hi)` pair telling it the open interval its keys must lie inside.

```python
def is_bst(root, lo=float('-inf'), hi=float('inf')):
    if not root: return True
    if not (lo < root.val < hi): return False
    return (is_bst(root.left,  lo, root.val) and
            is_bst(root.right, root.val, hi))
```

When you recurse left, the upper bound becomes `root.val` — every key in the left subtree must be less than the current node. When you recurse right, the lower bound becomes `root.val`. Bounds tighten cumulatively as you descend, so a violation against any ancestor is caught.

In the broken example above, the call on node 6 inherits the bounds `(10, 15)` — it has to be greater than 10 and less than 15. 6 fails the lower bound; the check returns false correctly.

This is the canonical "pass info down" recursion (Pattern 3 in [`04_recursion_patterns.md`](04_recursion_patterns.md)).

**Alternative.** Do an in-order traversal and check that the values come out strictly increasing. Same correctness, similar cost. The bounds version is cleaner for early termination on a violation.

## When the tree is unbalanced

If you insert keys in sorted order — `1, 2, 3, 4, 5, …` — into a plain BST, every new key lands at the rightmost leaf. The tree degenerates into a chain:

```
1
 \
  2
   \
    3
     \
      4
       \
        5
```

Now the height is `n` instead of `log n`. Search, insert, and delete all become **O(n)** — you may as well be using a linked list.

This is the canonical pathological case for unbalanced BSTs. Any input order that's already sorted (or nearly so) gives you the same disaster. In practice you almost never use a plain unbalanced BST in production code; you use a self-balancing variant.

## Self-balancing trees

These keep the height around `log n` no matter the insert order, by performing small structural rewrites (rotations) during insert and delete:

- **AVL trees.** At every node, `|height(left) - height(right)| <= 1`. This is the strictest balance condition, so AVL trees are very close to perfectly balanced — searches are slightly faster, but inserts and deletes do more rotations.
- **Red-black trees.** A looser balance condition: the longest root-to-leaf path is at most twice the shortest. Fewer rotations on update than AVL, slightly taller trees. C++'s `std::map` and `std::set`, and Java's `TreeMap` and `TreeSet`, are red-black trees.
- **B-trees.** A different design entirely: high branching factor (often around 100), used when nodes live on disk and you want to minimize the number of disk reads per lookup. SQL indexes are B-trees.

All three give **O(log n)** worst case for search, insert, and delete. The differences are in constants and in update cost.

## BST operations in brief

- **Search** (above) — descend by comparing, O(log n) on a balanced tree.
- **Insert** — descend like search; when you reach a null, attach the new node there.
- **Delete** — three cases:
  - Leaf: just remove.
  - One child: replace the node with its child.
  - Two children: replace the node's value with its in-order successor (the leftmost node of the right subtree), then delete that successor (which now has at most one child, falling into one of the simpler cases).
- **Range query `[a, b]`** — in-order, but skip subtrees entirely when their bounds fall outside `[a, b]`. O(log n + k) where k is the number of results.
- **K-th smallest** — augment each node with its subtree's size; descend by comparing `k` to the left subtree's size. O(log n) per query.

## Recognition signals

- "Sorted lookup with O(log n) operations" → BST or balanced variant.
- "Sorted iteration" → BST in-order.
- "K-th smallest / largest" → BST in-order, or quickselect on an array.
- "Range query [a, b]" → BST or segment tree.
- "Predecessor / successor of a key" → BST.

## Pitfalls

**Validating with a local-only check.** Discussed at length above — you have to pass bounds down or check in-order strictly increasing. Local comparisons against immediate children miss violations against ancestors.

**Inserting sorted data into an unbalanced BST.** Produces a chain, all operations become O(n). In production, always use a self-balancing tree (`std::map`, `TreeMap`) or a hash table (`unordered_map`) if equality lookup is all you need.

**Confusing duplicate-handling rules.** Some variants allow duplicates on the left, some on the right, some forbid them entirely. Strict-`<`/`>` (no duplicates) is simplest; pick that unless the problem says otherwise.

**Iterating a BST out of order and expecting sorted output.** Only in-order produces sorted output. If you stop early after `k` visits, you have the k smallest values.

## Real-world

**`std::map` and `std::set` in C++** are red-black trees. Operations are O(log n) guaranteed. The reason `unordered_map` is preferred when you only need equality lookup: O(1) average via hashing beats O(log n) via tree. The tree wins when you need range queries or sorted iteration — those operations are not available on a hash table.

**Java's `TreeMap` and `TreeSet`** — also red-black trees, same trade-offs.

**SQL B-tree indexes** are tree-structured with high branching factor. A range query like `WHERE date BETWEEN '2024-01-01' AND '2024-12-31'` descends to the start of the range, then walks the leaf-level linked list to the end. The high branching factor keeps the tree shallow, so a billion-row table is only about 4 levels deep.

**Linux's CFS scheduler** uses a red-black tree of runnable processes keyed by accumulated runtime. "Next process to run" is the leftmost node — the one that's gotten the least CPU time so far.

**Memory allocators** that track free regions often use an augmented BST (an interval tree). Allocating `n` bytes finds a fitting free region in O(log n).

## Cross-references

**Sister notes:** [`01_tree_basics.md`](01_tree_basics.md), [`02_traversals.md`](02_traversals.md), [`04_recursion_patterns.md`](04_recursion_patterns.md).

**Foundations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — the per-operation cost of balanced BSTs.
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — for the in-order-is-sorted proof.

**Problems applying these ideas:** [`03_validate_bst`](../problems/03_validate_bst/) (the canonical bounds validation), [`05_lca`](../problems/05_lca/).
