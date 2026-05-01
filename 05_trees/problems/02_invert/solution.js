// Invert Binary Tree - O(n) time, O(h) space
// Recurse on each child, swap.

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode|null} root
 * @return {TreeNode|null}
 */
function invertTree(root) {
    if (!root) return null;
    const l = invertTree(root.left);
    const r = invertTree(root.right);
    root.left = r;
    root.right = l;
    return root;
}

module.exports = { TreeNode, invertTree };
