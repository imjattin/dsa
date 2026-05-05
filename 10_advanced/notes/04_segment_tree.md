# Segment Tree — Range Queries With Updates

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

You have an array and need to answer "what's the sum from index 3 to index 7?" — but the array also changes over time. Prefix sums answer static range queries in O(1), but rebuilding after every update takes O(n). A segment tree handles both queries and updates in O(log n) by storing partial answers in a tree structure.

The data structure works for any operation that's *associative* and has an identity element: sum (identity 0), min (identity ∞), max (identity -∞), GCD (identity 0), product mod p (identity 1), bitwise OR/AND. The same tree shape, just a different combine function.

When operations are *both* dynamic and on ranges, segment tree is the answer. The cost is O(n) extra memory and a constant factor 2-4× slower than prefix sums on queries.

## First-principles construction — small example

A segment tree is a binary tree where each node represents a *range* of the array. The root represents the whole array. Each internal node splits its range in half and gives one half to each child. Leaves are single-element ranges.

For an array of size 4, say `[a, b, c, d]`:

```
                [0,4)  sum = a+b+c+d
               /              \
        [0,2)  sum=a+b       [2,4)  sum=c+d
        /    \               /    \
     [0,1)  [1,2)         [2,3)  [3,4)
       a      b             c      d
```

The root holds the sum of all four. Each internal node holds the sum of its half. Each leaf holds an array element. The tree has 7 nodes total for `n = 4`.

For `[5, 3, 7, 1, 4, 2]` (size 6, not a power of 2 — ranges still split cleanly):

```mermaid
graph TD
    R["[0,6) <br/> sum = 22"]:::root
    R --> L["[0,3) <br/> sum = 15"]
    R --> RR["[3,6) <br/> sum = 7"]
    L --> LL["[0,2) <br/> sum = 8"]
    L --> LR["[2,3) <br/> = 7"]:::leaf
    RR --> RL["[3,5) <br/> sum = 5"]
    RR --> RRR["[5,6) <br/> = 2"]:::leaf
    LL --> LLL["5"]:::leaf
    LL --> LLR["3"]:::leaf
    RL --> RLL["1"]:::leaf
    RL --> RLR["4"]:::leaf
    classDef root fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef leaf fill:#fff3e0,color:#e65100,stroke:#ffb74d
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

## Query and update — how they work

**Query `sum(l, r)`.** Walk down from the root. For each node:
- If the node's range is *entirely outside* `[l, r)`: return the identity (0 for sum). Doesn't contribute.
- If the node's range is *entirely inside* `[l, r)`: return its stored aggregate. Done — no need to descend.
- Otherwise (partial overlap): recurse into both children, combine.

Most of the tree is pruned. Only nodes on the "boundary" of the query range (and their ancestors) are visited — that's O(log n).

**Update `a[i] = v`.** Descend to the leaf representing index `i`, set its value, then walk back up recomputing each ancestor's aggregate from its (now-updated) children. The path from leaf to root has O(log n) nodes.

```python
class SegmentTree:
    def __init__(self, arr):
        self.n = len(arr)
        self.tree = [0] * (4 * self.n)              # 4n is the safe upper bound
        self._build(arr, 1, 0, self.n)
    def _build(self, arr, node, l, r):
        if r - l == 1:
            self.tree[node] = arr[l]
            return
        mid = (l + r) // 2
        self._build(arr, 2*node, l, mid)
        self._build(arr, 2*node+1, mid, r)
        self.tree[node] = self.tree[2*node] + self.tree[2*node+1]
    def update(self, i, v):
        self._update(1, 0, self.n, i, v)
    def _update(self, node, l, r, i, v):
        if r - l == 1:
            self.tree[node] = v
            return
        mid = (l + r) // 2
        if i < mid: self._update(2*node, l, mid, i, v)
        else:       self._update(2*node+1, mid, r, i, v)
        self.tree[node] = self.tree[2*node] + self.tree[2*node+1]
    def query(self, ql, qr):
        return self._query(1, 0, self.n, ql, qr)
    def _query(self, node, l, r, ql, qr):
        if qr <= l or r <= ql: return 0             # disjoint
        if ql <= l and r <= qr: return self.tree[node]   # fully contained
        mid = (l + r) // 2
        return self._query(2*node, l, mid, ql, qr) + self._query(2*node+1, mid, r, ql, qr)
