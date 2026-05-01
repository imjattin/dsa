# Lowest Common Ancestor Of A Binary Tree

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a binary tree and two nodes `p` and `q`, return their **lowest common ancestor** (LCA): the deepest node that has both `p` and `q` as descendants. By convention, a node is a descendant of itself.

**Example:** for the tree
```
        3
       / \
      5   1
     / \ / \
    6  2 0  8
      / \
     7   4
```
LCA(5, 1) = 3 (root). LCA(5, 4) = 5 (5 is an ancestor of 4). LCA(7, 4) = 2 (their immediate common ancestor).

## Naive baseline

For each node, check whether *both* `p` and `q` are descendants (an O(n) descendant scan per node). The deepest such node is the LCA. O(n²) total. **Rejected** in favor of the natural recursion which does it in one O(n) pass.

A different naive: BFS to find paths from root to `p` and to `q`; LCA is the last shared node. O(n) but uses O(n) extra space for paths.

## The real idea

**Pattern 4 from [`04_recursion_patterns.md`](../../notes/04_recursion_patterns.md)** (recursion + tuple-style return). Each recursive call asks: *did I find p, q, or their LCA in this subtree?* The return value is one of:

- **The LCA itself** if both targets are in this subtree.
- **`p` or `q`** if only one is in this subtree.
- **`null`** if neither is.

The combine step at each node:
- If `node == p` or `node == q`: return `node` (a node is its own descendant).
- Recurse left; recurse right.
- If both children's recursions returned non-null: this node is the LCA — return `node`.
- Otherwise, return whichever child's recursion was non-null (or null).

The first early-return ("if `node == p` or `q`, return immediately") is the trick that handles the case where one target is an ancestor of the other.

## Algorithm

```python
def lca(node, p, q):
    if not node: return None
    if node == p or node == q: return node
    left  = lca(node.left,  p, q)
    right = lca(node.right, p, q)
    if left and right: return node          # p and q in different subtrees → node is LCA
    return left or right                    # at most one side; propagate it (or null)
```

## Execution trace — LCA(7, 4)

| call | result before recursion | left return | right return | post-recursion logic | return |
|---|---|---|---|---|---|
| lca(3) | not 7 or 4; recurse | (from lca(5)) | (from lca(1)) | one is null, propagate | propagate |
| lca(5) | not 7 or 4; recurse | (from lca(6)) | (from lca(2)) | one null | propagate |
| lca(6) | leaf, no kids | null | null | null | null |
| lca(2) | not 7 or 4; recurse | (from lca(7)) = 7 | (from lca(4)) = 4 | both non-null → 2 is LCA | **2** |
| (back up) lca(5) | left=null, right=2 | — | — | one non-null | propagate **2** |
| lca(1) (no targets) | — | null | null | — | null |
| (back up) lca(3) | left=2, right=null | — | — | one non-null | propagate **2** |

Final: 2. ✓

For LCA(5, 4): when we reach lca(5), we hit `node == p` (5 is `p`) and return 5 *immediately*, without descending. At lca(3), left = 5, right = null → return 5. **5 is correctly identified as the LCA**, even though 4 is in 5's subtree — the recursion never "knew" 4 was there, but the early-return semantics handle this case implicitly.

## Invariant

> **`lca(node, p, q)` returns:**
> - `node` if both `p` and `q` are in the subtree rooted at `node` *and* their LCA is at `node` (i.e., they're in different child subtrees, or one of them *is* `node`).
> - `p` if only `p` is in the subtree (and `q` is not).
> - `q` if only `q` is in the subtree.
> - `null` if neither is in the subtree.

The four-case structure is what the post-recursion logic encodes.

## Why it works

**Establishment.** `lca(null, p, q) = null` — empty subtree contains neither. Correct.

**Preservation by cases.**

*Case A: `node == p` (or `node == q`).* Return `node`. Why this is correct:
- If `q` is also in this subtree → `node` is `p`, which is an ancestor of `q` (or vice versa), and is therefore the LCA. The returned value `node` propagates upward as the LCA.
- If `q` is *not* in this subtree → returning `node` (= `p`) signals to the parent "I found `p` but not `q`." The parent then looks at the other child's return; if that's `q`, the parent is the LCA.

The early return is what makes "one target is an ancestor of the other" work. We don't need to *know* `q` is below; we just signal "found `p`" and let the parent handle the cases.

*Case B: `node ≠ p, q`. Recurse into both subtrees.* Three sub-cases on the children's results:
- Both non-null → both targets are in different subtrees of `node` → `node` is the LCA. Return `node`.
- Exactly one non-null → both targets (or only one) are in that one subtree; the recursive call has already determined the right answer (LCA if both, or `p`/`q` if only one). Propagate.
- Both null → neither target in this subtree. Return null.

**Consequence.** At the root, if both targets exist, the recursion returns the LCA. If only one exists, it returns that target (the problem guarantees both exist, so this case doesn't arise on valid input).

**Termination.** Each call processes a strictly-smaller subtree.

## Complexity

**Time: O(n).** Each node visited at most once in the worst case (early returns can prune, but worst case is the whole tree).

**Space: O(h).** Recursion stack.

## Library calls used

None. Pure recursion + tree traversal.

## Recognition signals

- "Lowest common ancestor" / "deepest common ancestor" / "meeting point of two paths" → Pattern 4.
- "Find any node that has both X and Y as descendants" → similar.
- BST-specific LCA can use the BST invariant (descend until split point) for O(h) without exploring both subtrees.

## Pitfalls

**Forgetting the early return on `node == p or q`.**
*Why:* the case where one target is an ancestor of the other (e.g., LCA(5, 4) with 5 ancestor of 4) is handled *only* by the early return. Without it, the recursion would descend into 5's subtree, find 4, return 4, and at 5 you'd have left = 4 and right = null → return 4. **Incorrect — should be 5.** *What to do:* always check `if node == p or node == q: return node` before recursing.

**Comparing values instead of node identity.**
*Why:* if the tree has duplicate values, `node.val == p.val` matches the wrong node. *What to do:* compare `node == p` (identity) when `p` is a node reference.

**Confusing "lowest" with "highest" common ancestor.**
*Why:* "lowest" means *deepest in the tree* (closest to the targets). "Highest" would be the root. *What to do:* read carefully; "lowest" is standard.

**Over-engineering with parent pointers.**
*Why:* with parent pointers, you could walk up from each target collecting ancestor sets and intersect. O(h) per target + O(h²) intersection. *What to do:* the recursion is simpler and O(n) without parent pointers.

## Real-world

**Git's `merge-base` command** computes the LCA of two commits in the commit DAG (which is tree-like for linear histories). The algorithm generalizes to DAGs, but on simple histories it's structurally the same as this problem.

**Phylogenetic trees** (evolutionary biology) compute "most recent common ancestor" of two species using exactly this LCA — when did these two lineages last share an ancestor?

**Compiler dominator trees** use LCA (the "immediate dominator" of two basic blocks is their LCA in the dominator tree) — used in static-analysis passes for value numbering and dead-code elimination.

**Lineage in HR / genealogy software** computes LCA over family trees as "common ancestor of two individuals."

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
