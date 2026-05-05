# What A Linked List Actually Is

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Arrays store elements side by side in memory — you can jump to any element in O(1) because you know exactly where it lives (start address + index × element size). Linked lists scatter elements anywhere in memory, each one holding a pointer to the next. You can't jump — you have to follow the chain. That's slower for random access, but faster for insertions and deletions in the middle (no shifting required).

A linked list is a chain of **nodes**. Each node holds a value plus a pointer to the next node (and sometimes to the previous one). Insertion is "patch two pointers"; deletion is the reverse. The cost: no random access. To get to element `i`, you walk `i` nodes from the head.

A linked list is *not* a substitute for an array in most modern code. The cost of jumping around the heap dominates the algorithmic advantage on real hardware. Use linked lists when the access pattern genuinely needs O(1) middle insertion *and* you have a pointer to the node already (LRU cache, OS process queue, hash-bucket chain). For everything else, use a dynamic array — the constant factor wins.

## First-principles construction

Start from what the CPU actually offers: memory addresses. To represent "a sequence of values whose total size isn't known in advance," allocate each value separately, and let each allocation carry a pointer to the next one:

```
Singly:
    head -> [val=3 | next] -> [val=7 | next] -> [val=1 | next] -> null

Doubly:
    head <-> [val=3 | prev | next] <-> [val=7 | prev | next] <-> [val=1 | prev | next] <-> tail
```

A node is a struct with one or two pointer fields plus the payload. The head pointer is the only externally-held reference; from it, you walk the list. The "list" itself is just *the head pointer plus the chain of allocations it leads to*.

Every operation reduces to *pointer manipulation*: insert means "create a node, point it at where the head was pointing, then point head at it"; delete means "skip a node by pointing its predecessor at its successor"; reverse means "flip every pointer." That's the entire interface.

## The invariant

> **Singly linked list:** every node `n` (except the last) has `n.next` pointing to the next node in the sequence, and the last node has `n.next == null`. The head pointer references the first node, or is `null` if the list is empty.
>
> **Doubly linked list:** additionally, every node `n` (except the first) has `n.prev` pointing to the previous node, and the first node has `n.prev == null` (or points to a sentinel head). Walking backward `head <- node1 <- node2 <- ... <- tail` is consistent with walking forward.

Every list-modifying operation must restore both halves of this invariant. The sentinels-and-dummy patterns ([`02_dummy_head.md`](02_dummy_head.md)) exist precisely to make this preservation easy: a node always has a `prev` and `next`, so the operation logic doesn't need null-checks at boundaries.

## Mechanics with a trace — what `next` actually means

Build a list `[3, 7, 1]` step by step.

```
Initial:    head -> null

After append(3):
            head -> [val=3 | next=null]

After append(7):
            head -> [val=3 | next=*] -> [val=7 | next=null]

After append(1):
            head -> [val=3 | next=*] -> [val=7 | next=*] -> [val=1 | next=null]
```

Each `next=*` is a heap pointer to the next node — *some* address in the heap, not necessarily near the current node's address. The list is logically a sequence; physically, it's a graph of independently-allocated cells connected by pointers.

To delete the middle node (`val=7`):

```
Before:  head -> [3] -> [7] -> [1] -> null
                  prev  curr  next

Step 1: prev.next = curr.next     ; bypass curr
Step 2: free curr                 ; (in C++) optional in GC languages

After:  head -> [3] -> [1] -> null
```

Two pointer writes (in singly linked) plus one optional free. The middle node's old prev and next pointers may still reference each other, but they're unreachable from `head` and get garbage-collected (in GC languages) or freed manually (in C++).

## Why it's correct (the pointer manipulation preserves the chain)

Every operation that modifies a list — insert, delete, reverse — is a sequence of pointer writes. Correctness reduces to: *do those writes restore the invariant?*

