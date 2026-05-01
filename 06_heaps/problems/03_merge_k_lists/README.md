# Merge K Sorted Lists

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array of `k` sorted linked lists, merge them into one sorted linked list.

**Example:** `lists = [[1, 4, 5], [1, 3, 4], [2, 6]]` → `1 → 1 → 2 → 3 → 4 → 4 → 5 → 6`.

## Naive baseline

**Concatenate all and sort.** O(N log N) where N = total nodes. Wasteful — we already have sortedness; we just need to merge.

**Pairwise merge using [merge two sorted](../../../03_linked_lists/problems/03_merge_two_sorted/) repeatedly.** Two strategies:
- *Left-to-right:* merge list 1 with 2, then with 3, etc. The first merge is O(n₁ + n₂); the next O(n₁ + n₂ + n₃); etc. Total O(k × N) — bad.
- *Tournament-style:* merge in pairs, halving each round. O(N log K) total — competitive with the heap approach.

**Heap-based** is O(N log K) and is the canonical answer.

## The real idea

Maintain a **min-heap of size K** containing the *current head* of each of the k lists. Repeatedly: pop the smallest head, append it to the output list, push the popped node's `next` (if any). The heap always tracks the smallest unmerged value across all lists — exactly what `k`-way merge needs.

This generalizes the [merge two sorted](../../../03_linked_lists/problems/03_merge_two_sorted/) algorithm: for k = 2, the heap is just two cursors. For k > 2, the heap finds the smallest-of-k in O(log k) per pick.

## Algorithm

```python
import heapq

def merge_k_lists(lists):
    heap = []
    for i, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, i, head))   # tuple includes index for tie-breaking

    dummy = ListNode()
    tail = dummy
    while heap:
        val, i, node = heapq.heappop(heap)
        tail.next = node
        tail = tail.next
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next
```

The tuple `(val, i, node)` is needed because Python's `heapq` compares the full tuple lexicographically; on a tie in `val`, the next field (`i`, an integer index) breaks the tie. Without `i`, comparing two `ListNode`s on tie would raise `TypeError`.

## Execution trace — `[[1, 4, 5], [1, 3, 4], [2, 6]]`

| step | heap before | pop | output so far | heap after push of node.next |
|---|---|---|---|---|
| init | [] | — | dummy → | push 3 heads: [(1, 0, h0), (1, 1, h1), (2, 2, h2)] |
| 0 | [(1,0,1), (1,1,1), (2,2,2)] | (1, 0, 1) | dummy → 1 | push (4, 0, 4): [(1,1,1), (2,2,2), (4,0,4)] |
| 1 | [(1,1,1), (2,2,2), (4,0,4)] | (1, 1, 1) | dummy → 1 → 1 | push (3, 1, 3): [(2,2,2), (4,0,4), (3,1,3)] |
| 2 | [(2,2,2), (3,1,3), (4,0,4)] | (2, 2, 2) | …1 → 2 | push (6, 2, 6): [(3,1,3), (4,0,4), (6,2,6)] |
| 3 | [(3,1,3), (4,0,4), (6,2,6)] | (3, 1, 3) | …2 → 3 | push (4, 1, 4): [(4,0,4), (4,1,4), (6,2,6)] |
| 4 | … | (4, 0, 4) | …3 → 4 | push (5, 0, 5) |
| 5 | … | (4, 1, 4) | …4 → 4 | (4 from list 1 has no next) |
| 6 | … | (5, 0, 5) | …4 → 5 | (5 has no next) |
| 7 | … | (6, 2, 6) | …5 → 6 | (6 has no next) |

Final: `1 → 1 → 2 → 3 → 4 → 4 → 5 → 6`. ✓

## Invariant

> **At every step, the heap contains exactly the *current head* of each non-exhausted list — i.e., the smallest unmerged value from each list.** The heap's root is therefore the smallest unmerged value across all lists.

After popping the root, push the popped node's successor (if any) to maintain the invariant.

## Why it works

**Establishment.** Push each list's head to the heap. The invariant holds for the initial state.

**Preservation.** When we pop the root (the global smallest unmerged value), we append it to the output and push its successor. The popped list now has its successor as its new head; the heap correctly reflects this. All other lists are unchanged. Invariant preserved.

**Output sortedness.** At every step, we append the global smallest unmerged value. By induction, the output list is sorted.

**Termination.** Each pop corresponds to one node consumed. After N total nodes (N = sum of list lengths), the heap is empty.

## Complexity

**Time: O(N log K).** N nodes; each does one pop (O(log K)) and possibly one push (O(log K)).

**Space: O(K)** for the heap. The output list is built by splicing the existing nodes — no extra allocation per node.

## Library calls used

- **Python `heapq.heappush`, `heapq.heappop`** — both O(log K). Tuples compare lex; we include `i` (list index) to break ties without requiring `ListNode` to be comparable.
- **C++ `std::priority_queue`** — default max-heap; for min-heap, use `std::greater` or a custom comparator on the (val, node) pair.
- **JavaScript** — hand-rolled min-heap; tuple-comparison via custom comparator.

## Recognition signals

- "Merge K sorted lists / arrays / streams" → min-heap of size K.
- "K-way merge" → same.
- "External sort" (sort more data than fits in memory) — repeatedly merges sorted runs from disk; the inner step is k-way merge.

## Pitfalls

**Forgetting the tie-breaking index in Python.**
*Why:* tuple comparison falls through to the third element on tie; if that's a `ListNode`, Python tries to compare two nodes and raises `TypeError`. *What to do:* always include a unique tie-breaker like the list's index.

**Heapifying the entire merged output instead of just K cursors.**
*Why:* O(N log N), no better than concatenate-and-sort. *What to do:* the heap holds *exactly K* elements at all times — one per active list.

**Allocating new nodes for the merged output.**
*Why:* O(N) extra memory; the original nodes still exist. *What to do:* splice the existing nodes by setting `tail.next = popped_node`.

**Dropping a list's tail when its first node is exhausted.**
*Why:* you must push the popped node's `next` (if any) to keep the heap representing all live cursors. *What to do:* always check `if node.next: push`.

## Real-world

**External sort** (sort more data than fits in memory) reads sorted runs from disk and uses a heap-based k-way merge to produce a single sorted output stream. Used by Postgres for large `ORDER BY`, by MapReduce frameworks for the shuffle phase, by `sort` (the Unix command) when input exceeds RAM.

**Distributed log aggregation** (Kafka consumers, log-aggregation services) merges sorted-by-time streams from multiple sources into a single sorted stream. Same algorithm, with timestamps as the key.

**Database sort-merge join** with multiple input partitions merges them via k-way merge before the join's two-sorted-stream walk.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
