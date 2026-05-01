# N-Queens - O(n!) worst case (heavily pruned)
# Backtracking row by row; track used columns and diagonals.

from typing import List


class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        result: List[List[str]] = []
        cols: set[int] = set()
        diag1: set[int] = set()         # row + col
        diag2: set[int] = set()         # row - col
        placement: List[int] = []

        def backtrack(row: int) -> None:
            if row == n:
                board = ["." * c + "Q" + "." * (n - c - 1) for c in placement]
                result.append(board)
                return
            for col in range(n):
                if col in cols or (row + col) in diag1 or (row - col) in diag2:
                    continue
                cols.add(col); diag1.add(row + col); diag2.add(row - col)
                placement.append(col)
                backtrack(row + 1)
                placement.pop()
                cols.remove(col); diag1.remove(row + col); diag2.remove(row - col)

        backtrack(0)
        return result
