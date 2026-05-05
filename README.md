# DSA — A Curriculum That Sticks

> 📖 **Read this on the web:** [imjattin.github.io/dsa](https://imjattin.github.io/dsa/) — full-text search, dark mode, rendered diagrams. (Replace `imjattin` with the actual GitHub user once published.)

A complete, opinionated path through Data Structures & Algorithms. The voice is **first-principles, no black boxes**: you build everything from primitives, every claim earns its keep, and no library call goes unexplained. The point isn't to memorize solutions — it's to grow mental models you can't shake, and pattern recognition strong enough that new problems feel like old ones in a costume.

Every concept comes with:

- **First-principles construction** — you build it from primitives, not hand it to yourself as a recipe.
- **The invariant** — the load-bearing claim, said out loud.
- **A worked execution trace** — the algorithm walked on a small concrete input.
- **Why it works** — invariant preservation or structural induction. Real proofs, not hand-waves.
- **Why it's fast** — work summed across iterations, named technique (aggregate, halving, exchange).
- **Recognition triggers** — what should make you reach for this.
- **Real-world applications** — where this actually lives in production systems, not contrived examples.
- **Pitfalls** — the specific bugs people make, and _why_ they happen.
- **Solutions in C++, Python, and JavaScript** (in many problems).

---

## The Curriculum

| #   | Module                                           | Master derivations owned                                                                        |
| --- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| 00  | [Foundations](00_foundations/)                   | #1 (aggregate amortized), #3 (why log n), #4 (Ω(n log n) sort lower bound), #5 (master theorem) |
| 01  | [Arrays & Strings](01_arrays_strings/)           | #2 (dynamic-array doubling), #17 (two-pointer monotonicity)                                     |
| 02  | [Hashing](02_hashing/)                           | #7 (hash O(1) bucket-load), #8 (adversarial collisions)                                         |
| 03  | [Linked Lists](03_linked_lists/)                 | #10 (Floyd's cycle: L + M = kC)                                                                 |
| 04  | [Stacks & Queues](04_stacks_queues/)             | #9 (monotonic stack push-once-pop-once)                                                         |
| 05  | [Trees](05_trees/)                               | (consumes induction; module owns its 6-pattern recursion catalog)                               |
| 06  | [Heaps](06_heaps/)                               | #6 (heapify is O(n), not O(n log n))                                                            |
| 07  | [Graphs](07_graphs/)                             | #12 (Dijkstra correctness), #13 (topological sort correctness)                                  |
| 08  | [Dynamic Programming](08_dynamic_programming/)   | #14 (DP correctness: optimal substructure + overlap + independence)                             |
| 09  | [Greedy & Backtracking](09_greedy_backtracking/) | #11 (exchange argument template)                                                                |
| 10  | [Advanced](10_advanced/)                         | #15 (Union-Find α(n) bound), #16 (Trie cost O(L) not O(n))                                      |

The 17 master derivations live in [`MASTER_DERIVATIONS.md`](MASTER_DERIVATIONS.md). Every "this is O(...)" claim in the curriculum points back to one of them.

## Language Guides

Standard-library references for the three solution languages. **Read these before the curriculum** — they tell you what's actually under the hood of every `dict`, `unordered_map`, `Map`, `heapq`, `priority_queue` you're about to lean on.

| Guide                                       | Topics                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------- |
| [C++](language_guides/cpp.md)               | STL containers, introsort, iterator invalidation, performance traps         |
| [Python](language_guides/python.md)         | `dict` open-addressing internals, `Counter`, `heapq`, `bisect`, `lru_cache` |
| [JavaScript](language_guides/javascript.md) | `Map` vs `Object`, IEEE 754 precision, lex-sort gotcha, hand-rolled heap    |

---

## The Depth Contract

This isn't a recipe book. Every claim is justified, every library call is annotated with what it actually does internally and its worst case, and every algorithmic step is proved. Four meta files keep the bar honest:

- [`CLAUDE.md`](CLAUDE.md) — structural conventions: layout, the triplication rule, language idioms, what doesn't belong in solution files.
- [`STYLE.md`](STYLE.md) — the depth contract itself: voice principles, the depth checklist every file passes, recurring proof techniques, forbidden phrasings.
- [`MASTER_DERIVATIONS.md`](MASTER_DERIVATIONS.md) — index of 17 canonical proofs. Each one lives in a single canonical file; everything else links back instead of re-deriving.
- [`TEMPLATES/`](TEMPLATES/) — five required section skeletons (`foundations_note.md`, `language_guide.md`, `module_note.md`, `problem_readme.md`, `solution_header.md`).

When a file mentions a derivation, library worst case, or proof technique you don't recognize, the answer is one link away. The curriculum is densely cross-linked on purpose — don't read it linearly without following the links.

[`PROGRESS.md`](PROGRESS.md) tracks rewrite status (every file passes the depth checklist as of M7's completion).

---

## How To Use This

**First pass — build the mental model.** Read the notes for a module before you touch any problem. The notes are where the mental model gets built and where the master derivations live; skip them and the problems collapse into memorization. Your job in this pass is to sit with each idea long enough that you could sketch the picture from memory.

**Second pass — solve cold.** Try each problem before you read the README's "Why it works" section. Even when you fail, the failure is what builds intuition — you find out exactly which detail you didn't have. After 20–30 minutes, peek at the _approach_ and _invariant_ (not the code), then try again. The skill you're growing here is recognizing what kind of problem you're looking at without being told.

**Third pass — implement in all three languages.** Non-negotiable for retention. C++ shows you what's actually happening with memory and pointers. Python shows the algorithm naked. JavaScript shows the same idea filtered through a different runtime's quirks. _The triplication is what makes it stick._ Translating the same idea three ways forces you to separate the algorithm from any one language's accidents. (Note: solutions for the new depth standard are reference implementations; module 01's are fully rewritten as worked examples.)

**Fourth pass — explain it out loud.** If you can't talk an imaginary interviewer through _why_ it works — name the invariant, derive the complexity by summing across iterations, point at the master derivation it leans on — you don't know it yet. Saying it out loud is the test that catches the gaps reading silently always misses.

---

## What "Solid Understanding" Actually Means

You understand a **data structure** when you can answer:

- What's its memory layout? (contiguous? scattered? what does a node look like?)
- Which operations are O(1)? O(log n)? O(n)? **Why** — derive each, don't recite.
- What problem was it invented to solve?
- When would you _not_ use it?

You understand an **algorithm** when you can answer:

- What's the invariant it maintains? (the property that holds at every step)
- Why does the loop terminate? (the monovariant)
- What's the proof of correctness — even informally?
- What's the smallest case where it fails if you get the boundary wrong?

If you can't answer those, you've memorized — you haven't understood.

---

## A Note On Languages

The three solutions per problem are not translations. Read all three:

- **C++** — explicit memory, explicit types, explicit moves. Closest to what's happening on the metal.
- **Python** — clearest expression of the algorithm. Often half the lines of C++.
- **JavaScript** — the language you'll most likely write production code in. Quirks (no integer overflow until 2^53, no built-in heap, `Map` vs object) matter.

The same algorithm in three languages is the most efficient way to internalize it. You're not learning three things — you're learning _one_ thing three times, and each angle reinforces the others.

---

Start at [`00_foundations`](00_foundations/). Read in order. The cross-links carry you the rest of the way.

頑張って — gambatte.

---

## Running the site locally

The published site is built with [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/). To preview your changes locally:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
./scripts/setup-docs.sh        # recreate docs/ symlinks (committed; usually a no-op)
mkdocs serve                    # http://127.0.0.1:8000/
```

To deploy to GitHub Pages: push to `main` and the GitHub Action in `.github/workflows/deploy.yml` will build and publish. **One-time setup**: in your repo's settings, enable Pages with source set to "GitHub Actions", and replace `imjattin` in `mkdocs.yml` and the link at the top of this README.
