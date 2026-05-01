// K Closest Points to Origin - O(n log k) time, O(k) space
// Max-heap (default in C++) of size k by squared distance.

#include <vector>
#include <queue>
#include <tuple>

class Solution {
public:
    std::vector<std::vector<int>> kClosest(std::vector<std::vector<int>>& points, int k) {
        // pq stores (dist2, x, y); max-heap by default
        std::priority_queue<std::tuple<int, int, int>> pq;
        for (auto& p : points) {
            int d = p[0]*p[0] + p[1]*p[1];
            pq.emplace(d, p[0], p[1]);
            if ((int)pq.size() > k) pq.pop();
        }
        std::vector<std::vector<int>> result;
        result.reserve(k);
        while (!pq.empty()) {
            auto [d, x, y] = pq.top(); pq.pop();
            result.push_back({x, y});
        }
        return result;
    }
};
