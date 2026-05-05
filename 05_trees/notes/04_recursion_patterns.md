# Tree Recursion Patterns

Almost all tree algorithms follow one of six recursion shapes. The key question is: what information flows down (from parent to children) vs. what flows up (from children to parent)? Once you can answer that for a problem, the recursion almost writes itself.

The six shapes:

1. **Compute something at every node** — children's answers come up, parent combines them.
2. **Compute and update a global** — recursion returns one thing for the parent, but along the way you also update a "best so far."
3. **Pass info down** — extra information flows from the parent into the recursive calls.
4. **Tuple return** — the parent needs more than one piece of information from each child.
5. **Mutate the tree** — the recursion changes the tree's structure.
6. **Build the tree** — the recursion produces a tree (or consumes a serialization).

Patterns 1 through 4 are read-only. Pattern 5 mutates. Pattern 6 is for serialization and reconstruction. They all share the same skeleton: handle the empty case, recurse on left and right, combine.

## Pattern 1 — Compute something at every node

> "What's the height of this subtree?"

Each node asks its children for their heights and returns `1 + max(left, right)`. That's it. The children's answers come back up; the parent combines them and returns its own answer.

```python
def compute(node):
    if not node: return BASE
    l = compute(node.left)
    r = compute(node.right)
    return COMBINE(l, r, node.val)
```

Other examples that fit this shape:
- `max_depth`: combine = `1 + max(l, r)`.
- `sum_of_values`: combine = `l + r + node.val`.
- `node_count`: combine = `l + r + 1`.

Time **O(n)** — every node is visited once. Space **O(h)** — the recursion stack is as deep as the tree.

## Pattern 2 — Compute and update a global

> "What's the diameter (longest path between any two leaves) of this tree?"

The diameter that goes *through* a given node is `left_height + right_height + 1`. But you can't just return that to the parent — the parent doesn't want the diameter through you, it wants your height (so it can compute *its* diameter). So the recursion does two things at each node: it returns the height (what the parent needs), and it also updates a global "best diameter seen so far."

```python
best = [WORST]
def helper(node):
    if not node: return BASE
    l = helper(node.left)
    r = helper(node.right)
    best[0] = max(best[0], COMBINE_GLOBAL(l, r, node.val))   # update along the way
    return RETURN_TO_PARENT(l, r, node.val)                  # what the parent needs
helper(root)
return best[0]
```

The trick: you return *one* combination to the parent (height: `1 + max(l, r)`) and update the global with a *different* combination that "uses both subtrees fully" (diameter: `l + r + 1`). The reason is that the path that uses both subtrees can't be extended further upward — once the path goes both ways through a node, it's done — so you record it now and tell the parent only what they could still extend.

Same time and space as Pattern 1.

Recognize this pattern when the answer is "the maximum over all nodes of some quantity that uses both subtrees" — diameter, max path sum, deepest pair of cousins.

## Pattern 3 — Pass info down

> "Is this a valid BST?"

Each call gets called with the `(min, max)` bounds the subtree must satisfy. The bounds flow down from the parent. When you recurse left, the upper bound becomes the current node's value. When you recurse right, the lower bound does. The current node's value has to lie strictly between the bounds, or you bail out.

```python
def helper(node, info):
    if not node: return BASE
    if not VALID(node, info): return INVALID
    return COMBINE(
        helper(node.left,  UPDATE_LEFT(info,  node.val)),
        helper(node.right, UPDATE_RIGHT(info, node.val))
    )
```

Other examples:
- "Validate BST" — info is `(lo, hi)`.
- "Path sum equals target" — info is the running sum from the root to here.
- "Maximum ancestor difference" — info is `(min, max)` seen on the path so far.

Use this when the answer for a subtree depends on what's *above* it, not just on the subtree itself. Time **O(n)**, space **O(h)**.

## Pattern 4 — Tuple return

> "What's the LCA (lowest common ancestor) of two nodes?"

