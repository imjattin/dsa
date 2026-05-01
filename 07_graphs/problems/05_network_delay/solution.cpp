// Network Delay Time - O((V + E) log V) time, O(V + E) space
// Dijkstra. Lazy deletion via "if d > dist[u]: continue".

#include <vector>
#include <queue>
#include <climits>
#include <algorithm>

class Solution {
public:
    int networkDelayTime(std::vector<std::vector<int>>& times, int n, int k) {
        std::vector<std::vector<std::pair<int, int>>> graph(n + 1);  // 1-indexed
        for (auto& t : times) graph[t[0]].push_back({t[1], t[2]});

        std::vector<int> dist(n + 1, INT_MAX);
        dist[k] = 0;

        std::priority_queue<std::pair<int, int>,
                            std::vector<std::pair<int, int>>,
                            std::greater<std::pair<int, int>>> heap;
        heap.push({0, k});
        while (!heap.empty()) {
            auto [d, u] = heap.top(); heap.pop();
            if (d > dist[u]) continue;                          // stale
            for (auto& [v, w] : graph[u]) {
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    heap.push({dist[v], v});
                }
            }
        }
        int longest = 0;
        for (int u = 1; u <= n; ++u) {
            if (dist[u] == INT_MAX) return -1;
            longest = std::max(longest, dist[u]);
        }
        return longest;
    }
};
