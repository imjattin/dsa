# Course Schedule - O(V + E) time, O(V + E) space
# Kahn's algorithm: peel off zero-in-degree nodes. If fewer than n peeled, cycle exists.

from typing import List
from collections import deque, defaultdict


class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        graph: dict[int, list[int]] = defaultdict(list)
        indeg = [0] * numCourses
        for a, b in prerequisites:
            graph[b].append(a)              # b -> a (b is prerequisite for a)
            indeg[a] += 1
        q = deque(u for u in range(numCourses) if indeg[u] == 0)
        taken = 0
        while q:
            u = q.popleft()
            taken += 1
            for v in graph[u]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    q.append(v)
        return taken == numCourses
