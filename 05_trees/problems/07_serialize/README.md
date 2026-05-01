# Serialize And Deserialize Binary Tree

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Design two functions: `serialize(root)` encodes a binary tree as a string, and `deserialize(s)` decodes that string back into the *same* tree (structurally equivalent, with the same values). The encoding format is up to you, but the round-trip must work.

**Example:** for the tree
```
    1
   / \
  2   3
     / \
    4   5
```
`serialize` returns some string (e.g., `"1,2,#,#,3,4,#,#,5,#,#"`); `deserialize` rebuilds the exact tree.

## Naive baseline

Encode each node as `(parent_index, value, side)` triples. Works but verbose; deserialization needs to look up parents — O(n) per insert if not indexed; O(n²) total. **Rejected** in favor of the cleaner DFS-with-null-markers approach.

## The real idea

**Pattern 6 from [`04_recursion_patterns.md`](../../notes/04_recursion_patterns.md)** (build / serialize). Use **pre-order DFS with explicit null markers**. Pre-order writes the root's value first, then the left subtree, then the right. Null subtrees are encoded as a sentinel (`#` or `null` or any reserved token).

The null markers are essential for unambiguous decoding. Without them, `[1, 2, 3]` is ambiguous: it could mean `1 → (2, 3)` or `1 → 2 → 3` (a chain). With them, `[1, 2, #, #, 3, #, #]` unambiguously decodes to `1 → 2, 1 → 3` (root with two leaf children).

Deserialize is the symmetric process: consume tokens left-to-right; on `#`, return null; on a value, build a node, recurse to fill `left`, recurse to fill `right`.

## Algorithm

```python
def serialize(root):
    out = []
    def go(node):
        if not node:
            out.append('#')
            return
        out.append(str(node.val))
        go(node.left)
        go(node.right)
    go(root)
    return ','.join(out)

def deserialize(s):
    tokens = iter(s.split(','))
    def build():
        v = next(tokens)
        if v == '#': return None
        node = TreeNode(int(v))
        node.left  = build()
        node.right = build()
        return node
    return build()
```

## Execution trace — the example tree

**Serialize:**

| step | node | output so far |
|---|---|---|
| go(1) | val 1 | `1` |
| go(1.left = 2) | val 2 | `1,2` |
| go(2.left = null) | # | `1,2,#` |
| go(2.right = null) | # | `1,2,#,#` |
| go(1.right = 3) | val 3 | `1,2,#,#,3` |
| go(3.left = 4) | val 4 | `1,2,#,#,3,4` |
| go(4.left = null), go(4.right = null) | #, # | `1,2,#,#,3,4,#,#` |
| go(3.right = 5) | val 5 | `1,2,#,#,3,4,#,#,5` |
| go(5.left = null), go(5.right = null) | #, # | `1,2,#,#,3,4,#,#,5,#,#` |

**Deserialize** (consume tokens):

| step | next token | action | tree built so far |
|---|---|---|---|
| build() | `1` | new node 1; recurse left | `1` |
| build() | `2` | new node 2; recurse left | `1 → 2` |
| build() | `#` | null; return | left of 2 = null |
| build() | `#` | null; return | right of 2 = null |
| (back to 1) build() | `3` | new node 3; recurse left | `1 → (2, 3)` |
| build() | `4` | new node 4; recurse left | … |
| build() | `#`, `#` | null, null | leaf 4 |
| build() | `5` | new node 5; recurse left | … |
| build() | `#`, `#` | null, null | leaf 5 |

Final tree matches the original. ✓

## Invariant

> **Serialize:** the tokens emitted so far correspond to the pre-order traversal of the visited portion of the tree, with null sentinels for missing children.
>
> **Deserialize:** the tokens consumed so far correspond to the pre-order representation of a *prefix* of the original tree, where the next token is the next node (or null) in the pre-order sequence.

The two functions are exact inverses — that's the property that makes the round-trip work.

## Why it works

**Establishment.** Empty tree serializes to `#`. Deserializing `#` returns null. Round-trip identity holds.

**Preservation (serialize).** For a non-empty tree:
1. Emit the root's value.
2. Recursively serialize the left subtree (which produces a self-contained pre-order representation with null sentinels).
3. Recursively serialize the right subtree (likewise).

