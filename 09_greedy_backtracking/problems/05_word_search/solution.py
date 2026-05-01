# Word Search - O(m * n * 4^L) time, O(L) recursion
# DFS from each cell; mark visited by overwriting, restore on backtrack.

from typing import List


class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        m, n = len(board), len(board[0])

        def dfs(i: int, j: int, k: int) -> bool:
            if k == len(word):
                return True
            if i < 0 or i >= m or j < 0 or j >= n:
                return False
            if board[i][j] != word[k]:
                return False
            saved = board[i][j]
            board[i][j] = "#"
            found = (dfs(i + 1, j, k + 1) or dfs(i - 1, j, k + 1)
                  or dfs(i, j + 1, k + 1) or dfs(i, j - 1, k + 1))
            board[i][j] = saved
            return found

        for i in range(m):
            for j in range(n):
                if dfs(i, j, 0):
                    return True
        return False
