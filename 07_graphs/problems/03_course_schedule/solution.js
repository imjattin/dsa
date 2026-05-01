// Course Schedule - O(V + E) time, O(V + E) space
// Kahn's algorithm: peel off zero-in-degree nodes. If fewer than n peeled, cycle exists.

/**
 * @param {number} numCourses
 * @param {number[][]} prerequisites
 * @return {boolean}
 */
function canFinish(numCourses, prerequisites) {
    const graph = Array.from({ length: numCourses }, () => []);
    const indeg = new Array(numCourses).fill(0);
    for (const [a, b] of prerequisites) {
        graph[b].push(a);                       // b -> a
        indeg[a]++;
    }
    const q = [];
    for (let u = 0; u < numCourses; u++) if (indeg[u] === 0) q.push(u);
    let taken = 0;
    let head = 0;
    while (head < q.length) {
        const u = q[head++];
        taken++;
        for (const v of graph[u]) {
            if (--indeg[v] === 0) q.push(v);
        }
    }
    return taken === numCourses;
}

module.exports = { canFinish };
