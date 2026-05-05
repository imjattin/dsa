# Heap Internals — How A Binary Heap Actually Works

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #6 (heapify is O(n), not O(n log n)).

A heap is what you reach for when you need quick access to the minimum (or maximum) of a collection that's changing over time. You're not sorting — you don't need everything in order, just the next-smallest element. A heap gives you that in O(1), with O(log n) inserts and deletes. This note covers what a heap actually is, how it's stored, and the surprising O(n) build-from-scratch cost.

## What this concept is

A **binary heap** is the simplest answer to: *"give me the minimum (or max) of a changing collection in O(1), with O(log n) insert and O(log n) extract-min — without paying for the full sortedness I don't need."* The heap is a *partial* order — just enough to find the extreme element fast, not enough to support general lookup or sorted iteration.

Structurally: a heap is a **complete binary tree** (every level fully filled except possibly the last, which fills left-to-right) with the **heap property** (parent ≤ children for min-heap; parent ≥ children for max-heap). The root is the min (or max), giving O(1) peek. Insert appends and sifts up; extract-min swaps root with last and sifts down. Both are O(log n) because the tree's height is `⌊log₂ n⌋` — the path from any leaf to the root has at most `log₂ n` steps.

The other big trick: **the tree is stored as a plain array**, with index arithmetic encoding parent/child relationships. No node allocations, no pointer chasing, near-perfect cache behavior. That's why heaps are fast *in practice*, not just asymptotically.

This file owns master derivation #6 — the proof that **building a heap from `n` elements is O(n)**, not the O(n log n) you'd guess from "n insertions × O(log n) per insert."

## First-principles construction

Complete binary tree, stored implicitly as an array:

```
index:    0   1   2   3   4   5   6   7   8   9
value:  [10] [15] [20] [17] [25] [30] [40] [19] [21] [27]
```

The same data, drawn as a tree (the array indices in brackets show the implicit mapping):

```mermaid
graph TD
    A["<b>10</b><br/>[0] root"]:::root --> B["15<br/>[1]"]
    A --> C["20<br/>[2]"]
    B --> D["17<br/>[3]"]
    B --> E["25<br/>[4]"]
    C --> F["30<br/>[5]"]
    C --> G["40<br/>[6]"]
    D --> H["19<br/>[7]"]
    D --> I["21<br/>[8]"]
    E --> J["27<br/>[9]"]
    classDef root fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

For the node at index `i`:
- **Parent:** `(i - 1) // 2`
- **Left child:** `2 * i + 1`
- **Right child:** `2 * i + 2`

The heap property: every parent's value is ≤ both children's (min-heap). The root is the min.

```python
def push(heap, x):
    heap.append(x)                       # preserve completeness
    i = len(heap) - 1
    while i > 0:                         # sift up
        p = (i - 1) // 2
        if heap[p] <= heap[i]: break
        heap[i], heap[p] = heap[p], heap[i]
        i = p

def pop(heap):
    if len(heap) == 1: return heap.pop()
    top = heap[0]
    heap[0] = heap.pop()                 # move last to root
    sift_down(heap, 0)
    return top

def sift_down(heap, i):
    n = len(heap)
    while True:
        l = 2 * i + 1; r = 2 * i + 2
        smallest = i
        if l < n and heap[l] < heap[smallest]: smallest = l
        if r < n and heap[r] < heap[smallest]: smallest = r
        if smallest == i: break
        heap[i], heap[smallest] = heap[smallest], heap[i]
        i = smallest
```

## The invariant

> **Heap property:** for every `i > 0`, `heap[(i - 1) // 2] ≤ heap[i]` (min-heap; flip the inequality for max-heap).
>
> **Completeness:** the array fills positions `0, 1, …, n − 1` in level order, with no gaps.

Every operation has to restore both. Sift-up restores the heap property after an append; sift-down restores it after a root replacement.

## Mechanics with a trace — `push(8)`

Starting heap: `[10, 15, 20, 17, 25, 30, 40, 19, 21, 27]`. You push 8.

