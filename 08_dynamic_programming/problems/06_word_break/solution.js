// Word Break - O(n^2 * L) time, O(n + W) space
// f[i] = can s[0..i) be segmented? f[i] = OR over j of (f[j] AND s[j..i) in dict).

/**
 * @param {string} s
 * @param {string[]} wordDict
 * @return {boolean}
 */
function wordBreak(s, wordDict) {
    const words = new Set(wordDict);
    const n = s.length;
    const f = new Array(n + 1).fill(false);
    f[0] = true;
    for (let i = 1; i <= n; i++) {
        for (let j = 0; j < i; j++) {
            if (f[j] && words.has(s.slice(j, i))) {
                f[i] = true;
                break;
            }
        }
    }
    return f[n];
}

module.exports = { wordBreak };
