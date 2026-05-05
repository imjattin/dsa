# 01 — Arrays & Strings

Arrays and strings are the bedrock of all algorithm work. Most clever algorithms are just smart ways to walk through a list while ignoring most of it. This module teaches the techniques that make that ignoring possible.

You'll learn why an array gives you O(1) indexing, what that costs in memory, and what it means for your cache. You'll learn the four moves that show up in almost every "walk through a list" problem you'll ever write: two pointers from opposite ends, two pointers at different speeds, sliding window, and prefix sums. And you'll see why strings — which look like arrays — secretly aren't, because most languages make them immutable.

If you read the notes carefully, you'll catch yourself reaching for these patterns reflexively in later modules. If you skip them and jump to the problems, you'll get the right answers but build the wrong intuitions.

## Notes — read in this order

1. [`notes/01_array_internals.md`](notes/01_array_internals.md) — how an array actually lives in memory, why `push_back` is O(1) on average even though it sometimes copies everything, and how cache lines change which algorithm "wins" in practice.
2. [`notes/02_two_pointers.md`](notes/02_two_pointers.md) — the trick of starting at both ends and walking inward. You'll see why moving the *wrong* pointer is the bug everyone makes once and never makes again.
3. [`notes/03_sliding_window.md`](notes/03_sliding_window.md) — variable-size windows and the monotonicity rule that makes them work. Once this clicks, "longest substring with property X" problems all collapse to the same shape.
4. [`notes/04_prefix_sums.md`](notes/04_prefix_sums.md) — turning "sum of subarray" questions into two array lookups. Pairs beautifully with a hash map.
5. [`notes/05_strings.md`](notes/05_strings.md) — why `s += c` in a loop is the quadratic bug hiding in plain sight, and the language-specific idioms that avoid it.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Two Sum](problems/01_two_sum/) | The "have I seen this before?" reflex. The first time a hash map saves you from O(n²). |
| 02 | [Valid Palindrome](problems/02_valid_palindrome/) | Cleaning input lazily by skipping, instead of building a copy. |
| 03 | [3Sum](problems/03_three_sum/) | How sorting buys you monotonicity, and why the duplicate-skip is provably safe. |
| 04 | [Container With Most Water](problems/04_container_with_most_water/) | The discard argument: when a candidate is dominated, throw it out forever. |
| 05 | [Longest Substring Without Repeating Chars](problems/05_longest_substring/) | Sliding window with a "jump" instead of a slow shrink. |
| 06 | [Subarray Sum Equals K](problems/06_subarray_sum_k/) | Why negatives break sliding windows, and how prefix sums + hash dodge the problem. |
| 07 | [Trapping Rain Water](problems/07_trapping_rain_water/) | Two pointers driven by the running maximum on each side. |
| 08 | [Minimum Window Substring](problems/08_minimum_window/) | The `formed` counter trick that keeps a multiset window O(1) per step. |

## Where this fits

This module is the foundation for everything that follows. The dynamic-array proof you'll learn here gets reused when hash tables grow. The two-pointer move shows up again in linked lists, in cycle detection, and in greedy algorithms. The sliding window comes back in the heap module's "top-K in a window" problem. Read this module twice before module 02 — it pays compound interest.
