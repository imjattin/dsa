# BST — The Invariant That Powers Everything

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A **binary search tree** (BST) is a binary tree where, for every node, **all keys in the left subtree are less than the node's key, and all keys in the right subtree are greater**. The "for every node" is recursive — it must hold at every internal node, not just the root.

The BST invariant unlocks **O(log n)** for search, insert, and delete *when the tree is balanced*. Without balance, the tree can degenerate into a linear chain (e.g., inserting `1, 2, 3, …, n` into an unbalanced BST), and operations become O(n). Self-balancing variants (AVL, red-black) enforce balance at the cost of rebalancing operations on insert/delete; their O(log n) guarantee is *worst case*, not just average.

The killer property: **in-order traversal of a BST visits keys in sorted order.** This single fact is the basis for half the BST algorithms — validation, kth-smallest, range queries.

## First-principles construction

Take a binary tree. Add the rule: at every node `n` with key `k`,

```
all keys in n.left  < k
all keys in n.right > k
```

(Equality is forbidden in the strict variant; some BST variants allow duplicates by routing them consistently to one side.)

Search becomes simple:

```python
def search(node, target):
    if not node: return None
    if node.val == target: return node
    if target < node.val:  return search(node.left, target)
    else:                  return search(node.right, target)
```

At each node, one comparison decides which subtree to descend into. The other subtree is *eliminated entirely* — its keys can't possibly equal the target. This is "halving the candidate space," exactly the structure that gives [`O(log n)` via master derivation #3](../../00_foundations/02_complexity.md#why-log-n-exists), provided the tree is balanced.

## The invariant

> **For every node `n` with key `k`, every key in `n.left` is strictly less than `k`, and every key in `n.right` is strictly greater than `k`.**

This is *recursive* — it holds at the root *and* at every descendant. A common bug is checking only the immediate children: a node with `n.left.val < n.val` and `n.right.val > n.val` looks valid locally but might violate the invariant globally (e.g., `n.left` has a sub-descendant with key `> n.val`). See "Pitfalls" below.

## Mechanics with a trace — search

BST:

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

Search for 7 (highlighted orange above):

- At 8: 7 < 8 → go **left**.
- At 3: 7 > 3 → go **right**.
- At 6: 7 > 6 → go **right**.
- At 7: match. Return.

3 comparisons, depth 3 — `O(log n)` for a tree of size n = 9 with depth 3. (`log₂(9) ≈ 3.17`, matches.)

Search for 5:
- At 8: 5 < 8 → left.
- At 3: 5 > 3 → right.
- At 6: 5 < 6 → left.
- At 4: 5 > 4 → right.
- At null: not found. Return null.

## Why correct (the invariant + halving)

**Search.** At each step, the comparison `target < node.val` (or >) decides which subtree contains *all keys consistent with the target*. The other subtree is provably *empty of the target* — by the BST invariant, every key in the unchosen subtree is on the wrong side of `node.val`, so none can equal `target`. Discard.

**In-order traversal is sorted.** By [structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques):
- *Base:* empty tree emits nothing (sorted vacuously).
- *Inductive step:* assume in-order on each subtree produces sorted output. Then in-order on `node` emits: (sorted left subtree, all values < `node.val`), (`node.val`), (sorted right subtree, all values > `node.val`). Concatenated, the output is sorted by transitivity.

This is *the* property that makes "validate BST," "kth smallest," and "BST range query" O(n) one-pass algorithms.

## Why fast — O(log n) per operation, when balanced

For a balanced BST (height `h = O(log n)`), each operation descends one path → O(h) = O(log n).

For a degenerate BST (chain), height = n → O(n) per operation. **Inserting sorted data into an unbalanced BST is the canonical pathological case** — every insert lands at the deepest leaf, the tree is a chain, all operations become linear.

**Self-balancing variants** prevent this:
- **AVL trees** maintain `|height(left) − height(right)| ≤ 1` at every node. Strictest balance, more rotations on insert/delete.
- **Red-black trees** maintain a looser invariant (path lengths differ by at most 2×) but with fewer rotations. `std::map` and Java `TreeMap` are red-black trees.
- **B-trees** (high branching factor) are used for disk-resident structures.

