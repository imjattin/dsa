# Word Search II - O(m * n * 4^L) time, O(total chars) space
# Build a Trie; DFS the grid walking the Trie in parallel.

from typing import List


class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        # Build Trie. Each node is a dict; key '$' holds the word at end-of-word nodes.
        root: dict = {}
        for w in words:
            node = root
            for c in w:
                node = node.setdefault(c, {})
            node["$"] = w

        m, n = len(board), len(board[0])
        result: list[str] = []

        def dfs(i: int, j: int, node: dict) -> None:
            c = board[i][j]
            if c == "#" or c not in node:
                return
            nxt = node[c]
            if "$" in nxt:
                result.append(nxt["$"])
                del nxt["$"]                            # avoid duplicates
            board[i][j] = "#"
            for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ni, nj = i + di, j + dj
                if 0 <= ni < m and 0 <= nj < n:
                    dfs(ni, nj, nxt)
            board[i][j] = c

        for i in range(m):
            for j in range(n):
                dfs(i, j, root)
        return result