The output is the root's value followed by left's encoding followed by right's encoding — exactly pre-order with null markers.

**Preservation (deserialize).** For a non-empty tree:
1. Consume the next token. If `#`, return null.
2. Otherwise, allocate a node with the value.
3. Recursively deserialize to fill `node.left` (consumes the left subtree's tokens).
4. Recursively deserialize to fill `node.right` (consumes the right subtree's tokens).
5. Return the node.

The token-consumption order matches the pre-order emission order; each recursive call consumes a self-contained left or right subtree.

**Why the null markers are essential.** Without them, `[1, 2, 3]` could mean:
- `1 → (2, 3)` (root with two leaf children — pre-order: 1, 2, 3).
- `1 → 2 → 3` (right-chain — pre-order: 1, 2, 3).
- `1 → 2 (left); 2 → 3 (left)` (left-chain — pre-order: 1, 2, 3).

All three have the same pre-order *value sequence*. With null markers:
- Two-leaf children: `1, 2, #, #, 3, #, #`.
- Right-chain: `1, #, 2, #, 3, #, #`. (1's left is null; right is the subtree at 2; 2's left is null; right is 3.)
- Left-chain: `1, 2, 3, #, #, #, #`. (1's left = subtree at 2; etc.)

Disambiguated.

**Termination.** Serialize terminates with the tree size (each node emits 1 token + each null position emits 1 token = `2n + 1` tokens total). Deserialize consumes all tokens in O(n).

## Complexity

**Time: O(n) for both directions.** Each node and each null position is processed once.

**Space: O(n)** for the encoded string (size ~`2n + 1` tokens). O(h) for recursion stack in both directions.

## Library calls used

- **Python `iter` + `next`** — turning a list into an iterator lets us consume tokens one at a time across recursive calls without index bookkeeping. O(1) per `next` call.
- **Python `str.split(',')`** — O(n) where n is the string length.
- **C++ `std::stringstream`** for token splitting; `std::to_string` for serialization.
- **JavaScript `Array.prototype.shift()`** for deserialize — O(n) per call, making the overall deserialize O(n²)! *Use an index variable instead* for O(n).

## Recognition signals

- "Encode tree to string, decode back" → DFS with sentinels (Pattern 6).
- "Serialize binary tree" / "tree to JSON" → same.
- "Round-trip" / "lossless" requirement → null markers are non-negotiable.
- "Without null markers, can I still decode?" → only if the tree is *complete* or has a specific structural constraint (e.g., BST: extra structure allows decode without sentinels).

## Pitfalls

**Forgetting null markers.**
*Why:* the encoding is ambiguous; multiple trees can produce the same pre-order. *What to do:* always emit a sentinel for null subtrees.

**Using BFS / level-order without sentinels for missing positions.**
*Why:* level-order without sentinels has the same ambiguity problem; level-order *with* sentinels (`null` for absent positions) works but uses more space than DFS. *What to do:* DFS pre-order with null markers is the simplest correct encoding.

**JS `arr.shift()` for token consumption.**
*Why:* O(n) per call; deserialize becomes O(n²). *What to do:* use an index variable that you increment, or convert to a generator-style iterator.

**Calling `int(v)` only on values that aren't null.**
*Why:* `int('#')` crashes. *What to do:* always check `if v == '#'` first.

**Splitting on a delimiter that appears in the data.**
*Why:* if node values can be strings containing `,`, the split breaks. *What to do:* pick a delimiter that's reserved, escape data values, or use a length-prefixed encoding for general values.

## Real-world

**JSON serialization of tree structures** (config files, ASTs, message protocols) uses essentially this pattern, with `null` instead of `#` and recursive object structures instead of token streams. Frameworks like Protobuf and FlatBuffers use length-prefixed binary encodings for the same purpose with much smaller output size.

**Git's tree object format** serializes directory trees: each directory is a list of `(mode, type, hash, name)` entries, where the hash points to either a blob (file) or another tree. Pre-order traversal with implicit recursion via hash lookups.

**Database backup and replication** for tree-shaped data (LDAP directories, file systems) often uses pre-order traversal with sentinels to preserve structure across the wire.

In **search-engine query plans**, the AST is serialized for cross-process transport — same idea, with operator-specific encodings instead of integer values.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
