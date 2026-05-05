# 04 — Stacks & Queues

Stacks and queues look simple — just put things in, take things out. But the moment you notice a problem secretly *is* a stack problem, the solution gets dramatically faster. The monotonic stack pattern alone unlocks a whole class of O(n) solutions to what looked like O(n²) problems.

The data structures themselves are the easy part — every language gives you a stack and a deque for free. The lesson here is the **monotonic stack**: a stack you maintain in sorted order, where each element gets pushed exactly once and popped exactly once over the whole run. That single discipline turns "next greater element," "largest rectangle in a histogram," "daily temperatures," and "sum of subarray minimums" into linear-time algorithms. The deque variant — same idea, but with both ends — extends the pattern to fixed-size sliding windows.

If you've never seen the monotonic stack click before, the second note is the one that makes it click. Read it carefully; the rest of this module (and a chunk of what comes after) is corollaries.

## Notes — read in this order

1. [`notes/01_stack_queue_basics.md`](notes/01_stack_queue_basics.md) — what each is, the two-stack queue trick, and when "deep recursion" is really "stack overflow waiting to happen."
2. [`notes/02_monotonic_stack.md`](notes/02_monotonic_stack.md) — the killer pattern. Why "each element pushed once, popped once" gives you O(n) even though the loop looks nested.
3. [`notes/03_deque_tricks.md`](notes/03_deque_tricks.md) — the both-ends queue, and how to bolt the monotonic discipline onto it for sliding-window max in O(n).

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Valid Parentheses](problems/01_valid_parentheses/) | Why LIFO is the natural shape of nesting. Your first stack reflex. |
| 02 | [Daily Temperatures](problems/02_daily_temperatures/) | The classic monotonic stack. Each index visits the stack once. |
| 03 | [Next Greater Element II](problems/03_next_greater/) | Same pattern on a circular array — walk twice in one loop, push only on the first pass. |
| 04 | [Largest Rectangle in Histogram](problems/04_largest_rectangle/) | Monotonic stack with a sentinel. Pop tells you both bounds at once. |
| 05 | [Sliding Window Maximum](problems/05_sliding_window_max/) | Monotonic deque. The sliding-window cousin of the stack pattern. |

## Where this fits

The "pushed once, popped once" amortization is the same shape that proves sliding-window O(n) (module 01), Union-Find α(n) (module 10), and many of the greedy correctness arguments (module 09). Internalize the global-budget framing once and you'll see it everywhere — the monotonic stack just happens to be the cleanest place to learn it.
