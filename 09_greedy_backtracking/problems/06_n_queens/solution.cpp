// N-Queens - O(n!) worst case (heavily pruned)
// Backtracking row by row; track used columns and diagonals.

#include <vector>
#include <string>
#include <unordered_set>

class Solution {
    int n;
    std::unordered_set<int> cols, diag1, diag2;
    std::vector<int> placement;
    std::vector<std::vector<std::string>> result;

    void backtrack(int row) {
        if (row == n) {
            std::vector<std::string> board;
            for (int c : placement) {
                std::string row_str(n, '.');
                row_str[c] = 'Q';
                board.push_back(row_str);
            }
            result.push_back(board);
            return;
        }
        for (int col = 0; col < n; ++col) {
            if (cols.count(col) || diag1.count(row + col) || diag2.count(row - col)) continue;
            cols.insert(col); diag1.insert(row + col); diag2.insert(row - col);
            placement.push_back(col);
            backtrack(row + 1);
            placement.pop_back();
            cols.erase(col); diag1.erase(row + col); diag2.erase(row - col);
        }
    }

public:
    std::vector<std::vector<std::string>> solveNQueens(int n_) {
        n = n_;
        cols.clear(); diag1.clear(); diag2.clear();
        placement.clear(); result.clear();
        backtrack(0);
        return result;
    }
};
