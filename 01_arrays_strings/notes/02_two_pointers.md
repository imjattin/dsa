# Two Pointers

> Conforms to `TEMPLATES/module_note.md`. Owns the opposite-ends half of master derivation #17 (two-pointer monotonicity).

## What this concept is

Two pointers is the answer to a common question: *you have a sequence (usually sorted) and you're looking for a relationship between two of its elements. How do you avoid checking all `Θ(n²)` pairs?*

The answer: walk one index from each end (or both from the same end at different speeds), compare what they point at, and use the comparison to **rule out one element from further consideration** at each step. Each elimination costs O(1), and there are at most `n` of them, so the whole search is O(n).

The pattern shows up in three flavors: **opposite ends** (sorted array, looking for a pair with some property), **same end at different speeds** (in-place compaction; cycle finding in a linked list — see [`03_linked_lists/notes/03_fast_slow.md`](../../03_linked_lists/notes/03_fast_slow.md)), and **two arrays walking together** (merging sorted sequences). All three rest on the same load-bearing idea: a comparison plus a structural property of the input lets you discard one option per step.

## First-principles construction

Two-pointers isn't a data structure. It's a discipline applied to a plain array (or two): hold two indices, compare what's there, advance one based on the comparison. The whole algorithm looks roughly like:

```
left = 0
right = n - 1
while left < right:
    decide based on a[left], a[right]:
        if condition met → return / record
        if state suggests left is too small → left += 1
        else → right -= 1
```

There's no auxiliary structure. The "magic" — that this is enough — is entirely about why the discard step is correct, which depends on the input being **sorted** (or having a similar property where it only ever increases or only ever decreases as you scan).

## The invariant

> **At the top of every iteration, the answer (if it exists) lies in the closed range `a[left..right]`.**

That single sentence is what the algorithm preserves. Each iteration shrinks the range by 1, and when the loop ends the range is either empty (no answer) or we've returned the answer. The invariant is what the discard step is proving: when you move `right` left, you're claiming "the old `a[right]` can't be in any answer." The justification for that claim uses the sortedness of the array.

## Mechanics with a trace — opposite ends, sum to target

> Given a sorted array `a` and a target `t`, find indices `i < j` with `a[i] + a[j] = t`.

`a = [-2, -1, 0, 1, 3, 4, 5, 7]`, `t = 4`.

| step | left | right | a[left] | a[right] | sum | comparison | action |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 7 | -2 | 7 | 5 | 5 > 4 | `right -= 1` (the largest element is too large to pair with anything) |
| 1 | 0 | 6 | -2 | 5 | 3 | 3 < 4 | `left += 1` (the smallest element is too small to pair with anything) |
| 2 | 1 | 6 | -1 | 5 | 4 | match | return `(1, 6)` |

Three iterations, two pointer moves, one return. The candidate range shrank from `[0, 7]` to `[1, 6]` to "found."

## Why correct (the discard is proved, not asserted)

Suppose at some iteration `a[left] + a[right] > t`. The claim is that `right` can't be part of any answer — that is, for every `i ∈ [left, right − 1]`, `a[i] + a[right] ≠ t`.

Here's why: the array is sorted, so `a[i] ≥ a[left]` for all `i ≥ left`. So `a[i] + a[right] ≥ a[left] + a[right] > t`. No `i` in the candidate range can pair with the current `right` to hit `t`. The current `right` can't be in the answer with any `i ≥ left`, and `i < left` was already excluded by previous iterations. **Discard is justified.** Move `right` left.

The mirror argument handles `a[left] + a[right] < t`: the current `left` can't pair with any `j ≤ right` because all such `a[j] ≤ a[right]`, so the sum stays too small. Move `left` right.

This is the discard-by-sortedness argument — every time you advance a pointer, you're throwing out one element only because the sortedness lets you prove it can't help. It's the heart of two-pointers and it shows up identically in 3Sum (with one extra outer loop), Container With Most Water (different objective function, same discard reasoning), and Trapping Rain Water (where the discard says "the smaller wall is fixed; move it inward").

### Skipping duplicates in 3Sum — why it's safe

3Sum fixes one element `a[i]` and runs two-pointer on the suffix to find pairs summing to `−a[i]`. After finding a triplet `(a[i], a[l], a[r])`, both `l` and `r` advance. If `a[l+1] = a[l]`, advancing to `l+1` would re-find the same triplet. The "skip until different" guard is therefore an optimization, but the correctness argument is subtler:

**Claim:** skipping `l` past all positions equal to `a[l]` doesn't miss any triplet.

