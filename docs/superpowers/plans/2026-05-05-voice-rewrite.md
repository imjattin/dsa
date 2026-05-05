# DSA Guide Voice Rewrite — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite all non-problem guide files (foundations, language guides, module notes, module READMEs) from academic reference style to conversational teaching style — plain English, self-contained examples, proofs embedded in prose, no forward references.

**Architecture:** 59 files rewritten in reading order — foundations first (read by every learner first), then language guides, then module notes 01–10, then module READMEs. Each file is an independent rewrite: read current content, apply voice guidelines, commit. No file depends on another's rewrite being done first, but processing in order avoids introducing forward references.

**Tech Stack:** Markdown files. No build step needed. Verify with `mkdocs serve` optionally after each task group. Commit after every file.

**Voice spec:** `docs/superpowers/specs/2026-05-05-patterns-rewrite-design.md`

**Voice rules (carry these into every task):**
1. Open every concept with the *situation* that makes it necessary — the problem you'd hit without it.
2. Use "you" throughout.
3. Explain the *why* before naming the technique.
4. Embed correctness reasoning in prose — not a separate Proof section.
5. Every example is self-contained: small concrete input, stepped through, no external references needed.
6. State costs with a one-line plain-English reason.
7. No forward references to unseen concepts. If a term from a later module appears, give a one-sentence plain-English definition inline.
8. Cross-references go at the END of a section, not mid-explanation.

**Verification checklist (run on every file before committing):**
- [ ] No "Structure exploited / Discard / Proof technique" labels
- [ ] No reference to a LeetCode problem or unseen module in the explanation body
- [ ] Every O(...) claim has a one-line reason
- [ ] Every example is fully self-contained (no "see X" needed to follow it)
- [ ] No forward reference without inline definition
- [ ] Reads like a person talking, not a paper

---

## Task 1: `00_foundations/01_how_to_think.md`

**File:** `00_foundations/01_how_to_think.md`

- [ ] Read the current file in full.

- [ ] **Rewrite the "What this file is" section.**
  Replace the abstract framing ("UMPIRE is borrowed from popular interview-prep books; the structure isn't an arbitrary mnemonic but a decomposition of the problem-solving search itself") with a plain-English setup: "Before you write a single line of code for a new problem, there's a sequence of questions you need to answer. Skip any one of them and you'll end up debugging the wrong thing for 20 minutes. This file is that sequence — six steps that take you from 'I just read a problem' to 'I have working code.'"

- [ ] **Rewrite the "First-principles intuition" section.**
  Replace "Take a black-box problem solver. What does it actually do?" with something grounded: "Think about the last time you got stuck on a problem. Chances are you jumped to code before you understood what the problem was actually asking (skipped U), or you picked a solution approach without checking if it was right for the constraints (skipped M), or you wrote code without a clear plan of what each line was supposed to do (skipped P). UMPIRE is just a name for not making those mistakes."

- [ ] **Rewrite the M (Match) step.**
  Current version says "run the constraints + the first phrase through your mental list of 14 patterns." A first-time reader has no such list. Replace with: "Pattern recognition is a skill you'll build as you go through this curriculum. For now, here are the rough questions to ask: Is the input sorted, or can I sort it? (→ two pointers or binary search) Is there a 'longest' or 'shortest' substring with some property? (→ sliding window) Do I need to find the k-th largest, or the top k? (→ heap) Does the problem have overlapping subproblems I'd recompute naively? (→ dynamic programming) Is the input a graph or a grid? (→ BFS or DFS) By the time you finish the curriculum, these questions will be automatic. For now, run through them one by one."

- [ ] **Keep the worked example (U/M/P/I/R/E on the prefix-sums problem) exactly as is.** It's self-contained and good.

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add 00_foundations/01_how_to_think.md
  git commit -m "rewrite: how_to_think — conversational voice, fix M step for first-time readers"
  ```

---

## Task 2: `00_foundations/02_complexity.md`

**File:** `00_foundations/02_complexity.md`

- [ ] Read the current file in full.

- [ ] **Rewrite the "What this file is" opener.**
  Drop "If you finish this file and your reaction is 'that's just Big-O' — re-read it." Replace with a plain-English setup: "Every algorithm comes with a price tag — how long it takes and how much memory it uses as the input grows. This file explains how to read and write those price tags accurately, and more importantly, how to *prove* them rather than guess. You'll leave with four techniques that cover every complexity claim in the rest of the curriculum."

- [ ] **Rewrite the "First-principles intuition" section.**
  The doubling table is good and stays. Add a one-sentence plain-English opener before it: "The simplest way to feel the difference between complexities: imagine doubling the size of your input. What happens to the runtime?"
  After the table, add: "Modern computers execute roughly 100 million simple operations per second. That's your budget. Multiply your algorithm's complexity at the input size and check if it fits in the time limit."

- [ ] **Rewrite Master derivation #1 opener (Aggregate amortized).**
  Before the current text, add: "Sometimes an operation is *usually* cheap but occasionally expensive. A dynamic array resizes rarely, but when it does, it copies everything. If you only measure the worst single operation, you get a misleading picture. The aggregate method says: add up all the work across n operations and divide — that's the real average cost."
  Keep the geometric series derivation. Remove the "Other consumers" paragraph that lists monotonic stacks and two-stack queues (forward references to unseen concepts).

- [ ] **Rewrite Master derivation #3 opener (Why log n).**
  Before the current argument, add: "Whenever you see log n in an algorithm's runtime, there's always a halving happening somewhere. Binary search halves the candidate range at each step. A balanced tree halves the remaining nodes. A heap sifts through half the remaining levels. Find the halving, and the log n falls out automatically."
  Keep the formal argument. Remove from the consumers list any reference to monotonic stacks or Floyd's cycle detection (forward references).

- [ ] **Rewrite Master derivation #4 opener (comparison-sort lower bound).**
  Before the decision-tree argument, add: "Sorting n items means deciding which of n! possible orderings is correct. Each comparison gives you one yes/no answer — one bit of information. How many yes/no questions do you need to pick one answer out of n! possibilities? At least log₂(n!). That's the floor no comparison sort can go below."

- [ ] **Rewrite Master derivation #5 opener (master theorem).**
  Before the three cases, add: "Divide-and-conquer algorithms split a problem into smaller copies of itself, solve each copy, and combine the results. The master theorem is a formula that tells you the total cost by answering one question: where does most of the work happen — at the top level, spread evenly across all levels, or at the bottom?"
  After the three cases, add plain-English translations:
  - Case 1: "The recursive calls dominate — most work happens deep in the recursion tree."
  - Case 2: "Every level of the recursion tree does roughly equal work — multiply level cost by depth."
  - Case 3: "The combine step dominates — most work happens at the top."

- [ ] **Remove the "Canonical examples and counterexamples" section's reference to "two-stack-queue trick"** — it hasn't been introduced. Replace that bullet with: "The sliding-window inner `while` loop looks nested but is O(n) total — you'll see this proved when you reach the sliding window notes."

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add 00_foundations/02_complexity.md
  git commit -m "rewrite: complexity — plain-English openers, remove forward refs to unseen concepts"
  ```

