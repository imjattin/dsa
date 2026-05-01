# Trie (Prefix Tree)

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #16 (Trie cost is O(|word|), not O(n)).

## What this concept is

A **trie** (pronounced "try," from "re*trie*val") is a tree where each node represents a *prefix* of the strings stored in it; children are keyed by the *next character*. Following a path from the root spells a prefix; following a path to an end-of-word-marked node spells a complete stored word.

Tries answer "is this string in the dictionary?" *and* "what strings start with this prefix?" in **O(L)** time, where L is the query length — **independent of dictionary size `n`** (master derivation #16). A hash map can answer the first in O(L) but cannot efficiently answer the second; tries dominate hash maps for prefix-heavy workloads.

## First-principles construction

`{cat, bat, sea, seal}` as a trie:

```mermaid
graph TD
    root["·"]:::rootStyle
    root --> c[c]
    root --> b[b]
    root --> s[s]
    c --> ca[a]
    b --> ba[a]
    s --> se[e]
    ca --> cat["t ★"]:::endStyle
    ba --> bat["t ★"]:::endStyle
    se --> sea["a ★"]:::endStyle
    sea --> seal["l ★"]:::endStyle
    classDef rootStyle fill:#9e9e9e,color:#fff,stroke:#616161
    classDef endStyle fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

★ marks end-of-word nodes (`is_end_of_word = true`). Path `s → e → a → l` spells "seal"; path `s → e → a` spells "sea" (also marked, since "sea" is a stored word).

Each node has:
- `children[c]` — map (or fixed-size array) from character to child node.
- `is_end_of_word` — boolean.

```python
class TrieNode:
    __slots__ = ('children', 'is_end')
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()
    def insert(self, word):
        node = self.root
        for c in word:
            if c not in node.children:
                node.children[c] = TrieNode()
            node = node.children[c]
        node.is_end = True
    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_end
    def starts_with(self, prefix):
        return self._walk(prefix) is not None
    def _walk(self, s):
        node = self.root
        for c in s:
            if c not in node.children: return None
            node = node.children[c]
        return node
```

## The invariant

> **Following the path of characters from `root` reaches a node iff that path's character sequence is a *prefix* of some stored word.** The node's `is_end` is true iff that exact path is a *complete* stored word.

## Mechanics with a trace — insert `cat`, `cap`, `cape`

After `cat`:
```
root → c → a → t*
```

After `cap`:
```
root → c → a → t*
              ↘ p*
```
Shared prefix `c → a` reused.

After `cape`:
```
root → c → a → t*
              ↘ p* → e*
```
Both `cap` (already a word) and `cape` are valid; their `is_end` flags are independent.

## Why correct (path-character correspondence) { #why-correct-the-path-character-correspondence }

**Establishment.** Empty trie: no paths, no words. Trivially correct.

**Insertion.** Walk the word's path, allocating missing nodes; mark the last `is_end = true`. Path now corresponds to the stored word.

**Search.** Same path walk; `is_end` distinguishes "stored word" from "stored prefix only."

**Prefix search.** Walk to the prefix's node (the root of the subtree containing all words with that prefix); DFS to collect.

**Termination.** Each operation walks ≤ L characters.

## Why fast — master derivation #16 <a id="why-ol-one-root-to-leaf-walk"></a>

**The claim.** Insert and lookup of a word of length L take **O(L)** time, regardless of `n` (dictionary size).

**Proof.** Each operation walks one root-to-node path of at most L characters. Per character: child lookup is O(1) (with `dict`, expected; with fixed-size array, deterministic). **O(1) × L = O(L) total.** `n` doesn't enter the bound — the path's length is the query's length, not the dictionary's size.

**Why this beats hash for prefix queries.** Hash map of strings: O(L) for *exact* match. For "all words with prefix P," it must iterate every key (O(n × L)) and check each — defeats the purpose. Trie walks to the prefix's node in O(|P|), then DFS collects descendants in O(result × L) — independent of `n`.

**Memory analysis.** Total trie memory ≤ Σ|word_i| (sum of all word lengths). With prefix sharing, often much less. The trie's strength is not just speed but *also* memory efficiency for dictionaries with common prefixes (English words, file paths, IP addresses).

**Consumers.** Implement Trie, Word Search II, autocomplete in IDEs / search bars, IP routing tables (radix tries), regex engines, spell-checkers.

## Variations

- **Compressed trie / radix trie.** Single-child chains merged into multi-character edges. Saves memory; used in IP routing.
- **Suffix trie / suffix tree.** Trie of all suffixes of a string. Enables O(L) substring search; O(n) build with Ukkonen's algorithm. Used in bioinformatics.
- **Concurrent trie.** Lock-free variants for high-throughput insertion.

## Recognition triggers

- "Many strings, prefix queries common" → trie.
- "Autocomplete" / "starts-with X" → trie.
- "Find all dictionary words in a board" → trie + backtracking ([`02_word_search_ii`](../problems/02_word_search_ii/)).
- "IP routing longest-prefix match" → radix trie.
- "Spell-check" → trie + edit-distance pruning.

## Pitfalls

**Using `dict` for `children` when the alphabet is fixed and small.**
*Why:* per-node hash map is slow constant. For lowercase English (σ = 26), use `[None] * 26`. *What to do:* fixed array for small fixed alphabets; `dict` only for arbitrary characters.

**Forgetting `is_end_of_word`.**
*Why:* can't distinguish "stored word" from "stored prefix." *What to do:* always include `is_end`.

**Iterating dictionary to find prefix matches.**
*Why:* defeats the trie's purpose. *What to do:* walk to the prefix node; DFS subtree.

**Memory blowup on long unique strings.**
*Why:* O(L × n) nodes in the worst case. *What to do:* radix trie (compressed) for memory-constrained settings.

## Real-world

**IDEs and search bars** use tries for autocomplete: walk the prefix's path; DFS for candidates.

**IP routing tables** use *radix tries* for longest-prefix-match: routers walk the trie matching the longest prefix to find the outgoing interface in O(32) bit comparisons.

**Spell-checkers** use tries with edit-distance pruning to enumerate near-matches.

**Suffix tries / suffix arrays** are foundational in bioinformatics — BWA, Bowtie, BLAST.

**Production search engines** (Elasticsearch, Solr) use tries for wildcard / prefix queries; layered with inverted indexes for keyword search.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #16 — Trie cost O(|word|), not O(n) — section "[Why fast](#why-ol-one-root-to-leaf-walk)" above.

**Sister notes:** [`02_union_find.md`](02_union_find.md), [`03_bit_manipulation.md`](03_bit_manipulation.md), [`04_segment_tree.md`](04_segment_tree.md).

**Master derivations consumed:** [Bucket-load argument](../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) — for `dict`-based child maps.

**Problems applying these ideas:** [`01_implement_trie`](../problems/01_implement_trie/), [`02_word_search_ii`](../problems/02_word_search_ii/).
