// Diameter of Binary Tree - O(n) time, O(h) space
// Pattern 2: recursion returns depth, separately updates a global "best".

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
function diameterOfBinaryTree(root) {
    let best = 0;
    const depth = (node) => {
        if (!node) return 0;
        const l = depth(node.left);
        const r = depth(node.right);
        if (l + r > best) best = l + r;                 // through-path
        return 1 + Math.max(l, r);                      // depth to parent
    };
    depth(root);
    return best;
}

module.exports = { TreeNode, diameterOfBinaryTree };
