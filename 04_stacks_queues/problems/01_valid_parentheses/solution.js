// Valid Parentheses - O(n) time, O(n) space
// Stack of expected closers. Push closer for opener; on closer, must match top.

/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
    const pairs = { "(": ")", "[": "]", "{": "}" };
    const stack = [];
    for (const c of s) {
        if (c in pairs) {
            stack.push(pairs[c]);
        } else {
            if (stack.pop() !== c) return false;
        }
    }
    return stack.length === 0;
}

module.exports = { isValid };
