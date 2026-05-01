# Number Of Islands

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an `m × n` grid where each cell is `'1'` (land) or `'0'` (water), return the number of **islands**. An island is a maximal group of horizontally or vertically (4-connected) adjacent land cells.

**Example:** the grid
```
1 1 0 0 0
1 1 0 0 0
0 0 1 0 0
0 0 0 1 1
```
has **3** islands.

## Naive baseline

For each pair of land cells, check connectivity (any path through land cells between them). O((m × n)² × path-search) — infeasible. **Rejected** in favor of one DFS/BFS pass.

## The real idea

Treat the grid as an *implicit graph*: each land cell is a vertex; horizontally/vertically adjacent land cells share an edge. Count **connected components** by walking the grid; whenever you find an unvisited land cell, that's a new island; flood-fill (DFS or BFS) to mark all cells in the island as visited; continue.

Two ways to track "visited":
- **Mutate the grid in place** — change each visited land cell to `'0'`. O(1) extra space (besides the recursion stack).
- **Separate visited set / array** — O(m × n) extra space; preserves the input.

## Algorithm — DFS, mutating the grid

```python
def num_islands(grid):
    if not grid: return 0
    m, n = len(grid), len(grid[0])
    count = 0
    def dfs(r, c):
        if r < 0 or r >= m or c < 0 or c >= n or grid[r][c] != '1':
            return
        grid[r][c] = '0'                            # mark visited
        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            dfs(r + dr, c + dc)
    for r in range(m):
        for c in range(n):
            if grid[r][c] == '1':
                count += 1
                dfs(r, c)                            # flood-fill the island
    return count
```

## Execution trace — the example

| outer position | grid[r][c] | action | count after |
|---|---|---|---|
| (0, 0) | '1' | new island; DFS flood-fills (0,0), (0,1), (1,0), (1,1) | 1 |
| (2, 2) | '1' | new island; DFS flood-fills just (2, 2) | 2 |
| (3, 3) | '1' | new island; DFS flood-fills (3, 3) and (3, 4) | 3 |
| all other land cells were filled by earlier DFS | — | skip | 3 |

Final: 3. ✓

## Invariant

> **At the top of the outer loop's iteration `(r, c)`:** every land cell strictly before `(r, c)` in row-major order has been visited; `count` is the number of distinct islands fully discovered so far.

## Why it works

**Establishment.** Vacuous (no cells visited; count 0).

**Preservation.** At `(r, c)`:
- If '0' (water or already-flooded): skip; invariant holds.
- If '1' (unvisited land): increment count; DFS flood-fills the entire island (every connected land cell reachable from `(r, c)`), marking each '0'. After the flood-fill, every land cell in this island is '0', so future outer iterations within this island skip. Invariant holds.

**DFS correctly flood-fills the connected component.** DFS explores every neighbor of `(r, c)` recursively. Marking visited at entry prevents revisiting; bounds-checking prevents out-of-grid recursion. Every cell in the connected component is reached exactly once. Standard DFS correctness ([`02_bfs_dfs.md`](../../notes/02_bfs_dfs.md)).

**Termination.** Each cell visited at most once.

## Complexity

**Time: O(m × n).** Each cell visited at most once.

**Space: O(m × n)** worst-case recursion stack (a single zig-zag-shaped island filling the grid).

## Library calls used

None beyond grid indexing and recursion.

## Recognition signals

- "Connected components in a 2D grid" → DFS / BFS / Union-Find.
- "Count of regions in image-like input" → same.
- "Flood-fill" (paint-bucket tool, Minesweeper cell-clear) → same algorithm.

## Pitfalls

**Forgetting bounds checks in the DFS.**
*Why:* recursing past the grid edge crashes. *What to do:* `if r < 0 or r >= m or c < 0 or c >= n: return` at the top of `dfs`.

**Forgetting to mark visited (or marking too late).**
*Why:* infinite recursion as DFS revisits already-explored cells. *What to do:* mark immediately on entry, before recursing.

**Incrementing `count` inside `dfs` instead of the outer loop.**
*Why:* counts cells, not islands. *What to do:* increment only in the outer loop on a new island.

**Including diagonal neighbors.**
*Why:* the problem says 4-connected. *What to do:* read carefully; default to 4-directional.

**Stack overflow on a giant island.**
*Why:* a 1000×1000 all-land grid triggers 10⁶-deep recursion. *What to do:* iterative DFS with explicit stack, or BFS with a queue.

## Real-world

**Photoshop's paint-bucket / magic wand** uses flood-fill, sometimes with Union-Find for huge images.

**Connected-component labeling** in image processing (medical imaging, satellite imagery, OCR) is this algorithm at scale; two-pass scan with Union-Find handles gigapixel images.

**Maze-solving and dungeon-generation** in games use flood-fill to verify "is every room reachable?" and to identify isolated regions for biome painting.

**GIS** uses flood-fill on raster data to identify lake regions, forest patches, urban polygons.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
