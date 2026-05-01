# Template: Language Guide

For `language_guides/cpp.md`, `language_guides/python.md`, `language_guides/javascript.md`. The README in `language_guides/` is a thin index and does not follow this template.

The language guide's job is to be the place a reader lands when they need to *know what's actually under the hood* of a stdlib container or function — not just its signature. By the end of a section on `unordered_map`, the reader should be able to draw the bucket array, explain how a custom hash plugs in, predict when a rehash will happen, and know what an iterator-invalidation hazard looks like.

Sections are mandatory and ordered.

---

## Required sections

### 1. What this language is for in DSA

Two short paragraphs. Strengths, weaknesses, when it's the right tool versus when another language is. This is the only "soft" section; the rest is technical reference.

### 2. Table of contents

One bullet per builtin / topic, with anchor links to the section below. Every section listed here gets the full sub-template (`What it is internally` / `Operations table` / `Idiomatic uses` / `Pitfalls`).

### 3. Per-builtin sections

For **each** builtin / facility — the language's primary list/array/vector, hash map, hash set, ordered map, deque, heap/priority queue, sorted bisect, frequency counter, string class, and anything else commonly used in DSA — give all four subsections in this order. **Do not skip any.**

#### 3a. What it is internally

One paragraph. The backing data structure (open-addressing hash table? chained hash table? red-black tree? binary heap on a vector? doubly linked list of fixed-size buffers?), the hash strategy (random seed? identity hash?), the resize policy (load factor threshold? growth multiplier?), and any peculiarities (`std::deque`'s segmented memory, V8's transition from object property maps to dictionary mode, CPython's split-table dicts).

This subsection is **mandatory and full**. It is the difference between a reader who can debug a performance regression and one who cannot.

If the language's standard does not specify the implementation but most major implementations agree, say so explicitly: "The C++ standard does not mandate implementation, but `libstdc++` and `libc++` both use chained hashing with a prime-bucket-count growth strategy."

#### 3b. Operations table

A table with columns `Operation | Average | Worst case | Note`. Every row's `Note` column has a one-line reason or caveat. Asserted complexities are not allowed — link to the master derivation if needed.

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `insert(k, v)` | O(1) | O(n) | rehash on `α > 0.875`; worst case is collision-flood under bad hash |
| … | … | … | … |

#### 3c. Idiomatic uses

2–4 short snippets showing the realistic DSA use cases for this builtin. Each snippet has a `# rationale: …` (or language-equivalent) line stating *why* this is the right tool here, not just that it works.

#### 3d. Pitfalls

The bugs and gotchas specific to this builtin. Things like: `defaultdict` accidentally creating keys on read; `std::unordered_map` invalidating iterators on rehash; JS `Map` vs `Object` numeric-key coercion; Python `Counter` returning `0` for missing keys but `KeyError` if you `del` and read the same key. Each pitfall has a one-line *why* (not just *what*).

### 4. Common pitfalls (cross-cutting)

Language-wide gotchas not tied to any single builtin. Examples: Python mutable default arguments, JavaScript IEEE 754 integer precision, C++ signed-vs-unsigned size types, recursion-limit defaults.

Each entry: the bug, a minimal reproduction, the root cause, the fix.

### 5. Performance

Constants and surprises that change real wall time even when complexity is the same. Examples: Python attribute-lookup overhead, `Counter.most_common(k)` is `O(n + k log k)` not `O(n log k)`, `std::vector` reallocations dominate insert-heavy workloads, V8 deopt when an array becomes "holey." Cite a benchmark or a reproducible micro-experiment when possible.

### 6. Cheat sheet

A single-screen reference: the most-used calls and their complexities, plus the 3-5 highest-frequency idioms. The reader should be able to print this and have 90% of what they need during an interview without re-reading the rest of the guide.

---

## Depth checklist for language guides

Beyond the universal STYLE.md checklist:

- [ ] Every builtin section has all four subsections (3a–3d), in order.
- [ ] Subsection 3a names the actual backing data structure, not a vague "hash table" or "tree-based map."
- [ ] Every operation in 3b's table has a worst-case column filled in (not just average).
- [ ] Every pitfall has a one-line reason, not just a description.
- [ ] No reference to a builtin elsewhere in the curriculum is more detailed than the entry here. (Inconsistency is a bug.)
