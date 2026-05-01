// Word Search II - O(m * n * 4^L) time, O(total chars) space
// Build a Trie; DFS the grid walking the Trie in parallel.

#include <vector>
#include <string>
#include <unordered_map>

class Solution {
    struct Node {
        std::unordered_map<char, Node*> children;
        std::string word;                           // empty if not end-of-word
    };

    int m, n;
    std::vector<std::string> result;

    void dfs(std::vector<std::vector<char>>& board, int i, int j, Node* node) {
        char c = board[i][j];
        if (c == '#' || !node->children.count(c)) return;
        Node* nxt = node->children[c];
        if (!nxt->word.empty()) {
            result.push_back(nxt->word);
            nxt->word.clear();                      // avoid duplicates
        }
        board[i][j] = '#';
        if (i + 1 < m) dfs(board, i + 1, j, nxt);
        if (i - 1 >= 0) dfs(board, i - 1, j, nxt);
        if (j + 1 < n) dfs(board, i, j + 1, nxt);
        if (j - 1 >= 0) dfs(board, i, j - 1, nxt);
        board[i][j] = c;
    }

public:
    std::vector<std::string> findWords(std::vector<std::vector<char>>& board,
                                       std::vector<std::string>& words) {
        Node* root = new Node();
        for (const auto& w : words) {
            Node* node = root;
            for (char c : w) {
                if (!node->children.count(c)) node->children[c] = new Node();
                node = node->children[c];
            }
            node->word = w;
        }
        m = (int)board.size();
        n = (int)board[0].size();
        result.clear();
        for (int i = 0; i < m; ++i) {
            for (int j = 0; j < n; ++j) {
                dfs(board, i, j, root);
            }
        }
        return result;
    }
};
