# Tree Recursion Patterns

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Most tree problems fall into one of *six* recursion shapes. Recognizing the shape is the whole game — once you see "this is pattern N," the code follows mechanically. This file is the catalog: each pattern's structure, when to reach for it, and the canonical example problem.

The shapes:

1. **Compute a value over the tree.** Each node combines its children's results into its own. (Height, sum, count.)
2. **Compute and update a global.** Recursion returns one thing; a "best so far" is updated along the way. (Diameter, max path sum.)
3. **Pass info down to children.** Information flows root-to-leaf. (Validate BST with bounds, max ancestor.)
4. **Pass info both ways (tuple return).** Recursion returns multiple values. (Lowest common ancestor, balanced check.)
5. **Mutate the tree.** Pre- or post-order traversal modifies the structure. (Invert tree, prune subtrees.)
6. **Build / serialize / deserialize.** Recursion produces a sequence (or consumes one). (Tree → string, string → tree.)

The first four are pure read-only; (5) is mutating; (6) is I/O. All six share the same underlying skeleton: `if not node: return base; recurse(left); recurse(right); combine`.

## First-principles construction — the six patterns

### Pattern 1: Compute a value

```python
def compute(node):
    if not node: return BASE
    l = compute(node.left)
    r = compute(node.right)
    return COMBINE(l, r, node.val)
```

Examples: `max_depth` (combine = `1 + max(l, r)`), `sum_of_values` (combine = `l + r + node.val`), `node_count` (combine = `l + r + 1`).

### Pattern 2: Compute and update a global

```python
best = [WORST]
def helper(node):
    if not node: return BASE
    l = helper(node.left)
    r = helper(node.right)
    best[0] = max(best[0], COMBINE_GLOBAL(l, r, node.val))    # update global
    return RETURN_TO_PARENT(l, r, node.val)                   # what parent needs
helper(root)
return best[0]
```

The trick: the recursion returns *one thing* (what the parent needs), but updates the global with a *different combination* that "uses both subtrees fully." Used for diameter (which goes through this node, using both subtrees) and max path sum.

### Pattern 3: Pass info down

```python
def helper(node, info):
    if not node: return BASE
    if not VALID(node, info): return INVALID
    return COMBINE(
        helper(node.left,  UPDATE_LEFT(info, node.val)),
        helper(node.right, UPDATE_RIGHT(info, node.val))
    )
```

Examples: validate BST with bounds (info = `(lo, hi)`; on left descent `hi = node.val`; on right `lo = node.val`); "max ancestor difference" (info = max so far); path sum.

### Pattern 4: Tuple return (info both ways)

```python
def helper(node):
    if not node: return BASE_TUPLE
    l = helper(node.left)
    r = helper(node.right)
    return COMBINE_TUPLE(l, r, node)
```

Examples: balanced check (`return (is_balanced, height)`), LCA (return whether each subtree contains a target).

### Pattern 5: Mutate the tree

```python
def mutate(node):
    if not node: return
    # Possibly modify node *here* (pre-order action)
    mutate(node.left)
    mutate(node.right)
    # Possibly modify node *here* (post-order action)
```

Examples: invert tree (swap children before/after recursing), prune subtrees with all zeroes (post-order: prune children first, then check this node).

### Pattern 6: Build / serialize

```python
# Serialize (tree → list)
def serialize(node, out):
    if not node:
        out.append('null')
        return
    out.append(node.val)
    serialize(node.left, out)
    serialize(node.right, out)

# Deserialize (list → tree)
def deserialize(it):
    val = next(it)
    if val == 'null': return None
    node = TreeNode(val)
    node.left = deserialize(it)
    node.right = deserialize(it)
    return node
```

The `null` sentinel is essential: without it, `[1, 2, 3]` could mean either `1 → 2 → 3` (chain) or `1 → (2, 3)` (root with two children). The sentinel makes the encoding unambiguous.

## The invariant

The unifying invariant across all six patterns: **at every recursive call's return, the function has correctly computed (or correctly mutated, or correctly produced output for) the subtree rooted at the input node, assuming the recursive calls correctly handled their subtrees.**

This is structural induction. The proof for any specific pattern reduces to: "given correct results from the children, is the combination/update/mutation correct for the parent?"

## Mechanics with a trace — Pattern 4 (LCA returns a tuple)

> Find the lowest common ancestor (LCA) of nodes `p` and `q` in a binary tree.

The classic recursion:

```python
def lca(node, p, q):
    if not node: return None
    if node == p or node == q: return node
    left  = lca(node.left,  p, q)
    right = lca(node.right, p, q)
    if left and right: return node           # p and q in different subtrees → node is LCA
    return left or right                     # both in one subtree (or neither found)
```

Trace on:

```
        3
       / \
      5   1
     / \ / \
    6  2 0  8
      / \
     7   4
```

LCA of `7` and `4`: both in subtree rooted at `2`. The recursion at `2` returns `2` (both 7 and 4 found in different subtrees there). Higher up, only one side has a non-null result; that result propagates upward unchanged. LCA = `2`. ✓

LCA of `5` and `1`: 5 is in left subtree of 3; 1 is in right. At 3, both `left = 5` and `right = 1` are non-null → LCA = 3. ✓

