# The Dummy Head Pattern

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Linked-list code is *plagued* by edge cases on the head: "what if the list is empty?", "what if I'm deleting the first node?", "what if I'm inserting before the head?" Each of these is structurally identical to the same operation on an interior node — but without a previous-pointer to grab onto, the head requires special handling.

A **dummy head** (sentinel) eliminates all these special cases by allocating a fake node *before* the real first node. Now every real node has a predecessor; the loops never need to ask "is this the head?"; the logic stays uniform; the code shrinks by 30–50% and gets dramatically less buggy.

This file is short. The trick is small. But every linked-list problem you write benefits from it, and almost every linked-list bug you've ever written would have been prevented by it.

## First-principles construction

Suppose you want to walk a linked list looking for the first node with value `v`, and remove it. Without a dummy:

```python
# Special case: head is the target
if head and head.val == v:
    return head.next

# Otherwise, find prev of target
prev = head
while prev and prev.next:
    if prev.next.val == v:
        prev.next = prev.next.next
        return head
    prev = prev.next
return head
```

Two code paths: one for the head, one for everything else. The head's "predecessor" is the head pointer itself, which has no `.next` interface. So the code branches.

With a dummy:

```python
dummy = ListNode(0, head)        # fake node before head
prev = dummy
while prev.next:
    if prev.next.val == v:
        prev.next = prev.next.next
        return dummy.next         # the real head, possibly changed
    prev = prev.next
return dummy.next
```

One code path. The "predecessor of the head" is now `dummy`; whether the target is the head or somewhere in the middle, the same line `prev.next = prev.next.next` removes it. Return `dummy.next` because the real head may have been removed.

The dummy is allocated once, costs nothing (a single extra node), and absorbs the boundary case.

## The invariant

> **`dummy.next` points at the current head of the real list at all times.**

Equivalently: the loop processes the list as if it were `[dummy, head, …]`, and the answer is whatever follows `dummy` after processing.

## Mechanics with a trace — remove all nodes with value v

`list = [1, 2, 6, 3, 4, 5, 6], v = 6`. Goal: remove all 6s.

Without dummy, you'd first strip leading 6s, then enter the main loop. With dummy:

```
Initial:  dummy → 1 → 2 → 6 → 3 → 4 → 5 → 6 → null
          prev

Step 1:   prev=dummy, prev.next=1 ≠ 6. Advance prev.
          dummy → 1 → 2 → 6 → 3 → 4 → 5 → 6 → null
                  prev

Step 2:   prev=1, prev.next=2 ≠ 6. Advance prev.
          dummy → 1 → 2 → 6 → 3 → 4 → 5 → 6 → null
                       prev

Step 3:   prev=2, prev.next=6 = 6. Remove: prev.next = 3. Don't advance prev.
          dummy → 1 → 2 → 3 → 4 → 5 → 6 → null
                       prev

Step 4:   prev=2, prev.next=3 ≠ 6. Advance prev.
          dummy → 1 → 2 → 3 → 4 → 5 → 6 → null
                            prev

(continue; at step k+something, the trailing 6 is removed similarly)

Final:    dummy → 1 → 2 → 3 → 4 → 5 → null

Return dummy.next = the new head, which is 1 here.
```

The loop never special-cases the head; if the original head had been a 6, the very first iteration would have removed it via the same `prev.next = prev.next.next` line.

## Why correct (one path through the loop, all cases)

**Establishment.** Construct dummy with `dummy.next = head`. The list-from-`dummy.next` is the original list.

**Preservation.** At each iteration, `prev` is some real node or `dummy`; `prev.next` is the next node to consider. If we remove `prev.next` (it matches), `prev.next` updates to the next-after — `prev` stays as a valid predecessor for the *new* `prev.next`. If we don't remove, we advance `prev`. Either way, `dummy.next` continues to point at the current head of the (possibly-modified) list.

**Consequence.** When the loop exits (`prev.next == null`), every node has been considered. The list rooted at `dummy.next` is the desired result.

**Why "don't advance prev when you delete."** After removal, `prev.next` is the *new* successor. If the new successor is also a deletion target, you need `prev` to stay where it is to remove it on the next iteration. Advancing `prev` would skip over the new successor. This is a subtle bug if you forget the rule; trace `[6, 6, 1]` mentally — advancing `prev` after removing the first 6 would leave the second 6 in the list.

