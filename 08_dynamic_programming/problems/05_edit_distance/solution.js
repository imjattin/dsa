// Edit Distance - O(n * m) time, O(n * m) space (reducible to O(min(n,m)))
// f(i, j) = min(replace, insert, delete) + 1, or f(i-1, j-1) if equal.

/**
 * @param {string} word1
 * @param {string} word2
 * @return {number}
 */
function minDistance(word1, word2) {
    const n = word1.length, m = word2.length;
    const f = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) f[i][0] = i;
    for (let j = 0; j <= m; j++) f[0][j] = j;
    for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
            if (word1[i - 1] === word2[j - 1]) {
                f[i][j] = f[i - 1][j - 1];
            } else {
                f[i][j] = 1 + Math.min(
                    f[i - 1][j - 1],            // replace
                    f[i - 1][j],                // delete
                    f[i][j - 1]                 // insert
                );
            }
        }
    }
    return f[n][m];
}

module.exports = { minDistance };
