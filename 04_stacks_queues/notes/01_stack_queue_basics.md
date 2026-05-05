# Stacks And Queues — Building Blocks

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Stacks and queues are the two simplest containers with a usage discipline. A stack is last-in-first-out — like a stack of plates, you take from the top. A queue is first-in-first-out — like a line at a coffee shop, the person who arrived first gets served first. Both are O(1) per operation when implemented correctly. The hard part isn't the data structure — it's noticing when a problem secretly *is* a stack or queue problem.

The restriction is what makes them valuable. By promising that the access pattern matches a specific shape (LIFO for stack, FIFO for queue), the implementation reduces to two pointer-or-array operations, both O(1).

A **stack** pushes and pops at the *same* end. The natural representation is a dynamic array (append for push, last-element-pop for pop). It's so simple that "stack" in most languages is just a usage convention on a regular array.

A **queue** pushes at one end and pops at the other. The implementation is slightly more interesting — a contiguous array with `pop(0)` is O(n) because every other element has to slide left, so you need a circular buffer or a linked list of blocks for O(1). The standard library hides the complexity behind `deque` (Python), `std::queue` (C++), or by convention.

The interesting questions in this module aren't *how* to implement them — those are short — but *when to reach for each* and what tricks they unlock when combined with a discipline (monotonic, see [`02_monotonic_stack.md`](02_monotonic_stack.md)) or with both-ends access (deque, see [`03_deque_tricks.md`](03_deque_tricks.md)).

## First-principles construction

**Stack** on a dynamic array:
- `push(x)`: `arr.append(x)`. O(1) on average — see [dynamic-array doubling](../../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array) for why occasional resizes don't break the average.
- `pop()`: `return arr.pop()`. O(1).
- `peek()`: `return arr[-1]`. O(1).

That's the entire implementation in three lines.

**Queue** on a doubly-linked list of fixed-size blocks (Python's `deque`, JS's hand-rolled queue):
- `push(x)`: append to the back block; allocate a new block if full. O(1) on average.
- `pop()`: remove from the front block; deallocate if it becomes empty. O(1).

Or on a contiguous circular buffer with `read_idx` and `write_idx`:
- `push(x)`: `buf[write_idx] = x; write_idx = (write_idx + 1) % cap; size += 1`. O(1).
- `pop()`: `x = buf[read_idx]; read_idx = (read_idx + 1) % cap; size -= 1; return x`. O(1).

Both implementations give O(1) at both ends. The doubly-linked-block variant grows naturally; the circular buffer is fixed-size but cache-friendly.

## The invariant

> **Stack:** the most recent push is the next pop. Equivalently, `pop` returns the element pushed at the largest timestamp among elements still in the stack.
>
> **Queue:** the oldest push is the next pop. Equivalently, `pop` returns the element pushed at the smallest timestamp among elements still in the queue.

Both invariants are the access pattern. They constrain the implementation to two endpoints' worth of bookkeeping.

## Mechanics with a trace — the two-stack queue

You want to build a queue but you only have stacks. Why bother? Because the trick is a clean illustration of how access patterns can be *transformed* — and because it shows up in interview questions and in real systems where you only have one primitive available and need to fake the other.

A queue needs O(1) enqueue at one end and O(1) dequeue at the other. A single stack only gives you O(1) at one end. The two-stack trick: one stack for incoming items, one for outgoing. To dequeue, if outgoing is empty, flip the incoming stack onto it (which reverses the order) — now the oldest item is on top of outgoing. Each item moves from incoming to outgoing exactly once across its lifetime. On average, O(1) per operation.

```python
class Queue:
    def __init__(self):
        self.in_  = []                       # pushes go here
        self.out_ = []                       # pops come from here

    def push(self, x):
        self.in_.append(x)

    def pop(self):
        if not self.out_:
            while self.in_:
                self.out_.append(self.in_.pop())   # transfer; reverses order
        return self.out_.pop()
```

Trace: push 1, 2, 3, then pop, pop, push 4, pop.

| op | in_ | out_ | result |
|---|---|---|---|
| init | `[]` | `[]` | — |
| push(1) | `[1]` | `[]` | — |
| push(2) | `[1, 2]` | `[]` | — |
| push(3) | `[1, 2, 3]` | `[]` | — |
| pop | (transfer first) `[]` | `[3, 2, 1]` (after transfer); pop → `[3, 2]` | 1 |
| pop | `[]` | `[3]` | 2 |
| push(4) | `[4]` | `[3]` | — |
| pop | (out_ non-empty, no transfer) `[4]` | `[]` | 3 |

The transfer reverses the order of elements moved from `in_` to `out_`, converting the LIFO stacks into FIFO queue behavior overall.

## Why correct (the order-preservation argument)

**Push correctness.** Every push lands on top of `in_`, with the largest timestamp among elements in `in_`.

**Pop correctness — case 1: `out_` non-empty.** The top of `out_` was the *most-recently-transferred-from-`in_`* element, but among the transferred batch it was the *oldest* original push (because the transfer reverses LIFO into FIFO). And no element pushed *after* the transfer has been transferred yet (those are still in `in_`). So `out_`'s top is the oldest unpopped element overall — correct.

