# 03 — Linked Lists

Linked lists are where pointers and recursion meet. They're rarely the right answer for a real problem (cache locality kills them), but they're constant interview material because they expose whether you understand pointers.

This module is built around four moves that, used in combination, solve almost every linked-list problem you'll ever see:

1. **Three-pointer reverse.** Save before you overwrite. Walk `prev`, `curr`, `nxt` carefully and a list flips itself.
2. **Dummy heads and tails.** A sentinel node at the front lets you treat "insert at head" exactly like "insert in the middle" — no edge case.
3. **Fast and slow pointers.** Two walkers at different speeds let you find the middle, detect a cycle, and find the cycle's entry — without extra memory.
4. **Composition.** Hard problems like "reorder list" are just three easy problems glued together: find the middle, reverse the second half, merge them.

Once you've internalized these four, the rest is just careful pointer hygiene.

## Notes — read in this order

1. [`notes/01_internals.md`](notes/01_internals.md) — what a node and a list actually are, and the rare cases where a linked list genuinely beats an array.
2. [`notes/02_dummy_head.md`](notes/02_dummy_head.md) — the sentinel trick. Once you start using it, you stop writing the "is this the head?" branch entirely.
3. [`notes/03_fast_slow.md`](notes/03_fast_slow.md) — Floyd's tortoise and hare, and the surprising bit of modular arithmetic that makes "reset slow to head, then walk together" land on the cycle entry.
4. [`notes/04_in_place_reverse.md`](notes/04_in_place_reverse.md) — three-pointer reverse, the recursive variant, and how to reverse a sublist without breaking the rest.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Reverse Linked List](problems/01_reverse/) | The three-pointer dance. The first time "save before overwrite" feels natural. |
| 02 | [Linked List Cycle II](problems/02_cycle_detect/) | Floyd's two-phase trick. Detect, then reset, then meet at the entry. |
| 03 | [Merge Two Sorted Lists](problems/03_merge_two_sorted/) | Splicing instead of allocating, with a dummy head to remove the edge case. |
| 04 | [Remove Nth From End](problems/04_remove_nth_from_end/) | Two pointers spaced `n + 1` apart so the slow one lands on the predecessor. |
| 05 | [Reorder List](problems/05_reorder_list/) | Decomposition as the algorithm: find middle, reverse, merge. |

## Where this fits

The dummy-head pattern is what makes the LRU cache in module 02 readable. Floyd's cycle math is the "find the middle" primitive used by everything from palindrome-checking to merge sort on lists. And the three-pointer reverse — really, the "save the next thing before you overwrite the pointer" discipline — shows up in tree restructuring, segment trees, and any move-to-front operation. Read all four notes before tackling Reorder List; that one problem composes three of them.
