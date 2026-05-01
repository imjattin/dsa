# Course Schedule

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given `numCourses` (numbered `0..numCourses-1`) and a list `prerequisites` of pairs `[a, b]` meaning "to take course `a`, you must first take course `b`," return `true` if you can finish all courses; `false` otherwise (i.e., the prerequisite graph has a cycle).

**Example:** `numCourses = 2, prerequisites = [[1, 0]]` → `true` (take 0 then 1). `numCourses = 2, prerequisites = [[1, 0], [0, 1]]` → `false` (cycle: 0 needs 1, 1 needs 0).

## Naive baseline

Try all `numCourses!` orderings; for each, check whether each course's prerequisites are scheduled before it. Factorial time — infeasible. **Rejected** in favor of cycle detection on the prerequisite graph.

## The real idea

Model courses as vertices; for each prerequisite `[a, b]`, add a directed edge `b → a` ("b must come before a"). The question "can all courses be finished?" is equivalent to **"does this directed graph have no cycle?"** — which is exactly the question a [topological sort](../../notes/03_topo_sort.md) answers.

**Kahn's algorithm** (BFS-based, see [`03_topo_sort.md`](../../notes/03_topo_sort.md#kahns-correctness)) is the canonical fit: process zero-in-degree vertices in order; if all `n` are processed, no cycle. If fewer, the unprocessed vertices form (or are reachable from) a cycle.

## Algorithm — Kahn's

```python
from collections import deque, defaultdict

def can_finish(numCourses, prerequisites):
    graph = defaultdict(list)
    indeg = [0] * numCourses
    for a, b in prerequisites:                      # b → a (b is prereq of a)
        graph[b].append(a)
        indeg[a] += 1

    q = deque(u for u in range(numCourses) if indeg[u] == 0)
    processed = 0
    while q:
        u = q.popleft()
        processed += 1
        for v in graph[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)

    return processed == numCourses
```

**Note the edge direction.** The prerequisite `[a, b]` means "b before a," so the edge in the dependency graph is `b → a`. The in-degree of `a` is the number of its prerequisites; once all are processed, `a` becomes schedulable.

## Execution trace — `numCourses = 4, prerequisites = [[1, 0], [2, 0], [3, 1], [3, 2]]`

Build graph: `0 → 1, 0 → 2, 1 → 3, 2 → 3`. In-degrees: `[0, 1, 1, 2]`. Queue starts with `[0]`.

| step | queue | popped | processed | in-degree updates | new zero-in-degree |
|---|---|---|---|---|---|
| 0 | [0] | 0 | 1 | indeg[1]=0, indeg[2]=0 | 1, 2 |
| 1 | [1, 2] | 1 | 2 | indeg[3]=1 | — |
| 2 | [2] | 2 | 3 | indeg[3]=0 | 3 |
| 3 | [3] | 3 | 4 | — | — |
| 4 | [] | (loop ends) | — | — | — |

`processed = 4 = numCourses` → return `true`.

For `prerequisites = [[1, 0], [0, 1]]`: edges `0 → 1` and `1 → 0`. Both have in-degree 1. Queue starts empty. Loop never runs. `processed = 0 < 2` → return `false`.

## Invariant

> **At the top of every outer-loop iteration:** the queue contains exactly the vertices whose all prerequisites have been processed (i.e., in-degree dropped to 0); `processed` is the number of courses fully scheduled so far.

## Why it works

This is master derivation #13 from [`03_topo_sort.md`](../../notes/03_topo_sort.md#kahns-correctness): Kahn's algorithm produces a valid topological order iff the graph is a DAG.

- *If no cycle:* every iteration consumes one vertex (zero-in-degree exists at every step by the lemma). `processed = numCourses` at the end. Return true.
- *If cycle:* vertices in the cycle have in-degree ≥ 1 forever (each receives an edge from the previous cycle vertex). They never enter the queue. `processed < numCourses`. Return false.

The "all prerequisites met" check is implicit in `indeg[v] == 0`: a vertex enters the queue only when its in-degree (= remaining unmet prerequisites) drops to zero.

**Termination.** Each vertex enters the queue at most once.

## Complexity

**Time: O(V + E).** Build graph: O(V + E). Loop processes each vertex once and each edge once. V = numCourses; E = len(prerequisites).

**Space: O(V + E)** for the adjacency list + in-degrees + queue.

## Library calls used

- **Python `collections.deque`** — O(1) append/popleft. See [`language_guides/python.md`](../../../language_guides/python.md).
- **Python `collections.defaultdict(list)`** — auto-creates empty list on missing key.
- **C++ `std::queue<int>`** + `std::vector<std::vector<int>>` — same semantics.
- **JavaScript** — hand-rolled queue or `Array` (with `shift` caveat for large inputs).

## Recognition signals

- "Tasks with prerequisites" / "compile order" / "course schedule" → topological sort.
- "Detect cycle in directed graph" → Kahn's (or DFS three-color).
- "Can all of these be done?" / "is there a valid ordering?" → cycle existence question on a directed graph.

## Pitfalls

**Reversing the edge direction.**
*Why:* if you write `graph[a].append(b)` instead of `graph[b].append(a)` for `[a, b]` (a's prereq is b), the cycle structure is wrong. *What to do:* read the problem statement carefully; the edge goes from prerequisite to dependent.

**Forgetting to check the count.**
*Why:* the algorithm always terminates, but only `processed == numCourses` distinguishes "DAG" from "cycle exists." *What to do:* always compare `processed` to `numCourses`.

**Initializing the queue with only the "first" zero-in-degree vertex.**
*Why:* multiple courses might have zero prerequisites; all should be schedulable initially. *What to do:* `q = deque(u for u in range(numCourses) if indeg[u] == 0)` — collects all of them.

**Using DFS without three-color.**
*Why:* a plain visited set can't distinguish "this vertex is in our current DFS stack" (back edge → cycle) from "this vertex was processed earlier in a different DFS subtree." Confusing the two leads to false-positive cycle reports. *What to do:* three-color (white / gray / black). White = unvisited; gray = on current DFS stack; black = fully processed. Cycle = back edge to gray.

## Real-world

**Build systems** (Make, Bazel, Gradle, Cargo) check for circular dependencies — exactly this problem. Find a cycle? Refuse to build, report the cycle.

**Package managers** (npm, pip, apt) refuse to install if dependencies form a cycle. The check is structurally identical.

**Spreadsheet evaluation** (Excel, Google Sheets) detects circular references between cells the same way. A circular `=A1+1` in `A2` and `=A2+1` in `A1` is flagged.

**Database migration ordering** (Alembic, Flyway): each migration declares "depends on" predecessors; the tool topologically sorts and refuses if a cycle exists.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