**Pop correctness — case 2: `out_` empty.** Transfer everything from `in_` to `out_`. The original `in_` had elements in push order from bottom to top: `[oldest, …, newest]`. After transfer, `out_` is `[newest, …, oldest]` (reversed). The top of `out_` is `oldest` — correct FIFO.

**Termination.** Each `push` is O(1). Each `pop` is O(1) on average — by the [aggregate amortized argument](../../00_foundations/02_complexity.md#aggregate-amortized-analysis): each element is moved between stacks **at most once** in its lifetime (from `in_` to `out_`); over `n` operations, total transfer work is at most `n`; per pop, average O(1). ("Amortized" just means averaged over a long run of operations — a single pop can do `n` units of work, but across `n` pops total work is bounded by `n`.)

This is exactly the same shape of argument as the [dynamic-array doubling proof](../../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array) — bursty work bounded globally to O(n).

## Why fast — array operations are constant per call

For the basic stack:
- `arr.append`: O(1) on average.
- `arr.pop`: O(1).
- `arr[-1]`: O(1).

For the basic queue (e.g., Python `deque`):
- `dq.append`, `dq.appendleft`: O(1).
- `dq.pop`, `dq.popleft`: O(1).

For the two-stack queue: O(1) on average per operation.

Constant factors matter in practice. A Python list-as-stack is *faster* than `collections.deque` for stack-like usage — the deque's per-block bookkeeping is overhead when you only use one end. Use `deque` for queue-like usage; use `list` for stack-like.

## Variations

**Min-stack / max-stack.** A stack that supports `getMin()` (or `getMax()`) in O(1). Augment each entry with the running minimum: `stack.append((x, min(x, current_min)))`. On `pop`, just remove. The auxiliary structure adds O(1) per op; getMin is `stack[-1][1]`.

**Stack with random access in O(log n).** Persistent stack via fat-node finger trees. Niche but exists; used in functional languages like Clojure and Haskell.

**Bounded queue / bounded stack.** Fixed capacity; pushes past capacity wrap or block. The fundamental data structure for a producer/consumer pipeline.

**Priority queue.** Not a true queue — see [module 06 (Heaps)](../../06_heaps/) for the proper treatment. The "queue" in the name reflects the FIFO interface; under the hood it's a heap.

## Recognition triggers

- **Stack:** nested or matched structure (brackets, function calls, XML), "most recent X" matters, recursion that you want to convert to iteration.
- **Queue:** order of arrival matters, BFS / level-order traversal, producer/consumer pipelines.
- **Both:** the call stack (every program ever written) is, well, a stack.

If a problem says "expected output in arrival order, with FIFO" — queue. If it says "evaluate this expression with parentheses" or "validate matched delimiters" — stack.

## Pitfalls

**JS `arr.shift()` is O(n).**
*Why:* `Array.prototype.shift` removes the first element and shifts all others left. *What to do:* for queue behavior, use a hand-rolled circular buffer or two-stack queue; or *don't* shift in tight loops.

**Python `list.pop(0)` is O(n).**
*Why:* same shift cost. *What to do:* use `collections.deque` for FIFO.

**Stack overflow on deep recursion.**
*Why:* the call stack itself is a stack with bounded capacity (~1000 frames in Python by default, ~10⁶ in C++). Deep recursion (DFS on a long chain) overflows. *What to do:* convert to iteration with an explicit stack, or `sys.setrecursionlimit(10**6)` in Python (still bounded by OS limits).

**Confusing "queue of futures" with a true queue.**
*Why:* Python's `concurrent.futures.Future`s and JS Promises don't form a literal queue; they're more like a set with completion ordering. *What to do:* read the API docs; the word "queue" is overloaded.

## Real-world

The **call stack** is a stack at the OS / runtime level: a function call pushes a frame; `return` pops. Stack overflow is a real failure mode that bites recursion-heavy code; many compilers convert tail-recursion to a loop precisely to avoid it.

The **browser back button** is a stack: visiting a new page pushes; "back" pops. The "forward" button is a sibling stack that fills as "back" pops.

**OS process schedulers** use queues (often priority queues for scheduling): ready processes are enqueued; the scheduler dequeues. Run-queue tail latency is bounded by the scheduling discipline.

**Distributed message brokers** (Kafka, RabbitMQ, AWS SQS) are queues at scale: producers push; consumers pop in arrival order. The complexity at scale is in distribution and persistence, not in the queueing primitive.

## Cross-references

**Sister notes:**
- [`02_monotonic_stack.md`](02_monotonic_stack.md) — the discipline that turns a stack into an O(n) hammer for "next greater" / "largest rectangle." Owns master derivation #9.
- [`03_deque_tricks.md`](03_deque_tricks.md) — both-ends queue with monotonic discipline.

**Master derivations consumed:**
- [Aggregate amortized analysis](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) — for the two-stack queue's O(1) average.
- [Dynamic-array doubling](../../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array) — for `arr.append` O(1) average.

**Problems applying these ideas:** [`01_valid_parentheses`](../problems/01_valid_parentheses/) (basic stack for matched-delimiter checking), and the four monotonic-stack / monotonic-deque problems in this module.
