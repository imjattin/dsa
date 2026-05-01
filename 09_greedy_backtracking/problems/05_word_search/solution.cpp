// Word Search - O(m * n * 4^L) time, O(L) recursion
// DFS from each cell; mark visited by overwriting, restore on backtrack.

#include <vector>
#include <string>

class Solution {
    int m, n;

    bool dfs(std::vector<std::vector<char>>& board, const std::string& word,
             int i, int j, int k) {
        if (k == (int)word.size()) return true;
        if (i < 0 || i >= m || j < 0 || j >= n) return false;
        if (board[i][j] != word[k]) return false;
        char saved = board[i][j];
        board[i][j] = '#';                              // mark visited
        bool found = dfs(board, word, i + 1, j, k + 1)
                  || dfs(board, word, i - 1, j, k + 1)
                  || dfs(board, word, i, j + 1, k + 1)
                  || dfs(board, word, i, j - 1, k + 1);
        board[i][j] = saved;                            // restore
        return found;
    }

public:
    bool exist(std::vector<std::vector<char>>& board, std::string word) {
        m = (int)board.size();
        n = (int)board[0].size();
        for (int i = 0; i < m; ++i) {
            for (int j = 0; j < n; ++j) {
                if (dfs(board, word, i, j, 0)) return true;
            }
        }
        return false;
    }
};
