# Network Delay Time - O((V + E) log V) time, O(V + E) space
# Dijkstra. Lazy deletion via "if d > dist[u]: continue".

import heapq
from typing import List


class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        graph: list[list[tuple[int, int]]] = [[] for _ in range(n + 1)]
        for u, v, w in times:
            graph[u].append((v, w))

        dist = [float("inf")] * (n + 1)
        dist[k] = 0
        heap: list[tuple[float, int]] = [(0, k)]
        while heap:
            d, u = heapq.heappop(heap)
            if d > dist[u]:
                continue                                # stale
            for v, w in graph[u]:
                if d + w < dist[v]:
                    dist[v] = d + w
                    heapq.heappush(heap, (dist[v], v))

        longest = max(dist[1:])
        return -1 if longest == float("inf") else int(longest)
