# Reorder List

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a singly linked list `L₀ → L₁ → … → Lₙ₋₁`, reorder it to `L₀ → Lₙ₋₁ → L₁ → Lₙ₋₂ → L₂ → Lₙ₋₃ → …`. The reordering must be **in-place**, by re-linking nodes (no value swapping).

**Example:** `1 → 2 → 3 → 4 → 5` → `1 → 5 → 2 → 4 → 3`. (Interleave from-front with from-back.)

## Naive baseline

Copy values into an array (O(n) space), then rebuild the linked list with the desired order. Two passes (one to read, one to write), correct, O(n) time, O(n) space. **Rejected** because the problem mandates in-place reordering, which we can do in O(1) extra space by composing three primitives.

## The real idea

The reordered structure is an **interleaving** of "front-half walked forward" with "back-half walked *backward*." The trouble: walking a singly linked list backward is not natively cheap. The fix: **reverse the back half** in place, so it can be walked forward — and now the interleave is a straightforward two-pointer merge.

Three sub-problems, composed:

1. **Find the middle** with [fast/slow pointers](../../notes/03_fast_slow.md).
2. **Reverse the second half** using the [three-pointer reverse](../../notes/04_in_place_reverse.md). Cut the first half's tail to `null` so the two halves are disjoint lists.
3. **Interleave** the two halves with two pointers walking forward, alternating which one's node is appended next.

Each step is one of the linked-list primitives covered earlier. Composing them gives the answer.

## Algorithm

```python
def reorder(head):
    if not head or not head.next: return

    # 1. Find middle (slow ends at the second middle for even n)
    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next

    # 2. Reverse the second half, starting at slow.next
    prev = None
    curr = slow.next
    slow.next = None                           # cut the first half's tail
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    # prev is now the head of the reversed second half

    # 3. Interleave first half (head) and reversed second (prev)
    a, b = head, prev
    while b:
        a_next, b_next = a.next, b.next
        a.next = b
        b.next = a_next
        a, b = a_next, b_next
```

## Execution trace — `1 → 2 → 3 → 4 → 5`

**Step 1 — find middle.** Fast/slow with `while fast.next and fast.next.next`:

| iter | slow | fast |
|---|---|---|
| 0 | 1 | 1 |
| 1 | 2 | 3 |
| 2 | 3 | 5 |

`fast.next = null`, exit. `slow = 3`. (For odd lengths, slow lands at the middle.)

**Step 2 — reverse second half.** `slow.next = 4 → 5`. Cut: `slow.next = null` (now first half = `1 → 2 → 3 → null`). Reverse `4 → 5`: gives `5 → 4 → null`.

**Step 3 — interleave.** `a = 1`, `b = 5`.

| iter | a | b | links written | result so far |
|---|---|---|---|---|
| 0 | 1 | 5 | `1.next = 5`, `5.next = 2` | `1 → 5 → 2 → 3` |
| 1 | 2 | 4 | `2.next = 4`, `4.next = 3` | `1 → 5 → 2 → 4 → 3` |
| 2 | 3 | null | exit (b is null) | — |

Final: `1 → 5 → 2 → 4 → 3`. ✓

## Invariant

The reorder relies on three sub-invariants, one per phase:

1. **After Step 1:** `slow` points at the middle of the list. For odd `n`, the exact middle. For even `n`, the second middle.
2. **After Step 2:** the first half (rooted at `head`) and the reversed-second half (rooted at `prev`) are *disjoint* sorted-by-position lists, totaling `n` nodes. The first half's tail is `null` (cut).
3. **During Step 3:** `a` walks the first half left-to-right; `b` walks the reversed-second-half left-to-right; the output is built by alternating `a → b → a → b → …`.

## Why it works

