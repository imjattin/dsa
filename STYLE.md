# STYLE.md — The Depth Standard

`CLAUDE.md` owns the **structure** of this curriculum (where files go, what shape they take, what conventions every solution follows). This file owns the **depth**: what a paragraph must contain to count as taught, when a claim earns its place, what kind of explanation makes an idea stick.

The voice is **first principles, no black boxes**: build the thing from scratch before naming the library version, justify every line, derive every claim, and never wave at a result the reader didn't watch you arrive at. If a file has not earned the reader's understanding, it has not done its job.

Everything below is enforceable. The depth checklist at the end is not aspirational — it is the bar.

---

## The six voice principles

### 1. From-scratch first, library second

Build the data structure or algorithm by hand before introducing the standard-library equivalent. The library is a name for what you've already built; it is not a starting point.

> **Do.** "A heap is a complete binary tree laid out in an array, parent at `i`, children at `2i+1` and `2i+2`. Insertion appends and sifts up; deletion swaps the root with the last element, shrinks, and sifts down. Python's `heapq` is exactly this on a `list`."
>
> **Don't.** "Use `heapq.heappush(h, x)` to insert; `heapq.heappop(h)` to remove the minimum."

The reader of the second version cannot reproduce the heap if you take `heapq` away. The reader of the first can, in any language, on any whiteboard.

### 2. Justify every claim. No asserted complexities

Every "this is O(n)" sentence is followed by, or already contains, a one-line argument that **sums work across iterations**. "Each element moves once" is not a justification — it's a hint at one. Finish the sentence.

> **Do.** "Each index is pushed onto the stack at most once and popped at most once. The inner `while` runs at most `n` times *across all outer iterations combined*. Total work: `n` outer steps + ≤ `n` inner pops + `n` pushes = `3n` = O(n)."
>
> **Don't.** "Why O(n): each element is processed once."

This rule is non-negotiable for amortized claims and for any complexity that doesn't fall out of trivial nested-loop counting.

### 3. No black boxes

Every time `Counter`, `heapq`, `bisect`, `defaultdict`, `lru_cache`, `std::sort`, `std::priority_queue`, `std::unordered_map`, `Map`, `Set` appears, a parenthetical states **(a) what it is internally** and **(b) its worst-case complexity**. The reader leaves knowing the shape of the data structure under the name.

> **Do.** "We sort with `std::sort` (introsort: median-of-three quicksort that switches to heapsort at recursion depth `2 log n`; O(n log n) worst case, in-place, unstable)."
>
> **Don't.** "We sort with `std::sort` — O(n log n)."

Black-box recommendations rot the curriculum: a year later the reader still uses the function but cannot debug a performance regression because they were never told there was anything to debug.

### 4. Mechanism before result

Every non-trivial algorithm earns its conclusion through a **trace** before the conclusion is stated. The trace is not optional decoration — it is the proof that you understood the algorithm well enough to walk it. If you cannot trace it on a 5-element input, you cannot teach it.

The trace comes *before* "Why it works" and *before* the complexity claim. Order matters.

### 5. Invariants are first-class citizens

Every loop, every recursion, every data structure has a **stated invariant** — a property that holds at a named point (top of the loop, on every recursive call entry, after every operation completes). The proof has three parts and you write all three:

1. **Establishment** — the invariant holds before the first iteration / on the base case.
2. **Preservation** — if it holds at the start of an iteration, it holds at the end.
3. **Consequence** — when the loop exits, the invariant + the exit condition imply the result.

Invariants are how recursion stops feeling like magic and how loops stop feeling like bug factories.

### 6. Derive once, link forever

Foundational proofs (the 17 master derivations indexed in `MASTER_DERIVATIONS.md`) live in **one canonical home file**. Every consumer file links to the home and gives a 2-3 sentence recap. **Do not re-derive in consumer files.** Re-derivation is a sign the curriculum has not noticed it is repeating itself.

A consumer file's job is to apply the master derivation to its specific case, not to re-prove the general case.

---

## The depth checklist

Every notes file, every problem README, and every language guide passes **all** of the following. A reviewer (human or spot-check agent) reads with this list in hand.

