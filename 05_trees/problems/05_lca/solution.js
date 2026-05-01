// Lowest Common Ancestor of Binary Tree - O(n) time, O(h) space
// Post-order: ask each child if it found p or q. Both -> root is LCA. One -> propagate.

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode} root
 * @param {TreeNode} p
 * @param {TreeNode} q
 * @return {TreeNode}
 */
function lowestCommonAncestor(root, p, q) {
    if (!root || root === p || root === q) return root;
    const left  = lowestCommonAncestor(root.left,  p, q);
    const right = lowestCommonAncestor(root.right, p, q);
    if (left && right) return root;
    return left ? left : right;
}

module.exports = { TreeNode, lowestCommonAncestor };
