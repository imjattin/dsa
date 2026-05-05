# In-Place Reverse — The Three-Pointer Pattern

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Reversing a linked list means making every node point backward instead of forward. You can't just flip pointers one node at a time without losing the rest of the list — once you overwrite a `next` pointer, you've lost the reference to the rest of the list. The three-pointer technique solves this by always remembering the next node before you flip the current one.

Three pointers do the work:
- `prev` — the new successor for the current node (the node we just flipped, or `null` at the start).
- `curr` — the node currently being flipped.
- `nxt` — the old successor of `curr`, saved before we overwrite `curr.next`.

The pattern is *save -> flip -> slide*, three lines per iteration. O(n) time because each node is touched once. O(1) space because there are only three pointer variables.

This is also the building block for "reverse a sublist [m, n]," "reverse in groups of K," "palindrome list" (reverse the second half), and "reorder list." Master the three-pointer idiom and you've solved a third of the linked-list problem space.

## First-principles construction

The naive instinct is "just walk the list, set each `node.next = previous_node`." But that overwrites the link to the *next* node before you've moved past it, breaking the chain.

Think mechanically:

- **The current node** is being flipped: its old `next` is replaced with `prev`.
- **The next iteration's `curr`** must be the *original* `curr.next` (the old successor) — but that's the very pointer you just overwrote.

So you save the old successor first, in a third variable `nxt`. Now you can safely overwrite `curr.next` and still know where to advance `curr` next.

Three pointers, four lines per iteration:

```
nxt = curr.next        # save the old successor
curr.next = prev       # flip the link
prev = curr            # advance prev one step forward
curr = nxt             # advance curr one step forward
```

After the loop, `prev` is the new head — the formerly-last node, now first in reversed order.

Walked through on `1 -> 2 -> 3 -> null`:

```
Start:    prev=null, curr=1
          1 -> 2 -> 3 -> null

After 1:  nxt=2; 1.next=null; prev=1; curr=2
          null <- 1     2 -> 3 -> null

After 2:  nxt=3; 2.next=1; prev=2; curr=3
          null <- 1 <- 2     3 -> null

After 3:  nxt=null; 3.next=2; prev=3; curr=null
          null <- 1 <- 2 <- 3

Loop exits. Return prev = 3 (new head).
```

## The invariant

> **At the top of each loop iteration:**
> - The list `prev -> ... -> null` (walking via `next` pointers) holds the **reversed prefix** — every node already flipped.
> - The list `curr -> ... -> null` (walking via the *original* `next` pointers) holds the **un-flipped suffix** — every node still to process.
> - The two halves are disjoint (no node belongs to both).

Each iteration moves one node from the suffix to the reversed-prefix. When `curr` is null, the suffix is empty; the reversed-prefix is the entire reversed list, with `prev` as its head.

## Mechanics with a trace

`list = 1 -> 2 -> 3 -> 4 -> null`.

The forward direction you start with, then the backward direction you end with:

```mermaid
graph LR
    subgraph "Before"
    H[head] --> A1[1] --> A2[2] --> A3[3] --> A4[4] --> AN[null]
    end
    subgraph "After"
    HN[head'] --> B4[4] --> B3[3] --> B2[2] --> B1[1] --> BN[null]
    end
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

```
Initial:  prev=null   curr=1
          null        1 -> 2 -> 3 -> 4 -> null

Iter 1:   nxt = curr.next = 2
          curr.next = prev   ->  1.next = null
          prev = curr        ->  prev = 1
          curr = nxt         ->  curr = 2
          State:  null <- 1     2 -> 3 -> 4 -> null
                       prev    curr

Iter 2:   nxt = 3
          2.next = 1
          prev = 2
          curr = 3
          State:  null <- 1 <- 2     3 -> 4 -> null
                            prev   curr

Iter 3:   nxt = 4
          3.next = 2
          prev = 3
          curr = 4
          State:  null <- 1 <- 2 <- 3     4 -> null
                                 prev  curr

Iter 4:   nxt = null
          4.next = 3
          prev = 4
          curr = null
          State:  null <- 1 <- 2 <- 3 <- 4     null
                                      prev  curr

Loop exits (curr = null). Return prev = 4 (new head).
```

Four iterations, three pointer writes per iteration, total 12 pointer writes for 4 nodes. O(n) time because each node gets a constant amount of work.

## Why it's correct (the invariant + the four lines)

**Establishment.** Before iteration 1: `prev = null`, `curr = head`. The reversed-prefix is empty (correct — nothing's been flipped yet); the un-flipped suffix is the full list. Invariant holds.

**Preservation.** Suppose the invariant holds at the top of iteration *i*. Let `s = curr` (the node to flip this iteration). The four lines:

1. `nxt = curr.next` — save the next node in the original suffix (still un-flipped).
2. `curr.next = prev` — flip `s`'s link to point at the (current) reversed-prefix head.
3. `prev = curr` — `s` is now the new head of the reversed prefix.
4. `curr = nxt` — advance `curr` to the next un-flipped node.

After these: the reversed-prefix grew by one (now ends at `s`); the un-flipped suffix shrank by one (now starts at the old `curr.next`); the two halves remain disjoint. Invariant preserved.

**Consequence.** The loop exits when `curr == null`. The un-flipped suffix is empty; the reversed-prefix is the entire list reversed; `prev` is its head.

**Why three pointers, not two.** With only `prev` and `curr`, the line `curr.next = prev` overwrites the link you'd need to advance `curr`. The third pointer `nxt` saves the old successor before the overwrite. **Save before overwrite** is the universal rule for in-place pointer mutation; it's the same rule that makes the [doubly-linked deletion](01_internals.md) safe and the [LRU cache move-to-front](../../02_hashing/problems/04_lru_cache/) correct.

**Termination.** Each iteration, `curr` advances by one (along the original-list pointers, before flipping). The list has `n` nodes; the loop runs `n` iterations, then `curr == null` and exits.

## Why fast — O(n) time, O(1) space

Each node is touched exactly once. Three pointer assignments per iteration, plus the loop overhead — constant work per node. No allocations. No auxiliary structures. O(n) time, O(1) extra space.

The recursive variant (below) achieves the same time but uses O(n) stack space — generally not worth the trade-off.

## Variations

### Recursive reverse

```python
def reverse(head):
    if not head or not head.next:
        return head
    new_head = reverse(head.next)
    head.next.next = head           # the trick
    head.next = None
    return new_head
