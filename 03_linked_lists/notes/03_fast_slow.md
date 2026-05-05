# Fast And Slow Pointers — Floyd's Algorithm

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #10 (Floyd's cycle detection — `L + M = kC` and the reset proof).

## What this concept is

The obvious way to detect a cycle in a linked list is to keep a hash set of every node you've visited and check if the next node is already in the set. That works but uses O(n) extra memory. Floyd's algorithm uses O(1) memory — two pointers, no set. Here's why it works.

Two pointers walk the list at different speeds — typically `slow` advances 1 node per step and `fast` advances 2. Picture two runners on a circular track: a fast runner and a slow one. If the track has no loop (the list is straight and ends), the fast runner reaches the end first. If the track loops back on itself, the fast runner eventually catches up to the slow one from behind, lapping them. The catch-up is guaranteed because the fast runner gains exactly one position per step, so the gap between them shrinks by 1 every step.

A surprising number of problems collapse to this trick:

- **Cycle detection** — does this list have a cycle? Floyd's: if there's a cycle, fast catches up to slow inside it.
- **Cycle entry detection** — *where* does the cycle start? After the first meet, reset slow to head; walk both at speed 1; they meet at the cycle entry. The math behind this is subtle and is the master derivation this file owns.
- **Find the middle** — when fast reaches the end, slow is at the middle.
- **Find duplicate in `[1, n]`** — treat array indexing as a function; the duplicate creates a cycle.

The unifying insight: a speed differential between two pointers in a sequential structure detects cycles, finds midpoints, and probes for periodic structure. All the variants are specializations of the same skeleton.

## First-principles construction

The structure: a sequential traversal where each step advances by some pointer (`node = node.next` for linked lists; `i = a[i]` for the find-duplicate framing). Two pointers walk this traversal:

- `slow` advances 1 node per step.
- `fast` advances 2 nodes per step.

Three observations make the magic work:

1. **In a non-cyclic structure**, fast reaches the end (a `null` pointer) in around `n/2` steps. Slow is then at position `n/2` — the *middle*.
2. **In a cyclic structure**, fast eventually enters the cycle and laps slow. Their distance modulo the cycle length closes by 1 per step (because fast gains 1 on slow per step). They *must* meet within `cycle_length` steps after both are inside the cycle.
3. **The meeting position satisfies a specific algebraic relation** with the cycle length, and that relation enables the "reset and walk at speed 1" trick to find the cycle's entry point.

All three are O(n) time because each pointer takes at most a constant multiple of n steps, and O(1) space because you only store two pointer variables — no auxiliary data structure needed.

## The invariant

> **At every step where both pointers are inside the same cycle, the gap (slow_position - fast_position) mod cycle_length changes by 1 per step.**

Once the gap reaches 0, they're at the same node — they meet. This is what makes the cycle-detection guarantee deterministic, not heuristic.

## Mechanics with a trace — cycle detection

Take a list `1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 4` (the `6` points back to `4`, creating a cycle of length 3 starting at the 4th node).

```
Step 0:  1 -> 2 -> 3 -> 4 -> 5 -> 6 -> (back to 4)
         slow
         fast

Step 1:  slow at 2, fast at 3
Step 2:  slow at 3, fast at 5
Step 3:  slow at 4 (entered cycle), fast at 4 -> MEET at node 4

         (At step 3, slow just entered the cycle at position 4; fast was at 5,
          fast advances 2 to land at 4 (5 -> 6 -> 4). Both at 4. Meet.)
```

In this case the meet is right at the cycle's entry. In general, the meet is some `M` steps into the cycle from its entry.

**For a non-cyclic list `1 -> 2 -> 3 -> null`:**

```
Step 0:  slow=1, fast=1
Step 1:  slow=2, fast=3
Step 2:  fast.next == null -> exit loop. No cycle. slow is at 2 (middle).
```

## Why correct (the meeting must happen)

**Establishment.** Initially slow = fast = head. Either both eventually reach null (no cycle), or both enter the cycle (cycle exists).

