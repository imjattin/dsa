# Template: Problem README

For the 56 problem READMEs under `NN_*/problems/*/README.md`. The problem README is where a reader confronts a *specific* problem and learns how the concepts from the module's notes apply.

A problem README is **not** a solution writeup. It does not say "this is the solution; here it is." It walks the reader through the discovery: what does the naive idea look like, why is it rejected, what observation breaks the wall, why does that observation hold, and how does the resulting algorithm run on the example.

Sections are mandatory and ordered. **Section 5 (execution trace) is non-negotiable.**

---

## Required sections

### 1. Problem statement (with example)

Quote the problem in a blockquote. Add one small example with input → output and a one-sentence note explaining the example.

### 2. Naive baseline

State the obvious brute-force approach. Give its complexity. Explain in 2–3 sentences why it's rejected — typically a constraint analysis: "n ≤ 10⁴ and the brute force is O(n²) = 10⁸ ops, which is at the edge of the one-second budget. We can do strictly better." Or: "the brute force re-computes information we already have; the trick is to avoid that."

The naive baseline is not a strawman. It's the *honest* first answer to the problem, and stating it forces the reader to feel why the real answer is needed.

### 3. The real idea

Prose, not pseudocode yet. What observation, structural property, or trick reduces the work? Why does *this* problem admit *that* trick — what about its constraints made the trick legal?

This is the section where the reader meets the central insight. If they only read this section and the trace, they should understand the algorithm.

### 4. Algorithm

Pseudocode or one of the three solutions inline. Keep it minimal — 8–20 lines. Code that is more complex than this belongs in the solution files; the README is the explanation.

### 5. Execution trace

Walk the algorithm on the example from section 1, showing the relevant state (hash map contents, stack contents, window pointers, DP table row, visited set) at each step. Format as a table when possible — columns for `step`, `current input element`, `state before`, `action`, `state after`, `output (if any)`.

**This section is mandatory.** A README without a trace has not done its job. The trace is the single most reliable check that the writer understood the algorithm: if you cannot walk the example, you cannot teach the algorithm.

### 6. Invariant

One or two sentences stating what is true at the top of the main loop / on every recursive call entry. Connected to the invariant in the module's notes — name the connection: "this is the standard sliding-window invariant from `01_arrays_strings/notes/03_sliding_window.md`, specialized to: `the substring nums[left..right] contains at most k distinct characters`."

### 7. Why it works

Loop invariant proof or structural induction:
1. **Establishment:** invariant holds initially.
2. **Preservation:** the loop body / recursive call restores the invariant.
3. **Consequence:** on exit, the invariant + termination condition imply the answer is correct.

End with one sentence on **why it terminates** (a monovariant — a non-negative integer that strictly decreases or strictly increases with a hard upper bound).

### 8. Complexity

Time and space, each with a one-line derivation that **sums work across iterations** — not just "we loop once." When the bound is amortized, name the technique and link to the master derivation.

> **Time:** O(n). The outer loop runs n times. The inner `while` pops at most one element per push, and there are at most n pushes total, so total inner work is ≤ n across the entire run. Total = O(n) — see the [aggregate amortized argument](../../00_foundations/02_complexity.md#aggregate-amortized-analysis).
>
> **Space:** O(n). The stack holds at most n indices simultaneously when the input is monotonically decreasing.

### 9. Library calls used

A bulleted list of every non-primitive call across the three solutions, each with a `(what it is internally; worst-case)` annotation. The annotations must be **consistent with the language guide.** This is where the reader sees, problem by problem, what the stdlib is doing under the hood.

> - Python: `dict` — open-addressing hash table with random seed; O(1) avg get/set, O(n) worst case under collisions ([why](../../02_hashing/notes/04_collisions_and_attacks.md)).
> - C++: `std::unordered_map` — chained hash table; O(1) avg, O(n) worst on bad hash; iterators invalidate on rehash ([why](../../language_guides/cpp.md#unordered_map)).
> - JavaScript: `Map` — engine-defined hash table with real key identity (no string-coercion); O(1) avg ([why](../../language_guides/javascript.md#map-vs-object)).

### 10. Recognition signals

Specific constraint shapes or phrasings in the problem statement that should trigger this approach. Format as a bulleted list. Cross-reference: every signal here should also appear in the relevant `00_foundations/04_recognition.md` entry or in the module's notes.

### 11. Pitfalls

Specific off-by-ones, ordering bugs, edge cases (empty input, single element, all-same elements, integer overflow). Each pitfall has a *why it happens* (the wrong mental model that produces the bug).

### 12. Real-world

One paragraph: where this exact pattern (not the puzzle) appears in production code. Hash join in databases for Two Sum; LRU cache in CPU/OS contexts; topological sort in build systems; etc. Be concrete.

### 13. Solutions

Links to the three solution files:

```markdown
- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)
```

---

## Depth checklist for problem READMEs

Beyond the universal STYLE.md checklist:

- [ ] Section 2 (naive baseline) is honest — the brute force is stated and rejected with a *reason*, not dismissed.
- [ ] Section 5 (execution trace) is present, runs the README's own example, and shows state at each step.
- [ ] Section 6 (invariant) names the invariant in one sentence and links to the module's notes.
- [ ] Section 8 (complexity) sums work across iterations; no asserted complexities.
- [ ] Section 9 (library calls used) annotations are consistent with `language_guides/*`.
- [ ] Section 12 (real-world) is a real system, not a contrived example.

---

## Worked example: Two Sum README

The Two Sum problem README at `01_arrays_strings/problems/01_two_sum/README.md` is the canonical example of a fully-conformant problem README. Use it as a voice anchor when writing new ones.