The recursive call returns information about whether each subtree contains either of the two target nodes. You combine the children's tuples to determine the LCA — if both targets show up in different subtrees of some node, that node is the LCA.

```python
def helper(node):
    if not node: return BASE_TUPLE
    l = helper(node.left)
    r = helper(node.right)
    return COMBINE_TUPLE(l, r, node)
```

Other examples:
- **Balanced check** — return `(is_balanced, height)`. The parent needs the height to compute its own balance and the boolean to short-circuit if any subtree was unbalanced.
- **LCA** — see the trace below.
- **"Largest BST subtree"** — return `(is_bst, size, min, max)` for each subtree.

Use this when the parent needs more than one piece of information from each child. Time **O(n)**, space **O(h)**.

### A worked LCA trace

The standard LCA recursion exploits a clever return convention: "if I find either target in this subtree, I return it; if I find both, I return the LCA."

```python
def lca(node, p, q):
    if not node: return None
    if node == p or node == q: return node
    left  = lca(node.left,  p, q)
    right = lca(node.right, p, q)
    if left and right: return node       # p and q in different subtrees → this node is the LCA
    return left or right                 # both in one subtree, or neither found
```

On:

```
        3
       / \
      5   1
     / \ / \
    6  2 0  8
      / \
     7   4
```

LCA of 7 and 4: both live in the subtree rooted at 2. The recursion at 2 sees 7 on the left and 4 on the right — both non-null — so it returns 2. Above 2, only one side has a non-null result, so 2 propagates upward unchanged. Final answer: 2.

LCA of 5 and 4: 4 is a descendant of 5. When the recursion hits 5, it short-circuits — `if node == p` returns immediately, *without* descending into 5's subtree. So the call at 3 sees `left = 5` and `right = null`, and returns 5. Correct: 5 is an ancestor of 4.

The "return early on hit" is the load-bearing trick. It makes the algorithm work even when one target is the ancestor of the other.

## Pattern 5 — Mutate the tree

> "Invert the tree (mirror it)."

The call swaps the children, then recurses. Returns the (now-mutated) root.

```python
def mutate(node):
    if not node: return
    # optional: modify here (pre-order action)
    mutate(node.left)
    mutate(node.right)
    # optional: modify here (post-order action)
```

Other examples:
- **Invert** — swap `node.left` and `node.right`, then recurse (or recurse then swap; both work).
- **Prune** — recurse first; on the way back up, drop subtrees that meet the prune condition.
- **Flatten to linked list** — pre-order or post-order rewrite of pointers.

The choice of pre-order action vs. post-order action depends on whether the children's mutated state needs to be visible when you mutate the parent. For pruning, you want children done first (post-order) so you can see what they've become before deciding whether to drop them. For inverting, either order works because the swap is symmetric.

Time **O(n)**, space **O(h)**.

## Pattern 6 — Build the tree

> "Reconstruct the tree from a serialized string."

The call reads the next token, builds a node, and recurses to build its children. Serialization is the mirror image — emit the node, then recursively serialize the children.

```python
# Serialize (tree → list)
def serialize(node, out):
    if not node:
        out.append('null')
        return
    out.append(node.val)
    serialize(node.left,  out)
    serialize(node.right, out)

# Deserialize (list → tree)
def deserialize(it):
    val = next(it)
    if val == 'null': return None
    node = TreeNode(val)
    node.left  = deserialize(it)
    node.right = deserialize(it)
    return node
```

The `'null'` sentinel is essential. Without it, the sequence `[1, 2, 3]` could mean either a chain (1's left is 2, 2's left is 3) or a root with two children (1 has children 2 and 3). The sentinel makes the encoding unambiguous: every "missing child" gets explicitly written down.

Time **O(n)** for both directions — serialize emits one entry per node plus one null per missing child slot, which is O(n) total. Deserialize reads the same O(n) entries. Space **O(n)** for the output list, plus O(h) for the recursion.

## Why each pattern is correct

The argument is the same shape for all six. By induction on the tree's structure:

