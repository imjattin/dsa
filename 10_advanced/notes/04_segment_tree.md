# Segment Tree — Range Queries With Updates

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A **segment tree** is the data structure for problems requiring both **range queries** ("sum / min / max / GCD of `a[l..r]`") and **point updates** ("set `a[i] = v`") — each in **O(log n)** time.

Prefix sums give O(1) queries but O(n) per update (rebuild the prefix). Segment tree gives O(log n) for both, at the cost of O(n) extra memory and a constant factor 2-4× slower than prefix sums for queries.

When the operations needed are *both* dynamic and on ranges, segment tree is the answer.

## First-principles construction

A segment tree is a binary tree where each node represents a *range* (sub-array). The root represents `[0, n)`. Each internal node splits its range in half between its children. Leaves are single-element ranges.

For array `[5, 3, 7, 1, 4, 2]`:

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

Each internal node stores the *aggregate* (sum here; could be min, max, GCD, etc.) of its range. Leaves hold the array's actual values.

**Query `sum(l, r)`:** descend from root. At each node:
- If the node's range is *entirely within* `[l, r]`, return its aggregate.
- If *entirely outside*, return identity (0 for sum, ∞ for min).
- Otherwise, recurse on both children and combine.

**Update `a[i] = v`:** descend to the leaf representing position `i`; update its value; propagate the change up by recomputing each ancestor's aggregate from its children.

```python
class SegmentTree:
    def __init__(self, arr):
        self.n = len(arr)
        self.tree = [0] * (4 * self.n)              # 4n is safe upper bound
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

> **Each node `v` stores `aggregate(arr[l..r))` where `[l, r)` is the node's range.** The aggregate is the chosen operation: sum, min, max, gcd, product (mod p), etc. Combining two children's aggregates gives the parent's aggregate.

Every operation maintains this: build sets all nodes correctly; update propagates changes upward; query reads only fully-contained nodes (whose aggregates are already correct).

## Mechanics with a trace

Build the tree above for `[5, 3, 7, 1, 4, 2]`:

```
build root (1) for [0, 6):
  build left (2) for [0, 3):
    build left (4) for [0, 2):
      build leaves: tree[8] = 5, tree[9] = 3.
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

Query `sum(1, 5)` (i.e., `arr[1] + arr[2] + arr[3] + arr[4] = 3 + 7 + 1 + 4 = 15`):

```
query(node=1, l=0, r=6, ql=1, qr=5):
  not disjoint, not contained.
  mid = 3.
  recurse left (node=2, [0, 3)) with [1, 5):
    not disjoint, not contained. mid = 1.
    recurse left (node=4, [0, 2)) with [1, 5):
      not disjoint, not contained. mid = 1.
      recurse left (node=8, [0, 1)) with [1, 5): disjoint (qr=5 > l=0, but r=1 ≤ ql=1) → return 0.
      recurse right (node=9, [1, 2)): contained (ql=1 ≤ l=1 and r=2 ≤ qr=5) → return 3.
      total: 3.
    recurse right (node=5, [2, 3)): contained → return 7.
    total: 10.
  recurse right (node=3, [3, 6)) with [1, 5):
    not disjoint, not contained. mid = 4.
    recurse left (node=6, [3, 5)): contained → return 5.
    recurse right (node=7, [5, 6)): disjoint (qr=5 = l=5) → return 0.
    total: 5.
  total: 15. ✓
```

The query touches O(log n) nodes — those on the boundary of the query range plus their ancestors.

## Why correct

**Build correctness.** By structural induction on the tree: leaves are singleton ranges with their value; each internal node combines its children's aggregates, which are correct by induction.

**Update correctness.** The leaf for index `i` is updated; propagating upward recomputes every ancestor's aggregate from its (now-correct) children's aggregates. Other branches of the tree don't depend on this leaf and are unchanged.

**Query correctness.** A query traverses three kinds of nodes:
- **Disjoint** (range entirely outside `[ql, qr)`): return identity (0 for sum). Doesn't contribute.
- **Fully contained** (range entirely inside `[ql, qr)`): return the stored aggregate. Sum to result.
- **Overlapping** (partially inside): recurse on both children.

The recursion is O(log n) because at each level, at most 4 nodes are "overlapping" (the boundaries of the query); fully-contained nodes return immediately; disjoint nodes return immediately. Total: O(log n) nodes touched.

**Termination.** Build, update, query: each recursion descends one level; tree depth is `⌈log₂ n⌉`.

## Why fast — O(log n) per operation

