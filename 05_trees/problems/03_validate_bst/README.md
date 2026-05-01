# Validate Binary Search Tree

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the root of a binary tree, return `true` if it is a valid BST: at every node, all values in the left subtree are *strictly less than* the node's value, and all values in the right subtree are *strictly greater* — recursively.

**Example:** the tree
```
    5
   / \
  3   7
 / \   \
1   4   8
```
is a valid BST. The tree
```
    5
   / \
  3   7
 / \
1   6
```
is **not** — `6` is in 5's left subtree but `6 > 5`.

## Naive baseline

A common (wrong) attempt: at each node, check that `node.left.val < node.val < node.right.val`. **This is the canonical wrong answer** — it doesn't enforce the *recursive* invariant. Counterexample:

```
    10
   /  \
  5    15
      /  \
     6    20
```

Here, locally at node 15: `6 < 15 < 20` ✓. But `6 < 10` and `6` is in *10's right subtree*, where every value should be > 10. The naive check misses this.

## The real idea

**Pattern 3 from [`04_recursion_patterns.md`](../../notes/04_recursion_patterns.md)**: pass *bounds* down the recursion. Every node carries with it a lower and upper bound it must satisfy. As we descend left, the upper bound tightens to the parent's value; as we descend right, the lower bound tightens to the parent's value.

This propagates the *recursive* BST invariant correctly: a value valid locally might still be outside the bounds inherited from ancestors.

The full derivation is in [`03_bst_invariant.md`](../../notes/03_bst_invariant.md).

## Algorithm

```python
def is_bst(node, lo=float('-inf'), hi=float('inf')):
    if not node: return True
    if not (lo < node.val < hi): return False
    return (is_bst(node.left,  lo, node.val) and
            is_bst(node.right, node.val, hi))
```

**Alternative: in-order traversal, check strictly increasing.**

```python
def is_bst_inorder(root):
    prev = float('-inf')
    stack = []
    node = root
    while node or stack:
        while node:
            stack.append(node); node = node.left
        node = stack.pop()
        if node.val <= prev: return False
        prev = node.val
        node = node.right
    return True
```

Both work. The bounds version is the more general pattern (recursion + extra-info-down); the in-order version exploits the BST-specific property "in-order is sorted iff valid BST."

## Execution trace — the counterexample tree (10 → 5, 15 → 6, 20)

| call | node.val | bounds (lo, hi) | check | recursion |
|---|---|---|---|---|
| is_bst(10) | 10 | (-∞, ∞) | -∞ < 10 < ∞ ✓ | recurse |
| is_bst(5) | 5 | (-∞, 10) | -∞ < 5 < 10 ✓ | leaves return true |
| is_bst(15) | 15 | (10, ∞) | 10 < 15 < ∞ ✓ | recurse |
| is_bst(6) | 6 | (10, 15) | **10 < 6? FALSE** | return false |

Without the bounds, the algorithm would have returned true. With them, the violation is caught.

## Invariant

> **At every recursive call, `is_bst(node, lo, hi)` returns true iff every value in the subtree rooted at `node` is strictly within `(lo, hi)` *and* the subtree is a valid BST internally.**

The tightening of bounds during recursion encodes the cumulative BST constraint inherited from ancestors.

## Why it works

**Establishment.** `is_bst(null, _, _) = true`. Empty subtree trivially satisfies any bounds and is a valid BST.

**Preservation.** Assume the recursion holds for the children:
- `is_bst(node.left, lo, node.val)` returns true iff every left-subtree value is in `(lo, node.val)` and the left subtree is a valid BST.
- `is_bst(node.right, node.val, hi)` returns true iff every right-subtree value is in `(node.val, hi)` and the right subtree is a valid BST.

If both children's recursions return true *and* `lo < node.val < hi`, then the entire subtree rooted at `node` satisfies all bounds and is internally valid. Return true. Otherwise, return false.

**The tightening is correct.** When we recurse left from `node`, the upper bound becomes `node.val` (every value in the left subtree must be < node.val by the BST invariant). When we recurse right, the lower bound becomes `node.val`. The original `lo` and `hi` (inherited from ancestors) propagate further down — combining all ancestor constraints.

**Consequence.** At the root, `is_bst(root, -∞, ∞)` returns true iff the entire tree is a valid BST.

**Termination.** Each call processes a strictly-smaller subtree.

## Complexity

**Time: O(n).** Each node visited once. Two comparisons per node.

**Space: O(h).** Recursion stack; balanced: O(log n), degenerate: O(n).

## Library calls used

- **Python `float('-inf')` / `float('inf')`** — IEEE 754 infinity, supports comparison with all finite numbers.
- **C++ `LONG_MIN` / `LONG_MAX`** (or `std::numeric_limits<long long>::min/max`) — needed because node values can be `INT_MIN` or `INT_MAX`, which would conflict with using `INT_MIN/MAX` as sentinels.
- **JavaScript `Number.NEGATIVE_INFINITY` / `Number.POSITIVE_INFINITY`** — IEEE 754 infinity.

## Recognition signals

- "Validate / check property of a tree where the property depends on ancestors" → Pattern 3 (pass info down).
- "BST validation" specifically → bounds, OR in-order traversal with strictly-increasing check.
- "BST-specific property + need ancestor context" → bounds.

## Pitfalls

**The local-only check (the wrong answer).**
*Why:* doesn't enforce the recursive invariant. *What to do:* use bounds or in-order.

**Using `INT_MIN` / `INT_MAX` as bounds when node values can be at the extremes.**
*Why:* a tree with a node whose value is `INT_MIN` would have `lo = INT_MIN` initially, and the check `lo < node.val` would fail (`INT_MIN < INT_MIN` is false). *What to do:* in C++, use `long long` for bounds, or use a "no bound yet" sentinel (`std::optional<int>`).

**Allowing equality.**
*Why:* the strict BST forbids duplicates. `lo < node.val < hi` (strict). Some BST variants allow equality on one side; pick one and apply consistently. *What to do:* this problem says "strictly less than / strictly greater than" → strict.

**Mutating in-order checks across recursion.**
*Why:* the in-order variant uses a `prev` value across recursive calls; in Python, you need either a mutable wrapper or an iterative in-order. *What to do:* the iterative version is cleanest in Python; recursive needs `nonlocal` or a class member.

## Real-world

**Database integrity checks** for tree-structured indexes verify the BST invariant (or its B-tree generalization) using exactly this bounded-recursion idea — Postgres' `pg_amcheck` walks B-tree indexes verifying that every node's keys are within the bounds inherited from the parent.

In **compiler optimization**, "is this dominator tree well-formed?" uses a similar parent-bounds-passed-down recursion.

The bounds technique generalizes to any property of trees that depends on ancestors — "is every node's value greater than the *minimum value seen along the path from root*?" follows the same shape.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