- **Base case.** The empty tree (or the leaf) is handled correctly by your base value.
- **Inductive step.** Assume the recursive calls produce correct results on the subtrees. If your combine / update / mutation / build step turns those correct results into the correct result for the full tree, you're done.

The combine step is *the whole algorithmic content* of the problem. Once you've stated it correctly, the recursion is correct.

## Picking the right pattern

A small decision tree:

- Does the parent need *multiple pieces* of information from each child? → Pattern 4 (tuple return).
- Does the answer for a subtree depend on what's *above* it? → Pattern 3 (pass info down).
- Is the answer "the maximum over all nodes of something that goes *through* the node, using both subtrees"? → Pattern 2 (compute + update global).
- Is the answer just a function of this node's value plus its children's answers? → Pattern 1 (compute and combine).
- Are you changing the tree? → Pattern 5 (mutate).
- Are you encoding or decoding? → Pattern 6 (build / serialize).

If two patterns seem to apply, the simpler one is usually right (Pattern 1 over 2, Pattern 4 over 3 if the parent only needs one piece of info but the child returns several).

## Recognition signals

- "Compute height / sum / count" → Pattern 1.
- "Diameter / max path sum / longest path through a node" → Pattern 2.
- "Validate BST / path with constraint from above" → Pattern 3.
- "Lowest common ancestor / balanced check / largest BST subtree" → Pattern 4.
- "Invert / prune / flatten" → Pattern 5.
- "Serialize / deserialize / clone" → Pattern 6.

## Pitfalls

**Forgetting to update the global in Pattern 2.** The recursion returns the right thing for the parent (e.g., height) but never records the answer (e.g., diameter through this node). The global update has to happen *between* getting the children's results and returning to the parent.

**Returning the wrong combination to the parent in Pattern 2.** The global update uses `l + r + 1` (path going through this node, can't extend further). The parent wants `1 + max(l, r)` (depth from this node, can be extended upward). These are not the same. Always ask separately: "what does the parent need from me?" and "what's the candidate global answer at this node?"

**Confusing Pattern 3 and Pattern 4.** Both pass information through the recursion. The difference: Pattern 3 passes info *down* (as parameters), Pattern 4 passes info *up* (in the return value). If a subtree's correctness depends on its ancestors, you need Pattern 3. If the parent needs multiple things from each child, you need Pattern 4.

**Mutating during a read-only recursion.** Later parts of the recursion will see the corrupted state. If you need to mutate, use Pattern 5 explicitly and decide whether the mutation is pre-order or post-order. If you only need to compute, don't mutate.

## Real-world

**Compiler optimization passes** that walk the AST often combine multiple patterns: post-order computes "does this subtree have side effects?" (Pattern 1), pre-order propagates "is this expression in a constant context?" (Pattern 3), tuple returns combine size and cost estimates (Pattern 4).

**Code formatters and pretty-printers** are Pattern 6: serialize the AST back to source text. The null sentinel for missing optional children (e.g., an absent `else` branch) is essential for round-tripping.

**Filesystem tools** like `du` (disk usage) are Pattern 1 — total size of a subtree is the sum of the children's totals plus the directory's own size. `find -depth` is Pattern 5 if you're using it with `-delete`: post-order so children are removed before the parent directory.

## Cross-references

**Sister notes:** [`01_tree_basics.md`](01_tree_basics.md), [`02_traversals.md`](02_traversals.md), [`03_bst_invariant.md`](03_bst_invariant.md).

**Foundations consumed:** [structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — the universal correctness shape for these patterns.

**Problems applying these patterns:**
- Pattern 1: [`01_max_depth`](../problems/01_max_depth/).
- Pattern 2: [`06_diameter`](../problems/06_diameter/).
- Pattern 3: [`03_validate_bst`](../problems/03_validate_bst/).
- Pattern 4: [`05_lca`](../problems/05_lca/).
- Pattern 5: [`02_invert`](../problems/02_invert/).
- Pattern 6: [`07_serialize`](../problems/07_serialize/).

Each problem in this module is a clean instance of one of these six patterns.
