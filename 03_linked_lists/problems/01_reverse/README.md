# Reverse Linked List

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the head of a singly linked list, reverse it and return the new head.

**Example:** `1 → 2 → 3 → 4 → 5` → `5 → 4 → 3 → 2 → 1`.

## Naive baseline

Walk the list, copy values into an array, then either (a) re-link in reverse order, or (b) build a new list backward. Both work; both use O(n) extra space. For a list with millions of nodes, the extra allocation matters. **Rejected** in favor of in-place reversal which uses O(1) extra space.

## The real idea

In-place: walk the list once, **flip each node's `next` pointer** to point at its *predecessor* instead of its successor. The challenge is that overwriting `curr.next` loses access to the rest of the list. The fix: a third pointer `nxt` that saves the original successor *before* the overwrite.

Three pointers — `prev`, `curr`, `nxt`. Four lines per iteration. O(1) space.

This is the canonical [three-pointer reverse from `04_in_place_reverse.md`](../../notes/04_in_place_reverse.md). Read that note for the full mechanics; this README is the problem-specific application.

## Algorithm

```python
def reverse(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next                # save before overwrite
        curr.next = prev               # flip
        prev = curr                    # advance prev
        curr = nxt                     # advance curr
    return prev                        # new head
```

## Execution trace — `1 → 2 → 3 → 4 → 5`

| iter | prev (before) | curr | nxt | after flip + slide |
|---|---|---|---|---|
| 1 | null | 1 | 2 | `null ← 1`, `prev=1, curr=2` |
| 2 | 1 | 2 | 3 | `null ← 1 ← 2`, `prev=2, curr=3` |
| 3 | 2 | 3 | 4 | `null ← 1 ← 2 ← 3`, `prev=3, curr=4` |
| 4 | 3 | 4 | 5 | `null ← 1 ← 2 ← 3 ← 4`, `prev=4, curr=5` |
| 5 | 4 | 5 | null | `null ← 1 ← 2 ← 3 ← 4 ← 5`, `prev=5, curr=null` |

Loop exits (curr = null). Return `prev = 5`. The reversed list is `5 → 4 → 3 → 2 → 1`.

## Invariant

> **At the top of each iteration:** `prev → … → null` (walking via `next`) holds the **reversed prefix** — every node we've already flipped. `curr → …` (via the *original* `next` chain) holds the **un-flipped suffix**. The two halves are disjoint.

Each iteration moves one node from the suffix to the reversed-prefix.

## Why it works

**Establishment.** `prev = null, curr = head`. Reversed-prefix is empty; un-flipped suffix is the entire list.

**Preservation.** Save `nxt = curr.next`. Flip: `curr.next = prev`. Now `curr` is the new head of the reversed prefix. Update: `prev = curr; curr = nxt`. The reversed prefix grew by one (now ends at the old `curr`); the un-flipped suffix shrank by one (now starts at the old `curr.next`). Both halves remain disjoint.

**Consequence.** The loop exits when `curr == null`. The un-flipped suffix is empty. The reversed prefix is the entire list reversed. `prev` is its head.

**Why three pointers, not two.** With only `prev` and `curr`, the line `curr.next = prev` overwrites the link to the next un-flipped node. The third pointer `nxt` saves it before the overwrite — the universal "save before overwrite" rule.

**Termination.** Each iteration advances `curr` by one (along the original-list pointers, before flipping). The list has `n` nodes; loop runs `n` iterations.

## Complexity

**Time: O(n).** One pass, constant work per node.

**Space: O(1).** Three pointer variables, no auxiliary structures. Recursive variant exists (see [`04_in_place_reverse.md`](../../notes/04_in_place_reverse.md)) but uses O(n) stack space — generally worse.

## Library calls used

None. This is pure pointer manipulation.

## Recognition signals

- "Reverse a linked list" — three-pointer iteration.
- "In-place" / "O(1) space" — rules out array-based approaches.
- Building block for: palindrome linked list, reorder list, reverse-sublist, reverse-in-K-groups.

## Pitfalls

**Forgetting to save `nxt` before overwriting `curr.next`.**
*Why:* you lose access to the rest of the list. *What to do:* always save before overwrite.

**Returning `head` instead of `prev`.**
*Why:* the original head is now the *last* node in the reversed list, with `next = null` — not the new head. *What to do:* always return `prev`.

**Initializing `prev = head` instead of `prev = null`.**
*Why:* the new last node's `next` should be `null`, not the old head — that would create a cycle. *What to do:* `prev` starts as `null`.

**Accidentally writing the recursive version with O(n) stack and missing `head.next = None`.**
*Why:* without clearing the old head's `next`, the original head still points forward; combined with the splice, this creates a cycle. *What to do:* see [`04_in_place_reverse.md`](../../notes/04_in_place_reverse.md) for the recursive variant's full body.

## Real-world

Reversing is foundational to **palindrome detection** in linked structures: reverse the second half, compare with the first.

In **streaming systems**, when a buffer of recent events needs to be processed in reverse-chronological order ("show the last N items first"), the in-memory linked list of events is reversed in O(N) without copying.

In **stack-based undo systems**, reversing the action history converts "undo from latest" into a forward-walk of "applied actions in reverse order" — useful when serializing the undo stack to disk in a format that's read forward.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
