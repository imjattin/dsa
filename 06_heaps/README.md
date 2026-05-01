# 06 — Heaps & Priority Queues

A **heap** is the simplest data structure that supports `O(1)` peek of the minimum (or maximum), `O(log n)` insert, and `O(log n)` extract-min. It's a *partial* order — just enough structure to find the extreme element fast, without the overhead of full sortedness. The implementation trick (a complete binary tree stored implicitly in an array, with index arithmetic encoding parent/child relationships) gives heaps near-perfect cache behavior, making them fast in practice as well as theory.

This module owns one master derivation that's surprising to many readers:

- **Master derivation #6 — heapify in O(n)** ([`notes/01_heap_internals.md`](notes/01_heap_internals.md#heapify-is-on-not-on-log-n)). Building a heap from `n` elements is **O(n)**, not O(n log n). The proof exploits the geometric distribution of nodes per level. Cited from `language_guides/python.md` (`heapq.heapify`) and `language_guides/cpp.md` (`std::make_heap`).

The module's three patterns — **top-K**, **two heaps**, and **k-way merge** — cover ~95% of heap-using problems in interview practice and a large fraction of real-world streaming algorithms.

## Notes

- [`notes/01_heap_internals.md`](notes/01_heap_internals.md) — array-backed binary heap, sift-up/sift-down, master derivation #6.
- [`notes/02_top_k_pattern.md`](notes/02_top_k_pattern.md) — heap-of-size-K for streaming top-K.
- [`notes/03_two_heaps.md`](notes/03_two_heaps.md) — partition trick for streaming median.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Kth Largest In Array](problems/01_kth_largest/) | Min-heap of size K | Min-heap because the *threshold* is the smallest of the kept set |
| 02 | [K Closest Points To Origin](problems/02_k_closest/) | Max-heap of size K | "K smallest by distance" → max-heap; root is the worst kept |
| 03 | [Merge K Sorted Lists](problems/03_merge_k_lists/) | Min-heap of K cursors | One head per list in the heap; pop, splice, push successor |
| 04 | [Find Median From Data Stream](problems/04_median_stream/) | Two heaps | Push → move → rebalance maintains both invariants |

## How this module fits in

- The top-K pattern from [`02_top_k_pattern.md`](notes/02_top_k_pattern.md) is referenced from [`02_hashing/problems/02_top_k_frequent`](../02_hashing/problems/02_top_k_frequent/) — which compares the heap approach with bucket sort (O(n) when key range is bounded).
- The min-heap-of-cursors pattern from [`03_merge_k_lists`](problems/03_merge_k_lists/) is the kernel of **Dijkstra's algorithm** in [`07_graphs/notes/04_shortest_paths.md`](../07_graphs/notes/04_shortest_paths.md) — Dijkstra's heap is exactly this, with (distance, vertex) pairs.
- The "two heaps" pattern is the canonical *streaming statistics* primitive — beyond median, it generalizes to any partition-around-a-pivot problem.

Read [`01_heap_internals.md`](notes/01_heap_internals.md) carefully — the master derivation it owns is the kind of result that *surprises* most engineers when they first see it. Once internalized, you'll never write `for x in arr: heap.push(x)` again — you'll always reach for `heapify`.
