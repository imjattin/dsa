# Binary Tree Level Order Traversal

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given the root of a binary tree, return the values of its nodes grouped by level — a list of lists, one per level, in BFS (depth-ascending) order.

**Example:** for `root = [3, 9, 20, null, null, 15, 7]`:
```
    3
   / \
  9  20
     / \
    15  7
```
Output: `[[3], [9, 20], [15, 7]]`.

## Naive baseline

DFS the tree, recording each node's *depth* alongside its value. After traversal, group by depth into the output structure. Two passes: O(n) time, O(n) space. Correct, but the natural solution is BFS, which produces the per-level groups *while* it traverses.

## The real idea

**BFS** with a queue. The trick to grouping by level (versus a flat BFS): process the queue in batches — at each iteration, snapshot the queue's current size; that's the size of the current level. Pop exactly that many nodes (each emits its value into the current level's list and enqueues its children for the next level). When that batch is done, move to the next level.

This is the canonical "BFS with level snapshots" pattern from [`02_traversals.md`](../../notes/02_traversals.md). The structure is universal — any "process by level" problem on trees uses it.

## Algorithm

```python
from collections import deque

def level_order(root):
    if not root: return []
    result = []
    q = deque([root])
    while q:
        level_size = len(q)                  # snapshot: # nodes at this level
        level = []
        for _ in range(level_size):
            node = q.popleft()
            level.append(node.val)
            if node.left:  q.append(node.left)
            if node.right: q.append(node.right)
        result.append(level)
    return result
```

## Execution trace — the example tree

| step | queue (front → back) | level_size | level (popped) | result so far |
|---|---|---|---|---|
| init | [3] | — | — | [] |
| iter 1 | [3] | 1 | pop 3, emit `[3]`, enqueue 9 and 20 | [[3]] |
| iter 2 | [9, 20] | 2 | pop 9, emit; pop 20, emit; enqueue 15, 7 | [[3], [9, 20]] |
| iter 3 | [15, 7] | 2 | pop 15, emit; pop 7, emit | [[3], [9, 20], [15, 7]] |
| iter 4 | [] | — | loop exits | — |

Final: `[[3], [9, 20], [15, 7]]`. ✓

## Invariant

> **At the top of each outer-loop iteration, the queue contains exactly the nodes of the current level (left-to-right order).** The level snapshot `level_size = len(q)` records this count *before* the inner loop adds any of the next level's nodes.

The "snapshot before processing" is what separates this level from the next.

## Why it works

**Establishment.** Initially, the queue contains just the root, which is the only level-0 node. Invariant holds.

**Preservation.** At iteration start, the queue contains exactly level-`k` nodes (`k` = current level). Snapshot `level_size`. The inner loop pops exactly `level_size` nodes (all of level `k`); for each, append its value to `level` and enqueue its children. After the inner loop, the queue contains exactly the level-`(k+1)` nodes (children of all level-`k` nodes), in left-to-right order. Invariant preserved for the next outer iteration.

**Consequence.** The loop terminates when the queue is empty (the last-level's children were all `null`, so nothing was enqueued). `result` contains all levels in order.

**Why "left-to-right order is preserved."** The queue is FIFO. Nodes at level `k` are dequeued in the order they were enqueued (which was left-to-right when their parents at level `k-1` enqueued them). Each parent enqueues its left child *before* its right child. By induction on level, the order is preserved.

**Termination.** Each iteration pops at least one node (level_size ≥ 1 when the queue is non-empty); the queue is finite (bounded by the tree's max width).

## Complexity

**Time: O(n).** Each node is enqueued and dequeued exactly once.

**Space: O(w)** where `w` is the maximum width of the tree (the largest level's node count). For a balanced tree of `n` nodes, the max width is ~n/2 (the bottom level). For a degenerate tree (chain), w = 1. Worst case: O(n).

## Library calls used

- **Python `collections.deque`** — doubly-linked list of fixed-size blocks; O(1) append/popleft. Crucial: `list.pop(0)` is O(n) — using a list makes the algorithm O(n²). See [`language_guides/python.md`](../../../language_guides/python.md).
- **C++ `std::queue<TreeNode*>`** — adaptor wrapping `std::deque<TreeNode*>`; O(1) push/pop.
- **JavaScript** — no built-in queue; using `Array` with `push` and `shift` works correctness-wise but `shift` is O(n). For tight inner loops, use a hand-rolled queue. For LeetCode-typical n, `Array` with `shift` is forgivable.

## Recognition signals

- "Level-order traversal" / "by level" / "level summaries" → BFS with snapshot.
- "Min depth path to a leaf" → BFS (the first leaf reached is at min depth).
- "Right-side view" / "left-side view" of a tree → BFS, take first/last of each level.
- "Zig-zag level-order" → BFS with snapshot, reverse every other level.

The unifying signal: anything depth-aware on trees uses BFS-with-snapshot.

## Pitfalls

**Forgetting to snapshot the queue size before processing.**
*Why:* without `level_size = len(q)`, the inner loop's iteration count drifts as children are enqueued — you'd never separate levels. *What to do:* always snapshot before iterating.

**Using `list.pop(0)` (Python) or `arr.shift()` (JS) for dequeue.**
*Why:* O(n); the algorithm becomes O(n²). *What to do:* `deque` (Python) or hand-rolled queue (JS).

**Enqueueing null children.**
*Why:* the dequeue would emit a null and the inner `node.val` access would crash. *What to do:* always check `if node.left:` before enqueuing.

**Confusing pre-order with level-order.**
*Why:* DFS pre-order visits root, then deeply into left, then deeply into right — *not* level by level. *What to do:* use BFS for level-aware problems.

## Real-world

**Web crawlers** that respect a maximum crawl depth (e.g., "crawl this site, don't go deeper than 3 levels of links") use BFS with depth tracking — exactly this algorithm with URLs as nodes.

**Network broadcast** algorithms work in waves: a router floods to immediate neighbors; those flood to *their* neighbors; etc. Each "wave" is a level of BFS.

**UI rendering of nested structures** (file-tree views with collapsible folders, threaded comment displays) often uses BFS to render or compute layout per level — useful when each level needs uniform formatting.

In **competitive programming**, "shortest number of moves" on a graph or grid is BFS; the snapshot-by-level variant counts moves while iterating.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