LCA of `5` and `4`: 4 is a descendant of 5 (via 5→2→4). At 4 (when reached from 5's subtree), the recursion returns 4. At 5, left = 4 (from subtree at 2 that finds 4), right = null (no `4` in 5's right subtree). Return 4. At 3, left = 4 (from subtree at 5), right = null. But hmm — the recursion never found `5` itself returning. Let me trace again.

Actually, the recursion at 5 first checks `if node == p`. With `p = 5`, the recursion at 5 returns 5 *immediately* — without descending. So at 3, left = 5, right = null. Return 5. **5 is the LCA**, which is correct since 5 is an ancestor of 4. The recursion never explicitly knew 4 was a descendant; it relied on the "if I find p or q, I return early — and my ancestors will see this as my contribution."

The "return early on hit" is the load-bearing trick. It correctly handles the case where one target is the ancestor of the other.

## Why correct (structural induction across patterns)

For each pattern, correctness reduces to the same shape of argument:

1. **Base case** (empty tree): returning the base value is correct by definition.
2. **Inductive step** (non-empty tree): assume the recursive calls produced correct results on the subtrees. The combine / update / mutation step combines those correct results into the correct result for the full tree.

The combine step is *the* algorithmic content of the problem. Once you've stated it correctly, the recursion is correct.

## Why fast — O(n) when each node is processed once

Patterns 1, 2, 4, 5: each node is processed exactly once → O(n) time, O(h) recursion stack space (h = tree height).

Pattern 3: each node is processed once → O(n) time, O(h) stack.

Pattern 6: serialize is O(n) (one entry per node + one null per missing child = O(n) entries total). Deserialize is also O(n).

The recursion-stack space is O(h), which for balanced trees is `O(log n)` and for degenerate trees is `O(n)`. For very deep trees, the recursion may need to be converted to an iterative version with an explicit stack to avoid stack overflow.

## Variations — picking the right pattern

**Decision tree (which pattern fits?):**

- *Does the parent need multiple pieces of information from the children?* → Pattern 4 (tuple return).
- *Does the parent's behavior depend on its ancestors?* → Pattern 3 (pass info down).
- *Is the global answer a maximum / minimum across all nodes' "through-this-node" values?* → Pattern 2 (compute + update global).
- *Is the parent's value just a function of its own value plus children's results?* → Pattern 1 (compute and combine).
- *Do we change the tree?* → Pattern 5 (mutate).
- *Do we encode/decode?* → Pattern 6 (build/serialize).

If two patterns seem to apply, the simpler one is usually right (1 over 2, 4 over 3 if the parent only needs one piece of info).

## Recognition triggers

- "Compute the height / sum / count" → Pattern 1.
- "Diameter / max path sum" → Pattern 2 (the answer goes *through* a node, not just down from it).
- "Validate BST / check property with global context" → Pattern 3.
- "Lowest common ancestor / balanced check" → Pattern 4.
- "Invert / prune / mirror" → Pattern 5.
- "Serialize / deserialize / clone" → Pattern 6.

## Pitfalls

**Forgetting to update the global in Pattern 2.**
*Why:* the recursion returns the right thing for the parent (e.g., depth), but never records the answer (e.g., diameter through the current node). *What to do:* the global update happens *between* getting children's results and returning to the parent.

**Returning to the parent from Pattern 2 the wrong combination.**
*Why:* the global update uses `l + r + 1` (going through this node); the parent needs `1 + max(l, r)` (going down from this node). *What to do:* always check: "what does the parent need?" vs. "what's the global answer?"

**Confusing Pattern 3 and Pattern 4.**
*Why:* both pass information through the recursion. The difference: 3 passes info *down* (parameters); 4 passes info *up* (return tuple). *What to do:* if the recursion's answer for a subtree depends on what's *above* it, use Pattern 3; if the parent needs multiple things from each child, use Pattern 4.

**Mutating during a read-only pattern.**
*Why:* later parts of the recursion may see corrupted state. *What to do:* if mutation is needed, use Pattern 5; if you just want to compute, don't mutate.

## Real-world

**Compiler optimizations** that walk the AST often combine multiple patterns: post-order computes "does this subtree have side effects?" (Pattern 1), pre-order propagates "is this expression in a const context?" (Pattern 3), tuple returns combine size + cost (Pattern 4).

**Code formatters / pretty-printers** are Pattern 6: serialize the AST back to source text. The `null` sentinel for missing optional children (e.g., absent `else` branch) is essential for round-tripping.

**Dependency graph algorithms** that are tree-shaped (build trees, file-system trees) often use Pattern 1 or 2 — for example, "total disk usage of a directory tree" (Pattern 1) and "deepest leaf in the tree" (Pattern 2 with depth tracked globally).

## Cross-references

**Master derivations consumed:** [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — the universal correctness shape for these patterns.

**Sister notes:** [`01_tree_basics.md`](01_tree_basics.md), [`02_traversals.md`](02_traversals.md), [`03_bst_invariant.md`](03_bst_invariant.md).

**Problems applying these patterns:**
- Pattern 1: [`01_max_depth`](../problems/01_max_depth/).
- Pattern 2: [`06_diameter`](../problems/06_diameter/).
- Pattern 3: [`03_validate_bst`](../problems/03_validate_bst/).
- Pattern 4: [`05_lca`](../problems/05_lca/).
- Pattern 5: [`02_invert`](../problems/02_invert/).
- Pattern 6: [`07_serialize`](../problems/07_serialize/).

Each problem in this module is a clean instance of one of these six patterns.
