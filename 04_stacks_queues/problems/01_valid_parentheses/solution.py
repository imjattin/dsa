# Valid Parentheses - O(n) time, O(n) space
# Stack of expected closers. Push closer for opener; on closer, must match top.


class Solution:
    def isValid(self, s: str) -> bool:
        pairs = {"(": ")", "[": "]", "{": "}"}
        stack: list[str] = []
        for c in s:
            if c in pairs:
                stack.append(pairs[c])
            else:
                if not stack or stack.pop() != c:
                    return False
        return not stack
