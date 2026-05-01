# Remove Nth Node From End

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the head of a linked list and an integer `n`, remove the `n`-th node from the end of the list and return the (possibly new) head. **Do it in one pass.**

**Example:** `1 → 2 → 3 → 4 → 5`, `n = 2` → `1 → 2 → 3 → 5`. (The 2nd from the end is `4`.)

## Naive baseline

Two passes: walk the list once to compute its length `L`. Then walk again to position `L − n − 1` (the node before the deletion target) and splice. Correct, simple, but the problem mandates a single pass. **Rejected** in favor of the two-pointer trick.

## The real idea

**Two pointers offset by `n + 1`.** Place pointer `fast` at the head; advance it `n + 1` steps. Now `fast` is `n + 1` nodes ahead of `slow` (still at head). Advance both pointers in lockstep until `fast` falls off (becomes `null`). At that moment, `slow` is exactly at the node *before* the n-th-from-end — splice over its `next`.

Use a [dummy head](../../notes/02_dummy_head.md) so the case "deleting the original head" doesn't need special handling.

## Algorithm

```python
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n + 1):              # advance fast by n + 1 steps
        fast = fast.next
    while fast:                          # walk both until fast is null
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next           # splice over the n-th from end
    return dummy.next
```

## Execution trace — `1 → 2 → 3 → 4 → 5`, `n = 2`

`L = 5`. Target: remove the 2nd-from-end, which is node `4`.

```
Initial:  dummy → 1 → 2 → 3 → 4 → 5
          slow=fast=dummy

Advance fast by n + 1 = 3 steps:
          dummy → 1 → 2 → 3 → 4 → 5
          slow            fast

Walk both until fast is null:
Step 1:   dummy → 1 → 2 → 3 → 4 → 5
                   slow         fast

Step 2:   dummy → 1 → 2 → 3 → 4 → 5
                       slow         fast

Step 3:   dummy → 1 → 2 → 3 → 4 → 5 → null
                            slow         fast (= null)

slow.next = node 4. Splice:  slow.next = slow.next.next = node 5
                  dummy → 1 → 2 → 3 → 5
Return dummy.next = 1.
```

The fact that `slow` lands precisely at "the node before the target" is the magic of the `n + 1` offset.

## Invariant

> **After the initial advance and at the top of every iteration of the second loop:** the gap between `slow` and `fast` is exactly `n + 1` nodes (counting `fast` itself but not `slow`). When `fast` becomes `null`, `slow.next` is the n-th-from-end node — because there are exactly `n` real nodes between `slow.next` and the (just-passed) end.

## Why it works

**Establishment.** After advancing `fast` by `n + 1`, `fast` is `n + 1` nodes ahead of `slow`. Specifically, with `slow = dummy`, `fast` is at the `(n + 1)`-th real node (index `n + 1` if we count from `dummy = 0`).

**Preservation.** Each iteration of the second loop advances both `slow` and `fast` by 1. The gap stays `n + 1`.

**Consequence.** When `fast == null`, `fast` has just stepped *past* the last real node (so it's at position `L + 1` if we count `dummy = 0`). With the `n + 1` gap, `slow` is at position `(L + 1) − (n + 1) = L − n`. The n-th-from-end node is at position `L − n + 1` — exactly `slow.next`.

`slow.next = slow.next.next` removes it. Return `dummy.next`.

**Why "n + 1," not "n."** We want `slow` to land at *the node before the target*, not at the target itself. With offset `n`, slow would land at position `L − n + 1` — the target itself, with no easy way to splice (you'd need a separate "previous" pointer). The `n + 1` offset gives us "previous" for free.

**Why a dummy.** If the target is the original head (`n = L`), `slow` ends at position `L − L = 0` — which is `dummy`, not a real node. `slow.next` is the head, `slow.next.next` is the second node, and `dummy.next = second node` correctly removes the head. Without the dummy, "delete the head" would need a special case.

**Termination.** Both loops run at most `L + 1` total iterations.

## Complexity

**Time: O(L).** One pre-walk of `n + 1` steps, plus one full walk of `L − n` steps until `fast` reaches null. Total: `L + 1` iterations. Single pass.

**Space: O(1).** Dummy + two pointer variables.

## Library calls used

None. Pure pointer arithmetic plus the dummy allocation.

## Recognition signals

- "Remove the k-th from the end" / "find the k-th from the end" — two pointers offset by `k` (or `k + 1` for "the node before").
- "One pass" / "single traversal" requirement — rules out the two-pass length-then-walk approach.
- The "k-apart pointers" pattern generalizes: sliding-window-of-size-k uses two pointers `k` apart.

## Pitfalls

**Off-by-one on the offset.**
*Why:* offset `n` lands `slow` at the target itself; offset `n + 2` lands `slow` past the predecessor. Only `n + 1` is correct. *What to do:* trace on a length-2 list with `n = 1` (remove the last): `slow = dummy`, `fast` advances 2 to `null`, second loop doesn't execute (`fast` is already null), `slow.next = slow.next.next` removes the last node. ✓

**Forgetting the dummy.**
*Why:* without it, the case `n == L` (delete the head) requires a separate code path. *What to do:* always use a dummy for any head-modifying operation.

**Returning `head` instead of `dummy.next`.**
*Why:* the original `head` may have been deleted; `head` is now stale or pointing at a deleted node. *What to do:* always `return dummy.next`.

**Allocating a hash set for "visited" nodes.**
*Why:* O(L) extra memory, completely unnecessary for this algorithm. *What to do:* two pointers do the work in O(1) space.

## Real-world

The "k-apart pointers" pattern shows up in **streaming**: maintain a delay-line of `k` events. When a new event arrives, you can simultaneously inspect "now" and "k events ago." Used in:

- **Network jitter buffers**, where the playback pointer trails the receive pointer by a fixed delay to absorb network variance.
- **Audio echo / reverb effects**, which mix the live signal with a delayed copy.
- **Online anomaly detection** with a "compare current to running stats over the last k events" model.

In all of these, the algorithmic structure is the same: two pointers separated by `k`, advancing in lockstep.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