**Preservation in the cycle.** Once slow is at cycle position `s` and fast is at cycle position `f`, the gap `(f - s) mod C` is well-defined. Each step: slow becomes `(s+1) mod C`, fast becomes `(f+2) mod C`. New gap: `((f+2) - (s+1)) mod C = ((f - s) + 1) mod C`. The gap *increases* by 1 mod `C`. Equivalently, the gap *decreases* from slow's perspective by 1 mod `C` per step. Either framing: it changes by 1 each step.

Since the gap takes values in `{0, 1, ..., C - 1}` and changes by 1 per step, it cycles through every value within `C` steps. In particular, it **hits 0**, which means slow and fast are at the same position — **they meet**. Within at most `C` steps after both are inside the cycle.

**Consequence.** If `fast` reaches `null` first, no cycle exists. If `slow == fast`, a cycle exists.

**Termination.** Either fast reaches null in around n/2 steps, or both pointers enter the cycle within at most n steps and meet within at most C more. Total: O(n).

## Master derivation #10 — the cycle-entry math { #master-derivation-10--the-cycle-entry-math }

After Floyd's first phase finds a meeting point inside the cycle, the algorithm does something that looks magical: reset slow to the head, advance both at speed 1, and they meet at the cycle's entry. The math below shows why, after the meeting, resetting one pointer to the head and walking both at the same speed lands them at the cycle's start.

**Setup.** Let:
- `L` = the distance from `head` to the cycle's entry (the first node that's part of the cycle).
- `C` = the cycle length.
- `M` = the position of the meeting point *inside the cycle*, measured from the entry (so `M` is in `[0, C)`).