```

## The invariant

> **Each node stores `aggregate(arr[l..r))` where `[l, r)` is the node's range.** The aggregate is whatever associative operation you chose: sum, min, max, GCD, product mod p, OR, AND. Combining two children's aggregates gives the parent's aggregate.

Every operation maintains this. Build sets all nodes correctly bottom-up; update propagates changes from a leaf up to the root; query reads only fully-contained nodes (whose aggregates are already correct).

## Mechanics with a trace

Build for `[5, 3, 7, 1, 4, 2]`:

```
build root (1) for [0, 6):
  build left (2) for [0, 3):
    build left (4) for [0, 2):
      leaves: tree[8] = 5, tree[9] = 3.
      tree[4] = 5 + 3 = 8.
    build right (5) for [2, 3): leaf tree[5] = 7.
    tree[2] = 8 + 7 = 15.
  build right (3) for [3, 6):
    build left (6) for [3, 5):
      tree[12] = 1, tree[13] = 4. tree[6] = 5.
    build right (7) for [5, 6): leaf tree[7] = 2.
    tree[3] = 5 + 2 = 7.
  tree[1] = 15 + 7 = 22.
```

Query `sum(1, 5)` (the right answer is `3 + 7 + 1 + 4 = 15`):

```
query(node=1, [0, 6)) with [1, 5):
  partial overlap. mid = 3. recurse both.
  recurse left (node=2, [0, 3)): partial. mid = 1. recurse both.
    recurse left (node=4, [0, 2)): partial. mid = 1. recurse both.
      left (node=8, [0, 1)): disjoint (r=1 ≤ ql=1) → 0.
      right (node=9, [1, 2)): contained → 3.
      → 3.
    recurse right (node=5, [2, 3)): contained → 7.
    → 10.
  recurse right (node=3, [3, 6)): partial. mid = 4. recurse both.
    left (node=6, [3, 5)): contained → 5.
    right (node=7, [5, 6)): disjoint (qr=5 ≤ l=5) → 0.
    → 5.
  → 15.
```

The query touches O(log n) nodes — those on the boundary of the query range plus their ancestors.

## Why correct

**Build.** Inductively: leaves are correct by definition (they hold a single array element). Each internal node combines its children's aggregates, which are correct by induction.

**Update.** The leaf for index `i` is updated; on the way back up, each ancestor recomputes its aggregate from its (now-correct) children's stored aggregates. Other branches don't depend on this leaf and stay unchanged.

**Query.** Three cases per node:
- Disjoint (range entirely outside `[ql, qr)`) — returns identity, contributes nothing.
- Fully contained (range entirely inside `[ql, qr)`) — returns the stored aggregate, which is correct by the invariant.
- Overlapping — recurses into both children, then combines.

The recursion is O(log n) because only nodes near the query boundary overlap; fully-contained and disjoint nodes terminate immediately.

**Termination.** Each recursion step descends one level; tree height is `⌈log₂ n⌉`.

## Why fast — O(log n) per operation

- **Build:** O(n) — every node is computed once in O(1).
- **Update:** O(log n) — descend log n levels, recompute log n ancestors on the way up.
- **Query:** O(log n) — at most 2 × ⌈log₂ n⌉ "overlapping" nodes are visited; everything else is pruned by the disjoint or fully-contained shortcut.

Memory: 4n is the safe bound. The tight bound is `2n − 1` for a balanced tree with `n` leaves, but indexing schemes for non-power-of-2 `n` can need slightly more — `4n` covers every reasonable indexing scheme without thinking.

## Variations

### Lazy propagation — for range updates

When updates are also range-based ("add `v` to every element in `[l, r)`") doing each update naively means touching every leaf in the range — O(n × log n) per update, far too slow.

**Lazy propagation** in plain English: when an update fully covers a node's range, you don't push the change down to children right away. Instead you record a "pending update" on the node itself and update the node's stored aggregate to reflect the change for its whole range. Only when a future query or update *needs* to look at this node's children do you "push down" — apply the pending update to the children and clear the mark on the parent.

The result: each operation visits O(log n) nodes, just like point updates and queries. The pending mark is a one-number tag per node.

```python
def range_update(node, l, r, ul, ur, v):
    if disjoint: return
    if fully contained:
        tree[node] += v * (r - l)             # apply to this whole range
        lazy[node] += v                       # mark children pending
        return
    push_down(node)                            # apply pending updates to children before recursing
    mid = (l + r) // 2
    range_update(2*node, l, mid, ul, ur, v)
    range_update(2*node+1, mid, r, ul, ur, v)
    tree[node] = tree[2*node] + tree[2*node+1]
