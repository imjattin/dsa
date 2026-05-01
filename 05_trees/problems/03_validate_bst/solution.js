// Validate BST - O(n) time, O(h) space
// Pass bounds (lo, hi) down.

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode|null} root
 * @return {boolean}
 */
function isValidBST(root) {
    const validate = (node, lo, hi) => {
        if (!node) return true;
        if (node.val <= lo || node.val >= hi) return false;
        return validate(node.left, lo, node.val) && validate(node.right, node.val, hi);
    };
    return validate(root, -Infinity, Infinity);
}

module.exports = { TreeNode, isValidBST };
