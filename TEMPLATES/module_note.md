# Template: Module Note

For the 37 files under `NN_*/notes/*.md`. These are the deep-dive concept files that build the data structure or pattern from first principles before any problem invokes them.

A module note is the **canonical** explanation of its concept for the entire curriculum. Problem READMEs in the same module link back to it; problem READMEs in other modules link back to it; the foundations files reference it. If a fact about the concept is true, this is where it is *first* established.

Sections are mandatory and ordered. Optional sections marked `(opt)`.

---

## Required sections

### 1. What this concept is

One paragraph stating the question this concept answers. Concrete: "given a sequence of numbers, support 'insert any number, find/delete the smallest in O(log n)' — that's a heap." Abstract: "heaps are a useful data structure" — no.

### 2. First-principles construction

Build the concept from primitives. A monotonic stack is a stack with a discipline. A sliding window is two pointers with a maintained invariant. A trie is a tree where each edge is labeled by a character. A union-find is a forest where each node points to its representative.

The construction must be reproducible: a reader could, without consulting any library, write a working version of this structure / pattern from this section alone.

ASCII diagram if it helps the picture stick.

### 3. The invariant

The single key property that the structure or algorithm maintains, stated explicitly. **The invariant is the load-bearing claim of the entire file.** Everything downstream depends on it.

For data structures: the invariant on the layout (e.g., heap: "every parent ≤ its children"; BST: "every left descendant < node < every right descendant").

For algorithms: the invariant at the top of the main loop (e.g., monotonic stack: "stack contents are strictly decreasing from bottom to top").

### 4. Mechanics with a trace

Pick a small concrete input (5–10 elements). Walk the structure or algorithm step by step, showing the relevant state (the stack's contents, the two pointers' positions, the visited set) at each step. The trace must show **the invariant being maintained** at each step.

Mandatory. No exceptions. If you cannot trace it, you do not understand it.

### 5. Why it's correct

Inductive correctness or invariant-preservation argument:
1. **Establishment:** the invariant holds before the first iteration / on the base case.
2. **Preservation:** if the invariant holds at the start of an iteration, the iteration restores it by the end.
3. **Consequence:** when the loop exits / when the recursion terminates, the invariant + the exit condition imply the result.

Name the technique (loop invariant, structural induction, exchange, potential method) explicitly.

### 6. Why it's fast (amortized analysis)

Sum the work across iterations. State the technique (aggregate, accounting, potential). If the bound depends on a master derivation in `MASTER_DERIVATIONS.md`, link to it and give a 2-3 sentence recap applied to this concept.

The classic forbidden phrasing — "Why O(n): each element is processed once" — is a **hint** at the proof. Finish it. "Each element is pushed once and popped once across the entire run; outer loop runs `n` times; total inner pops summed across all outer iterations is ≤ `n`; total work = `3n` = O(n)."

### 7. Variations

Same skeleton, different bookkeeping. Show one concrete variant (e.g., monotonic-decreasing stack vs. monotonic-increasing; sliding window for "longest valid" vs. "count of valid"). Explain *what changes* and *what doesn't*.

### 8. Recognition triggers

Specific phrases, constraint shapes, or input characteristics that signal "use this concept." Format as a bulleted list with brief examples.

### 9. Pitfalls

Specific bugs that real implementations make. Off-by-ones (`<` vs `≤`), forgetting the sentinel, mutating while iterating, comparing wrong key, missing duplicate-skip step. Each pitfall has a one-line *why it happens* and a one-line *what to do*.

### 10. Real-world

One paragraph: where this exact pattern lives in production systems. Not contrived ("you could use a stack to track function calls") — actual ("the V8 JIT uses monotonic stacks to track expression types during type inference; CPython's parser uses an explicit stack of expected closing tokens").

### 11. Cross-references

- **Master derivations consumed.** Bulleted links to entries in `MASTER_DERIVATIONS.md` that this file invokes.
- **Problems exemplifying this note.** Bulleted links to problem READMEs in the same module (and others) that apply this concept.

---

## Depth checklist for module notes

Beyond the universal STYLE.md checklist:

- [ ] The first-principles construction is reproducible — a reader could rebuild the concept from this section alone.
- [ ] The invariant is stated as a single sentence, in section 3, on its own.
- [ ] The trace in section 4 shows the invariant holding at each step.
- [ ] Sections 5 and 6 (correctness, complexity) are *separate*. Mixing them creates fuzzy proofs.
- [ ] If this concept has a corresponding master derivation, this file or its sibling is the canonical home; consumers point here.
- [ ] The real-world example is specific to a real system, not invented.