Append → `[10, 15, 20, 17, 25, 30, 40, 19, 21, 27, 8]` (8 lands at index 10).

Sift-up:
- i=10, parent=4. heap[4]=25 > 8 → swap. Array: `[10, 15, 20, 17, 8, 30, 40, 19, 21, 27, 25]`. i=4.
- i=4, parent=1. heap[1]=15 > 8 → swap. Array: `[10, 8, 20, 17, 15, 30, 40, 19, 21, 27, 25]`. i=1.
- i=1, parent=0. heap[0]=10 > 8 → swap. Array: `[8, 10, 20, 17, 15, 30, 40, 19, 21, 27, 25]`. i=0.
- i=0, exit.

8 is now at the root and the heap property holds throughout. **3 swaps for a tree of height 3.**

The path the value `8` takes climbing to the root:

```mermaid
graph TD
    R["10 → 8"]:::moved
    L["15 → 10 → 8"]:::moved
    L2["25 → 15 → 10"]:::moved
    L3["8 (new) → 25"]:::new
    R --> L
    R --> RR["20"]
    L --> L2
    L --> LR["17"]
    L2 --> L2L["19"]
    L2 --> L3
    classDef new fill:#ff9800,color:#fff,stroke:#e65100,stroke-width:2px
    classDef moved fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

(Each `→` shows the value that lived at this position before each swap; the chain runs bottom-up as 8 climbs.)

## Why correct (heap property restored after every op)

**Sift-up after push.** The new value is at the bottom; only the path from it up to the root could possibly violate the heap property. Sift-up swaps with the parent until the parent is smaller (locally restored) or you reach the root.

**Sift-down after pop.** The last value got moved to the root; only the path from the root downward could violate. Sift-down swaps with the smaller child until both children are larger (or you hit a leaf).

Both restore the heap property along the only path that could have broken it. Correctness follows by induction on that path.

## Why fast — heights, sift costs, master derivation #6

A complete binary tree with `n` nodes has height O(log n) — see [why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists).

- `push`: O(log n). Sift-up moves at most `height` levels, and height is `log n`.
- `pop`: O(log n). Sift-down moves at most `height` levels.
- `peek`: O(1). Just `heap[0]`.

Inserting `n` elements one at a time costs O(n log n). But there's a faster way to build a heap from a known array:

### Master derivation #6 — `heapify` in O(n) <a id="heapify-is-on-not-on-log-n"></a>

**The claim.** Building a heap from an unordered array of `n` elements can be done in **O(n)** — *not* O(n log n).

**The algorithm.** Apply sift-down starting from the *last non-leaf* (index `(n - 2) // 2`) and walking backward to index 0:

```python
def heapify(arr):
    n = len(arr)
    for i in range((n - 2) // 2, -1, -1):
        sift_down(arr, i)
```

**The proof.** Group the nodes by height (leaves are height 0, the root is height `h ≈ log n`). Sift-down from a node at height `k` does at most `k` swaps. The number of nodes at height `k` is at most `n / 2^(k+1)` — heights pile up at the bottom: half the nodes are leaves (height 0), a quarter are height 1, an eighth are height 2, and so on.

The total work is then the sum across all heights of (nodes at that height) × (work per node):

```
T(n) = Σ_{k=0}^{log n} (n / 2^(k+1)) × k
     = n × Σ_{k=0}^{log n} k / 2^(k+1)
     ≤ n × Σ_{k=0}^{∞} k / 2^(k+1)
     = n × 1                              ← the series sums to 1
     = O(n)
```

That last step — `Σ k / 2^(k+1) = 1` — is a standard infinite-series identity. The intuition: the series `1/4 + 2/8 + 3/16 + 4/32 + …` looks bigger than a plain geometric series `Σ 1/2^(k+1)` (which sums to 1/2), but the extra factor of `k` is overwhelmed by the doubling denominator. The series converges to exactly 1. So `heapify` is **O(n)**.

**Intuition.** Most nodes live near the bottom (`n/2` are leaves), and sift-down has nothing to do for leaves. Only the few high-up nodes do real work, and that work is at most logarithmic in their subtree size, not in `n`. The fact that nodes are distributed geometrically by height — many low, few high — makes the total work converge to a constant times `n` instead of growing as `n log n`.

