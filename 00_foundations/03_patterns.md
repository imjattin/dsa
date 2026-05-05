# The 14 Patterns

> Conforms to `TEMPLATES/foundations_note.md`.

## What this file is

Most algorithmic problems belong to one of about 14 pattern families. Once you recognize which family a problem belongs to, the solution approach almost writes itself. This file introduces all 14 patterns — what situation each one solves, how it works, why it works, and what breaks if you misapply it.

## First-principles intuition

Every algorithmic problem is a search through a space of candidate answers, with constraints that let you skip most of the space. Brute force enumerates every candidate. A clever algorithm uses the input's structure to discard or summarize large parts of the space without examining them individually.

The 14 patterns are the 14 main kinds of structure that admit such discards:

- Sorted? → discard via comparison (two pointers, binary search).
- Repeated subproblems? → cache and reuse (DP).
- Local choice provably optimal? → take it (greedy).
- Tree-like decomposition? → divide and conquer.
- Graph relationships? → BFS/DFS over the graph.
- Frequency / lookup → hash.
- Order matters with nesting? → stack.
- Top-K of streaming data? → heap.

Each pattern below explains the situation that calls for it, the core idea in plain English, why the idea actually works, what your input must look like for it to apply, and a small worked example you can follow on paper.

## The 14 patterns

### 1. Two pointers

Imagine you're looking for two numbers in a sorted list that add up to 10. Brute force checks every pair — O(n²). But the list is *sorted*, and that changes everything.

Put one finger at the left end, one at the right. Look at their sum.