For insertion of `new` after `prev`:
- `new.next = prev.next` (new takes prev's old successor as its successor).
- `prev.next = new` (prev's successor becomes new).

After both writes, `prev -> new -> (prev's old successor)`; the chain is intact.

The order matters. If you wrote `prev.next = new` first, you'd lose access to `prev`'s old successor — `new.next` would now equal `prev.next`, which is `new` itself. The node loses its tail. **Always save before overwrite.** That's the rule that makes the [three-pointer reverse](04_in_place_reverse.md) work.

For deletion of `curr` (singly linked, given `prev`):
- `prev.next = curr.next`. Done. `curr` is now unreachable.

For doubly linked deletion (given a pointer to `curr`):
- `curr.prev.next = curr.next`
- `curr.next.prev = curr.prev`

This is why doubly-linked **deletion-given-a-pointer is O(1)** — no walking from head to find `prev`.

## Why fast (or not)

Per-operation costs depend on *what you have a pointer to* and *what you have a pointer at*:

| Operation | Singly LL | Doubly LL | Note |
|---|---|---|---|
| Access by index `i` | O(n) | O(n) | walk i nodes |
| Search by value | O(n) | O(n) | linear scan |
| Insert at head | O(1) | O(1) | with head pointer |
| Insert at tail | O(1) | O(1) | with tail pointer; O(n) without |
| Insert before/after a known node | O(1) | O(1) | given pointer to node |
| Delete head | O(1) | O(1) | head = head.next |
| Delete arbitrary node, given pointer | **O(n)** (must find prev) | **O(1)** | the doubly-linked superpower |
| Reverse | O(n) | O(n) | one pass |

The "given a pointer" qualifier is what justifies linked lists. Without an external mechanism (typically a hash map) giving you O(1) pointer access by some key, the linked list's structural advantage is wasted — you'd still walk to find the node.

This is why the canonical use of doubly-linked lists is **paired with a hash map** (LRU Cache: see [`02_hashing/problems/04_lru_cache/`](../../02_hashing/problems/04_lru_cache/)). The hash gives you O(1) lookup-by-key; the linked list gives you O(1) move-to-front and remove. Two structures, two superpowers, wired together.

## Why arrays beat linked lists *in practice* (usually)

The empirical fact: traversing a 10-million-element array takes around 10 ms; traversing a 10-million-node linked list takes 100+ ms. Both are O(n). Where does the 10x gap come from?

**Cache locality.** CPUs read memory in 64-byte cache lines. When you access `arr[i]`, the CPU loads `arr[i..i+15]` for free. The next iteration's access hits the cache — no trip to main memory.

A linked list's nodes are scattered across the heap. Each `node = node.next` is potentially a *cache miss* — the CPU stalls for 100+ cycles while it fetches the new cache line from main memory. For 10 million nodes, that's potentially 10 million × 100 = 10⁹ cycles wasted on memory waits, on top of the algorithmic work. Linked lists chase pointers; pointer-chasing is exactly the access pattern caches don't help with.

The dynamic array's contiguous layout ([`01_arrays_strings/notes/01_array_internals.md`](../../01_arrays_strings/notes/01_array_internals.md)) is what lets it dominate linked lists for sequential access. Use a linked list only when the algorithm structurally needs the O(1) middle-insertion property *and* you have a way to get O(1) pointers to the relevant nodes.

## Variations

**Circular linked lists.** The last node's `next` points back to the head. Useful for round-robin scheduling, repeating playlists, and ring buffers (when implemented as linked lists).

**Skip lists.** A randomized alternative to balanced binary search trees. Each node has multiple `next` pointers at different "levels"; high levels skip many nodes, low levels walk one at a time. O(log n) expected per operation, simpler than red-black trees, used by Redis sorted sets.

**Intrusive linked lists.** The pointer fields live *inside* the data structure being linked, not in a wrapper. Used heavily in the Linux kernel: a `struct task_struct` has its own `list_head` field, so it can be on multiple lists at once without per-list allocations.

**Persistent (immutable) lists.** Cons cells in Lisp; `cons` returns a new list with one element prepended. The tail is shared with the old list. O(1) prepend, O(n) traversal, full structural sharing. The basis for functional programming's "lists are free."

## Recognition triggers

- O(1) insert / delete in the middle, *and* you have a way to get a pointer to the relevant node -> linked list.
- Need to track recency / order with O(1) move-to-front -> doubly linked list (paired with a hash map).
- Implementing your own hash table with chaining -> singly linked list per bucket.
- "Find duplicate / cycle in a sequence treated as a function" -> linked-list reframing + Floyd's algorithm.
- Persistent / shared-tail data structures -> cons-cell linked lists.

## Pitfalls

**Null-pointer dereference at boundaries.**
*Why:* `current.next.val` blows up if `current.next` is null. Each step needs a guard. *What to do:* always check `if curr is None: return` at the top of every walk; use sentinel head/tail in doubly-linked lists to remove most boundary checks.

**Losing access to the rest of the list during a mutation.**
*Why:* `curr.next = prev` overwrites `curr.next`; if you needed the *old* `curr.next`, it's gone. *What to do:* always save before overwrite — that's the rule the three-pointer reverse encodes.

**Off-by-one in pointer count.**
*Why:* "remove the Nth from end" needs two pointers offset by N — counting starts at 0 or 1, advancing N steps gives a different position than N-1. *What to do:* trace on a length-2 list with N=1; if it removes the right node, your indexing is consistent.

**Modifying the head without a dummy.**
*Why:* every operation that *might* delete or replace the head needs special-case logic. The branching grows fast; bugs follow. *What to do:* use the dummy head pattern — see [`02_dummy_head.md`](02_dummy_head.md).

**Cycles cause infinite traversal.**
*Why:* a cycle has no null terminator. *What to do:* if cycles are possible, use Floyd's ([`03_fast_slow.md`](03_fast_slow.md)) or a visited set.

## Real-world

The **Linux kernel** uses intrusive doubly-linked lists pervasively — in process scheduling (`task_struct`'s task list), in I/O queues, in memory-region tracking. The kernel's `list_head` macro and helpers (`list_add`, `list_del`, `list_for_each`) are textbook implementations.

**Redis sorted sets** are skip lists (a randomized linked-list variant). The decision to use skip lists over balanced BSTs in Redis was driven by *implementation simplicity* — skip lists are dozens of lines; balanced BSTs are hundreds — and the simplicity helped Redis ship correctly.

**Browser tabs in Firefox/Chrome** maintain a doubly-linked list of tabs in the order they were opened; "close tab" / "reopen recently closed" walk this list. The cache-locality argument doesn't matter for around 50 tabs; the O(1) middle-insertion does.

**Hash tables with chaining** (Java's `HashMap` until treeify, C++'s `std::unordered_map`) keep a singly linked list per bucket. The list stays short — typically 1-3 elements per bucket at the load factor threshold — so cache misses are bounded.

## Cross-references

**Sister notes in this module:**
- [`02_dummy_head.md`](02_dummy_head.md) — the sentinel pattern that eliminates boundary cases.
- [`03_fast_slow.md`](03_fast_slow.md) — Floyd's algorithm. Owns master derivation #10.
- [`04_in_place_reverse.md`](04_in_place_reverse.md) — the three-pointer reverse.

**Master derivations consumed:**
- [Dynamic-array doubling](../../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array) — why arrays beat linked lists in cache-sensitive contexts.
- [Bucket-load argument](../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) — the O(1) hash lookup that linked lists rely on for "given a pointer to the node."

**Problems applying these ideas:** every problem in this module ([`problems/`](../problems/)) plus [`02_hashing/problems/04_lru_cache`](../../02_hashing/problems/04_lru_cache/) for the canonical hash-plus-doubly-linked combo.