---

## Task 3: `00_foundations/03_patterns.md`

**File:** `00_foundations/03_patterns.md`

- [ ] Read the current file in full.

- [ ] **Rewrite the "What this file is" opener.**
  Replace with: "Most algorithmic problems belong to one of about 14 pattern families. Once you recognize which family a problem belongs to, the solution approach almost writes itself. This file introduces all 14 patterns — what situation each one solves, how it works, why it works, and what breaks if you misapply it."

- [ ] **Replace the schema labels for all 14 patterns.**
  Remove "Structure exploited," "Discard," "Proof technique" labels entirely. Each pattern gets this shape instead:
  1. A one-sentence description of the situation it solves.
  2. Plain-English explanation of what you actually do.
  3. Why it works — the key insight, stated in prose.
  4. The one requirement the input must satisfy.
  5. The cost with a one-line reason.
  6. A self-contained worked example (small array, stepped through).
  7. "Where this goes deeper →" link at the end.

- [ ] **Rewrite Pattern 1 (Two Pointers)** per the approved voice example in the spec.

- [ ] **Rewrite Pattern 2 (Sliding Window).**
  Opening: "You need the longest substring where every character appears at most twice, or the minimum window containing all required characters. You could check every possible substring — O(n²). But there's a smarter way if you notice that windows have a property: once a window becomes 'invalid' (too many of a character, say), making it *longer* can't fix that. You have to shrink it from the left."
  Core idea: "Maintain a window with two pointers (left and right). Advance right to grow the window. When the window becomes invalid, advance left to shrink it — and keep advancing until it's valid again. Because both pointers only ever move forward, the total work is O(n)."
  Requirement: "The validity property must be monotone: once the window is invalid, adding more elements to the right can't make it valid again without first removing from the left. This is what lets you avoid re-checking old positions."
  Example: `s = "abcbc"`, find longest with no repeats. Step through: window grows to "abc" (valid), tries to include second "b" (invalid), shrinks from left past "a" to "bc" (valid), grows to "bcb" (invalid), shrinks to "cb", grows to "cbc" (invalid), shrinks to "bc". Longest valid: "abc" or "cbc", length 3.

- [ ] **Rewrite Pattern 3 (Fast/Slow Pointers).**
  Opening: "You want to detect whether a linked list has a cycle — a loop where following next pointers eventually brings you back to a node you've already seen. The obvious approach: keep a set of every node you've visited, check if the new node is already in the set. That works but uses O(n) extra memory. Can you do it with O(1) space?"
  Core idea: "Move two pointers through the list at different speeds: one moves one step at a time (slow), one moves two steps at a time (fast). If there's no cycle, fast will reach the end. If there's a cycle, fast will eventually lap slow — they'll land on the same node."
  Why it works: "Think of two runners on a circular track. The faster runner will always lap the slower one — it's unavoidable. The gap between them decreases by 1 each step (fast gains 2, slow gains 1, net gap closes by 1). So they meet within at most C steps, where C is the cycle length."
  Example: `1 → 2 → 3 → 4 → 2` (cycle at node 2). Show slow/fast pointer positions at each step until meeting.

- [ ] **Rewrite Pattern 4 (Prefix Sums).**
  Opening: "You have an array of numbers and need to answer hundreds of 'what's the sum between index 3 and index 7?' queries. Computing each one fresh takes O(n) per query. If you have 10,000 queries on an array of 10,000 elements, that's 100 million operations. There's a one-time O(n) setup that makes every query O(1) forever."
  Core idea: "Before answering any queries, build a prefix-sum array: `P[i]` = sum of all elements from index 0 to i-1. Then `sum(a[l..r]) = P[r+1] - P[l]`. That subtraction is why it's O(1) — no loop, just two array lookups and a subtract."
  Why it works: "It's algebra: `P[r+1] = a[0]+...+a[r]` and `P[l] = a[0]+...+a[l-1]`. Subtracting cancels the shared prefix, leaving exactly `a[l]+...+a[r]`."
  Example: `[3, 1, 4, 1, 5]`. P = [0, 3, 4, 8, 9, 14]. Sum from index 1 to 3 = P[4] - P[1] = 9 - 3 = 6. Verify: 1+4+1 = 6. ✓

- [ ] **Rewrite Pattern 5 (Hash Map/Set).**
  Opening: "You're looking for two numbers in an array that add up to a target. Brute force: for each number, scan all others. O(n²). But the question you're asking for each number x is just 'have I seen (target - x) before?' That's a lookup, not a scan — and lookups can be made O(1)."
  Core idea: "A hash map stores key-value pairs in numbered slots. To store a value, it runs the key through a function that produces a slot number — that's the hash. To look something up, it runs the same function and goes straight to that slot. No scanning."
  Why it's O(1): "Because you jump directly to the right slot instead of checking every entry. The hash function tells you exactly where to look."
  The catch: "Hash functions can send two different keys to the same slot (a collision). Good hash maps handle this, but in the worst case — if an adversary crafts inputs that all hash to the same slot — every operation degrades to O(n). In practice, with random inputs or randomized hash functions, this doesn't happen."
  Example: `[2, 7, 11, 15]`, target 9. Build map as you go: see 2, store {2: index 0}. See 7, check if (9-7)=2 is in map — yes. Return indices [0, 1].