- [ ] **Every algorithmic claim** has a derivation, a one-line proof sketch, or a link to a master derivation. There are no asserted theorems.
- [ ] **Every complexity claim** sums work across iterations (or links to the appropriate amortized standard in `MASTER_DERIVATIONS.md`).
- [ ] **Every loop** has a stated invariant. Every recursion has a stated precondition + postcondition.
- [ ] **Every library call** has a `(what it is internally; worst-case)` parenthetical the first time it is used in the file.
- [ ] **Every notes file** contains at least one execution trace of the file's canonical algorithm on a small concrete input.
- [ ] **Every problem README** contains an execution trace on the README's own example input.
- [ ] **No "trust me" / "obviously" / "clearly" / "it can be shown"**. Every such phrase is replaced with the actual derivation, the explicit step, or a link.
- [ ] **Every recurrence** has explicit base cases stated as base cases, and a stated **evaluation order** with the dependency reason ("we iterate `amount` from `0` upward because `f[amount]` reads `f[amount - c]` for `c > 0`, which must be computed first").
- [ ] **Every "amortized X"** names the technique used to prove it (aggregate, accounting, potential method) and gives the one-line argument.
- [ ] **Every `(what it is internally)` annotation** is consistent with `language_guides/<lang>.md`. Inconsistency is a bug.

A file that fails any item is not done. There is no "mostly compliant."

---

## Glossary of recurring proof techniques

These eight techniques appear repeatedly. Use the named technique explicitly when you invoke it; the reader learns to recognize the move.

**Aggregate amortized analysis.** Sum the actual work across `n` operations; divide by `n` to get amortized cost per operation. Used when most operations are cheap and a few are expensive in a predictable pattern.
*Canonical example:* dynamic-array doubling — `01_arrays_strings/notes/01_array_internals.md`.

**Potential method (lite).** Define a non-negative potential `Φ(state)` that grows when "expensive work is being prepaid" and drops when expensive work happens. Amortized cost = actual cost + ΔΦ. Used when aggregate is too coarse.
*Canonical example:* Union-Find with path compression — `10_advanced/notes/02_union_find.md`.

**Loop invariant proof.** Three parts: invariant true on entry; preserved by one iteration; combined with the exit condition implies the goal.
*Canonical example:* Two Sum — `01_arrays_strings/problems/01_two_sum/README.md`.

**Structural induction.** For recursive structures, prove the base case; assume correct on smaller substructures; show correct on `T` given that.
*Canonical example:* tree recursions — `05_trees/notes/04_recursion_patterns.md`.

**Exchange argument.** To prove a greedy choice optimal: assume an optimal solution OPT differs from greedy at step `k`; swap greedy's choice into OPT and show the result is still feasible and no worse.
*Canonical example:* `09_greedy_backtracking/notes/01_greedy.md`.

**Information-theoretic lower bound.** Count the number of distinguishable outcomes a comparison-based / branching procedure must produce. Each comparison yields ≤ 1 bit, so depth ≥ log₂(outcomes).
*Canonical example:* comparison-sort lower bound `Ω(n log n)` via `log₂(n!)` — `00_foundations/02_complexity.md`.

**Pigeonhole / counting.** Map `n+1` items into `n` boxes and a collision must exist. Used to prove existence of cycles, duplicates, repeated states.
*Canonical example:* Floyd's cycle detection necessity — `03_linked_lists/notes/03_fast_slow.md`.

**Monovariant / progress measure.** Identify a non-negative integer that strictly decreases (or increases with a hard upper bound) per iteration. Termination follows; runtime is bounded by the measure's range.
*Canonical example:* BFS layer count, monotonic-stack pop counter — `04_stacks_queues/notes/02_monotonic_stack.md`.

When you use one of these, **say so**: "by the exchange argument," "loop invariant: …," "potential `Φ = …`." Naming the move is half the teaching.

---

## File-type templates (where the structure lives)

Each file type has a fixed section skeleton. The skeletons live under `TEMPLATES/`:

