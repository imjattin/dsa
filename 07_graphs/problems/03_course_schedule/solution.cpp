// Course Schedule - O(V + E) time, O(V + E) space
// Kahn's algorithm: peel off zero-in-degree nodes. If fewer than n peeled, cycle exists.

#include <vector>
#include <queue>

class Solution {
public:
    bool canFinish(int numCourses, std::vector<std::vector<int>>& prerequisites) {
        std::vector<std::vector<int>> graph(numCourses);
        std::vector<int> indeg(numCourses, 0);
        for (auto& p : prerequisites) {
            // p = [a, b] means b -> a (take b before a)
            graph[p[1]].push_back(p[0]);
            indeg[p[0]]++;
        }
        std::queue<int> q;
        for (int u = 0; u < numCourses; ++u) {
            if (indeg[u] == 0) q.push(u);
        }
        int taken = 0;
        while (!q.empty()) {
            int u = q.front(); q.pop();
            ++taken;
            for (int v : graph[u]) {
                if (--indeg[v] == 0) q.push(v);
            }
        }
        return taken == numCourses;
    }
};