- [ ] **Rewrite Pattern 6 (Binary Search).**
  Opening: "You want to find a number in a sorted list of a million entries. Scanning from the start takes up to a million steps. But sorted order gives you a shortcut: check the middle element. If it's too big, the answer is in the left half. If it's too small, the answer is in the right half. Half the candidates eliminated in one comparison."
  Core idea: "Keep track of a range [lo, hi] where the answer must be. Each step: check the middle. Based on the result, the answer is in one half — set lo or hi to the middle and repeat."
  Why log n: "Each step cuts the range in half. A million elements → 500k → 250k → ... → 1. That's 20 halvings. log₂(1,000,000) ≈ 20. For a billion elements: 30 steps."
  Requirement: "The input must be sorted (or the predicate you're searching on must be monotone — true on one side, false on the other, with no alternating)."
  Example: `[-3, 1, 4, 6, 9, 12]`, find 6. lo=0, hi=5, mid=2 → a[2]=4 < 6, set lo=3. lo=3, hi=5, mid=4 → a[4]=9 > 6, set hi=3. lo=3, hi=3, mid=3 → a[3]=6. Found. 3 steps, 6 elements.

- [ ] **Rewrite Pattern 7 (Backtracking).**
  Opening: "You need to find all possible subsets of a set, or all permutations, or all ways to place 8 queens on a chess board so none attacks another. These problems have exponential numbers of candidates. There's no clever O(n) trick — you genuinely have to explore many possibilities. The question is how to do it without exploring the same dead ends repeatedly."
  Core idea: "Build the solution one choice at a time. At each step, try every valid option. After trying one, undo it and try the next. This creates a tree of choices: branches are the options at each step, leaves are complete solutions (or dead ends). Crucially: if you can detect a dead end early (this partial choice can never lead to a valid solution), prune the entire branch — don't explore it."
  The undo step: "This is why it's called 'back'-tracking. You go forward making choices, hit a dead end, then go *back* and undo the last choice to try a different one. The code pattern is: choose → recurse → unchoose."
  Cost: "Worst case is the full exponential (2^n for subsets, n! for permutations). What pruning does is cut branches early — in practice it can be 1000× faster, but the worst case is still exponential."
  Example: Subsets of [1, 2, 3]. At each position, choose to include or exclude. Show the tree: include 1 → include 2 → include 3: [1,2,3]. Back → exclude 3: [1,2]. Back → exclude 2 → include 3: [1,3]. Etc. 8 subsets total (2^3).

