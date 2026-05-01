// Maximum Depth of Binary Tree - O(n) time, O(h) space
// Trivial recursion: 1 + max(depth(left), depth(right)).

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode|null} root
 * @return {number}
 */
function maxDepth(root) {
    if (!root) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}

module.exports = { TreeNode, maxDepth };
