# Trie (Prefix Tree)

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #16 (Trie cost is O(|word|), not O(n)).

## What this concept is

A trie is a tree built from characters. Each path from root to leaf spells out a word. If you store 10,000 words, you can check whether any word (or prefix) exists in O(length of the word) — independent of how many words are stored. A hash map of words gives the same O(L) lookup, but a trie also supports prefix queries: "find all words starting with co-" in O(L + number of matches). Hash maps can't do that efficiently.

The name is short for "re*trie*val," and it's pronounced "try." Each node represents a prefix of the strings you've stored; the edges out of a node are keyed by the next character. A leaf (or any node you've explicitly marked) means "a real word ends here."

## First-principles construction — inserting "cat" and "car"

Start with an empty trie: just a root node with no children.

**Insert "cat".** Walk from the root following the letters. There's no `c` child, so make one. From there, no `a` child, so make one. From there, no `t` child, so make one. Mark that final `t` node as "end of word."

```
root
 └── c
      └── a
           └── t  (end of word)
```

**Insert "car".** Walk from the root again. The `c` child already exists, so reuse it. The `a` child also exists, reuse it. From there, no `r` child — make one and mark it as end of word.

```
root
 └── c
      └── a
           ├── t  (end of word)
           └── r  (end of word)
```

The shared prefix `c → a` is stored once. That's the structural payoff: words with common prefixes share nodes, and prefix queries become "walk to the prefix node, then explore its subtree."

**Lookup "car".** Walk `root → c → a → r`. The `r` node is marked end-of-word. Return true. Three character lookups, regardless of how many other words live in the trie.

**Lookup "ca".** Walk `root → c → a`. The `a` node exists but isn't marked end-of-word — "ca" is a prefix you've passed through, not a stored word. Return false for `search("ca")`, but true for `startsWith("ca")`.

## A bigger example

`{cat, bat, sea, seal}`:

```mermaid
graph TD
    root["root"]:::rootStyle
    root --> c[c]
    root --> b[b]
    root --> s[s]
    c --> ca[a]
    b --> ba[a]
    s --> se[e]
    ca --> cat["t (end)"]:::endStyle
    ba --> bat["t (end)"]:::endStyle
    se --> sea["a (end)"]:::endStyle
    sea --> seal["l (end)"]:::endStyle
    classDef rootStyle fill:#9e9e9e,color:#fff,stroke:#616161
    classDef endStyle fill:#7c4dff,color:#fff,stroke:#5e35b1,stroke-width:2px
    classDef default fill:#ede7f6,color:#311b92,stroke:#9575cd
```

Path `s → e → a → l` spells "seal." Path `s → e → a` spells "sea" — the `a` node is *also* end-of-word, since both "sea" and "seal" are stored. End-of-word is a flag, not a "leaf-only" property.

Each node holds:
- `children[c]` — a map (or fixed array) from a character to the child node.
- `is_end` — a boolean: "does a stored word end here?"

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

> **Following the path of characters from the root reaches a node if and only if that path's character sequence is a prefix of some stored word. The `is_end` flag on that node is true if and only if that exact path is itself a complete stored word.**

Insert maintains it (you walk, allocate any missing nodes, then flip `is_end` on the last one). Search and prefix-search rely on it (walk and either check `is_end` or simply check that the walk didn't fall off).

## Why correct

**Empty trie.** No paths exist, no words stored. Trivially correct.

**After insert(word).** You walked the word's character path, creating nodes for any missing steps, and set `is_end = true` on the last node. The path now exists; the flag now distinguishes "real word" from "prefix only."

**Search vs. prefix search.** Both walk the same path. `search` additionally checks `is_end` — that's the only difference. The walk fails the moment a child is missing.

**Termination.** Each operation walks at most L characters (the length of the input string).

## Why fast — master derivation #16 <a id="why-ol-one-root-to-leaf-walk"></a>

**The claim.** Insert and lookup of a string of length L take **O(L)** time, no matter how many words `n` are stored in the trie.

**Proof.** Each operation walks one root-to-node path of at most L characters. Per character, the child lookup is O(1) — constant for a fixed-size array, expected O(1) for a hash map (see [bucket-load argument](../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)). Total: O(1) × L = **O(L)**. The dictionary size `n` never enters the bound — the path's length is determined by the *query*, not the dictionary.

**Why this beats a hash map for prefix queries.** A hash map of strings answers exact match in O(L). For "all words starting with prefix P," it has to iterate every key (O(n × L)) and check each one — that's exactly what you wanted to avoid. The trie walks to the prefix node in O(|P|), then does a DFS over the subtree to collect descendants in O(matches × L) — the dictionary size never enters.

**Memory.** Total nodes ≤ Σ|word_i| (sum of all word lengths). Prefix sharing usually drops this far below the worst case. For dictionaries with heavy prefix overlap (English words, file paths, IP addresses), the trie is also memory-efficient.

**Consumers.** Implement Trie, Word Search II, autocomplete in IDEs and search bars, IP routing tables (radix tries), regex engines, spell-checkers.

## Variations

- **Compressed trie / radix trie.** Single-child chains get merged into multi-character edges. Saves memory; used in IP routing.
- **Suffix trie / suffix tree.** A trie of all suffixes of one string. Enables O(L) substring search; built in O(n) with Ukkonen's algorithm. Used in bioinformatics.
- **Concurrent trie.** Lock-free variants for high-throughput insertion.

## Recognition triggers

- "Many strings, prefix queries common" → trie.
- "Autocomplete" / "starts-with X" → trie.
- "Find all dictionary words in a board" → trie + backtracking ([`02_word_search_ii`](../problems/02_word_search_ii/)).
- "IP routing longest-prefix match" → radix trie.
- "Spell-check" → trie + edit-distance pruning.

## Pitfalls

**Using a hash map for `children` when the alphabet is fixed and small.**
*Why:* a per-node hash map has a slow constant factor. For lowercase English (26 letters), a fixed array `[None] * 26` is faster.
*What to do:* fixed array for small fixed alphabets; hash map only for arbitrary characters.

**Forgetting `is_end`.**
*Why:* you can't distinguish "stored word" from "stored prefix only." Looking up "ca" when only "cat" is stored will incorrectly return true.
*What to do:* always include the flag and check it in `search`.

**Iterating the dictionary to find prefix matches.**
*Why:* defeats the trie's whole point. Every match becomes O(n × L) instead of O(L + matches).
*What to do:* walk to the prefix node, then DFS the subtree.

**Memory blowup on long unique strings.**
*Why:* with no shared prefixes, you get O(L × n) nodes — one per character per word.
*What to do:* radix trie (compressed) for memory-constrained settings.

## Real-world

**IDEs and search bars** use tries for autocomplete: walk the prefix's path, then DFS for candidates.

**IP routing tables** use radix tries for longest-prefix-match: routers walk the trie matching the longest prefix to find the outgoing interface in roughly 32 bit comparisons.

**Spell-checkers** use tries with edit-distance pruning to enumerate near-matches.

**Suffix tries / suffix arrays** are foundational in bioinformatics — BWA, Bowtie, BLAST.

**Production search engines** (Elasticsearch, Solr) use tries for wildcard and prefix queries; layered with inverted indexes for keyword search.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #16 — Trie cost O(|word|), not O(n) — section "[Why fast](#why-ol-one-root-to-leaf-walk)" above.

**Sister notes:** [`02_union_find.md`](02_union_find.md), [`03_bit_manipulation.md`](03_bit_manipulation.md), [`04_segment_tree.md`](04_segment_tree.md).

**Master derivations consumed:** [Bucket-load argument](../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) — for hash-map-based child maps.

**Problems applying these ideas:** [`01_implement_trie`](../problems/01_implement_trie/), [`02_word_search_ii`](../problems/02_word_search_ii/).