- **Build:** O(n) — each of `O(n)` nodes is computed in O(1).
- **Update:** O(log n) — descend log n levels; recompute log n ancestors.
- **Query:** O(log n) — at most 2 × ⌈log₂ n⌉ "overlapping" nodes touched, plus their fully-contained children's aggregates returned in O(1).

The 4n memory bound is conservative — `2n` is the tight bound (a complete binary tree with `n` leaves has `2n − 1` nodes), but to handle non-power-of-2 `n` cleanly, `4n` is the safe over-allocation.

## Variations

**Lazy propagation for range updates.** When updates are also *range-based* (`add v to a[l..r]`), naive updates are O(n × log n) per update. **Lazy propagation** defers updates: mark a node as "has a pending add of v"; only push down to children when a query or update visits them. Each operation becomes O(log n) again.

```python
def range_update(node, l, r, ul, ur, v):
    if disjoint: return
    if fully contained:
        # Apply v to this node; mark children pending
        tree[node] += v * (r - l)
        lazy[node] += v
        return
    push_down(node)                            # apply pending updates to children
    mid = (l + r) // 2
    range_update(2*node, l, mid, ul, ur, v)
    range_update(2*node+1, mid, r, ul, ur, v)
    tree[node] = tree[2*node] + tree[2*node+1]
```

**Why lazy propagation is O(log n).** A range update descends to at most O(log n) "overlapping" nodes; at each, it either fully contains the update (sets a lazy mark) or recurses. Total work: O(log n).

**Other aggregations.** Min, max, GCD, product (mod p), bitwise OR/AND. Identity element changes (∞ for min, 1 for product, etc.).

**Persistent segment tree.** Each update creates a new tree sharing structure with the old. Used for "what was `sum(l, r)` at version `v`?" queries.

**Fenwick tree (BIT).** A simpler, smaller (constant 2× less memory) alternative for *prefix-sum-style* queries (`sum(0, r)`). For range sums, one query and one update each = O(log n). Slightly less general than segment tree (no min/max, no lazy ranges).

**2D segment tree.** Trees of trees for 2D range queries. O(log² n) per op.

## Recognition triggers

- "Range query + point/range updates, both fast" → segment tree.
- "Range sum, range max, range GCD" with mutation → segment tree.
- "K-th smallest in a range" — segment tree with merge-sort-tree augmentation.
- "Range update + point query" → Fenwick tree (simpler).
- "Static range queries (no updates)" → prefix sums (faster, simpler).

## Pitfalls

**Memory: `4 * n` is safe; `2 * n` is tight but tricky.**
*Why:* for non-power-of-2 `n`, `2n` may be insufficient depending on indexing. *What to do:* `4 * n` is the standard safe over-allocation.

**Confusing 1-indexed and 0-indexed nodes.**
*Why:* root at index 1 with children `2*node` and `2*node + 1` is the standard. Mixing in 0-indexed parts (`(node - 1) // 2` for parent) breaks. *What to do:* pick one convention.

**Lazy propagation: forgetting to push down before recursing.**
*Why:* recursing into children with un-applied lazy values gives wrong answers. *What to do:* always `push_down` before recursing on overlapping ranges.

**Prefix sums when updates exist.**
*Why:* prefix sums can answer queries in O(1), but each update requires O(n) rebuild. *What to do:* segment tree (O(log n) update + query) when updates are needed.

## Real-world

**Database query optimizers** use range-tree-like structures to estimate "how many rows have value in [a, b]?" for selectivity estimation. Postgres uses histograms (a coarser approximation); production systems use segment-tree-like structures for fine-grained estimation.

**Computational geometry** uses segment trees for "intersection of intervals" queries — each interval is a "range" in the segment tree of x-coordinates.

**Time-series databases** (InfluxDB, TimescaleDB) use range-tree-like structures for "sum / max / min over time range" queries.

**Competitive programming** uses segment trees heavily — they appear in roughly 10-20% of advanced contest problems. Knowing them well is required for upper-tier ratings.

## Cross-references

**Master derivations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — segment tree's O(log n) ops are halving each step.
- [Master theorem](../../00_foundations/02_complexity.md#the-master-theorem) — build's `T(n) = 2 T(n/2) + 1 = O(n)`.

**Sister notes:** [`01_trie.md`](01_trie.md), [`02_union_find.md`](02_union_find.md), [`03_bit_manipulation.md`](03_bit_manipulation.md).

**Cross-module:** [`01_arrays_strings/notes/04_prefix_sums.md`](../../01_arrays_strings/notes/04_prefix_sums.md) — the static counterpart; segment tree's reason for existence.

**Problems applying these ideas:** none directly in this module's problem set, but variants appear in advanced LeetCode and competitive-programming problems.