Here's why: any triplet using `a[i]` and the current `a[l]` has already been found. A triplet using `a[i]` and a *later* index `l' > l` with `a[l'] = a[l]` has the same triplet of *values* — it's a duplicate. Standard 3Sum statements ask for unique triplets by value; skipping duplicates is the only way to avoid emitting `(a[i], a[l], a[r])` multiple times. Triplets with a *different* value at the second position are reached when the loop next advances to a position with a strictly larger value, which the skip preserves.

If the problem instead asked for *all index-triples* (not value-deduplicated), the skip would be wrong. Read the problem statement carefully.

## Why fast — O(n) by tracking a shrinking gap

Each iteration moves exactly one of `left` or `right` by one position, always in the same direction (`left` rightward, `right` leftward). Track the gap `W = right − left`. Initially `W = n − 1`. Each iteration decreases `W` by exactly 1. The loop runs until `left ≥ right`, i.e., `W ≤ 0`. So the number of iterations is at most `n − 1`. Each iteration is O(1) work. **Total: O(n).**

The technique here — "find a non-negative integer that strictly decreases on every iteration; that bounds the number of iterations" — is sometimes called a [progress measure](../../STYLE.md#glossary-of-recurring-proof-techniques). It's the cleanest possible runtime proof: no averaging, no master theorem, just "this integer can only go down so many times before it hits zero."

## Variations

**Same end, different speeds (in-place dedup of sorted array).**

```
[ 1, 1, 2, 2, 3, 4, 4, 5 ]
  s
  f →
```

`s` is the write head; `f` is the scan head. Invariant: `a[0..s]` contains all distinct values seen so far, in order. When `a[f] ≠ a[s]`: increment `s`, write `a[f]` at `s`. When `a[f] = a[s]`: do nothing (`s` stays). Either way, `f` advances. At end, `s + 1` is the count of unique elements.

The cycle-detection version (Floyd's algorithm) lives in [`03_linked_lists/notes/03_fast_slow.md`](../../03_linked_lists/notes/03_fast_slow.md) and uses pointers at speeds 1 and 2 instead of "advance based on comparison." Different invariant, same skeleton.

**Two arrays walking together (merge step of merge sort).**

```
A = [1, 3, 5, 7]
B = [2, 3, 4, 8]
```

Two indices `i, j`, both starting at 0. Compare `A[i]` and `B[j]`: take the smaller, advance that index. When one array exhausts, drain the other. Total work: each element appended exactly once → `m + n` operations. Used in merge sort, intersection of sorted arrays, and `merge_two_sorted` in module 03.

## Recognition triggers

- Input is **sorted** (or could be, cheaply) and the problem asks about a *pair* or *triplet* with a relationship.
- The phrase "without extra space" or "in-place" + "sorted" — strong signal for opposite-ends or same-end-different-speeds.
- Problem statement involves "smallest", "largest", or "sum / product / difference equals/at-least/at-most" between two elements.
- Two sorted sequences to merge / intersect / set-difference.

If the array is unsorted **and** the cost of sorting is forbidden (`O(n)` required), two pointers is wrong; reach for a hash map.

## Pitfalls

**Forgetting to skip duplicates in k-Sum problems.**
*Why:* the algorithm correctly finds the triplet, but the outer loop or the inner two-pointer can re-find the same triplet by value. *What to do:* after recording an answer, advance `left` past all `a[left] = current_left_value` and similarly for `right`. (See the proof above for why this is safe and necessary.)

**Off-by-one on `<` vs `<=` in the loop guard.**
*Why:* `while left < right` means "stop when they meet"; `while left <= right` means "stop when they cross." For pair-sum (must use *two distinct* indices), `<` is correct. For "search for a value at any position," `<=` may be correct. The right test is: *what does the invariant say when `left == right`?* If the answer is "the candidate range has shrunk to one element, which can't form a pair," use `<`; else `<=`.

**Mutating the array while pointers move through it.**
*Why:* in "remove element in-place" problems, the slow pointer writes; the fast pointer reads. If you accidentally read after writing, you read the *new* value, not the original. *What to do:* always read first into a local variable, then write.

**Trying to use two-pointers without sortedness.**
*Why:* the discard step is *only* correct because sortedness gives `a[i] ≥ a[left]` for `i ≥ left`. Without that, there's no reason to believe the current pointer can be safely thrown out. *What to do:* sort first (`O(n log n)`) — usually still beats `O(n²)` brute force — or switch to a hash-map approach for `O(n)`.

## Real-world

Database query planners use exactly this pattern when joining two sorted relations: a **sort-merge join** walks two sorted streams with a pair of cursors, advancing the smaller-key cursor, emitting matching tuples. With both inputs already sorted (e.g., by an indexed column), the merge phase is `O(m + n)` — competitive with hash join when the inputs are larger than memory, since neither side needs to be materialized as a hash table.

Two-pointer also dominates *streaming intersection* in production systems: deduplicating events from two sorted Kafka topics, computing the overlap between two sorted user-IDs lists in ad-targeting pipelines, walking two version histories during a `git merge`. Whenever two sorted streams need to be combined, this is the algorithm at the bottom.

## Cross-references

**Master derivations consumed/owned:**
- **Owns (opposite-ends half):** Master derivation #17 — two-pointer discard-by-sortedness argument.
- **Uses:** the [progress-measure termination technique](../../STYLE.md#glossary-of-recurring-proof-techniques) for the O(n) proof.

**Problems applying these ideas:** [`02_valid_palindrome`](../problems/02_valid_palindrome/) (opposite-ends, `<` guard), [`03_three_sum`](../problems/03_three_sum/) (fix-one + two-pointer + duplicate skip), [`04_container_with_most_water`](../problems/04_container_with_most_water/) (opposite-ends, different objective), [`07_trapping_rain_water`](../problems/07_trapping_rain_water/) (opposite-ends, "smaller wall" discard), and the merge step in [`03_linked_lists/problems/03_merge_two_sorted`](../../03_linked_lists/problems/03_merge_two_sorted/).

**Sibling note:** [`03_sliding_window.md`](03_sliding_window.md) is two-pointers' twin — same skeleton, different invariant, both pointers move forward only.
