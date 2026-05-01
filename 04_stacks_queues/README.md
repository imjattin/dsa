# 04 — Stacks & Queues

A stack is LIFO; a queue is FIFO. Both are *trivially* implementable in any language; the data structures themselves are not the lesson. The lesson is the **monotonic stack** — the discipline that turns an ordinary stack into an O(n) hammer for an entire family of problems that *look* O(n²) (next greater, largest rectangle, daily temperatures, sum of subarray minimums). And its sibling, the **monotonic deque**, which extends the trick to fixed-size sliding windows.

This module owns one master derivation that's cited from many later modules:

- **Master derivation #9 — monotonic-stack/deque amortized O(n): push-once-pop-once** ([`notes/02_monotonic_stack.md`](notes/02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once)). The proof that nested loops with global pop budget sum to O(n), not O(n²). Cited from every monotonic-stack problem and from the sliding-window-max deque variant.

If you've never seen the monotonic-stack pattern click before, [`02_monotonic_stack.md`](notes/02_monotonic_stack.md) is the file that makes it click. Read it carefully; the rest of the module (and a chunk of the curriculum past this) becomes corollaries.

## Notes

- [`notes/01_stack_queue_basics.md`](notes/01_stack_queue_basics.md) — what each is; the two-stack queue trick; stack overflow; deep recursion.
- [`notes/02_monotonic_stack.md`](notes/02_monotonic_stack.md) — the killer pattern. Owns master derivation #9.
- [`notes/03_deque_tricks.md`](notes/03_deque_tricks.md) — both-ends queue + monotonic discipline; sliding-window max.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Valid Parentheses](problems/01_valid_parentheses/) | Stack basics | LIFO matches the natural shape of nesting |
| 02 | [Daily Temperatures](problems/02_daily_temperatures/) | Monotonic stack | Each index pushed once, popped once — O(n) |
| 03 | [Next Greater Element II](problems/03_next_greater/) | Monotonic stack on circular array | Walk twice in one loop; only push first pass |
| 04 | [Largest Rectangle in Histogram](problems/04_largest_rectangle/) | Monotonic stack with sentinel | Pop = both bounds known simultaneously |
| 05 | [Sliding Window Maximum](problems/05_sliding_window_max/) | Monotonic deque | Two-end version of monotonic stack |

## How this module fits in

The monotonic-stack pattern from [`02_monotonic_stack.md`](notes/02_monotonic_stack.md) is referenced from:

- The sliding-window note in module 01 (when the in-window metric isn't incrementally-updatable, the deque variant kicks in).
- Module 06 (Heaps), in the "deque vs heap" comparison for top-1-in-window.
- Module 09 (Greedy), where similar discard-by-domination arguments show up.

The "pushed once, popped once" amortization style — especially the global-budget framing — is the same shape used to prove sliding-window O(n) and many union-find amortizations. Internalize it once; it pays back everywhere.
