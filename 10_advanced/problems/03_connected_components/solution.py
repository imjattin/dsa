# Number of Connected Components - O(V + E * alpha(V)) time, O(V) space
# Union-Find with path compression and union by rank.

from typing import List


class Solution:
    def countComponents(self, n: int, edges: List[List[int]]) -> int:
        parent = list(range(n))
        rank = [0] * n
        count = n

        def find(x: int) -> int:
            while parent[x] != x:
                parent[x] = parent[parent[x]]       # path compression (halving)
                x = parent[x]
            return x

        def union(x: int, y: int) -> bool:
            nonlocal count
            rx, ry = find(x), find(y)
            if rx == ry:
                return False
            if rank[rx] < rank[ry]:
                parent[rx] = ry
            elif rank[rx] > rank[ry]:
                parent[ry] = rx
            else:
                parent[ry] = rx
                rank[rx] += 1
            count -= 1
            return True

        for u, v in edges:
            union(u, v)
        return count
