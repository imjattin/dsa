# Design: Rewrite All Guide Files in Conversational Voice

**Date:** 2026-05-05
**Scope:** All non-problem files — foundations, language guides, and all module notes
**Out of scope:** Problem files (solution.cpp / solution.py / solution.js and their READMEs — unchanged)
**Goal:** Turn reference documents into teaching documents. A working developer who writes code every day but hasn't studied CS formally should finish each file with real intuition for why things work — not just a set of labels and links.

---

## The core problem across all files

The current files share two failure modes:

**1. They state, they don't explain.**
"A heap is a complete binary tree laid out in an array" is a definition. It doesn't answer: why laid out in an array? What problem does that solve? What would you lose if you used a linked list instead? The file claims to explain the heap but leaves the reader with a sentence they could have read on Wikipedia.

**2. They assume forward knowledge.**
The foundations module references "monotonic stacks," "Kahn's algorithm," and "exchange arguments" before those concepts have been introduced anywhere. The patterns file gives examples that point to LeetCode problems the reader hasn't solved. The module notes cross-reference proofs using labels ("master derivation #9," "monovariant") that only make sense after reading other files. A reader going front-to-back hits unexplained jargon on nearly every page.

---

## Target reader

A working developer who writes code every day. They know what a loop is, what a sorted array is, what a function call is, what recursion is. They do not have a CS degree and have never taken an algorithms course. They will glaze over at "proof technique: structural induction on the search tree." They will follow "imagine you have two fingers on the array" immediately.

---

## Voice guidelines (apply to every file)

**Do:**
- Open every concept with the *situation* that makes it necessary — the problem you'd be stuck on without this idea.
- Use "you" throughout. Talk to the reader directly.
- Explain the *why* of every decision in plain English before naming the technique. "Here's why you can throw this element away" before "this is the discard-by-monotonicity argument."
- Embed correctness reasoning in the prose. Not a separate "Proof" section with formal notation — one or two sentences in the flow: "here's why this can't go wrong."
- Give fully self-contained worked examples: a small concrete input, walked step by step, with no external references needed to follow it.
- When a term from another file is used (monovariant, amortized, DAG), give a one-sentence plain-English definition at the point of use. Do not just link away.
- State costs (O(n), O(log n), etc.) with a one-line reason anyone can verify: "each element moves into the structure once and out once, so the total work is 2n = O(n)."

**Don't:**
- Use schema labels like "Structure exploited," "Discard," "Proof technique" — these are paper-writing conventions, not teaching conventions.
- Reference LeetCode problems or specific module content in the main explanation body. Cross-references go at the end.
- Use "it can be shown," "by the exchange argument," "by structural induction" without immediately saying what that means in plain English.
- Leave any claim unjustified. Every "this works because" must be followed by the actual reason, not a link.
- Forward-reference concepts the reader hasn't seen yet. If a concept isn't introduced yet, either explain it briefly inline or don't use it.

---

## Approved voice example

The agreed calibration voice, for pattern 1 (Two Pointers):

