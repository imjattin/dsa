// Number of Connected Components - O(V + E * alpha(V)) time, O(V) space
// Union-Find with path compression and union by rank.

#include <vector>

class Solution {
    std::vector<int> parent, rank_;
    int count_;

    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }

    void unite(int x, int y) {
        int rx = find(x), ry = find(y);
        if (rx == ry) return;
        if (rank_[rx] < rank_[ry]) parent[rx] = ry;
        else if (rank_[rx] > rank_[ry]) parent[ry] = rx;
        else { parent[ry] = rx; rank_[rx]++; }
        count_--;
    }

public:
    int countComponents(int n, std::vector<std::vector<int>>& edges) {
        parent.resize(n);
        rank_.assign(n, 0);
        for (int i = 0; i < n; ++i) parent[i] = i;
        count_ = n;
        for (auto& e : edges) unite(e[0], e[1]);
        return count_;
    }
};
