# Merge Two Sorted Lists

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the heads of two sorted linked lists `list1` and `list2`, merge them into a single sorted list. The merge must **splice the existing nodes** (no value copying); the resulting list's nodes are the same allocations as the inputs.

**Example:** `list1 = 1 → 2 → 4`, `list2 = 1 → 3 → 4` → `1 → 1 → 2 → 3 → 4 → 4`.

## Naive baseline

Concatenate the two lists into one (O(n + m)) and sort. O((n + m) log (n + m)) time. Wasteful — we already have *sortedness* in both inputs and should exploit it. **Rejected** in favor of the linear merge.

## The real idea

This is the **merge step of merge sort**, applied to two pre-sorted linked lists. Walk two pointers, one in each list. At every step, the smallest unattached node across both inputs is `min(a.val, b.val)`. Append it to the output; advance that pointer; repeat. When one input runs out, attach the remainder of the other.

Use a [dummy head](../../notes/02_dummy_head.md) so the "first append" doesn't need a special case.

## Algorithm

```python
def merge_two(list1, list2):
    dummy = ListNode(0)
    tail = dummy
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 if list1 else list2   # attach the remaining tail
    return dummy.next
```

The `<=` (not `<`) makes the merge **stable**: nodes from `list1` come before equal-valued nodes from `list2`, preserving relative order for ties.

## Execution trace — `list1 = 1 → 2 → 4`, `list2 = 1 → 3 → 4`

| step | list1 | list2 | comparison | tail.next | output so far |
|---|---|---|---|---|---|
| 0 | 1 → 2 → 4 | 1 → 3 → 4 | 1 ≤ 1 → take list1 | tail = list1 | dummy → 1 |
| 1 | 2 → 4 | 1 → 3 → 4 | 2 > 1 → take list2 | tail = list2 | dummy → 1 → 1 |
| 2 | 2 → 4 | 3 → 4 | 2 ≤ 3 → take list1 | tail = list1 | dummy → 1 → 1 → 2 |
| 3 | 4 | 3 → 4 | 4 > 3 → take list2 | tail = list2 | dummy → 1 → 1 → 2 → 3 |
| 4 | 4 | 4 | 4 ≤ 4 → take list1 | tail = list1 | dummy → 1 → 1 → 2 → 3 → 4 |
| 5 | null | 4 | list1 exhausted, exit loop | — | — |
| post | — | 4 | attach `list2`'s tail | tail.next = list2 | dummy → 1 → 1 → 2 → 3 → 4 → 4 |

Return `dummy.next = 1 → 1 → 2 → 3 → 4 → 4`. ✓

## Invariant

> **At the top of the main loop:** the output list (rooted at `dummy.next`) is **sorted** and contains exactly the elements that have been removed from the prefixes of `list1` and `list2`. The remainders of `list1` and `list2` are *both* sorted and have heads `≥` the last appended value (so any next pick maintains output sortedness).

The "tail comparison ≥ last-appended" is the load-bearing claim — it's why appending the smaller of the two heads keeps the output sorted.

## Why it works

**Establishment.** Before iteration 1: the output is empty (dummy → null), trivially sorted. The remainders are the original (sorted) inputs. Invariant holds.

**Preservation.** At iteration start, the output is sorted, ending at `tail`. Both remainders are sorted with heads ≥ `tail.val`. We compare `list1.val` and `list2.val`; let `m = min` and `M = max`. We append `m`. Now:

- The output is still sorted: the new last element is `m`, and `m ≥ tail.val` (by the inductive assumption that both remainders' heads are ≥ `tail.val`).
- The remainder of the chosen list advances (its new head is ≥ `m` because the original list was sorted).
- The remainder of the other list is unchanged (its head is ≥ `m` because we picked the smaller of the two heads).

Both remainders' heads are still ≥ the new `tail.val = m`. Invariant preserved.

**Consequence.** When the loop exits, exactly one of `list1` or `list2` is `null`. The other remainder is sorted and has all values ≥ `tail.val`. Attach it (one pointer write). The output is now the sorted merge of the original inputs.

**Termination.** Each iteration consumes one node from one input. Total iterations ≤ `n + m`.

## Complexity

**Time: O(n + m).** Each node is appended once. Constant work per iteration.

**Space: O(1).** No new node allocations (we splice existing ones). The dummy is one allocation; everything else is pointer manipulation.

## Library calls used

None for splicing. The dummy-node allocation uses the language's basic constructor (`ListNode(0)` in all three).

## Recognition signals

- "Merge two *sorted* lists / arrays / streams" — two-pointer merge.
- "Inputs are sorted, output is sorted" — almost always a merge variant.
- Generalization to **K sorted lists** → use a heap (`O((n + m + …) log K)`); see [`06_heaps/problems/03_merge_k_lists`](../../../06_heaps/problems/03_merge_k_lists/).

## Pitfalls

**Forgetting the leftover tail.**
*Why:* when one input is exhausted, the remainder of the other still needs to be attached. Without `tail.next = list1 if list1 else list2`, the merged output is missing those nodes. *What to do:* one line, after the loop, attaches in O(1).

**Re-walking the leftover.**
*Why:* writing `while list1: tail.next = list1; list1 = list1.next; tail = tail.next` is correct but wasteful — you can attach the rest of the linked list in *one* pointer write because it's already linked correctly. *What to do:* `tail.next = list1 if list1 else list2`. One write.

**Choosing `<` instead of `<=` and worrying about stability.**
*Why:* both produce a correctly-sorted output, but `<=` (with `list1` checked first) is **stable** — equal-valued nodes from `list1` come before those from `list2`. Stability matters when the merge is part of a larger merge-sort. *What to do:* default to `<=` with `list1` first.

**Allocating new nodes instead of splicing.**
*Why:* O(n + m) extra memory for new nodes, plus the original nodes still exist (potentially leaking in C++). The problem statement requires splicing. *What to do:* use the existing nodes; only allocate the dummy.

## Real-world

This is the **merge step of merge sort**, applied to linked lists. The standard implementation of mergesort-on-linked-lists (the canonical O(n log n) sort that's stable and runs on data structures with no random access) uses this exact merge routine repeatedly.

In **databases**, **sort-merge join** uses the same algorithm at the row level: two sorted relations are walked in parallel; matching rows are emitted. The merge cost is O(n + m), and the precondition (both inputs sorted) is the entire reason sort-merge join is competitive with hash join — sorting is amortized over multiple queries via indexes.

In **streaming systems**, when two sorted-by-time event streams need to be combined into a single sorted stream (e.g., user clicks and page views by timestamp), this is the algorithm. Used in clickstream analysis, log correlation, monitoring tools.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