> Imagine you're looking for two numbers in a sorted list that add up to 10. Brute force checks every pair — O(n²). But the list is *sorted*, and that changes everything.
>
> Put one finger at the left end, one at the right. Look at their sum.
>
> If the sum is too big — the right element is to blame. No matter which left element you pair it with (they're all smaller, since the array is sorted), the sum stays ≥ current sum. That right element can't be in any valid pair. Move the right finger left.
>
> If the sum is too small — same argument on the left side. The left element can't pair with anything to produce a large enough sum. Move left finger right.
>
> Each step permanently eliminates one element. That's why it's O(n): you start with n elements in play and throw one away per step.
>
> **The requirement.** The input must be sorted, or you must sort it first. The "I can discard this" reasoning breaks without sorted order — you need to know that moving left makes things smaller and moving right makes them larger.

---

## File inventory and specific guidance

### Layer 1 — Foundations (`00_foundations/`)

Six files. These are read first by every learner, so forward-references are the biggest problem here.

**`01_how_to_think.md` (UMPIRE framework)**
- The UMPIRE steps themselves are fine. The problem: the Match step says "run through your mental list of 14 patterns" when the reader has no such list yet.
- Fix: the M step should acknowledge this explicitly — "you'll build this list as you go through the curriculum; for now, here are the rough categories to check." Give 4-5 plain-English category descriptions, not a bullet list of pattern names.
- The worked example (prefix sums problem) is good and stays.

**`02_complexity.md` (Big-O and the four master techniques)**
- The Big-O intuition section is good. The "doubling table" is good.
- Problem areas: "Other consumers" paragraphs mid-explanation reference monotonic stacks and two-stack queues before they're introduced. Remove these forward-references or replace with "you'll see this applied to stack problems later."
- The four derivations (aggregate amortized, log n, comparison-sort lower bound, master theorem) are technically correct but dense. Add a plain-English one-paragraph opener to each before the formal argument: "Here's the situation where you'd need this technique..." 
- The master theorem section is the densest. Add a plain-English framing: "Divide-and-conquer algorithms split a problem into smaller copies. The master theorem tells you the total cost by looking at whether most of the work happens at the top level, spread evenly, or at the bottom."

**`03_patterns.md` (14 patterns)**
- Replace the "Structure exploited / Discard / Proof technique" schema entirely.
- Each of the 14 patterns gets the voice treatment: situation → core idea → why it works → requirement → cost → self-contained example → deep link.
- Examples must be completely self-contained. No references to LeetCode problems or unseen modules in the explanation body.

**`04_recognition.md` (constraint-to-pattern lookup)**
- This file is mostly tables and is designed as a quick reference, not a teaching document. That's fine — acknowledge it explicitly in the opener: "This file is a lookup table, not a lesson. Use it mid-problem."
- The "phrasing → pattern" table references "monotonic stack," "Dijkstra," "topological sort" etc. Add a one-line plain-English descriptor next to each pattern name in the table so a reader who hasn't reached that module yet has a rough idea what it means.

**`05_real_world.md` (where DSA lives in production)**
- Apply the general voice guidelines. Keep it concrete — each example should connect a data structure to something a developer has actually used (Redis, database indexes, git, browser history).

**`00_foundations/README.md`**
- Apply general voice guidelines. Should read as an inviting entry point, not a table of contents with technical labels.

---

### Layer 2 — Language Guides (`language_guides/`)

Four files. These currently read like API documentation. The problem: "dict: open-addressing hash table, O(1) average get/set, O(n) worst case" is documentation. A reader finishes it knowing the facts but not understanding them.

**General fix for all three language guides:**
- For every data structure/builtin: explain what it actually is *before* stating its complexity. "Python's dict is a hash table — it stores key-value pairs in numbered slots, and uses the key's hash to figure out which slot to look in. That's why lookups are fast: you go directly to the right slot instead of scanning all of them."
- When annotating complexity, give the one-sentence reason alongside: "O(1) average lookup — because you jump straight to the slot, not scan every entry."
- When something has a gotcha (JS object vs Map, Python list vs deque), explain *why* the gotcha exists, not just that it exists.

**`language_guides/cpp.md`**
- STL container internals: explain each one from scratch before the complexity table. What is a `vector` physically? What is an `unordered_map` physically?
- Introsort: explain why it switches to heapsort at depth 2 log n — not just that it does.

**`language_guides/python.md`**
- `dict` open-addressing: explain what "open-addressing" means in plain English before using the term.
- `heapq`: explain that it's a min-heap implemented as a plain list — show the array index formula (parent at i, children at 2i+1 and 2i+2) in a sentence or two so the reader understands why it's fast.
- `lru_cache`: explain what it actually does (memoization via a hash map + doubly linked list) before stating the complexity.

**`language_guides/javascript.md`**
- `Map` vs object: explain the collision risk of plain objects (numeric keys, prototype pollution) in plain English with a one-line example, not just as a warning.
- IEEE 754 precision: give a concrete example of where this bites you (`0.1 + 0.2 !== 0.3`), then explain why (floats are stored in binary, and 0.1 has no exact binary representation).

**`language_guides/README.md`**
- Apply general voice guidelines.

---

### Layer 3 — Module Notes (`NN_*/notes/`)

Thirty-eight note files across 10 modules. Each note currently follows the `TEMPLATES/module_note.md` skeleton (What this concept is → First-principles construction → Invariant → Trace → Why correct → Why fast → Variations → Cross-references).

The skeleton is good. The problem is in the *prose inside each section* — it's terse to the point of being cryptic, assumes forward knowledge, and buries the intuition under formal language.

**General fix for all module notes:**
- "What this concept is" sections: start with a real problem the reader would hit without this concept. Not "Two pointers is the answer to..." but "You're given a sorted array and need to find a pair summing to a target. You could check all pairs in O(n²). But there's a way to do it in O(n), and the sorted order is the key."
- "First-principles construction" sections: walk through the construction step by step in conversational prose. "Start with the simplest thing that could work. What breaks? Fix that. What breaks now? Fix that again." Show the reasoning, not just the result.
- "Invariant" sections: state the invariant in plain English first, then formally. "The invariant is: at any point in the loop, the answer (if it exists) is somewhere between the left and right pointers. Not outside them — we've proved that already. Inside." Then state it formally.
- "Why correct" sections: embed the argument in prose. Not "by structural induction" but "here's why this can't go wrong: if we missed an answer, it would have to be at a position we skipped. But we only skip a position after proving it can't be in any answer. So we can't miss anything."
- Remove or inline-explain any forward-references to concepts not yet introduced.

**Per-module specific notes:**

| Module | Specific issues to fix |
|---|---|
| 01 Arrays & Strings | Notes are already at the highest quality (rewritten in M1). Apply voice pass only — soften academic phrases, add plain-English openers. |
| 02 Hashing | `01_how_hashing_works.md` explains buckets well but uses "load factor" and "open addressing" without building up to them. Introduce each term with a plain-English definition at first use. |
| 03 Linked Lists | `03_fast_slow.md` dives into the `L + M = kC` math without explaining why Floyd's algorithm exists — what problem it solves that a simple "seen" set doesn't. Start there. |
| 04 Stacks & Queues | `02_monotonic_stack.md` is one of the best notes but the opener assumes the reader knows what "next greater element" means as a problem class. Add a 2-sentence setup. |
| 05 Trees | `04_recursion_patterns.md` lists 6 patterns with formal names. Introduce each with a plain-English question: "What if you need to compute something at every node and combine the results?" |
| 06 Heaps | `01_heap_internals.md` is cited as a voice anchor — still apply the voice pass but preserve the depth. The heapify O(n) proof is already good; just soften the surrounding prose. |
| 07 Graphs | `01_graph_basics.md` introduces adjacency list vs matrix with no motivation for why the distinction matters. Add: "For a city map with millions of roads, the matrix would be enormous — mostly empty cells. The adjacency list only stores roads that exist." |
| 08 DP | `01_what_is_dp.md` is good but "optimal substructure" is introduced as a term before being explained. Flip the order: explain the concept in one plain sentence, then name it. |
| 09 Greedy & Backtracking | `01_greedy.md` opens with the exchange argument template before explaining what greedy even tries to do. Lead with the *failure mode* of greedy first — "here's a problem where taking the locally best choice at each step gives the wrong answer" — then explain when and why it works. |
| 10 Advanced | `02_union_find.md` jumps straight to path compression and union by rank. Start with: "Imagine tracking which employees belong to which team as mergers happen. You need to answer 'are these two people on the same team?' fast, and handle team merges fast. That's the problem Union-Find solves." |

---

## Processing order

Write files in this order so each file can reference concepts the reader has already seen:

1. `00_foundations/01_how_to_think.md`
2. `00_foundations/02_complexity.md`
3. `00_foundations/03_patterns.md`
4. `00_foundations/04_recognition.md`
5. `00_foundations/05_real_world.md`
6. `00_foundations/README.md`
7. `language_guides/cpp.md`
8. `language_guides/python.md`
9. `language_guides/javascript.md`
10. `language_guides/README.md`
11. Module 01 notes (01–05)
12. Module 02 notes (01–04)
13. Module 03 notes (01–04)
14. Module 04 notes (01–03)
15. Module 05 notes (01–04)
16. Module 06 notes (01–03)
17. Module 07 notes (01–04)
18. Module 08 notes (01–04)
19. Module 09 notes (01–02)
20. Module 10 notes (01–04)
21. All module READMEs (01–10)

---

## What does not change

- Problem files: solution.cpp, solution.py, solution.js — untouched.
- Problem READMEs — untouched.
- STYLE.md — the depth contract remains in place. This rewrite satisfies it while being more accessible.
- MASTER_DERIVATIONS.md — unchanged. It's a proof index, not a teaching document.
- TEMPLATES/ — unchanged.
- PROGRESS.md — will be updated after each file is completed.
- File structure, section names, cross-reference links — preserved. Only the prose changes.