```mermaid
graph LR
    H[head]:::head --> A1["..."]
    A1 --> A2["..."] -.L steps.-> EN[cycle entry]:::entry
    EN --> P1["..."]
    P1 -.M steps.-> MP[meet point]:::meet
    MP --> P2["..."]
    P2 --> EN
    classDef head fill:#43a047,color:#fff,stroke:#1b5e20,stroke-width:2px
    classDef entry fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef meet fill:#ff9800,color:#fff,stroke:#e65100,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

When slow and fast meet, slow has walked `L + M` steps total (from head through the non-cyclic prefix into the cycle, M steps into the cycle). Fast has walked `2(L + M)` steps total — it moved twice as fast.

Fast has done some `k` complete extra loops around the cycle, beyond what slow did. So `2(L + M) - (L + M) = kC`, i.e.,

```
L + M = kC
```

Therefore `L = kC - M`.

**The reset-and-walk-at-speed-1 phase.** Reset slow to the head. Keep fast at the meeting point. Advance both at speed 1.

After `L` more steps:
- **Slow** has walked `L` steps from the head, arriving at the cycle's entry.
- **Fast** has walked `L` steps from the meeting point. From the meeting point, the entry is `C - M` steps further along the cycle (you're at position `M` in the cycle; the entry is at position `0`, and to walk forward to it you go around the rest of the cycle: `C - M` steps). After `L = kC - M` steps, fast is at position `(M + L) mod C = (M + kC - M) mod C = (kC) mod C = 0` — **the entry**.

They both arrive at the entry simultaneously. Beautiful, and exact.

**Termination.** This phase takes exactly `L` steps; both arrive at the cycle entry at the same time. Slow's path is `head -> entry`; fast's path is `meeting_point -> (continues around cycle) -> entry`.

## Why fast — O(n) time, O(1) space

Both phases take O(n) steps because each pointer advances a constant number of times per node visited and visits at most a constant multiple of n nodes. No auxiliary data structures (no hash set of visited nodes — that would be O(n) space). The space is just the two pointer variables.

This is what makes Floyd's beat the naive "hash set of visited nodes" solution for cycle detection: same O(n) time, but O(1) space. For long lists or memory-constrained environments, the difference matters.

## Variations

<a id="find-the-middle-of-a-list"></a>
**Find the middle of a list (no cycle).**

```python
def find_middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow
```

When `fast` reaches the end, `slow` is at the middle. For odd `n`, exact middle. For even `n`, the *second* of the two middles (because `fast` walks past the boundary first). To get the *first* middle on even `n`, advance `fast` by one before starting: `if fast: fast = fast.next` before the loop.

This is fast/slow without a cycle — same speed differential, different goal.

<a id="find-the-duplicate-in-1-n"></a>
**Find the duplicate in `[1, n]`.**

> Given `n + 1` integers in `[1, n]`, find the duplicate (which exists by pigeonhole).

Treat the array as a function: `i -> nums[i]`. The "linked list" is `0 -> nums[0] -> nums[nums[0]] -> ...`. By pigeonhole, two indices map to the same value, creating a cycle. The cycle's *entry point* is the duplicate value.

Apply Floyd's:
1. Slow and fast walk by `i -> nums[i]`.
2. They meet at some `M` inside the cycle.
3. Reset slow to 0 (head); advance both at speed 1.
4. They meet at the cycle entry — the duplicate.

O(n) time, O(1) space, without modifying the array.

**Palindrome linked list.**

> Is the list a palindrome (same forward and backward)?

Find the middle (fast/slow). Reverse the second half (in place). Compare both halves. If equal, palindrome. O(n) time, O(1) space.

## Recognition triggers

- "Detect cycle in linked list" -> Floyd's.
- "Find where the cycle starts" -> Floyd's two-phase.
- "Find middle" -> fast/slow without cycle.
- "Find duplicate in [1, n]" without modifying the array -> reframe as graph; Floyd's.
- "Palindrome list" -> fast/slow + reverse second half.

## Pitfalls

**Wrong loop guard.**
*Why:* `while fast` (one check) lets fast.next be null when computing `fast.next.next` — null deref. *What to do:* always `while fast and fast.next:`. The two checks together ensure `fast.next.next` is safe.

**Forgetting the reset step.**
*Why:* without resetting slow to head, the "find cycle entry" doesn't work — the meeting point alone isn't useful. *What to do:* the second phase is **half** the algorithm; don't skip it.

**Speeds other than 1 and 2.**
*Why:* speeds 1 and 2 are not arbitrary — the proof above relies on the speed difference being exactly 1, which lets the gap close by 1 per step. With speeds 1 and 3, the gap closes by 2; if `C` is odd, it might never reach 0 (parity issue). *What to do:* stick with 1 and 2; they're correct and proven.

**Stopping at "they met" without continuing to the entry.**
*Why:* the meeting point is *not* the cycle's entry — it's somewhere `M` steps into the cycle. *What to do:* run both phases.

## Real-world

The **find-duplicate-in-[1,n]** algorithm shows up in any storage system that requires cycle detection without state allocation. ZFS's deduplication uses a similar reframing for finding repeated chunks in a stream.

In **garbage collectors** (older mark-and-sweep variants), Floyd's algorithm has been used to detect cyclic reference structures without allocating a visited-set — the algorithm fits in constant memory regardless of heap size.

In **graph isomorphism testing**, structural equivalence between two graphs can be reduced to cycle detection in canonical-labeling algorithms; Floyd's cycle finding shows up in those reductions.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #10 — Floyd's cycle detection: `L + M = kC` and the reset proof — section "[Master derivation #10](#master-derivation-10--the-cycle-entry-math)" above.
- **Uses:** [Pigeonhole](../../STYLE.md#glossary-of-recurring-proof-techniques) — the gap-mod-C closing-by-1 argument is essentially pigeonhole on the C possible gap values.

**Sister notes:**
- [`01_internals.md`](01_internals.md), [`02_dummy_head.md`](02_dummy_head.md), [`04_in_place_reverse.md`](04_in_place_reverse.md).

**Problems applying these ideas:** [`02_cycle_detect`](../problems/02_cycle_detect/) (full Floyd's), [`05_reorder_list`](../problems/05_reorder_list/) (find-middle phase). The "find duplicate" framing isn't included as a separate problem in this curriculum but is a classic Floyd's application.