- [ ] **Rewrite Pattern 8 (BFS).**
  Opening: "You have a grid of rooms connected by doors, and you want to know the minimum number of doors you'd have to walk through to get from room A to room Z. Or: the minimum number of word changes to get from 'hit' to 'cog' by changing one letter at a time. These are shortest-path problems on graphs."
  Core idea: "Explore outward from the start, one 'layer' at a time. First, all nodes 1 step away. Then, all nodes 2 steps away. And so on. The first time you reach the destination, you've found the shortest path — because you've been expanding by distance, so anything reached later is farther."
  Why first-reach is shortest: "When you first encounter a node, you've arrived via the most direct route. Any other path to that node would have passed through the queue earlier or later — but since BFS explores by distance, a later arrival is a longer path."
  Key rule: "Mark a node as visited *when you add it to the queue*, not when you process it. If you wait, the same node gets added multiple times — once for each neighbor that discovers it. That's still correct but wastes memory and time."
  Example: Grid `[[S,_,_],[_,#,_],[_,_,E]]` (# is wall). Show BFS layers: layer 0 = S, layer 1 = S's neighbors, layer 2 = their unvisited neighbors. First time E appears in a layer is the shortest distance.

- [ ] **Rewrite Pattern 9 (DFS).**
  Opening: "You want to know if there's any path between two nodes in a graph, or you want to explore every possible state in a game, or you want to detect cycles. You don't need the *shortest* path — just whether one exists. DFS explores as far as possible along one branch before backtracking."
  Core idea: "Start at a node. Pick any unvisited neighbor and go there. From that neighbor, pick any unvisited neighbor and go there. Keep going until you hit a dead end (no unvisited neighbors). Then go back to the previous node and try a different neighbor."
  BFS vs DFS: "BFS finds shortest paths. DFS finds *any* path, and is usually simpler to implement recursively. For 'does a path exist?' or 'explore all possibilities,' DFS is fine. For 'what's the shortest path?', use BFS."
  Stack overflow warning: "Recursive DFS uses the call stack — one frame per node on the current path. Python's default limit is 1000 frames. For large graphs (100k+ nodes), switch to an explicit stack."
  Example: Graph `A-B-C, A-D, C-E`. DFS from A: visit A, visit B, visit C, visit E (dead end), back to C (done), back to B (done), back to A, visit D (dead end), done. All nodes visited.

- [ ] **Rewrite Pattern 10 (Topological Sort).**
  Opening: "You have a list of tasks where some tasks must be completed before others — 'install database before starting the server,' 'compile the library before linking the application.' You want to find an ordering that respects all dependencies. This is topological sort."
  Core idea: "A task with no unmet dependencies can be done immediately. Do it. Remove it from the graph. Now some other tasks have one fewer dependency — maybe they're now ready too. Repeat."
  Why it works: "In any collection of tasks with dependencies but no circular dependency, there's always at least one task with no prerequisites. If there weren't, every task would depend on something, which means following the dependency chain would loop forever — a circular dependency. So as long as there are no cycles, we can always find a next task to do."
  Cycle detection: "If you reach a point where no task is ready but tasks remain, there's a cycle. Some tasks are waiting on each other in a loop and can never start."
  Example: Tasks: A→C, B→C, C→D. Queue tasks with no prerequisites: A and B. Do A: now check A's dependents (C needs B too, not ready). Do B: now C has all prerequisites, add to queue. Do C: D is ready. Do D. Order: A, B, C, D (or B, A, C, D — both valid).

- [ ] **Rewrite Pattern 11 (Heap).**
  Opening: "You're processing a stream of numbers and always need quick access to the smallest one. You could keep the stream sorted — but sorting after every insertion is O(n log n) per insertion. You could scan for the minimum every time — O(n) per query. A heap gives you the minimum in O(1) and insertion in O(log n). It doesn't keep everything sorted — just enough to always know the minimum."
  Core idea: "A heap is a binary tree with one rule: every parent is smaller than both its children (for a min-heap). The root is always the minimum. Insert by adding to the bottom and bubbling up. Remove the minimum by replacing the root with the last element and bubbling down. Both operations take at most log n steps because the tree's height is log n."
  Why log n: "The tree has n nodes. A binary tree with n nodes has height log₂(n). Bubble-up and bubble-down travel at most from leaf to root (or root to leaf) — at most log n steps."
  The top-K trick: "To find the K largest elements in a stream without keeping all n elements, maintain a min-heap of size K. For each new element: add it, then remove the minimum if size exceeds K. The heap always holds the K largest seen so far. O(n log K) total — much better than sorting all n."
  Example: Insert 5, 3, 8, 1 into a min-heap. After each insert show the array representation and confirm the min is always at index 0. Extract-min: take index 0, replace with last element, bubble down.

- [ ] **Rewrite Pattern 12 (Dynamic Programming).**
  Opening: "You want to find the minimum number of coins to make $11 using coins of $1, $5, and $6. You could try every combination — that's exponential. But notice: to solve 'minimum coins for $11,' you need 'minimum coins for $10' (if you add a $1 coin), or 'minimum coins for $6' (if you add a $5 coin), or 'minimum coins for $5' (if you add a $6 coin). And those subproblems share smaller sub-subproblems. DP says: solve each subproblem once, store the answer, look it up whenever you need it again."
  Core idea: "Write the natural recursion. Add a cache. That's memoization — the top-down form of DP. Alternatively, figure out the order in which subproblems depend on each other, fill a table in that order. That's tabulation — the bottom-up form. Same answers, different directions."
  Why it works: "Two requirements. First, the optimal answer for a big problem is built from optimal answers for smaller problems (if the best way to make $11 uses coins totaling $5, those coins must be the *best* way to make $5 — otherwise you'd swap in the better solution). Second, the smaller problems don't care how you reached them — the answer is the same regardless."
  When it fails: "Longest *simple* path in a graph. The optimal solution to the sub-path depends on which nodes you've already used — so the sub-problem isn't independent. DP breaks."
  Example: Coin change for target = 6, coins = [1, 3, 4]. Build table: dp[0]=0 (base case), dp[1]=1 (one $1), dp[2]=2 (two $1), dp[3]=1 (one $3), dp[4]=1 (one $4), dp[5]=2 ($1+$4 or $3+$1+$1), dp[6]=2 ($3+$3). Answer: 2 coins.

- [ ] **Rewrite Pattern 13 (Greedy).**
  Opening: "Greedy algorithms make the locally best choice at every step — take the largest coin first, pick the shortest meeting first, choose the cheapest edge. Sometimes this produces the globally best result. Sometimes it doesn't. The trick is knowing which situation you're in."
  Core idea: "At each step, make the choice that looks best right now. Don't second-guess it. Move on."
  When it works (and why): "Greedy works when the locally best choice is *always* part of some globally best solution. The way to verify this: suppose you had an optimal solution that made a different choice at step k. Can you swap in the greedy choice without making things worse? If yes, the greedy choice is safe. If there's any swap that makes things worse, greedy is wrong."
  Classic failure: "0/1 Knapsack. Items with weights and values, maximum weight capacity. Greedy by value-per-weight ratio: take the best-ratio item first. Example: capacity 5, items [(weight=4, value=5), (weight=3, value=4), (weight=3, value=4)]. Greedy takes item 1 (ratio 1.25), weight used = 4, can't fit either remaining item. Value = 5. But taking items 2 and 3: weight = 6 — too heavy. Actually let me use a better example: capacity 5, items [(4,5), (3,3), (3,3)]. Greedy takes (4,5): value 5, leftover capacity 1, nothing fits. Optimal: take (3,3) + (3,3)? Weight 6 > 5, can't. Ok: capacity 6, items [(4,5), (3,4), (3,4)]. Greedy takes (4,5): value 5, leftover 2, nothing fits. Optimal: (3,4)+(3,4) = value 8. Greedy gets 5 vs optimal 8."
  Example that works: Activity selection — given meetings with start and end times, pick the maximum number of non-overlapping meetings. Greedy: always pick the meeting that ends earliest. Why? Any meeting that ends earlier leaves more room for future meetings. Formally: if an optimal solution picks meeting X instead of the earliest-ending meeting E, you can swap E in for X (E ends earlier, so it doesn't interfere with anything X doesn't also interfere with) and the count stays the same or improves.

- [ ] **Rewrite Pattern 14 (Bit Manipulation).**
  Opening: "Most algorithms treat integers as plain numbers. Bit manipulation treats them as arrays of 0s and 1s — 32 or 64 bits packed into a single integer. Bitwise operations act on all 64 bits at once in a single CPU instruction. That's why they're useful: a task that would take a loop of 64 iterations becomes one operation."
  Core tricks (one paragraph each, plain English):
  - XOR: "XOR of two identical bits is 0. XOR of two different bits is 1. Consequence: if you XOR a number with itself, you get 0. If you XOR every number in an array that has one unique element and all others appear twice, every paired number cancels out (x XOR x = 0), leaving only the unique element."
  - `x & (x-1)`: "Subtracting 1 from x flips the lowest set bit to 0 and all lower bits to 1. ANDing with x clears that bit and the lower ones. So `x & (x-1)` removes the lowest set bit. Count set bits by doing this until x = 0."
  - `x & -x`: "In two's complement, -x flips all bits and adds 1. That 'adds 1' cascades through the trailing zeros and stops at the first 1 bit. ANDing with x isolates just that bit."
  - Bitmask DP: "For problems with at most 20 items, represent 'which subset have I visited' as a bitmask — a single integer where bit i = 1 means item i is in the subset. 2^20 ≈ 1 million states, manageable."
  Example: Array [4, 1, 2, 1, 2], find the unique number. XOR all: 4⊕1⊕2⊕1⊕2 = 4⊕(1⊕1)⊕(2⊕2) = 4⊕0⊕0 = 4.

- [ ] **Keep the "Recognition triggers" table exactly as is.** It's already a clean reference.

- [ ] **Rewrite the "Recap."** Drop "These aren't recipes — they're taxonomies." Replace with: "These 14 patterns cover the vast majority of interview problems you'll encounter. What you're building is a mental checklist: when you read a new problem, run through the list of situations above and find the one that fits. The rest is execution."

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add 00_foundations/03_patterns.md
  git commit -m "rewrite: patterns — replace schema labels with conversational prose, self-contained examples for all 14"
  ```

---

## Task 4: `00_foundations/04_recognition.md`

**File:** `00_foundations/04_recognition.md`

- [ ] Read the current file in full.

- [ ] **Rewrite the opener.**
  Replace current opener with: "This file is a lookup table, not a lesson. When you're mid-problem and stuck on which approach to use, this is the file to open. Skim the left column for your constraint or the phrase in the problem, and read across."
  
- [ ] **Update the "phrasing → pattern" table.**
  The table is good but some pattern names in the rightmost column are jargon to first-time readers. Add a plain-English one-liner in parentheses next to each where the name alone doesn't tell you what it is:
  - "monotonic stack" → "monotonic stack (a stack that stays sorted — each push removes anything that would break the order)"
  - "Dijkstra" → "Dijkstra's algorithm (BFS with a priority queue, for weighted shortest paths)"
  - "topological sort" → "topological sort (ordering tasks so every dependency comes before the thing that needs it)"
  - "Union-Find" → "Union-Find (data structure for tracking which items belong to the same group)"

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add 00_foundations/04_recognition.md
  git commit -m "rewrite: recognition — plain opener, inline definitions for jargon pattern names"
  ```

---

## Task 5: `00_foundations/05_real_world.md`

**File:** `00_foundations/05_real_world.md`

- [ ] Read the current file in full.

- [ ] Apply general voice guidelines: conversational tone, plain English, "you" throughout. Each real-world example should connect the data structure to something a developer has actually used (not an abstract "this is used in production systems"). Aim for: "Redis's sorted sets are heaps under the hood — that's why `ZRANGEBYSCORE` is O(log n + k), not O(n)."

- [ ] Ensure no forward references to concepts not introduced in the foundations files.

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add 00_foundations/05_real_world.md
  git commit -m "rewrite: real_world — conversational voice, concrete real-world connections"
  ```

---

## Task 6: `00_foundations/README.md`

**File:** `00_foundations/README.md`

- [ ] Read the current file in full.

- [ ] Apply general voice guidelines. Should read as an inviting entry point: "This module is the foundation for everything else. Don't skip it — not because the problems here are hard, but because the mental models here make every later problem easier."

- [ ] Ensure the file reads like a guide to the module, not a table of contents with technical labels.

- [ ] Commit:
  ```bash
  git add 00_foundations/README.md
  git commit -m "rewrite: foundations README — inviting entry point, conversational voice"
  ```

---

## Task 7: `language_guides/cpp.md`

**File:** `language_guides/cpp.md`

- [ ] Read the current file in full.

- [ ] **For each STL container (vector, unordered_map, set, priority_queue, deque):**
  Before the complexity table row, add 1-2 sentences explaining what the container physically is: "A `vector` is a resizable array — contiguous memory, just like a plain C array, but it automatically allocates a larger block when it runs out of space." Then state the complexity with a one-line reason.

- [ ] **Introsort explanation:**
  "C++'s `std::sort` uses introsort — a hybrid algorithm that starts as quicksort (fast on average, sorts in-place), but switches to heapsort if the recursion goes too deep (more than 2 log n levels). This prevents quicksort's O(n²) worst case while keeping quicksort's O(n log n) average-case speed."

- [ ] **Iterator invalidation:**
  Before the rules, add: "When you add or remove elements from a container, C++ may need to move everything to a new memory location (vector resizing) or restructure internally (map rebalancing). Any iterator (pointer into the container) you held before that operation now points to invalid memory. This is a silent bug — the code compiles, runs, and crashes unpredictably."

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add language_guides/cpp.md
  git commit -m "rewrite: cpp guide — plain-English internals, conversational complexity annotations"
  ```

---

## Task 8: `language_guides/python.md`

**File:** `language_guides/python.md`

- [ ] Read the current file in full.

- [ ] **`dict` internals:**
  "Python's `dict` is a hash table. When you store a key-value pair, Python runs the key through a hash function that produces a slot number in a fixed-size array. To look up a key, it runs the same hash function and goes directly to that slot — no scanning. This is why lookups are O(1) on average."
  "Open addressing means: if two keys hash to the same slot (a collision), Python probes nearby slots until it finds an empty one. This keeps everything in one contiguous array, which is fast for the CPU cache."

- [ ] **`heapq` internals:**
  "`heapq` implements a min-heap as a plain Python list. The array index formula is: for a node at position `i`, its children are at `2i+1` and `2i+2`, and its parent is at `(i-1)//2`. The root (minimum element) is always at index 0. `heappush` appends and bubbles up; `heappop` swaps the root with the last element, removes the last, and bubbles down. Both take O(log n) steps because the tree's height is log n."

- [ ] **`lru_cache` internals:**
  "`lru_cache` is memoization: it stores the results of function calls in a hash map, keyed by the arguments. The next time you call the function with the same arguments, it returns the stored result instead of recomputing. 'LRU' (Least Recently Used) means it evicts the oldest entries when the cache is full — implemented internally as a doubly linked list for O(1) eviction plus a dict for O(1) lookup."

- [ ] **`Counter` and `defaultdict`:**
  "A `Counter` is a dict where the values are counts — it automatically initializes missing keys to 0. `defaultdict(list)` initializes missing keys to an empty list. Both are convenience wrappers, not different data structures — same O(1) average lookup as a plain dict."

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add language_guides/python.md
  git commit -m "rewrite: python guide — plain-English internals for dict, heapq, lru_cache"
  ```

---

## Task 9: `language_guides/javascript.md`

**File:** `language_guides/javascript.md`

- [ ] Read the current file in full.

- [ ] **`Map` vs object:**
  "JavaScript objects look like hash maps but have hidden dangers. Numeric string keys like `'0'` and integer keys like `0` are the same key in an object — causing silent bugs. Any object inherits prototype properties like `hasOwnProperty`, so a key named `hasOwnProperty` would shadow the method. `Map` has none of these problems: keys are compared by value and identity, not coerced, and there's no prototype chain on the entries."
  Give a concrete bug example: `const obj = {}; obj[0] = 'zero'; obj['0'] = 'string-zero'; console.log(obj[0]); // 'string-zero' — not 'zero'`

- [ ] **IEEE 754 precision:**
  "JavaScript uses 64-bit floating point for all numbers — there's no separate integer type. Most integers up to 2^53 are represented exactly. But fractions often aren't: `0.1` in binary is like `1/3` in decimal — it repeats forever and gets rounded. So `0.1 + 0.2 === 0.3` is `false` in JavaScript (the actual result is `0.30000000000000004`). For integer arithmetic in algorithm problems this usually doesn't matter — just avoid doing exact float comparisons."

- [ ] **Sorting gotcha:**
  "JavaScript's `Array.sort()` converts elements to strings by default before comparing. `[10, 9, 2, 1].sort()` gives `[1, 10, 2, 9]` (lexicographic order — '10' < '2' because '1' < '2'). Always pass a comparator: `arr.sort((a, b) => a - b)` for ascending numeric sort."

- [ ] Run verification checklist.

- [ ] Commit:
  ```bash
  git add language_guides/javascript.md
  git commit -m "rewrite: js guide — Map vs object gotcha, IEEE 754 with concrete examples"
  ```

---

## Task 10: `language_guides/README.md`

**File:** `language_guides/README.md`

- [ ] Read the current file in full.

- [ ] Apply general voice guidelines. Should read as: "These guides tell you what's under the hood of the standard library tools you'll use in solutions. Read the one for your preferred language before starting the curriculum — not to memorize it, but so that when you see `heapq.heappush` in a solution, you know it's a log n operation on a list, not magic."

- [ ] Commit:
  ```bash
  git add language_guides/README.md
  git commit -m "rewrite: language guides README — plain-English framing"
  ```

---

## Task 11: Module 01 Notes — Arrays & Strings

**Files:** `01_arrays_strings/notes/` (5 files — already the highest-quality notes in the curriculum; voice pass only)

- [ ] Read all 5 notes files.

- [ ] **`01_array_internals.md`:** Apply voice pass — soften academic phrases, add plain-English opener: "Before you can reason about algorithms on arrays, you need to know what an array actually is in memory." Keep the doubling proof (already good).

- [ ] **`02_two_pointers.md`:** This is a voice anchor — already high quality. Light pass only: check for academic phrases and soften where found. Keep the discard proof as-is.

- [ ] **`03_sliding_window.md`:** Voice pass. Ensure the "monotonicity requirement" section opens with a plain-English example of what breaks without it.

- [ ] **`04_prefix_sums.md`:** Voice pass. Ensure the opener explains the problem being solved before introducing the data structure.

- [ ] **`05_strings.md`:** Voice pass. Ensure the immutability section explains *why* strings are immutable in most languages (interning, safety), not just that they are.

- [ ] Commit all 5:
  ```bash
  git add 01_arrays_strings/notes/
  git commit -m "rewrite: module 01 notes — voice pass, plain-English openers"
  ```

---

## Task 12: Module 02 Notes — Hashing

**Files:** `02_hashing/notes/` (4 files)

- [ ] Read all 4 files.

- [ ] **`01_how_hashing_works.md`:** Before introducing "load factor" and "open addressing," explain what they mean: "Load factor is the ratio of stored items to available slots — a measure of how full the table is. Open addressing is a collision strategy where, instead of chaining items in a list, you probe nearby slots until you find an empty one."

- [ ] **`02_using_hash_maps.md`:** Each of the 8 idiomatic patterns should open with a plain-English problem statement before the pattern name.

- [ ] **`03_hash_set_vs_map.md`:** Open with a clear motivation: "Sometimes you just need to know if you've seen something before — you don't need to store any value with it. That's a set. When you need to look up a value associated with a key, that's a map. The choice affects both memory and code clarity."

- [ ] **`04_collisions_and_attacks.md`:** "Adversarial collisions" section: explain the 2011 attack in plain English — "Researchers discovered that many web frameworks were vulnerable: if an attacker sent an HTTP request with thousands of specially crafted parameter names that all hash to the same slot, the server's hash table slowed from O(1) to O(n) per operation — effectively a denial-of-service attack. The fix was simple: randomize the hash seed on startup, so attackers can't predict which inputs collide."

- [ ] Commit:
  ```bash
  git add 02_hashing/notes/
  git commit -m "rewrite: module 02 notes — plain-English internals, inline definitions for load factor / open addressing"
  ```

---

## Task 13: Module 03 Notes — Linked Lists

**Files:** `03_linked_lists/notes/` (4 files)

- [ ] Read all 4 files.

- [ ] **`01_internals.md`:** Open with the contrast to arrays: "Arrays store elements side by side in memory — you can jump to any element in O(1) because you know exactly where it lives. Linked lists scatter elements anywhere in memory, each one holding a pointer to the next. You can't jump — you have to follow the chain. That's slower for random access, but faster for insertions and deletions in the middle."

- [ ] **`02_dummy_head.md`:** Open with the problem it solves: "When you insert or delete nodes at the head of a linked list, you need to handle it as a special case because there's no 'previous node.' The dummy head eliminates that special case by giving every real node a predecessor."

- [ ] **`03_fast_slow.md`:** Before the L + M = kC math, explain why the algorithm exists: "The obvious way to detect a cycle is to keep a set of every node you've visited and check if the next node is already in the set. That works but uses O(n) memory. Floyd's algorithm uses O(1) memory — two pointers, no set. Here's why it works."

- [ ] **`04_in_place_reverse.md`:** Open with: "Reversing a linked list means making every node point backward instead of forward. You can't just flip pointers one by one without keeping track of what you haven't flipped yet — once you overwrite a `next` pointer, you lose the reference to the rest of the list. The three-pointer technique solves this."

- [ ] Commit:
  ```bash
  git add 03_linked_lists/notes/
  git commit -m "rewrite: module 03 notes — plain-English openers, Floyd's motivation before math"
  ```

---

## Task 14: Module 04 Notes — Stacks & Queues

**Files:** `04_stacks_queues/notes/` (3 files)

- [ ] Read all 3 files.

- [ ] **`01_stack_queue_basics.md`:** Before the two-stack-queue trick, explain why you'd want it: "A queue needs O(1) enqueue at one end and O(1) dequeue at the other. Two stacks implement this: one stack for incoming items, one for outgoing. When the outgoing stack is empty, flip the incoming stack onto it. Each item moves from incoming to outgoing exactly once — O(1) amortized."

- [ ] **`02_monotonic_stack.md`:** Before the "next greater element" pattern, set up the problem: "You have an array of daily temperatures. For each day, you want to know: how many days until a warmer day? Brute force: for each day, scan forward until you find a warmer one. O(n²). The monotonic stack solves this in O(n) by maintaining a stack of 'unresolved' days — days that haven't found their warmer future yet."

- [ ] **`03_deque_tricks.md`:** Open with: "A deque (double-ended queue) lets you add and remove from both ends in O(1). This makes it more flexible than a stack (one end only) or queue (different ends). The main use case in this curriculum: the sliding window maximum, where you need to efficiently track the maximum in a window as it slides across an array."

- [ ] Commit:
  ```bash
  git add 04_stacks_queues/notes/
  git commit -m "rewrite: module 04 notes — problem-first openers, plain-English amortized explanation"
  ```

---

## Task 15: Module 05 Notes — Trees

**Files:** `05_trees/notes/` (4 files)

- [ ] Read all 4 files.

- [ ] **`01_tree_basics.md`:** Open with: "A tree is a way to represent hierarchical relationships — a file system (folders containing folders), an HTML document (elements containing elements), an org chart (managers with direct reports). In algorithms, trees appear because many problems have a naturally recursive structure: the answer for a node depends on the answers for its children."

- [ ] **`02_traversals.md`:** For each traversal (pre/in/post/level-order), start with a one-sentence plain-English description of what you see: "Pre-order: you visit the node before its children — useful for making a copy of the tree or serializing it. In-order: you visit left subtree, then the node, then right subtree — for a BST, this visits nodes in sorted order. Post-order: children before the node — useful when a node's value depends on its children's values."

- [ ] **`03_bst_invariant.md`:** Open with: "A binary search tree has one rule: for every node, everything in its left subtree is smaller, and everything in its right subtree is larger. This rule is what makes BSTs useful — it lets you search, insert, and delete in O(log n) on a balanced tree, because at each node you can eliminate half the remaining candidates."

- [ ] **`04_recursion_patterns.md`:** Before the 6 pattern names, open with: "Almost all tree algorithms follow one of six recursion shapes. The key question is: what information flows down (from parent to children) vs. what flows up (from children to parent)?" Then introduce each pattern with a plain-English question: "Pattern 1 — Compute something at every node: 'What's the height of this subtree?' Each node asks its children for their heights and returns 1 + max(left, right)."

- [ ] Commit:
  ```bash
  git add 05_trees/notes/
  git commit -m "rewrite: module 05 notes — hierarchical framing, traversal descriptions in plain English"
  ```

---

## Task 16: Module 06 Notes — Heaps

**Files:** `06_heaps/notes/` (3 files)

- [ ] Read all 3 files.

- [ ] **`01_heap_internals.md`:** This is a voice anchor — already high quality. Light voice pass only: soften academic phrases, ensure the opener establishes the problem before the solution. Keep the heapify O(n) derivation exactly as is — it's the curriculum's best proof.

- [ ] **`02_top_k_pattern.md`:** Open with: "You have a stream of 1 million numbers and want the 10 largest. Storing and sorting all 1 million would work but wastes time and memory. The heap trick: maintain a min-heap of exactly 10 elements. For each new number, add it. If the heap now has 11 elements, remove the smallest. The heap always holds the 10 largest seen so far."

- [ ] **`03_two_heaps.md`:** Open with: "You're receiving numbers one by one and need to know the median at any point. Adding one number to a sorted array is O(n) (shifting). The two-heap trick keeps a max-heap of the smaller half and a min-heap of the larger half. The median is at the tops of the heaps. Adding a number takes O(log n)."

- [ ] Commit:
  ```bash
  git add 06_heaps/notes/
  git commit -m "rewrite: module 06 notes — problem-first openers, light voice pass on internals"
  ```

---

## Task 17: Module 07 Notes — Graphs

**Files:** `07_graphs/notes/` (4 files)

- [ ] Read all 4 files.

- [ ] **`01_graph_basics.md`:** Add motivation for adjacency list vs matrix: "For a city map with millions of intersections and roads, an adjacency matrix would be a million × million grid — mostly empty (most intersections don't directly connect). An adjacency list only stores connections that actually exist. For sparse graphs (most real graphs), the list is much smaller."

- [ ] **`02_bfs_dfs.md`:** Ensure both algorithms are introduced with a concrete real-world scenario before any code or formal definition.

- [ ] **`03_topo_sort.md`:** Open with the task dependency example (see spec). Before Kahn's algorithm, explain the intuition: "In any collection of tasks with no circular dependencies, there's always at least one task with no prerequisites. Start there. Remove it. Now some other tasks might be ready. Repeat. That's topological sort."

- [ ] **`04_shortest_paths.md`:** For Dijkstra, open with: "BFS finds the path with the fewest hops. But what if edges have different costs — some roads are longer than others? You want the path with the lowest total cost, not fewest edges. Dijkstra's algorithm handles this by always extending the cheapest known path next."

- [ ] Commit:
  ```bash
  git add 07_graphs/notes/
  git commit -m "rewrite: module 07 notes — real-world motivation, plain-English algorithm openers"
  ```

---

## Task 18: Module 08 Notes — Dynamic Programming

**Files:** `08_dynamic_programming/notes/` (4 files)

- [ ] Read all 4 files.

- [ ] **`01_what_is_dp.md`:** Before "optimal substructure," explain the concept in plain English and *then* name it: "The optimal solution to a big problem is assembled from optimal solutions to smaller problems. If the best way to make $11 in change uses some set of coins for the first $5, those coins must be the *best* way to make $5 — if they weren't, you'd swap in the better solution and improve the $11 answer. This property — the big answer is built from the best small answers — is called optimal substructure."

- [ ] **`02_framework.md`:** Each of the 5 steps should have a plain-English explanation of what it's for, not just what it is.

- [ ] **`03_classic_patterns.md`:** Each of the 8 patterns gets a one-sentence plain-English description of the situation it solves.

- [ ] **`04_space_optimization.md`:** Open with: "Many DP solutions use a 2D table but only look at the previous row or two when filling in the current row. That means you don't need to keep the whole table — just the last row. This cuts memory from O(n²) to O(n), which matters for large inputs."

- [ ] Commit:
  ```bash
  git add 08_dynamic_programming/notes/
  git commit -m "rewrite: module 08 notes — concept before term, plain-English DP framework"
  ```

---

## Task 19: Module 09 Notes — Greedy & Backtracking

**Files:** `09_greedy_backtracking/notes/` (2 files)

- [ ] Read both files.

- [ ] **`01_greedy.md`:** Restructure opener: start with a *failure* of greedy (coin change with denominations [1, 3, 4], target 6 — greedy picks 4 then three 1s = 4 coins; optimal is two 3s = 2 coins). Then say: "Greedy doesn't always work. This file explains when it does — and how to tell the difference before you commit to it."

- [ ] **`02_backtracking.md`:** Open with: "Backtracking is systematic trial and error. You build a solution one choice at a time, and whenever you reach a dead end — a partial solution that can't possibly be extended to a valid complete solution — you back up and try a different choice. It's brute force made smarter by knowing when to quit early."

- [ ] Commit:
  ```bash
  git add 09_greedy_backtracking/notes/
  git commit -m "rewrite: module 09 notes — greedy failure first, backtracking as trial-and-error"
  ```

---

## Task 20: Module 10 Notes — Advanced

**Files:** `10_advanced/notes/` (4 files)

- [ ] Read all 4 files.

- [ ] **`01_trie.md`:** Open with: "A trie is a tree built from characters. Each path from root to leaf spells out a word. If you store 10,000 words, you can check whether any word (or prefix) exists in O(length of the word) — independent of how many words are stored. A hash map of words would give the same O(L) lookup, but a trie also supports prefix queries: 'find all words starting with co-' in O(L + number of matches). Hash maps can't do that efficiently."

- [ ] **`02_union_find.md`:** Open with the team-tracking example from the spec: "Imagine tracking which employees belong to which team as company mergers happen. You need to answer 'are these two people on the same team?' fast, and handle 'these two teams just merged' fast. Union-Find solves exactly this."

- [ ] **`03_bit_manipulation.md`:** Open with: "Every integer is stored in binary — a sequence of 0s and 1s. Bitwise operations act on all bits simultaneously in a single CPU instruction. The tricks in this file replace loops with single operations — sometimes turning O(n) into O(1)."

- [ ] **`04_segment_tree.md`:** Open with: "You have an array and need to answer 'what's the sum from index 3 to index 7?' — but the array changes. Prefix sums answer static range queries in O(1), but rebuilding after every update takes O(n). A segment tree handles both queries and updates in O(log n) by storing partial answers in a tree structure."

- [ ] Commit:
  ```bash
  git add 10_advanced/notes/
  git commit -m "rewrite: module 10 notes — problem-first openers for trie, union-find, segment tree"
  ```

---

## Task 21: Module READMEs (01–10)

**Files:** `01_arrays_strings/README.md` through `10_advanced/README.md` (10 files)

Each module README should be an inviting entry point that tells the reader what they're about to learn and why it matters — not a flat table of contents.

- [ ] Read all 10 README files.

- [ ] For each README, ensure:
  1. Opens with a one-sentence answer to "why does this module matter?"
  2. The notes list reads as a learning path ("start here, then here") not just a file inventory.
  3. The problems list tells you what skill each problem builds, not just its name.

- [ ] Rewrite all 10 READMEs following the above.

- [ ] Commit:
  ```bash
  git add 01_arrays_strings/README.md 02_hashing/README.md 03_linked_lists/README.md \
          04_stacks_queues/README.md 05_trees/README.md 06_heaps/README.md \
          07_graphs/README.md 08_dynamic_programming/README.md \
          09_greedy_backtracking/README.md 10_advanced/README.md
  git commit -m "rewrite: all module READMEs — motivating openers, learning path framing"
  ```

---

## Task 22: Top-level `README.md`

**File:** `README.md`

- [ ] Read the current file.

- [ ] Apply voice pass. The "What Solid Understanding Actually Means" section is already good — keep it. Soften any remaining academic phrasing. Ensure the opening paragraph makes a first-time visitor want to start.

- [ ] Commit:
  ```bash
  git add README.md
  git commit -m "rewrite: top-level README — voice pass, inviting opener"
  ```

---

## Self-Review

**Spec coverage check:**
- ✅ All 6 foundations files: Tasks 1–6
- ✅ All 4 language guides: Tasks 7–10
- ✅ All 37 module notes: Tasks 11–20
- ✅ All 10 module READMEs: Task 21
- ✅ Top-level README: Task 22
- ✅ Voice guidelines applied consistently via per-task verification checklist
- ✅ Problems/solutions: explicitly excluded

**Placeholder scan:** No TBDs, no "implement later," no "handle edge cases" without specifics. Each task specifies exact text to write or exact changes to make.

**Total files:** 59 content files across 22 tasks.
