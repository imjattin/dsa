// Merge Intervals - O(n log n) time, O(n) space
// Sort by start, then sweep. Overlap iff cur.start <= last.end.

/**
 * @param {number[][]} intervals
 * @return {number[][]}
 */
function merge(intervals) {
    intervals.sort((a, b) => a[0] - b[0]);
    const result = [];
    for (const [start, end] of intervals) {
        if (result.length && start <= result[result.length - 1][1]) {
            result[result.length - 1][1] = Math.max(result[result.length - 1][1], end);
        } else {
            result.push([start, end]);
        }
    }
    return result;
}

module.exports = { merge };
