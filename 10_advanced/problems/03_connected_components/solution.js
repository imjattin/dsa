// Number of Connected Components - O(V + E * alpha(V)) time, O(V) space
// Union-Find with path compression and union by rank.

/**
 * @param {number} n
 * @param {number[][]} edges
 * @return {number}
 */
function countComponents(n, edges) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const rank = new Array(n).fill(0);
    let count = n;

    const find = (x) => {
        while (parent[x] !== x) {
            parent[x] = parent[parent[x]];          // path halving
            x = parent[x];
        }
        return x;
    };

    const union = (x, y) => {
        const rx = find(x), ry = find(y);
        if (rx === ry) return false;
        if (rank[rx] < rank[ry]) parent[rx] = ry;
        else if (rank[rx] > rank[ry]) parent[ry] = rx;
        else { parent[ry] = rx; rank[rx]++; }
        count--;
        return true;
    };

    for (const [u, v] of edges) union(u, v);
    return count;
}

module.exports = { countComponents };
