# K Closest Points to Origin - O(n log k) time, O(k) space
# Max-heap of size k. Python heapq is min-heap, so negate distances.

import heapq
from typing import List


class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        heap: list[tuple[int, int, int]] = []
        for x, y in points:
            d = x * x + y * y
            if len(heap) < k:
                heapq.heappush(heap, (-d, x, y))
            elif -d > heap[0][0]:                       # closer than heap's farthest
                heapq.heapreplace(heap, (-d, x, y))
        return [[x, y] for _, x, y in heap]
