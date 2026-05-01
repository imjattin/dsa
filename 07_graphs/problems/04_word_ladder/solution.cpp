// Word Ladder - O(N * L^2) time, O(N * L^2) space
// BFS over implicit graph; pattern-adjacency map for fast neighbor lookup.

#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>

class Solution {
public:
    int ladderLength(std::string beginWord, std::string endWord, std::vector<std::string>& wordList) {
        std::unordered_set<std::string> dict(wordList.begin(), wordList.end());
        if (!dict.count(endWord)) return 0;
        int L = (int)beginWord.size();

        std::unordered_map<std::string, std::vector<std::string>> pat;
        for (auto& w : dict) {
            for (int i = 0; i < L; ++i) {
                std::string key = w;
                key[i] = '*';
                pat[key].push_back(w);
            }
        }

        std::unordered_set<std::string> visited{beginWord};
        std::queue<std::pair<std::string, int>> q;
        q.push({beginWord, 1});
        while (!q.empty()) {
            auto [word, dist] = q.front(); q.pop();
            if (word == endWord) return dist;
            for (int i = 0; i < L; ++i) {
                std::string key = word;
                key[i] = '*';
                for (auto& nb : pat[key]) {
                    if (!visited.count(nb)) {
                        visited.insert(nb);
                        q.push({nb, dist + 1});
                    }
                }
            }
        }
        return 0;
    }
};