```

Trace `reverse(1 -> 2 -> 3)`:
- Recurse on `2 -> 3`. That recursion returns `3`, with the structure `3 -> 2 -> null`.
- Now `head = 1`, `head.next = 2`. The structure rooted at `head.next` is `2 -> null` (after the inner recursion completes its work).
- Set `head.next.next = head` — `2.next = 1`. Structure: `3 -> 2 -> 1 -> null` (almost).
- Set `head.next = None` — clear `1`'s old next pointer (was `2`).
- Return `new_head = 3`. Final: `3 -> 2 -> 1 -> null`.

The line `head.next.next = head` works because, after the recursive call, `head.next` is now the *tail* of the reversed sublist (it was the head before recursion). Setting *its* `next` to `head` appends `head` at the end of the reversed sublist.

Cost: O(n) time, O(n) stack space because each recursive call adds a frame. Avoid in production for long lists (Python's default recursion limit is 1000; deep lists overflow).

### Reverse a sublist `[m, n]` (1-indexed)

```python
def reverse_between(head, m, n):
    dummy = ListNode(0, head)
    pre = dummy
    for _ in range(m - 1):
        pre = pre.next                  # land just before the section to reverse
    curr = pre.next                     # start of the section
    for _ in range(n - m):              # head-insertion variant
        nxt = curr.next
        curr.next = nxt.next
        nxt.next = pre.next
        pre.next = nxt
    return dummy.next
```

This is the **head-insertion** variant: `curr` stays at the (eventual) tail of the reversed section; for each step, take the node *after* `curr` and splice it just *after* `pre` (at the front of the reversed section).

Uses the dummy-head pattern to avoid the "what if `m == 1`?" edge case.

### Reverse in groups of K

Apply reverse-between repeatedly, K nodes at a time. The full algorithm walks K nodes ahead, reverses that block, links it back, and repeats. O(n) total because each node still gets a constant amount of work. Used in "Reverse Nodes in K-Group" — a standard interview problem.

## Recognition triggers

- "Reverse linked list" — three-pointer iteration.
- "Reverse a section of the list" — head-insertion variant.
- "Reverse in groups of K" — block-by-block reversal.
- "Palindrome linked list" — reverse the second half, then compare.
- "Reorder list" (`L0 -> Ln -> L1 -> Ln-1 -> ...`) — reverse the second half, then merge.

The reverse operation is rarely the *whole* algorithm; it's a building block for the operations above.

## Pitfalls

**Forgetting to save `nxt` before overwriting `curr.next`.**
*Why:* you lose access to the rest of the list — `curr.next` is now `prev`, and you can't advance `curr` to the next un-flipped node. *What to do:* always save before overwrite. Three lines, in order.

**Returning `head` instead of `prev`.**
*Why:* the original `head` is now the *last* node in the reversed list, with `next = null` — not the new head. *What to do:* always return `prev`.

**Forgetting `head.next = null` in the recursive variant.**
*Why:* without it, the original head still points to the second node, which now points back to head — infinite cycle. *What to do:* always clear `head.next` to `None` after splicing.

**Off-by-one in reverse-between's pre-walk.**
*Why:* `for _ in range(m - 1)` walks to position `m`. With dummy at position 0, the real first node is at position 1, so `m - 1` advances lands `pre` just before position `m`. *What to do:* trace on `m = 1` (no advance, `pre = dummy`) and `m = 2` (one advance, `pre = first node`) to verify.

## Real-world

**Block-reversed file storage.** Some database storage engines store data in reverse-chronological order on disk for fast latest-first scans (e.g., time-series databases querying "last N events"). The on-disk linked list is logically forward but physically reversed; the reverse operation in this file is the in-memory equivalent.

**Stack-based parsers** that need to "undo" a partial parse can store the parsed tokens as a singly linked list and reverse on backtrack. Lisp-style parsers do this naturally — the cons-cell list is built in reverse, reversed at the end before consumption.

The recursive `head.next.next = head` trick has a name in functional programming: it's an **accumulator-passing** pattern in disguise, where the "accumulator" is implicit in the recursive call's return value.

## Cross-references

**Sister notes:**
- [`01_internals.md`](01_internals.md), [`02_dummy_head.md`](02_dummy_head.md) — used by reverse-between.
- [`03_fast_slow.md`](03_fast_slow.md) — palindrome and reorder use both fast/slow and reverse together.

**Master derivations consumed:** none directly; the in-place reverse is a structural pattern, not a new bound.

**Problems applying this pattern:** [`01_reverse`](../problems/01_reverse/) (the basic case), [`05_reorder_list`](../problems/05_reorder_list/) (combines find-middle + reverse + merge).
