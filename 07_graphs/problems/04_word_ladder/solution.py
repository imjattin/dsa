# Word Ladder - O(N * L^2) time, O(N * L^2) space
# BFS over implicit graph; pattern-adjacency map for fast neighbor lookup.

from typing import List
from collections import defaultdict, deque


class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        word_set = set(wordList)
        if endWord not in word_set:
            return 0
        L = len(beginWord)

        pat: dict[str, list[str]] = defaultdict(list)
        for w in word_set:
            for i in range(L):
                pat[w[:i] + "*" + w[i + 1:]].append(w)

        visited = {beginWord}
        q: deque[tuple[str, int]] = deque([(beginWord, 1)])
        while q:
            word, dist = q.popleft()
            if word == endWord:
                return dist
            for i in range(L):
                key = word[:i] + "*" + word[i + 1:]
                for nb in pat[key]:
                    if nb not in visited:
                        visited.add(nb)
                        q.append((nb, dist + 1))
        return 0