- `TEMPLATES/foundations_note.md` — for `00_foundations/*.md`
- `TEMPLATES/language_guide.md` — for `language_guides/{cpp,python,javascript}.md`
- `TEMPLATES/module_note.md` — for `NN_*/notes/*.md`
- `TEMPLATES/problem_readme.md` — for `NN_*/problems/*/README.md`
- `TEMPLATES/solution_header.md` — for the comment header of `solution.{cpp,py,js}`

Sections are mandatory and ordered. Optional sections are marked `(opt)` in the templates.

---

## Solutions stay terse — and the rewrite leaves them alone

The depth lives in notes and problem READMEs. **Solution files are not part of the rewrite scope** unless explicitly requested. Existing solutions are reference implementations of correct algorithms; touching them at scale is busywork that does not move the curriculum's depth. The user has declared this explicitly: "don't write complete solutions, just give references" (2026-05-01).

What this means in practice:

- **Notes and problem READMEs are the rewrite surface.** Each problem's README links to its solution files; the README carries the explanation, the trace, the invariant, the why-it-works.
- **Solution files are touched only on request.** When the user asks "rewrite the solution for problem X," update its header to follow `TEMPLATES/solution_header.md` and refresh inline comments. Otherwise leave existing solutions as they are — the algorithms are correct; the prose-depth is upstream in the README.
- **Module 01's solutions were rewritten as part of the M1 calibration vertical slice.** They serve as reference examples of `solution_header.md`. Modules 02–10 inherit the existing (pre-rewrite) solution files until requested.
- **The CLAUDE.md "paste-ready" rule still holds.** No `main()`, no test scaffolding. That's a structural rule, enforced at every milestone's solution-scaffolding sweep regardless of whether headers got rewritten.

The TEMPLATE for solution headers (`TEMPLATES/solution_header.md`) remains the canonical format for *future* solution rewrites. It just isn't applied curriculum-wide as part of this rewrite pass.

---

## Forbidden phrases

Replace these every time they appear. Each is a tell that an explanation has been skipped.

| Forbidden | What to do instead |
|---|---|
| "trust me" | give the derivation |
| "obviously" / "clearly" | the reader is here precisely because it isn't obvious; explain |
| "it can be shown" | show it, or link to the master derivation that does |
| "this works" | name the invariant and prove preservation |
| "we use X" (without why) | "we use X because …" or "X is the right tool here because the constraint Y matches its strength" |
| "as you know" | the reader does not yet know; teach it |
| "magic" | trace it |

---

## Voice anchors (paragraphs to imitate)

The curriculum's existing tone is terse, opinionated, and mental-model-first. Two existing paragraphs are at or near the target depth and serve as voice anchors. Read them before writing.

**Anchor 1 — first-principles internals (`06_heaps/notes/01_heap_internals.md`, the heapify-O(n) section):** explains why building a heap from `n` elements is O(n) and not O(n log n) by the actual sum over levels. It does not gesture at the result; it derives it.

**Anchor 2 — algorithmic mechanism (`01_arrays_strings/notes/02_two_pointers.md`, the "why move the wrong pointer is suboptimal" passage):** explains the discard step in two-pointers from the structure of the input rather than from "trust me on this convention."

The new bar is: **every notes file should have at least one paragraph as derivation-dense as those.** The new bar for problem READMEs is: **every "Why it works" is a real proof, not an intuition.**

---

## Cross-references

Every internal cross-reference uses a relative markdown link with explanatory anchor text:

- **Good:** "see [the aggregate-method derivation in `02_complexity.md`](../00_foundations/02_complexity.md#aggregate-amortized-analysis) — the same argument applies here with `2n` total work."
- **Bad:** "see complexity notes."

Anchor text tells the reader **what they will find** at the link, so they can decide whether to follow it.

When linking to a master derivation, give a **2-3 sentence recap** at the link site so the reader can stay in flow. The link is an escape hatch, not a substitute for explanation.

---

## When in doubt

The test for a paragraph: would a careful first-principles teacher leave it as is, or would they say *"hold on — let's actually figure out why that works"* and rebuild? If the latter, you have not done your job. Rebuild.

The test for the curriculum as a whole: a reader who finishes it can sit down with a blank file and re-derive any algorithm from its first-principles statement, without reaching for the original notes. If they cannot, the rewrite was a stylistic exercise, not a teaching one.

That is the only verification that matters.