All three are O(log n) worst case for search/insert/delete.

## Validating a BST — the bounds technique

The naive validation (check `left.val < node.val < right.val` recursively) is **wrong**. Consider:

```
        10
       /  \
      5    15
          /  \
         6    20
```

The right subtree of 10 is `15 → (6, 20)`. At node 15, the immediate children are `6 < 15 < 20` — locally valid. But `6 < 10` — *every* key in 10's right subtree should be > 10, and 6 violates this. The local check missed it.

**The fix: pass *bounds* down the recursion.**

```python
def is_bst(root, lo=float('-inf'), hi=float('inf')):
    if not root: return True
    if not (lo < root.val < hi): return False
    return (is_bst(root.left, lo, root.val) and
            is_bst(root.right, root.val, hi))
```

When recursing left, the upper bound becomes `root.val` (every key in left must be < root). When recursing right, the lower bound becomes `root.val`. The bounds tighten cumulatively as we descend; a violation at any level is caught.

**Alternative: in-order traversal, check strictly increasing.** Same correctness; uses O(n) space if the in-order list is materialized, or O(h) recursion stack if checked one element at a time.

## Variations

- **Insert** — descend like search; on finding `null`, attach the new node there.
- **Delete** — three cases: leaf (just remove), one child (replace with child), two children (replace with in-order successor or predecessor, then recursively delete that). The two-children case is the trickiest.
- **Range query `[a, b]`** — in-order, but skip subtrees entirely when their bounds don't intersect the query range. O(log n + result size).
- **K-th smallest** — augment nodes with subtree size; descend by comparing `k` to left subtree size. O(log n) per query.

## Recognition triggers

- "Sorted lookup with O(log n) operations" → BST or balanced variant.
- "Sorted iteration" → BST in-order.
- "K-th smallest / largest" → BST in-order or quickselect.
- "Range query [a, b]" → BST or segment tree.
- "Predecessor / successor of a key" → BST.

## Pitfalls

**Local-only "BST check."**
*Why:* doesn't enforce the invariant globally. *What to do:* use bounds (this file's "validate" section) or in-order strictly-increasing.

**Inserting sorted data into an unbalanced BST.**
*Why:* produces a chain → O(n) per operation. *What to do:* use AVL, red-black, or randomly-shuffled insert order. In production, `std::map` / `TreeMap` always balance.

**Confusing duplicate-handling rules.**
*Why:* some variants allow duplicates on the left, some on the right, some forbid. *What to do:* the strict-`<`/`>` variant forbids duplicates and is the simplest; pick it unless the problem says otherwise.

**Iterating a BST out-of-order and expecting sorted.**
*Why:* only in-order is sorted. *What to do:* always in-order for sorted; stop after k for k-th-smallest.

## Real-world

**`std::map` and `std::set` in C++** are red-black trees. Operations are O(log n) guaranteed. The reason `unordered_map` is preferred when only equality lookup is needed: O(1) average (hash) beats O(log n) (tree) for that single operation. The tree wins when range queries / sorted iteration are needed.

**Java `TreeMap` and `TreeSet`** — same red-black tree.

**SQL B-tree indexes** are tree-structured (high branching factor). Range queries (`WHERE date BETWEEN '2024-01-01' AND '2024-12-31'`) are answered by descending to the start of the range, then walking the tree's leaf-level linked list to the end.

**Linux's CFS scheduler** uses a red-black tree of processes keyed by virtual runtime; "next process to run" is the leftmost (smallest virtual runtime).

**OS interval-tree-based memory managers** track free regions in an augmented BST; allocating `n` bytes finds a fitting free region in O(log n).

## Cross-references

**Master derivations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — for the per-operation cost of balanced BSTs.
- [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — for the in-order-is-sorted proof.

**Sister notes:** [`01_tree_basics.md`](01_tree_basics.md), [`02_traversals.md`](02_traversals.md), [`04_recursion_patterns.md`](04_recursion_patterns.md).

**Problems applying these ideas:** [`03_validate_bst`](../problems/03_validate_bst/) (the canonical bounds-validation), [`05_lca`](../problems/05_lca/) (BST-flavored LCA can use the invariant; the general-tree version is in this module's problems).