**Contrast: building by repeated push is O(n log n).** Each push sifts *up* from the bottom, where most nodes live. The average sift-up cost is O(log n); n pushes are O(n log n). The heapify trick — sift-*down* from internal nodes — exploits the fact that bottom nodes don't need any work at all.

**Consumers.** Python's `heapq.heapify`, C++ `std::make_heap`, and Java's `PriorityQueue(Collection)` constructor are all O(n). **Always heapify a known list rather than building incrementally** when you have a choice.

## Variations

- **`heappushpop`** combines push + pop into one operation. If `x ≤ current min`, just return `x` directly; otherwise sift-down `x` from the root. One sift-down instead of two.
- **`heapreplace`** is pop then push (different order from heappushpop — be careful which one you reach for).
- **Indexed / decrease-key heap.** Augment the heap with a hash map from element → heap index, which lets you do O(log n) decrease-key (lower an element's priority in place). Used in non-lazy Dijkstra. Python's `heapq` doesn't expose this; the standard workaround is lazy deletion (mark stale and skip).
- **Fibonacci heap.** Better amortized bounds (O(1) decrease-key) but a huge constant factor. Almost never used in practice.

## Recognition triggers

- "Top-K", "K smallest/largest", "K most frequent" → [top-K pattern](02_top_k_pattern.md), heap of size K.
- "Streaming median" → [two heaps](03_two_heaps.md).
- "Merge K sorted lists / streams" → min-heap of cursor positions.
- "Schedule by priority" / "next event by time" → priority queue.
- "Dijkstra / shortest path" → min-heap of (distance, node) pairs.

## Pitfalls

**Confusing min-heap and max-heap defaults.**
*Why:* Python's `heapq` is a min-heap; C++'s `std::priority_queue` is a max-heap by default. *What to do:* read the language guide. For a max-heap in Python, push `-x`. For a min-heap in C++, use `std::priority_queue<T, std::vector<T>, std::greater<T>>`.

**Repeated `push` instead of `heapify` for known data.**
*Why:* O(n log n) vs. O(n). For n = 10⁶, that's ~20× slower. *What to do:* always heapify when the input is a known array.

**Mistaking heap iteration for sorted iteration.**
*Why:* iterating the heap array by index gives you an arbitrary "level-order" walk, *not* sorted order. *What to do:* if you need sorted iteration, use a BST or sort the array (heapsort: repeated extract-min, O(n log n)).

**Forgetting that heap operations don't help random lookup.**
*Why:* "is X in the heap?" is O(n) — heaps are partial-order, not full-order. *What to do:* if you need both extreme-element-access and lookup, use a richer structure (an indexed heap, or a hash + heap pair).

## Real-world

**OS process schedulers** maintain priority queues of ready processes. Linux's CFS uses a red-black tree; older kernels used arrays of priority queues. Either way, the interface ("next-highest-priority process") is heap-shaped.

**Event-driven simulation** (NS-3, discrete-event sims) uses a priority queue of pending events keyed by simulation timestamp.

**Dijkstra's algorithm** ([`07_graphs/notes/04_shortest_paths.md`](../../07_graphs/notes/04_shortest_paths.md)) uses a min-heap of (distance, vertex) pairs.

**Streaming top-K** (trending topics, top stories, leaderboards) is a min-heap of size K maintained over a stream.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #6 — heapify is O(n) — section "[heapify in O(n)](#heapify-is-on-not-on-log-n)" above.
- **Uses:** [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) for per-operation cost.

**Sister notes:** [`02_top_k_pattern.md`](02_top_k_pattern.md), [`03_two_heaps.md`](03_two_heaps.md).

**Language guides:** [`python.md`](../../language_guides/python.md), [`cpp.md`](../../language_guides/cpp.md), [`javascript.md`](../../language_guides/javascript.md).

**Problems applying these ideas:** every problem in this module ([`problems/`](../problems/)).
