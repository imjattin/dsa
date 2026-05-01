# K Closest Points To Origin

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array of points `points = [[x₁, y₁], …]` in 2D and an integer `k`, return the `k` points closest to the origin `(0, 0)`. Distance is Euclidean: `sqrt(x² + y²)`. Order of returned points doesn't matter.

**Example:** `points = [[1, 3], [-2, 2]], k = 1` → `[[-2, 2]]`. (Distance² of `[1, 3]` is `1 + 9 = 10`; of `[-2, 2]` is `4 + 4 = 8`. Closer is `[-2, 2]`.)

## Naive baseline

Sort all points by distance from origin; return the first K. O(n log n) time. Correct but does more work than needed when K << n. **Rejected** in favor of the heap approach.

## The real idea

[Top-K pattern](../../notes/02_top_k_pattern.md) with a twist: this is "K *smallest* (closest)" rather than K largest. So use a **max-heap of size K**, keyed by squared distance. The root is the *farthest* of the current top-K-closest — the threshold beyond which a new point can't be closer.

For each point: if heap size < K, push. Else if the point's distance² < heap[0]'s distance² (i.e., the new point is closer than the current farthest top-K), pop and push.

**Use squared distance, not Euclidean.** Sorting / comparing by `x² + y²` gives the same order as by `sqrt(x² + y²)`, and avoids a slow `sqrt` call per comparison.

## Algorithm

```python
import heapq

def k_closest(points, k):
    heap = []                                 # max-heap (negated dist²), size ≤ K
    for x, y in points:
        d2 = x * x + y * y
        if len(heap) < k:
            heapq.heappush(heap, (-d2, x, y))
        elif -d2 > heap[0][0]:                # i.e., d2 < -heap[0][0] = current farthest in heap
            heapq.heapreplace(heap, (-d2, x, y))
    return [[x, y] for _, x, y in heap]
```

(In Python, max-heap is simulated by negating the key. C++ uses `std::priority_queue` with the default max-heap.)

## Execution trace — `points = [[3, 3], [5, -1], [-2, 4]], k = 2`

Distances²: `[3,3]=18, [5,-1]=26, [-2,4]=20`.

| step | point | d² | heap before (max-heap of -d², x, y) | comparison | heap after |
|---|---|---|---|---|---|
| 0 | [3, 3] | 18 | [] | size < 2 → push | [(-18, 3, 3)] |
| 1 | [5, -1] | 26 | [(-18, 3, 3)] | size < 2 → push | [(-26, 5, -1), (-18, 3, 3)] |
| 2 | [-2, 4] | 20 | [(-26, 5, -1), (-18, 3, 3)] | -20 > -26? yes (i.e., 20 < 26) → heapreplace | [(-20, -2, 4), (-18, 3, 3)] |

Final heap holds `[3, 3]` and `[-2, 4]` (distances 18 and 20 respectively — the two closest). ✓

## Invariant

> **At every step, the heap contains exactly `min(points seen, K)` of the closest points seen, with the *farthest of these* at the root.**

## Why it works

Symmetric to the K-th-largest argument, with "closest" instead of "largest" and max-heap instead of min-heap. The root represents the *worst* point currently in the top-K-closest — anything farther can't displace it; anything closer should.

## Complexity

**Time: O(n log K).**

**Space: O(K).**

Quickselect alternative achieves O(n) average for static arrays.

## Library calls used

- **Python `heapq` + tuple negation** — `heapq` is min-heap; we negate the key (`-d2`) to simulate max-heap. Tuples compare lexicographically — `(-d2, x, y)` orders first by `-d2`, breaking ties on `x`, then `y`. Ties in `-d2` give a deterministic order.
- **C++ `std::priority_queue<std::pair<int, std::vector<int>>>`** — default max-heap; pair compares lex first by `int` (the distance²), then by the vector.
- **JavaScript** — hand-rolled max-heap with custom comparator.

## Recognition signals

- "K closest / nearest / smallest by some metric" → max-heap of size K (closest = smallest distance).
- "K farthest" → min-heap of size K (farthest = largest distance).
- The metric is *computable per element* (here: distance² from origin).

## Pitfalls

**Computing Euclidean distance with `sqrt`.**
*Why:* `sqrt` is slow (~50 ns per call vs ~1 ns for an `int` multiply). For comparison, `sqrt` preserves order (monotone), so we can compare squared distances instead. *What to do:* always compare `x² + y²` directly.

**Using a min-heap "because top-K-largest used min-heap."**
*Why:* "K closest" = "K *smallest* by distance" — the symmetric setup uses *max-heap* (root = largest of the kept set = threshold). *What to do:* match heap type to "what's the threshold?" question. If the threshold is the max of the kept set, max-heap; if min, min-heap.

**Tie-breaking issues with custom comparators in Python.**
*Why:* if two points have the same distance, `(-d2, x, y)` tuples may not compare cleanly if `x` or `y` are not orderable. *What to do:* tuple-of-comparable-fields is the canonical Python heap key; integers and floats are fine.

**Returning the heap directly without unpacking.**
*Why:* the heap entries are `(-d2, x, y)` tuples; the problem wants `[[x, y]]` lists. *What to do:* unpack: `[[x, y] for _, x, y in heap]`.

## Real-world

**Geographic search** ("nearest 10 restaurants to my location") uses exactly this — heap of size 10 keyed by distance, fed from a stream of restaurants with their lat/long. For very large datasets, spatial indexes (k-d tree, R-tree) reduce the candidate set first, then the heap finalizes the top-K.

**Image search by similarity** (find K closest images by feature-vector distance) uses cosine or Euclidean distance over high-dimensional vectors. Same algorithm; the distance metric is the only thing that changes.

**Recommendation systems** ("top-K most similar items") use a max-heap of size K keyed by similarity (or the equivalent distance).

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
