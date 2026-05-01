# Template: Foundations Note

For the 5 conceptual files under `00_foundations/` (excluding the module README). These files build the mental toolkit before any data structure is introduced. The reader has not yet seen a stack, a tree, or a graph; the writing must assume that.

Sections are mandatory and ordered. Optional sections marked `(opt)`.

---

## Required sections

### 1. What this file is

One paragraph. State the question this file answers, and what the reader will be able to *do* by the end. Concrete actions, not abstract gestures: "be able to estimate the runtime of an algorithm by reading its loop structure" beats "understand complexity."

### 2. First-principles intuition

Build the concept from scratch using a physical, mechanical, or visual analogy — never with prior algorithmic vocabulary. The reader hasn't met the formal definition yet; they need a mental picture they can later attach formalism to.

ASCII diagram if it helps. (Anchor: `06_heaps/notes/01_heap_internals.md` opens with the array-as-tree picture; that's the energy.)

### 3. The formal statement

The precise definition, theorem, or framework the intuition was pointing at. Now the formalism lands on top of the picture, not the other way around.

### 4. Derivation

Step-by-step proof or construction. For complexity files, this is actual algebra. For framework files (UMPIRE, the 14 patterns), this is the worked example showing the framework applied to a concrete problem and producing a concrete result.

If this section invokes one of the 17 master derivations, link out instead of re-deriving. If this *is* a master-derivation home, this section is the canonical proof — write it carefully, name the technique used (aggregate, induction, exchange, etc.), and add a stable heading anchor so consumers can deep-link.

### 5. Recognition triggers

Specific phrases, constraint shapes, or input characteristics that signal "this concept applies." A reader scanning a problem statement should be able to skim, hit one of these triggers, and know what to reach for.

Format as a bulleted list with brief examples.

### 6. Canonical examples and counterexamples

At least one **win** (where the concept applies and gives the right answer) and one **failure mode** (where applying it naively gives the wrong answer or where it doesn't apply at all). Both examples are explained — the failure mode is not a footnote.

### 7. Cross-references

If this file consumes master derivations, list them here as relative-path links with one-line summaries. If this file *is* a home for a master derivation, note that here so future readers know to land here for that result.

### 8. Recap

4–6 bullets. Compress the file into the smallest set of statements that, if the reader remembers only these, they retain the file's essence.

---

## Depth checklist for foundations notes

Beyond the universal STYLE.md checklist:

- [ ] The intuition section uses no algorithmic vocabulary the file hasn't introduced.
- [ ] At least one concrete example is worked end-to-end (not just stated).
- [ ] At least one failure-mode example explains why the concept doesn't apply, with the *reason*.
- [ ] The recap is self-contained (a reader could understand the recap without re-reading the body).
- [ ] If the file invokes a master derivation, it does not re-derive it.