## Why fast — same asymptotic, lower constant

Dummy adds a constant overhead — one extra node allocation. The asymptotic cost is unchanged: still O(n) for a single-pass traversal. The constant-factor benefit is fewer branches in the loop body, which helps the CPU's branch predictor and reduces the inner loop's instruction count. In practice, dummy-head code runs *faster* than non-dummy code despite the extra allocation, because the loop is tighter.

## Variations

**Building a list from scratch.** The dummy is the perfect "anchor" for an empty result list:

```python
def build(values):
    dummy = ListNode()
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next
```

`tail` always points at the latest-built node; appending is `tail.next = new; tail = new`. No special case for the first node. The constructed list is at `dummy.next`; the dummy itself is discarded (or garbage-collected).

**Doubly linked dummies.** For doubly-linked lists (LRU cache, deque), use **two** sentinels: one head-dummy, one tail-dummy. Now every real node has both `prev` and `next` non-null; deletion is a clean two-line op:

```python
node.prev.next = node.next
node.next.prev = node.prev
```

No null-checks anywhere in the middle. This is the secret to LRU cache code being short and correct (see [`02_hashing/problems/04_lru_cache/`](../../02_hashing/problems/04_lru_cache/)).

**Sentinel for "no value yet."** The pattern generalizes beyond linked lists. Sentinel rows in databases ("no record found"), sentinel pixels around image borders to avoid bounds-checks in convolutions, sentinel `null` / `None` / `Optional` for "no answer." Each is the same trick: invent a value that fills in for a "missing" case so the algorithm doesn't need to special-case it.

## Recognition triggers

- The head might be deleted, modified, or replaced → use a dummy.
- The list might be empty → use a dummy (prevents null-checks in the loop).
- You're constructing a new list incrementally → use a dummy as the anchor.
- Doubly linked list with frequent middle-removals → use both head and tail dummies.

## Pitfalls

**Forgetting to return `dummy.next`.**
*Why:* the real head may have changed; `head` (the original parameter) might be stale. *What to do:* always return `dummy.next`.

**Advancing `prev` after a deletion.**
*Why:* the new `prev.next` after removal might also be a deletion target; advancing `prev` skips it. *What to do:* delete = don't advance; mismatch = advance. Two cases, one branch.

**Allocating the dummy outside the loop in a tight performance test.**
*Why:* the per-call dummy allocation is real (one heap allocation in C++ / Python). For million-call hot paths, profile. *What to do:* in 99% of cases, the readability win dominates; don't optimize prematurely.

**Skipping the dummy on read-only operations.**
*Why:* the dummy's value is in *eliminating mutation edge cases*. For pure traversal (sum, length, find max), there are no mutations and thus no head-edge case. *What to do:* don't bother with a dummy for pure reads; the simplicity of `for node in list` is worth it.

## Real-world

The **CPython garbage collector** uses sentinel nodes in its generational lists of tracked objects. Each generation is a circular doubly-linked list with a sentinel; "promote this object to the next generation" is `unlink + link-into-other-list`, exactly the dummy-doubly-linked pattern.

The **Linux kernel's `list_head` macro** (mentioned in [`01_internals.md`](01_internals.md)) uses a sentinel pattern: a `LIST_HEAD(my_list)` declares an empty circular doubly-linked list with a sentinel; "is the list empty" is `list.next == &list` (the sentinel is its own neighbor). All list operations are uniform whether the list is empty, has one element, or has many.

In **databases**, sort-merge join often uses sentinel rows at the end of each input ("infinity" rows that can't equal any real key) so the merge loop doesn't need to special-case running off either input. Same trick.

## Cross-references

**Sister notes:**
- [`01_internals.md`](01_internals.md) — what a node and a list actually are.
- [`04_in_place_reverse.md`](04_in_place_reverse.md) — uses dummy in the reverse-sublist variant.

**Problems applying this pattern:** [`03_merge_two_sorted`](../problems/03_merge_two_sorted/) (build the result list with a dummy), [`04_remove_nth_from_end`](../problems/04_remove_nth_from_end/) (dummy avoids head-removal special case), [`05_reorder_list`](../problems/05_reorder_list/) (uses dummy in the merge-step).
