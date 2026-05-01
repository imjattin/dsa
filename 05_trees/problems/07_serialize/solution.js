// Serialize/Deserialize Binary Tree - O(n) time, O(n) space
// Pre-order DFS with "#" for null. Comma-separated.

class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

/**
 * @param {TreeNode|null} root
 * @return {string}
 */
function serialize(root) {
    const parts = [];
    const encode = (node) => {
        if (!node) { parts.push("#"); return; }
        parts.push(String(node.val));
        encode(node.left);
        encode(node.right);
    };
    encode(root);
    return parts.join(",");
}

/**
 * @param {string} data
 * @return {TreeNode|null}
 */
function deserialize(data) {
    const tokens = data.split(",");
    let i = 0;
    const decode = () => {
        const t = tokens[i++];
        if (t === "#") return null;
        const node = new TreeNode(Number(t));
        node.left = decode();
        node.right = decode();
        return node;
    };
    return decode();
}

module.exports = { TreeNode, serialize, deserialize };
