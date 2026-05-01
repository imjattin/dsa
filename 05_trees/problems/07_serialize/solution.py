# Serialize/Deserialize Binary Tree - O(n) time, O(n) space
# Pre-order DFS with "#" for null. Comma-separated.

from typing import Optional


class TreeNode:
    def __init__(self, val: int = 0, left: "Optional[TreeNode]" = None, right: "Optional[TreeNode]" = None) -> None:
        self.val = val
        self.left = left
        self.right = right


class Codec:
    def serialize(self, root: Optional[TreeNode]) -> str:
        parts: list[str] = []

        def encode(node: Optional[TreeNode]) -> None:
            if not node:
                parts.append("#")
                return
            parts.append(str(node.val))
            encode(node.left)
            encode(node.right)

        encode(root)
        return ",".join(parts)

    def deserialize(self, data: str) -> Optional[TreeNode]:
        it = iter(data.split(","))

        def decode() -> Optional[TreeNode]:
            token = next(it)
            if token == "#":
                return None
            node = TreeNode(int(token))
            node.left = decode()
            node.right = decode()
            return node

        return decode()
