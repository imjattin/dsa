# 06 — Heaps & Priority Queues

A heap is what you reach for when you need quick access to the next-smallest (or largest) element of a collection that's changing. It's not a sort — it's just enough sortedness to find the minimum in O(1). The streaming-median, top-K, and merge-K-streams problems all live here.

The implementation is satisfyingly tight: a complete binary tree stored implicitly in an array, with `parent = (i-1)/2` and `children = 2i+1, 2i+2`. No pointers, perfect cache locality, and the operations boil down to a sift-up or a sift-down that's O(log n). The surprising result you'll meet here — and that almost everyone gets wrong on first guess — is that *building* a heap from `n` elements is O(n), not O(n log n). The proof exploits the geometric distribution of node depths and is one of those derivations you only have to see once.

Three patterns cover almost every heap problem you'll ever encounter: **top-K** (a heap of size K), **two heaps** (one min, one max, balanced), and **K-way merge** (a heap of cursors into K sorted streams).

## Notes — read in this order

1. [`notes/01_heap_internals.md`](notes/01_heap_internals.md) — the array layout, sift-up/sift-down, and the proof that heapify is O(n).
2. [`notes/02_top_k_pattern.md`](notes/02_top_k_pattern.md) — the heap-of-size-K idiom for streaming top-K, and why you use a *min*-heap when you want the *largest* K.
3. [`notes/03_two_heaps.md`](notes/03_two_heaps.md) — the partition trick that gives you the streaming median in O(log n) per insert.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Kth Largest In Array](problems/01_kth_largest/) | Why the threshold for "kept the largest K" lives at the *root* of a min-heap. |
| 02 | [K Closest Points To Origin](problems/02_k_closest/) | The flip — when you want K *smallest*, you keep them in a *max*-heap. |
| 03 | [Merge K Sorted Lists](problems/03_merge_k_lists/) | A heap of cursors. The same kernel that powers Dijkstra's algorithm. |
| 04 | [Find Median From Data Stream](problems/04_median_stream/) | Two heaps balanced around the median — the canonical streaming-statistics primitive. |

## Where this fits

The top-K pattern is referenced by [Top K Frequent Elements](../02_hashing/problems/02_top_k_frequent/) in module 02, where it's compared against bucket sort (which wins when the key range is bounded). The min-heap-of-cursors pattern is the kernel of Dijkstra's algorithm in module 07 — Dijkstra's heap is exactly this, with `(distance, vertex)` pairs. And the two-heaps idea generalizes to any partition-around-a-pivot streaming question.

Read the internals note carefully. Once "heapify is O(n)" lands, you'll never write `for x in arr: heap.push(x)` again — you'll always reach for `heapify`.
