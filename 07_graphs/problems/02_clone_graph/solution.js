// Clone Graph - O(V + E) time, O(V) space
// DFS with map: original node -> clone. Mark before recurse to handle cycles.

class Node {
    constructor(val = 0, neighbors = []) {
        this.val = val;
        this.neighbors = neighbors;
    }
}

/**
 * @param {Node|null} node
 * @return {Node|null}
 */
function cloneGraph(node) {
    if (!node) return null;
    const cloned = new Map();
    const dfs = (orig) => {
        if (cloned.has(orig)) return cloned.get(orig);
        const copy = new Node(orig.val);
        cloned.set(orig, copy);                     // mark before recurse
        for (const nb of orig.neighbors) {
            copy.neighbors.push(dfs(nb));
        }
        return copy;
    };
    return dfs(node);
}

module.exports = { Node, cloneGraph };