**Step 1 — find middle.** The fast/slow [find-middle technique](../../notes/03_fast_slow.md#find-the-middle-of-a-list) lands `slow` at the middle. The exact ending position depends on parity and on the loop guard:
- `while fast.next and fast.next.next:` — slow ends at the *first* middle for even `n` (allowing the cut to put more in the first half).
- `while fast and fast.next:` — slow ends at the *second* middle for even `n`.

The implementation above uses the first variant; the cut at `slow.next = null` then puts the second half at `slow.next` (which is the second-middle node).

**Step 2 — reverse the second half.** Standard [three-pointer reverse](../../notes/04_in_place_reverse.md). The cut `slow.next = null` is essential: without it, the first half would still include nodes from the second half (now reversed), creating a tangled structure.

**Step 3 — interleave.** Two pointers `a` (front of first half) and `b` (front of reversed second half). Each iteration:
- Save `a.next` and `b.next` (the *future* `a` and `b`, before we overwrite).
- `a.next = b` — splice `b` after `a`.
- `b.next = a_next` — splice the saved `a_next` after `b`.
- Advance: `a = a_next, b = b_next`.

The loop exits when `b` is null. At that point, `a` is the last node of the (now-fully-interleaved) list; its `next` points at the (previously-saved) `a_next`, which depending on parity might be a non-null node or null.

For `n = 5`: first half = `[1, 2, 3]`, second half (reversed) = `[5, 4]`. After Step 3, the list is `1 → 5 → 2 → 4 → 3 → null`. `3` is the last node and its `next` is `null` because that was its original (post-cut) `next`. ✓

For `n = 4`: first half = `[1, 2]`, second half (reversed) = `[4, 3]`. After Step 3: `1 → 4 → 2 → 3 → null`. ✓

**Termination.** Each phase is O(n).

## Complexity

**Time: O(n).** Three passes, each O(n). Total: 3n = O(n).

**Space: O(1).** All three phases are in-place. The dummy cut is one pointer write, no allocation.

## Library calls used

None. Pure pointer manipulation.

## Recognition signals

- "Reorder list" / "fold list" / "interleave from-front and from-back" — find-middle + reverse-second + merge.
- "Compose primitives": when a problem decomposes cleanly into three smaller ones, list them out — the smaller pieces are usually known.
- "Palindrome linked list" uses the same pattern with a different final step (compare instead of merge).

## Pitfalls

**Forgetting to cut the first half.**
*Why:* without `slow.next = null`, the first half still ends with pointers into the (now-being-reversed) second half. The reverse partially mutates nodes that are also in the first half. Tangle. *What to do:* cut before reversing.

**Wrong choice of "middle" for even-length lists.**
*Why:* the middle definition differs. With `while fast.next and fast.next.next:`, `slow` ends at the *first* middle for even `n`; the second half then has the larger size. Some implementations expect the opposite. *What to do:* trace on `n = 4` to verify your choice matches the problem's reordering.

**Off-by-one in the interleave loop guard.**
*Why:* exit when `b` is null (the reversed-second half is exhausted). Exiting on `a` null would skip the last `b` insertion. *What to do:* loop on `while b:`. The first-half might have one more node than the second; that's correct (after the last insertion, `a.next` points at it).

**Mishandling the recursive-style approach.**
*Why:* one could solve this recursively (split, reorder each half, merge) — but the recursion's stack space defeats the in-place goal. *What to do:* iterative composition is the standard.

## Real-world

The **"split, transform, merge"** pattern (which this problem is) is the same shape as **divide-and-conquer algorithms on sequences**, including merge sort and FFT. Reorder list is a small-scale version of the merge-sort-on-linked-list driver.

In **DOM manipulation**, jQuery-style "interleave child elements from two parent lists" uses the same three-step idea: walk both, splice nodes in alternating order. The DOM's doubly-linked structure makes the implementation cleaner, but the algorithm is the same.

In **document layout engines**, "fold a long content list into a two-column layout" alternates from-top and from-bottom of an input list — exactly this problem's reordering applied to layout primitives.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
