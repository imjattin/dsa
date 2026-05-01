# Merge Intervals

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a list of intervals `intervals = [[s₁, e₁], [s₂, e₂], …]`, merge all overlapping intervals. Two intervals overlap if they share at least one point (`max(s₁, s₂) ≤ min(e₁, e₂)`).

**Example:** `[[1, 3], [2, 6], [8, 10], [15, 18]]` → `[[1, 6], [8, 10], [15, 18]]`. (The first two overlap; merge into [1, 6].)

## Naive baseline

For each pair, check overlap; if found, merge and restart the scan. O(n²) worst case (each merge invalidates positions, requiring re-scan). **Rejected** in favor of sort + linear scan.

## The real idea

**Sort by start time, then linear scan.** Maintain a `result` list. For each interval, either:
- It overlaps with the last interval in `result` → extend the last interval's end to the max.
- It doesn't overlap → append to `result`.

After sorting, **two intervals overlap iff the new one's start ≤ the previous's end** — sortedness simplifies overlap detection to a single comparison.

This is **greedy** ([`01_greedy.md`](../../notes/01_greedy.md)). The greedy choice: "either merge with the last or start a new interval." The exchange argument: any optimal merging is equivalent to this greedy because intervals are merged based purely on overlap with their predecessor in start-order.

## Algorithm

```python
def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    result = []
    for interval in intervals:
        if not result or result[-1][1] < interval[0]:
            result.append(interval)
        else:
            result[-1][1] = max(result[-1][1], interval[1])
    return result
```

## Execution trace — `[[1, 3], [2, 6], [8, 10], [15, 18]]`

After sorting (already sorted): `[[1, 3], [2, 6], [8, 10], [15, 18]]`.

| step | interval | result before | overlap? | result after |
|---|---|---|---|---|
| 0 | [1, 3] | [] | empty → append | [[1, 3]] |
| 1 | [2, 6] | [[1, 3]] | 3 ≥ 2 → merge: end = max(3, 6) = 6 | [[1, 6]] |
| 2 | [8, 10] | [[1, 6]] | 6 < 8 → append | [[1, 6], [8, 10]] |
| 3 | [15, 18] | [[1, 6], [8, 10]] | 10 < 15 → append | [[1, 6], [8, 10], [15, 18]] |

Final: `[[1, 6], [8, 10], [15, 18]]`. ✓

## Invariant

> **After sorting, at the top of every iteration: `result` is the correctly-merged version of all intervals processed so far, in sorted order; `result[-1].end` is the largest end of any merged interval.**

## Why it works

**Sortedness is the load-bearing claim.** After sorting by start time, if the current interval doesn't overlap with the *last* result-interval, it doesn't overlap with *any* earlier result-interval (which all end at or before `result[-1].end`). So checking against just the last is sufficient.

**Exchange argument.** Any merging of overlapping intervals produces the same final set of merged intervals — the merge operation is associative and commutative within an overlap class. Sorting by start makes the equivalence classes consecutive, and the greedy "merge with previous if overlap" produces exactly those classes.

**Termination.** Loop runs `n` times.

## Complexity

**Time: O(n log n).** Sort dominates. Linear scan is O(n).

**Space: O(1)** extra (excluding the output). The sort may use O(log n) auxiliary stack.

## Library calls used

- **Python `list.sort(key=...)`** — Timsort: O(n log n) worst case, stable.
- **C++ `std::sort`** — introsort.
- **JavaScript `Array.sort`** — Timsort in V8, but **always pass a comparator** for objects (`(a, b) => a[0] - b[0]`); the default lex sort is wrong here.

## Recognition signals

- "Merge / consolidate overlapping intervals" → sort + linear scan.
- "Insert into sorted intervals" → similar pattern (find position, merge).
- "Free conference rooms / minimum meeting rooms" → similar but track end-times in a min-heap.
- Anything interval-related: sort first, then greedy.

## Pitfalls

**Forgetting to sort.**
*Why:* without sorting, overlap detection requires checking against *every* previous result-interval, not just the last. *What to do:* always sort first.

**Sorting by end instead of start.**
*Why:* end-sort works for some interval problems (activity selection); start-sort is correct here. *What to do:* the greedy's discard rule depends on start-sort; merge-with-previous-by-end requires start-sort.

**Mutating intervals during iteration.**
*Why:* if you modify `intervals[i]` in place, the sort's stability assumptions break. *What to do:* mutate `result`, not `intervals`.

**Off-by-one on overlap definition.**
*Why:* "intervals `[1, 4]` and `[4, 6]` overlap" — depends on whether the endpoint is inclusive. *What to do:* read the problem; standard LeetCode is *closed* intervals (4 in both = they touch and merge).

## Real-world

**Calendar applications** show "free / busy" by merging busy intervals across days. The merge here is exactly this algorithm.

**Network packet scheduling** uses similar merge-by-time-window for traffic shaping.

**Database query optimization** consolidates predicate ranges (e.g., `WHERE x BETWEEN 1 AND 5 OR x BETWEEN 4 AND 8` → `WHERE x BETWEEN 1 AND 8`) using merge-intervals as a sub-routine.

In **competitive programming**, "sort + greedy + merge" is the second-most-common pattern after "sort + two-pointers."

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
