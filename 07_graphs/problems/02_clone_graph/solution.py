# Clone Graph - O(V + E) time, O(V) space
# DFS with map: original node -> clone. Mark before recurse to handle cycles.

from typing import Optional, List


class Node:
    def __init__(self, val: int = 0, neighbors: "Optional[List[Node]]" = None) -> None:
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


class Solution:
    def cloneGraph(self, node: Optional[Node]) -> Optional[Node]:
        if not node:
            return None
        cloned: dict[Node, Node] = {}

        def dfs(orig: Node) -> Node:
            if orig in cloned:
                return cloned[orig]
            copy = Node(orig.val)
            cloned[orig] = copy                     # mark before recurse
            for nb in orig.neighbors:
                copy.neighbors.append(dfs(nb))
            return copy

        return dfs(node)
