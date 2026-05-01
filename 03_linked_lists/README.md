# 03 — Linked Lists

A linked list is the simplest data structure that supports **O(1) insert and delete at arbitrary positions** — provided you have a pointer to the position. The cost: no random access (walking to position `i` is O(i)) and significantly worse cache behavior than arrays. As a *primary* data structure, linked lists rarely win in modern code; as a *building block* for hash tables, LRU caches, and OS process queues, they're foundational.

This module is mostly about the four operations that, taken together, solve almost every linked-list problem you'll meet:

1. **Pointer mutation with `prev`, `curr`, `nxt`** — the universal idiom for in-place edits ([`notes/04_in_place_reverse.md`](notes/04_in_place_reverse.md)).
2. **Sentinel (dummy) heads and tails** — the trick that eliminates head-edge-case branching ([`notes/02_dummy_head.md`](notes/02_dummy_head.md)).
3. **Fast and slow pointers** — Floyd's cycle detection, find-middle, find-duplicate, palindrome ([`notes/03_fast_slow.md`](notes/03_fast_slow.md)).
4. **Composing primitives** — split + reverse + merge for "reorder list," find-middle + reverse + compare for "palindrome list," etc. ([`problems/05_reorder_list/`](problems/05_reorder_list/)).

This module owns one master derivation that's especially load-bearing for the rest of the curriculum:

- **Master derivation #10 — Floyd's cycle detection: `L + M = kC` and the reset proof** ([`notes/03_fast_slow.md`](notes/03_fast_slow.md#master-derivation-10--the-cycle-entry-math)). The math behind the "reset slow to head, walk both at speed 1, meet at the entry" magic. Cited by Cycle II, by the find-duplicate variant, and by the find-middle phase of Reorder List.

## Notes

- [`notes/01_internals.md`](notes/01_internals.md) — what a node and a list actually are; when linked lists genuinely beat arrays (rarely, but importantly).
- [`notes/02_dummy_head.md`](notes/02_dummy_head.md) — the sentinel pattern that collapses head-edge-cases into the main loop body.
- [`notes/03_fast_slow.md`](notes/03_fast_slow.md) — Floyd's tortoise-and-hare. Owns master derivation #10.
- [`notes/04_in_place_reverse.md`](notes/04_in_place_reverse.md) — three-pointer reverse, plus the recursive variant and reverse-sublist generalization.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Reverse Linked List](problems/01_reverse/) | Three-pointer reverse | Save before overwrite; return `prev` |
| 02 | [Linked List Cycle II](problems/02_cycle_detect/) | Floyd's two-phase | Reset slow → walk speed 1 → meet at entry |
| 03 | [Merge Two Sorted Lists](problems/03_merge_two_sorted/) | Two pointers + dummy head | Splice the smaller of two heads each step |
| 04 | [Remove Nth From End](problems/04_remove_nth_from_end/) | Two pointers, `n + 1` apart | Land slow at the predecessor of the target |
| 05 | [Reorder List](problems/05_reorder_list/) | Compose: find middle + reverse + merge | Decomposition is the algorithm |

## How this module fits in

- The dummy-head pattern from [`02_dummy_head.md`](notes/02_dummy_head.md) is referenced from [`02_hashing/problems/04_lru_cache`](../02_hashing/problems/04_lru_cache/) (the canonical hash-plus-doubly-linked example) — read it first.
- Floyd's cycle math from [`03_fast_slow.md`](notes/03_fast_slow.md) underwrites the find-middle technique used in many later modules.
- The three-pointer reverse from [`04_in_place_reverse.md`](notes/04_in_place_reverse.md) is the foundation for any "in-place transformation" of pointer-linked structures — the same idea (save before overwrite) shows up in tree restructuring, segment-tree updates, and LRU move-to-front.

Read all four notes before tackling Reorder List — that problem composes three of them.