```

A range update descends to at most O(log n) "overlapping" nodes; at each, it either fully contains the update (records a lazy mark and stops) or recurses. Total work: O(log n) per range update.

### Other variations

- **Other aggregations.** Min, max, GCD, product mod p, bitwise OR/AND. The identity element changes (∞ for min, 1 for product, etc.).
- **Persistent segment tree.** Each update creates a new tree sharing structure with the old. Used for "what was `sum(l, r)` at version `v`?" queries.
- **Fenwick tree (BIT).** A simpler, smaller (constant 2× less memory) alternative for prefix-sum-style queries (`sum(0, r)`). For range sums, one query and one update each take O(log n). Less general than segment tree (no min/max, no easy lazy ranges).
- **2D segment tree.** Trees of trees for 2D range queries. O(log² n) per op.

## Recognition triggers

- "Range query + point or range updates, both fast" → segment tree.
- "Range sum, range max, range GCD" with mutation → segment tree.
- "K-th smallest in a range" — segment tree with merge-sort-tree augmentation.
- "Range update + point query" → Fenwick tree (simpler).
- "Static range queries (no updates)" → prefix sums (faster, simpler).

## Pitfalls

**Memory: `4 * n` is safe; `2 * n` is tight but tricky.**
*Why:* for non-power-of-2 `n`, `2n` may be insufficient depending on indexing.
*What to do:* `4 * n` is the standard safe over-allocation.

**Confusing 1-indexed and 0-indexed nodes.**
*Why:* root at index 1 with children `2*node` and `2*node + 1` is the standard convention. Mixing in 0-indexed math (e.g., `(node - 1) // 2` for parent) breaks.
*What to do:* pick one convention and stay with it.

**Lazy propagation: forgetting to push down before recursing.**
*Why:* recursing into children with un-applied lazy values gives wrong answers — the children's stored aggregates don't yet reflect the parent's pending change.
*What to do:* always `push_down` before recursing on partially-overlapping ranges.

**Reaching for prefix sums when updates exist.**
*Why:* prefix sums give O(1) queries but O(n) per update.
*What to do:* segment tree (O(log n) update + query) when updates are part of the workload.

## Real-world

**Database query optimizers** use range-tree-like structures to estimate "how many rows have a value in [a, b]?" for selectivity estimation. Postgres uses histograms (a coarser approximation); production systems use segment-tree-like structures for fine-grained estimation.

**Computational geometry** uses segment trees for "intersection of intervals" queries — each interval is a "range" in a segment tree built on x-coordinates.

**Time-series databases** (InfluxDB, TimescaleDB) use range-tree-like structures for "sum / max / min over time range" queries.

**Competitive programming** uses segment trees heavily — they appear in roughly 10-20% of advanced contest problems. Knowing them well is required for upper-tier ratings.

## Cross-references

**Master derivations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — segment tree's O(log n) ops come from halving each step.
- [Master theorem](../../00_foundations/02_complexity.md#the-master-theorem) — build's `T(n) = 2 T(n/2) + 1 = O(n)`.

**Sister notes:** [`01_trie.md`](01_trie.md), [`02_union_find.md`](02_union_find.md), [`03_bit_manipulation.md`](03_bit_manipulation.md).

**Cross-module:** [`01_arrays_strings/notes/04_prefix_sums.md`](../../01_arrays_strings/notes/04_prefix_sums.md) — the static counterpart; segment tree's reason for existence.

**Problems applying these ideas:** none directly in this module's problem set, but variants appear in advanced LeetCode and competitive-programming problems.
