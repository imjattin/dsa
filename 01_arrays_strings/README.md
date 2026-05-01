# 01 — Arrays & Strings

Arrays are the foundational data structure of computing. They are not the most powerful, the most expressive, or the most flexible — but they are the base case from which almost every other structure is built (a hash table is an array of buckets; a heap is an array indexed by tree position; a graph adjacency list is an array of vectors of neighbors). Understanding arrays *mechanically* — not just "you can index into one in O(1)" but **why** that O(1) holds, what it costs, and what it implies for cache behavior — is what makes the rest of the curriculum land.

Strings, in most languages, are arrays of fixed-width code units, with the additional semantic that they are usually immutable. The "usually immutable" is responsible for a disproportionate share of real-world performance bugs and is therefore one of the things this module insists you understand from first principles, not from rumor.

This module establishes two of the curriculum's most-cited master derivations:

- **Dynamic-array doubling** ([`notes/01_array_internals.md`](notes/01_array_internals.md)) — the proof that `vector::push_back`, `list.append`, and `Array.push` are amortized O(1). Cited from the language guides and from every problem README that grows an array in a loop.
- **Two-pointer monotonicity** ([`notes/02_two_pointers.md`](notes/02_two_pointers.md) for opposite-ends, [`notes/03_sliding_window.md`](notes/03_sliding_window.md) for the variable-window twin) — the discard-by-monotonicity argument. Cited every time the curriculum says "two pointers" or "sliding window."

If you skip the notes and try the problems, you'll get the right answers and the wrong intuitions. The notes are not optional.

## Notes

- [`notes/01_array_internals.md`](notes/01_array_internals.md) — what an array actually *is* in memory; dynamic-array doubling derived from scratch; cache behavior; multidimensional layout.
- [`notes/02_two_pointers.md`](notes/02_two_pointers.md) — opposite-ends and same-end-different-speeds variants; the discard argument; why duplicate-skipping is safe.
- [`notes/03_sliding_window.md`](notes/03_sliding_window.md) — variable-size windows; the monotonicity requirement; the "exactly K" trick via "at most K − at most K-1".
- [`notes/04_prefix_sums.md`](notes/04_prefix_sums.md) — prefix-sum and difference-array as inverses; the subarray-sum-K hash trick; 2D inclusion-exclusion.
- [`notes/05_strings.md`](notes/05_strings.md) — immutability, the `+=` quadratic, encoding pitfalls, idioms.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Two Sum](problems/01_two_sum/) | Hash map | "Have I seen X before?" — the canonical hash-probe pattern |
| 02 | [Valid Palindrome](problems/02_valid_palindrome/) | Two pointers | Lazy "cleaning" via skip steps avoids materializing a copy |
| 03 | [3Sum](problems/03_three_sum/) | Sort + two pointers | Sort buys monotonicity; the duplicate-skip is provably safe |
| 04 | [Container With Most Water](problems/04_container_with_most_water/) | Two pointers | Discard the *shorter* wall — it is dominated |
| 05 | [Longest Substring Without Repeating Chars](problems/05_longest_substring/) | Sliding window | The "jump left to past-collision" trick replaces the inner shrink |
| 06 | [Subarray Sum Equals K](problems/06_subarray_sum_k/) | Prefix sum + hash | Negatives break sliding window; prefix sums sidestep monotonicity |
| 07 | [Trapping Rain Water](problems/07_trapping_rain_water/) | Two pointers | Process the side whose running max is the bottleneck |
| 08 | [Minimum Window Substring](problems/08_minimum_window/) | Sliding window | The `formed` counter avoids per-step map equality |

## How this module fits in

Module 01 is the **vertical slice** validating the curriculum's depth standard ([`STYLE.md`](../STYLE.md)). The notes are referenced *at length* by every later module:

- Module 02 (Hashing) cites the bucket-load argument from `02_hashing/notes/01_how_hashing_works.md`, but its O(n) hash-table-grow argument cites *this module's* dynamic-array doubling proof.
- Module 03 (Linked Lists) cites the same-end-different-speeds variant of two pointers for Floyd's cycle detection.
- Module 04 (Stacks & Queues) cites the aggregate amortization argument identically to how this module's sliding-window note uses it.
- Module 06 (Heaps) compares its top-K pattern to this module's sliding-window-max variant.
- Module 09 (Greedy) cites the discard-by-monotonicity argument as the cousin of the exchange argument.

Read this module twice before starting module 02. The investment compounds.
