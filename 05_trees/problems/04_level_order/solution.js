// Binary Tree Level Order Traversal - O(n) time, O(w) space
// BFS with size-snapshot at each level. Use index for queue front to avoid shift().

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode|null} root
 * @return {number[][]}
 */
function levelOrder(root) {
    const result = [];
    if (!root) return result;
    let q = [root];
    while (q.length) {
        const next = [];
        const level = [];
        for (const node of q) {
            level.push(node.val);
            if (node.left) next.push(node.left);
            if (node.right) next.push(node.right);
        }
        result.push(level);
        q = next;
    }
    return result;
}

module.exports = { TreeNode, levelOrder };