If the sum is too big — the right element is to blame. No matter which left element you pair it with (they're all smaller, since the array is sorted), the sum stays ≥ current sum. That right element can't be in any valid pair. Move the right finger left.

If the sum is too small — same argument on the left side. The left element can't pair with anything to produce a large enough sum. Move left finger right.

Each step permanently eliminates one element. That's why it's O(n): you start with n elements in play and throw one away per step.

**The requirement.** The input must be sorted, or you must sort it first. The "I can discard this" reasoning breaks without sorted order — you need to know that moving left makes things smaller and moving right makes them larger.

**Self-contained example.** `[-2, 1, 3, 5, 7]`, target = 8.

- `-2` + `7` = 5. Too small. The `-2` is too small (no smaller element exists to its left). Move left finger right.
- `1` + `7` = 8. Found.

Two steps. Five elements.

**Where this goes deeper →** [`01_arrays_strings/notes/02_two_pointers.md`](../01_arrays_strings/notes/02_two_pointers.md)

### 2. Sliding window

You need the longest substring where every character appears at most twice, or the smallest window containing all required characters. You could check every possible substring — O(n²). But there's a smarter way if you notice that windows have a property: once a window becomes "invalid" (too many of a character, say), making it *longer* can't fix that. You have to shrink it from the left.

Maintain a window with two pointers (left and right). Advance right to grow the window. When the window becomes invalid, advance left to shrink it — and keep advancing until it's valid again. Because both pointers only ever move forward, the total work is O(n) — each pointer crosses each position at most once.

**The requirement.** The validity property must be monotone: once the window is invalid, adding more elements to the right can't make it valid again without first removing from the left.

**Counterexample.** "Subarray sum equals K" with possibly negative values is *not* monotone — adding a negative number can fix a too-large sum. Sliding window fails. Use prefix sums + hash instead (covered later).

**Self-contained example.** `s = "abcbc"`, find longest substring with no repeats.

- Window starts empty. Right grows: "a", "ab", "abc" — all valid.
- Right adds another "b": "abcb" — invalid (two b's). Shrink from left: "bcb" — still invalid. Shrink again: "cb" — valid.
- Right grows: "cbc" — invalid. Shrink: "bc" — valid.
- End. Longest valid window: "abc" (length 3).

**Where this goes deeper →** [`01_arrays_strings/notes/03_sliding_window.md`](../01_arrays_strings/notes/03_sliding_window.md)

### 3. Fast/slow pointers (Floyd's)

You want to detect whether a linked list has a cycle — a loop where following next pointers eventually brings you back to a node you've already seen. The obvious approach: keep a set of every node you've visited, check if the new node is already in the set. That works but uses O(n) extra memory. Can you do it with O(1) space?

Move two pointers through the list at different speeds: one moves one step at a time (slow), one moves two steps at a time (fast). If there's no cycle, fast will reach the end. If there's a cycle, fast will eventually lap slow — they'll land on the same node.

**Why it works.** Think of two runners on a circular track. The faster runner will always lap the slower one — it's unavoidable. The gap between them decreases by 1 each step (fast gains 2, slow gains 1, net gap closes by 1). So they meet within at most C steps once both are inside the cycle, where C is the cycle length.

**The requirement.** A linked structure where pointers can advance at different speeds without falling off the end (or the algorithm needs to detect the end as a "no cycle" outcome).

**The cost.** O(n) — both pointers walk at most n nodes before either reaching the end or meeting.

**Self-contained example.** `1 → 2 → 3 → 4 → 2 (back to 2)`. Start: slow=1, fast=1. Step 1: slow=2, fast=3. Step 2: slow=3, fast=2 (in cycle). Step 3: slow=4, fast=4. They met at 4 — cycle confirmed.

**Where this goes deeper →** [`03_linked_lists/notes/03_fast_slow.md`](../03_linked_lists/notes/03_fast_slow.md)

### 4. Prefix sums / difference arrays

You have an array of numbers and need to answer hundreds of "what's the sum between index 3 and index 7?" queries. Computing each one fresh takes O(n) per query. If you have 10,000 queries on an array of 10,000 elements, that's 100 million operations. There's a one-time O(n) setup that makes every query O(1) forever.

Before answering any queries, build a prefix-sum array: `P[i]` = sum of all elements from index 0 to i-1. Then `sum(a[l..r]) = P[r+1] - P[l]`. That subtraction is why it's O(1) — no loop, just two array lookups and a subtract.

**Why it works.** It's algebra: `P[r+1] = a[0]+...+a[r]` and `P[l] = a[0]+...+a[l-1]`. Subtracting cancels the shared prefix, leaving exactly `a[l]+...+a[r]`.

**The killer use.** Subarray sum equals K with possibly-negative numbers. For each prefix sum `P[r+1]`, ask "have I seen `P[r+1] - k` before?" If yes, there's a subarray ending at `r` with sum `k`. A hash map of prefix-sums-to-counts gives O(n). This works precisely because prefix sums don't require monotonicity — sliding window can't handle this.

**Self-contained example.** `[3, 1, 4, 1, 5]`. P = [0, 3, 4, 8, 9, 14]. Sum from index 1 to 3 = P[4] - P[1] = 9 - 3 = 6. Verify: 1+4+1 = 6. ✓

**Where this goes deeper →** [`01_arrays_strings/notes/04_prefix_sums.md`](../01_arrays_strings/notes/04_prefix_sums.md)

### 5. Hash map / set

You're looking for two numbers in an array that add up to a target. Brute force: for each number, scan all others. O(n²). But the question you're asking for each number x is just "have I seen (target - x) before?" That's a lookup, not a scan — and lookups can be made O(1).

A hash map stores key-value pairs in numbered slots. To store a value, it runs the key through a function that produces a slot number — that's the hash. To look something up, it runs the same function and goes straight to that slot. No scanning.

**Why it's O(1).** You jump directly to the right slot instead of checking every entry. The hash function tells you exactly where to look.

**The catch.** Hash functions can send two different keys to the same slot (a collision). Good hash maps handle this, but in the worst case — if an adversary crafts inputs that all hash to the same slot — every operation degrades to O(n). In practice, with random inputs or randomized hash functions, this doesn't happen.

**Pitfall.** Hash maps don't preserve insertion order in older language versions. Modern Python (3.7+) and JavaScript Map do; older versions and many other languages don't. Custom keys need a hash function. Mutating a key after insertion breaks lookups.

**Self-contained example.** `[2, 7, 11, 15]`, target = 9. See 2: not in map; store {2: 0}. See 7: check if (9-7)=2 is in map — yes, at index 0. Return [0, 1].

**Where this goes deeper →** [`02_hashing/notes/01_how_hashing_works.md`](../02_hashing/notes/01_how_hashing_works.md)

### 6. Binary search

You want to find a number in a sorted list of a million entries. Scanning from the start takes up to a million steps. But sorted order gives you a shortcut: check the middle element. If it's too big, the answer is in the left half. If it's too small, the answer is in the right half. Half the candidates eliminated in one comparison.

Keep track of a range `[lo, hi]` where the answer must be. Each step: check the middle. Based on the result, set lo or hi to the middle and repeat.

**Why log n.** Each step cuts the range in half. A million elements → 500k → 250k → ... → 1. That's 20 halvings. log₂(1,000,000) ≈ 20. For a billion elements: 30 steps.

**The requirement.** The input must be sorted, or the property you're checking must be monotone — true on one side of some boundary, false on the other, with no alternating.

**Generalization: binary search on the answer.** When the answer space (not the input) admits a monotone feasibility check, you can binary-search the answer itself. Example: "What's the minimum capacity to ship in D days?" The answer is between max(weights) and sum(weights); feasibility is monotone in capacity (a larger ship works if a smaller one does). Binary search over capacity.

**Self-contained example.** `[-3, 1, 4, 6, 9, 12]`, find 6. lo=0, hi=5, mid=2 → a[2]=4 < 6, set lo=3. lo=3, hi=5, mid=4 → a[4]=9 > 6, set hi=3. lo=3, hi=3, mid=3 → a[3]=6. Found in 3 steps.

**Where this goes deeper →** binary search note (covered in heap context within module 06; standalone note pending).

### 7. Recursion and backtracking

You need to find all possible subsets of a set, or all permutations, or all ways to place 8 queens on a chess board so none attacks another. These problems have exponential numbers of candidates. There's no clever O(n) trick — you genuinely have to explore many possibilities. The question is how to do it without exploring the same dead ends repeatedly.

Build the solution one choice at a time. At each step, try every valid option. After trying one, undo it and try the next. This creates a tree of choices: branches are the options at each step, leaves are complete solutions (or dead ends). Crucially: if you can detect a dead end early (this partial choice can never lead to a valid solution), prune the entire branch — don't explore it.

**The undo step.** This is why it's called "back"-tracking. You go forward making choices, hit a dead end, then go back and undo the last choice to try a different one. The code pattern is: choose → recurse → unchoose.

**Cost.** Worst case is the full exponential (2^n for subsets, n! for permutations). What pruning does is cut branches early — in practice it can be 1000× faster, but the worst case is still exponential.

**Pruning is everything.** N-Queens with row/diagonal pruning solves n=20 in milliseconds; without pruning, n=12 already times out.

**Skeleton.**
```
def backtrack(state):
    if is_complete(state):
        record(state); return
    for choice in choices(state):
        if is_valid(state, choice):    # the prune
            apply(state, choice)
            backtrack(state)
            undo(state, choice)        # the "back"
```

**Self-contained example.** Subsets of [1, 2, 3]. At each position, choose to include or exclude. The tree: include 1 → include 2 → include 3: [1,2,3]. Back → exclude 3: [1,2]. Back → exclude 2 → include 3: [1,3] → exclude 3: [1]. Back to root → exclude 1 → ... continuing similarly. 2^3 = 8 subsets total.

**Where this goes deeper →** [`09_greedy_backtracking/notes/02_backtracking.md`](../09_greedy_backtracking/notes/02_backtracking.md)

### 8. BFS

You have a grid of rooms connected by doors, and you want to know the minimum number of doors you'd have to walk through to get from room A to room Z. Or: the minimum number of word changes to get from "hit" to "cog" by changing one letter at a time. These are shortest-path problems on graphs where every edge counts equally.

Explore outward from the start, one "layer" at a time. First, all nodes 1 step away. Then, all nodes 2 steps away. And so on. The first time you reach the destination, you've found the shortest path — because you've been expanding by distance, so anything reached later is farther.

**Why first-reach is shortest.** When you first encounter a node, you've arrived via the most direct route. Any other path to that node would have to go through nodes the queue would process later — but since BFS explores by distance, a later arrival means a longer path.

**Cost.** O(V + E) — every vertex enters the queue once, every edge is examined once.

**Key rule.** Mark a node as visited when you add it to the queue, not when you process it. If you wait, the same node gets added multiple times — once for each neighbor that discovers it. That's still correct but wastes memory and time.

**Self-contained example.** Grid `[[S, _, _], [_, #, _], [_, _, E]]` (# is a wall). Layer 0: S. Layer 1: cells one step from S (the right and below cells). Layer 2: cells two steps. First time E shows up in a layer is its shortest distance.

**Where this goes deeper →** [`07_graphs/notes/02_bfs_dfs.md`](../07_graphs/notes/02_bfs_dfs.md)

### 9. DFS

You want to know if there's any path between two nodes in a graph, or you want to explore every possible state in a game, or you want to detect cycles. You don't need the shortest path — just whether one exists, or to enumerate all reachable states.

Start at a node. Pick any unvisited neighbor and go there. From that neighbor, pick any unvisited neighbor and go there. Keep going until you hit a dead end. Then go back to the previous node and try a different neighbor.

**BFS vs DFS.** BFS finds shortest paths but uses O(width) memory. DFS finds any path and uses O(depth) memory. For "does a path exist?" or "explore all possibilities," DFS is fine and usually simpler to implement recursively.

**Cost.** O(V + E).

**Pitfall.** Recursive DFS uses the call stack — one frame per node on the current path. Python's default limit is 1000 frames; deep trees of a million nodes will crash. For deep graphs, switch to an explicit stack.

**Self-contained example.** Graph `A - B - C, A - D, C - E`. DFS from A: visit A, visit B, visit C, visit E (dead end), back to C (done), back to B (done), back to A, visit D (dead end), done. All 5 nodes visited.

**Where this goes deeper →** [`07_graphs/notes/02_bfs_dfs.md`](../07_graphs/notes/02_bfs_dfs.md)

### 10. Topological sort

You have a list of tasks where some tasks must be completed before others — "install database before starting the server," "compile the library before linking the application." You want to find an ordering that respects all dependencies.

A task with no unmet dependencies can be done immediately. Do it. Remove it from the graph. Now some other tasks have one fewer dependency — maybe they're now ready too. Repeat.

**Why it works.** In any collection of tasks with dependencies but no circular dependency, there's always at least one task with no prerequisites. If there weren't, every task would depend on something, which means following the dependency chain forever would loop — a circular dependency. So as long as there are no cycles, you can always find a next task.

**Cycle detection is free.** If you reach a point where no task is ready but tasks remain, there's a cycle. Some tasks are waiting on each other in a loop and can never start.

**Cost.** O(V + E) — each task is processed once; each dependency edge is examined once.

**Self-contained example.** Tasks A→C, B→C, C→D (arrow means "must come before"). Tasks with no prerequisites: A and B. Do A: now C still needs B, not ready. Do B: now C is ready. Do C: D is ready. Do D. Order: A, B, C, D (or B, A, C, D — both valid).

**Where this goes deeper →** [`07_graphs/notes/03_topo_sort.md`](../07_graphs/notes/03_topo_sort.md)

### 11. Heap / priority queue

You're processing a stream of numbers and always need quick access to the smallest one. You could keep the stream sorted — but sorting after every insertion is O(n log n) per insertion. You could scan for the minimum every time — O(n) per query. A heap gives you the minimum in O(1) and insertion in O(log n). It doesn't keep everything sorted — just enough to always know the minimum.

A heap is a binary tree with one rule: every parent is smaller than both its children (for a min-heap). The root is always the minimum. Insert by adding to the bottom and bubbling up. Remove the minimum by replacing the root with the last element and bubbling down.

**Why log n.** A binary tree with n nodes has height log₂(n). Bubble-up and bubble-down travel at most from leaf to root (or root to leaf) — at most log n steps.

**The top-K trick.** To find the K largest elements without keeping all n, maintain a min-heap of size K. For each new element: add it, then remove the minimum if size exceeds K. The heap always holds the K largest seen so far. O(n log K) total — much better than sorting all n when K is small.

**Self-contained example.** Insert 5, 3, 8, 1 into a min-heap. After 5: [5]. After 3: [3, 5] (3 bubbled to root). After 8: [3, 5, 8]. After 1: [1, 3, 8, 5] (1 bubbled to root past 3). Min is at index 0 (which is 1). Extract-min: take 1, replace root with last element (5), bubble down: [3, 5, 8].

**Where this goes deeper →** [`06_heaps/notes/01_heap_internals.md`](../06_heaps/notes/01_heap_internals.md)

### 12. Dynamic programming

You want to find the minimum number of coins to make $11 using coins of $1, $5, and $6. You could try every combination — that's exponential. But notice: to solve "minimum coins for $11," you need "minimum coins for $10" (if you add a $1 coin), or "minimum coins for $6" (if you add a $5 coin), or "minimum coins for $5" (if you add a $6 coin). And those subproblems share smaller sub-subproblems. DP says: solve each subproblem once, store the answer, look it up whenever you need it again.

Write the natural recursion. Add a cache. That's memoization — the top-down form. Alternatively, figure out the order in which subproblems depend on each other and fill a table in that order. That's tabulation — the bottom-up form. Same answers, different directions.

**Why it works.** Two requirements. First, the optimal answer for a big problem is built from optimal answers for smaller problems (if the best way to make $11 uses some coins for the first $5, those coins must be the best way to make $5 — otherwise you'd swap in the better solution). Second, the smaller problems don't care how you reached them — the answer is the same regardless.

**When it fails.** Longest *simple* path in a graph (no repeated nodes). The optimal solution to a sub-path depends on which nodes you've already used elsewhere — so the sub-problem isn't independent. DP breaks.

**Cost.** O(states × transition_cost). With state of dimension d and value range r, total time is O(r^d × t).

**Two phrasings.** Memoization (top-down): write the natural recursion, add a cache. Easier to think through; uses recursion stack. Tabulation (bottom-up): identify the dependency order; fill a table iteratively. Faster constant factor. Same asymptotics. Pick whichever you can write correctly.

**Self-contained example.** Coin change for target = 6, coins = [1, 3, 4]. Build dp[0..6]: dp[0]=0 (base case, zero coins). dp[1]=1+dp[0]=1. dp[2]=1+dp[1]=2. dp[3]=min(1+dp[2], 1+dp[0])=1. dp[4]=min(1+dp[3], 1+dp[0])=1. dp[5]=min(1+dp[4], 1+dp[2], 1+dp[1])=2. dp[6]=min(1+dp[5], 1+dp[3], 1+dp[2])=2. Answer: 2 coins ($3+$3).

**Where this goes deeper →** [`08_dynamic_programming/notes/01_what_is_dp.md`](../08_dynamic_programming/notes/01_what_is_dp.md)

### 13. Greedy

Greedy algorithms make the locally best choice at every step — take the largest coin first, pick the shortest meeting first, choose the cheapest edge. Sometimes this produces the globally best result. Sometimes it doesn't. The trick is knowing which situation you're in.

At each step, make the choice that looks best right now. Don't second-guess it. Move on.

**Famous failure: 0/1 knapsack.** Items have weights and values; you have a maximum total weight. Greedy by value-per-weight ratio: take the highest-ratio item first. But once you can't take a fraction, the discrete choice can leave capacity unfilled in ways the ratio doesn't see. Concrete: capacity 6, items [(weight=4, value=5), (weight=3, value=4), (weight=3, value=4)]. Greedy takes (4,5) first (ratio 1.25): leftover capacity 2, no other item fits. Total value: 5. Optimal: skip the high-ratio item, take both (3,4) items: value 8. Greedy loses by 60%.

**When it works.** Activity selection — given meetings with start and end times, pick the maximum number of non-overlapping meetings. Greedy: always pick the meeting that ends earliest. Why? Any meeting that ends earlier leaves more room for future meetings. If an optimal solution had picked a different meeting X instead of the earliest-ending E, you can swap E in for X — E ends no later than X, so it doesn't conflict with anything X doesn't already conflict with. The count stays the same or improves.

That swap argument is the test: can you swap the greedy choice into any non-greedy optimal solution without making things worse? If yes, greedy is safe. If you can find any swap that hurts, greedy is wrong.

**Cost.** Usually O(n log n) (sort + linear scan) or O(n).

**Famous wins.** Activity selection (sort by end time), Huffman coding, Dijkstra, Kruskal/Prim minimum spanning tree, fractional knapsack, gas-station.

**Famous failures.** 0/1 knapsack, longest path in DAG, coin change with arbitrary denominations.

**Rule.** If you suspect greedy, sketch the swap argument before coding. If you can't sketch it in 30 seconds, distrust it and try DP.

**Where this goes deeper →** [`09_greedy_backtracking/notes/01_greedy.md`](../09_greedy_backtracking/notes/01_greedy.md)

### 14. Bit manipulation

Most algorithms treat integers as plain numbers. Bit manipulation treats them as arrays of 0s and 1s — 32 or 64 bits packed into a single integer. Bitwise operations act on all bits at once in a single CPU instruction. That's why they're useful: a task that would take a loop of 64 iterations becomes one operation.

**Killer tricks** (each fully derived in [`10_advanced/notes/03_bit_manipulation.md`](../10_advanced/notes/03_bit_manipulation.md)):

**XOR cancellation.** XOR of two identical bits is 0. XOR of two different bits is 1. Consequence: `x XOR x = 0`. If you XOR every number in an array where one element is unique and all others appear twice, every paired number cancels out, leaving only the unique element. O(n) time, O(1) space — no hash map needed.

**`x & (x − 1)`.** Subtracting 1 from x flips the lowest set bit to 0 and turns all lower bits into 1s. ANDing with x clears that bit and the lower ones. So `x & (x - 1)` removes the lowest set bit. Count set bits by doing this until x = 0.

**`x & -x`.** In two's complement, -x flips all bits and adds 1. That "adds 1" cascades through trailing zeros and stops at the first 1 bit. ANDing with x isolates just that bit.

**Bitmask DP.** For problems with at most 20 items, represent "which subset have I visited" as a bitmask — a single integer where bit i = 1 means item i is in the subset. 2^20 ≈ 1 million states, manageable.

**Self-contained example.** Array `[4, 1, 2, 1, 2]`, find the unique number. XOR all: 4 ⊕ 1 ⊕ 2 ⊕ 1 ⊕ 2 = 4 ⊕ (1 ⊕ 1) ⊕ (2 ⊕ 2) = 4 ⊕ 0 ⊕ 0 = 4.

**Where this goes deeper →** [`10_advanced/notes/03_bit_manipulation.md`](../10_advanced/notes/03_bit_manipulation.md)

## Recognition triggers — phrasing → pattern

| Phrase or constraint | First instinct |
|---|---|
| "all pairs / two numbers that..." | hash map or two pointers |
| "longest / shortest substring or subarray with property" | sliding window (if monotone) or prefix sums (otherwise) |
| "sorted array" | binary search or two pointers |
| "kth smallest / k most frequent" | heap of size k or quickselect |
| "all permutations / combinations / subsets" | backtracking |
| "minimum / maximum cost path / value" | DP or Dijkstra |
| "is it possible to..." | DFS/BFS or DP |
| "in-order / level-order" | tree traversal |
| "next greater / smaller" | monotonic stack |
| "shortest path in unweighted graph" | BFS |
| "topological order / dependencies" | topological sort |
| "groups / connected components" | Union-Find or DFS |
| "running median / streaming top-K" | heap (one or two) |
| "matching parentheses / nested structure" | stack |
| "rate limit / window of time" | sliding window |

## Canonical examples and counterexamples

**Pattern recognition is the hard part.** Once you've matched the pattern, the algorithm follows. Senior engineers spend most of their time on the *match* step and the rest on the *implement* step. Juniors invert that ratio.

**Forcing a pattern that doesn't fit.** "Subarray sum = K with negatives" looks like a sliding-window problem (it's a contiguous-subarray problem on an array). But the monotonicity requirement fails — adding a negative number can fix a too-large sum, so growing the window can make an invalid window valid again. Sliding window is wrong here. Reach for prefix sums + hash. Trying to force the wrong pattern wastes 30 minutes; correctly diagnosing the constraint that disqualifies it takes 30 seconds.

**Greedy looks tempting, isn't.** 0/1 knapsack with weight constraint. "Take the highest value-to-weight ratio item first" looks greedy and reasonable. But once you can't take a fraction, the discrete choice can leave capacity unfilled in ways the ratio doesn't see. Use DP.

## Cross-references

Each pattern has a deep-dive note:

- 1, 2, 4 — [`01_arrays_strings/notes/`](../01_arrays_strings/notes/)
- 3 — [`03_linked_lists/notes/03_fast_slow.md`](../03_linked_lists/notes/03_fast_slow.md)
- 5 — [`02_hashing/notes/`](../02_hashing/notes/)
- 6 — covered in module 06's heap context (binary search note pending)
- 7 — [`09_greedy_backtracking/notes/02_backtracking.md`](../09_greedy_backtracking/notes/02_backtracking.md)
- 8, 9, 10 — [`07_graphs/notes/`](../07_graphs/notes/)
- 11 — [`06_heaps/notes/`](../06_heaps/notes/)
- 12 — [`08_dynamic_programming/notes/`](../08_dynamic_programming/notes/)
- 13 — [`09_greedy_backtracking/notes/01_greedy.md`](../09_greedy_backtracking/notes/01_greedy.md)
- 14 — [`10_advanced/notes/03_bit_manipulation.md`](../10_advanced/notes/03_bit_manipulation.md)

Recognition cheat sheet by constraint and phrasing: [`04_recognition.md`](04_recognition.md).

## Recap

These 14 patterns cover the vast majority of interview problems you'll encounter. What you're building is a mental checklist: when you read a new problem, run through the list of situations above and find the one that fits. The rest is execution. Each pattern has a small argument — a swap, an invariant, a halving — that justifies why skipping parts of the search space is safe; those are the "why it works" paragraphs embedded in each section above. The deep dives in module-specific notes flesh out each pattern with more examples and edge cases.
