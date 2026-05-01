# Linked List Cycle II — Find The Cycle's Start

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the head of a linked list, return the node where the cycle begins. If there is no cycle, return `null`. Use **O(1) extra memory.**

## Naive baseline

Walk the list maintaining a hash set of visited nodes. The first node that's already in the set is the cycle's entry. O(n) time, **O(n) space**. Correct, but the O(1)-memory constraint disqualifies it. **Rejected.**

## The real idea

**Floyd's tortoise-and-hare**, in two phases:

**Phase 1 — Detect.** Two pointers from `head`, slow advances 1 step per iteration, fast advances 2. If they meet, there's a cycle. If fast hits null, no cycle.

**Phase 2 — Locate the entry.** Reset slow to `head`. Walk both at speed 1. They meet at the cycle's entry point.

Phase 2 is the magical part. The math behind it (`L + M = kC`, then `L = kC − M`) is the [master derivation #10 in `03_fast_slow.md`](../../notes/03_fast_slow.md#master-derivation-10--the-cycle-entry-math). Read it once; the symmetry between "head-to-entry" distance and "meeting-point-to-entry" distance is what makes the speed-1 reset work.

## Algorithm

```python
def detect_cycle(head):
    if not head: return None
    # Phase 1: detect a cycle (or return null)
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            break                      # met inside the cycle
    else:                              # while-else: ran out without meeting
        return None
    # Phase 2: locate the cycle's entry
    slow = head
    while slow != fast:
        slow = slow.next
        fast = fast.next
    return slow                        # = fast = entry
```

## Execution trace — `1 → 2 → 3 → 4 → 5 → 6 → (back to 4)`

Cycle entry is node `4`. Cycle length `C = 3` (nodes 4, 5, 6).

**Phase 1.** Both start at `1`.

| step | slow | fast |
|---|---|---|
| 0 | 1 | 1 |
| 1 | 2 | 3 |
| 2 | 3 | 5 |
| 3 | 4 | 5 → 6 → 4 (= 4) |

After step 3: `slow = fast = 4`. They met at node `4` (which happens to be the cycle entry in this case; in general they could meet anywhere inside the cycle).

**Phase 2.** Reset `slow = head = 1`. Walk both at speed 1.

| step | slow | fast |
|---|---|---|
| 0 | 1 | 4 |
| 1 | 2 | 5 |
| 2 | 3 | 6 |
| 3 | 4 | 4 (fast: 6 → 4) |

After step 3: `slow == fast == 4` — **the cycle's entry**. Return 4.

## Invariant

> **Phase 1 invariant:** while inside the cycle, `(fast_position − slow_position) mod C` *increases by 1 per step* (modular arithmetic) — equivalently, the gap from slow to fast around the cycle closes by 1 per step. So they meet within `C` steps after both are inside.
>
> **Phase 2 invariant:** with both pointers at speed 1, after `L` steps, slow is at the cycle entry; fast (starting from the meeting point at offset `M` into the cycle) is also at the entry, because `L = kC − M` lands fast exactly there.

The two invariants together prove the algorithm.

## Why it works

**Phase 1 correctness.** [Pigeonhole](../../STYLE.md#glossary-of-recurring-proof-techniques): the gap mod `C` takes values in `{0, 1, …, C − 1}` and changes by 1 per step; it must hit 0, meaning slow and fast are at the same node — they meet. Within at most `C` steps after both are inside the cycle. If no cycle, fast reaches null in O(n/2) steps and the loop exits. See [the full derivation in `03_fast_slow.md`](../../notes/03_fast_slow.md#why-correct-the-meeting-must-happen).

**Phase 2 correctness — master derivation #10.** Let `L` = head-to-entry distance, `M` = meeting-point-position-in-cycle (from entry), `C` = cycle length. At the meeting point, slow has walked `L + M` steps; fast has walked `2(L + M)` and lapped the cycle `k` times more than slow: `(L + M) + kC = 2(L + M)`, giving `L + M = kC`, so `L = kC − M`.

Reset slow to head. Walk both at speed 1.
- Slow walks `L` steps; arrives at the entry.
- Fast walks `L = kC − M` steps from offset `M` in the cycle; arrives at offset `(M + L) mod C = (M + kC − M) mod C = 0` — the entry.

Both arrive at the entry simultaneously. Return either pointer.

**Termination.** Phase 1: O(n). Phase 2: at most `L ≤ n` steps. Total: O(n).

## Complexity

**Time: O(n).** Phase 1 is at most O(n) (fast either reaches null or meets slow inside the cycle within O(n) total). Phase 2 is at most O(n) (`L ≤ n`).

**Space: O(1).** Two pointer variables. The whole point is to avoid the hash-set's O(n) auxiliary space.

## Library calls used

None. Pure pointer arithmetic.

## Recognition signals

- "Linked list, find the cycle's start" → Floyd's two-phase.
- "Find duplicate in array of n+1 numbers in [1, n]" → reframe `i → nums[i]` as a list, apply Floyd's. The duplicate is the cycle's entry (see [`03_fast_slow.md`](../../notes/03_fast_slow.md#find-the-duplicate-in-1-n)).
- "O(1) extra space" requirement → can't use hash set; reach for Floyd's.

## Pitfalls

**Wrong loop guard.**
*Why:* `while fast` doesn't protect against `fast.next` being null when computing `fast.next.next` — null deref on the second advance. *What to do:* always `while fast and fast.next:`. Both conditions in the same `and`.

**Forgetting Phase 2.**
*Why:* the meeting point in Phase 1 is *not* the cycle's entry; it's somewhere `M` steps in. *What to do:* both phases are mandatory.

**Resetting `fast` instead of `slow`.**
*Why:* the math depends on slow's having walked `L + M` steps and fast's being at the meeting point. Resetting fast loses the offset-from-entry information. *What to do:* reset `slow` to `head`; keep `fast` at the meeting point.

**Speeds other than 1 and 2.**
*Why:* the proof's gap-closes-by-1 argument relies on the speed *difference* being 1. Different speeds may not close the gap if `C` and the speed difference share a factor. *What to do:* use 1 and 2.

## Real-world

The "find duplicate without modifying the array" framing of this algorithm shows up in **storage validation tools** that detect duplicate-block IDs in a corrupted file system without allocating a separate visited bitmap (which itself might not fit in memory).

In **garbage collection**, Floyd's-style cycle detection has historically been used to find cyclic reference structures in mark-and-sweep without a separate visited-set — useful for memory-constrained embedded systems.

In **pseudo-random number generator analysis**, the period of a PRNG is detected by treating successive outputs as a sequence; Floyd's finds when the sequence starts to repeat. Knuth's *TAOCP* covers this application in detail.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
