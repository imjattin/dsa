# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A pedagogical DSA curriculum, not an application. The repository is *both* a self-contained markdown curriculum (readable directly on GitHub) *and* the source for a **MkDocs Material site** deployed to GitHub Pages.

`README.md` is the learner-facing entry point. `INDEX.md` is the authoritative file map for every module, note, and problem — consult it before searching for content.

## Site infrastructure

The curriculum is published as a MkDocs Material site:

- **`mkdocs.yml`** — site config with explicit `nav:`. `docs_dir: docs`, where `docs/` is a directory of symlinks pointing at the actual content at the repo root (the symlinked layout satisfies mkdocs ≥1.6's "docs_dir must be a child" rule while keeping the original repo structure intact).
- **`scripts/setup-docs.sh`** — recreates the `docs/` symlinks on a fresh clone (or after Windows checkout where symlinks weren't preserved).
- **`requirements.txt`** — Python dependencies: `mkdocs`, `mkdocs-material`, `pymdown-extensions`.
- **`.github/workflows/deploy.yml`** — CI workflow that builds the site and publishes to GitHub Pages on push to `main`.
- **`stylesheets/extra.css`** — custom theme overrides (typography, blockquote callouts, mermaid diagram styling, code blocks).
- **`stylesheets/{logo,favicon}.svg`** — site icons.
- **`javascripts/mathjax.js`** — MathJax 3 config for inline math.

To preview locally:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
./scripts/setup-docs.sh   # only needed once (symlinks are committed but may need recreation)
mkdocs serve              # serves at http://127.0.0.1:8000/
```

To deploy: push to `main`. The GitHub Action does the rest. The user must enable Pages with source = "GitHub Actions" in repo settings (one-time).

The site URL placeholder in `mkdocs.yml` (`https://USERNAME.github.io/dsa/`) and the `repo_url` need to be updated to the actual GitHub username before the first deploy.

## The depth contract

The curriculum is being rewritten end-to-end at a strict depth standard (TheCherno + ChiliTomatoNoodle voice: from-scratch derivations, no black-box library calls, every claim justified). Before authoring or editing any content file, read these in order:

1. **`STYLE.md`** — the depth standard. Voice principles, the depth checklist every file must pass, the glossary of recurring proof techniques, forbidden phrasings.
2. **`MASTER_DERIVATIONS.md`** — index of 17 canonical proofs. Each lives in one file and is *linked*, never re-derived, by consumers.
3. **`TEMPLATES/`** — five mandatory section skeletons: `foundations_note.md`, `language_guide.md`, `module_note.md`, `problem_readme.md`, `solution_header.md`. Pick the one matching the file you're touching.
4. **`PROGRESS.md`** — what's already rewritten, what's next, and the resume protocol for multi-session work.

`STYLE.md` owns *depth*. `CLAUDE.md` (this file) owns *structure*. They are both load-bearing; neither overrides the other.

## Repository layout

The shape is rigid and worth memorizing — every module follows it:

```
NN_topic/
  README.md                          # module overview
  notes/
    NN_concept.md                    # standalone deep-dive notes
  problems/
    NN_problem_name/
      README.md                      # problem statement, approach, complexity, pitfalls, real-world
      solution.cpp
      solution.py
      solution.js
```

`language_guides/{cpp,python,javascript}.md` are stdlib references that the curriculum assumes the reader has skimmed. `00_foundations/` is conceptual only — no `problems/` directory.

## Solution conventions

Every problem ships **all three** of `solution.cpp`, `solution.py`, `solution.js`. Triplication is a deliberate pedagogical feature, not an oversight — never add a problem in only one language, and never delete one of the three to "simplify."

All three solutions for a given problem use **the same algorithm**. The point is to compare expressions of one idea across languages, not to showcase language-specific tricks. If you change the approach in one file, change it in all three.

File header is always two comment lines: title + complexity, then the approach in one sentence. Example:

```python
# Two Sum - O(n) time, O(n) space
# Approach: hash map of value -> index. For each x, check if (target - x) is already mapped.
```

Per-language idioms used throughout (match these when adding solutions):

- **Python** — `class Solution:` with the LeetCode-style method signature; `from typing import List`; type hints on parameters and returns; `__slots__` on internal node classes; trailing `return []` / `return -1` even when the problem guarantees a solution.
- **C++** — `class Solution { public: ... };`; explicit per-file `#include` of just what's used (`<vector>`, `<unordered_map>`, etc.); `std::` qualified, no `using namespace std;`; `(int)nums.size()` casts for signed loop indices.
- **JavaScript** — plain top-level `function`, JSDoc block above it (`@param`, `@return`), `module.exports = { fnName }` at the bottom; **always `Map`/`Set`, never plain objects** for hash-map use cases (see `language_guides/javascript.md` for why — numeric-key coercion and prototype pollution).

Inline comments explain *why*, not *what*. The dense annotation style in existing solutions (e.g. `// earlier index first`, `# value -> earliest index`) is the target — keep them sparse and load-bearing.

## Notes and problem-README writing style

The curriculum has a distinctive voice: terse, opinionated, mental-model-first. When extending it, match it.

Problem READMEs follow a consistent skeleton — keep these section headers and order:

1. Problem statement (blockquote) + small example
2. **Approach** — naive baseline rejected, then the real idea in prose
3. **Why it works** — invariant, then the inductive step
4. **Recognition signals** — phrases/constraints that should trigger this pattern
5. **Complexity** — time and space with one-line justifications
6. **Pitfalls** — the specific off-by-ones and ordering bugs
7. **Real-world** — where the pattern lives in production systems
8. **Solutions** — links to the three files

Notes files emphasize mental model → internals → recognition triggers → pitfalls. Avoid bullet-list dumps; prefer short prose paragraphs with the occasional ASCII diagram (existing notes use them for two-pointers, sliding window, heap layout).

## Running solutions

There is no harness. To smoke-test a single solution, drive it from a one-liner in the file's directory:

```bash
# Python
python3 -c "from solution import Solution; print(Solution().twoSum([2,7,11,15], 9))"

# JavaScript
node -e "const {twoSum} = require('./solution'); console.log(twoSum([2,7,11,15], 9))"

# C++ (no main in the file — wrap or compile against a scratch driver)
```

Don't add `if __name__ == "__main__":` blocks, `main()` functions, or test scaffolding to solution files unless explicitly asked — solutions are intentionally signature-only so they can be pasted into LeetCode-style judges.

## When adding a new problem

1. Pick the right module directory and use the next sequential `NN_` prefix (zero-padded to two digits).
2. Create all four files: `README.md`, `solution.cpp`, `solution.py`, `solution.js`.
3. Add a one-line entry to the module's `README.md` problem table **and** to `INDEX.md` under the module section.
4. Cross-link from any relevant notes file if the problem is the canonical example for a pattern.
