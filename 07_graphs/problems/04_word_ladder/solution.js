// Word Ladder - O(N * L^2) time, O(N * L^2) space
// BFS over implicit graph; pattern-adjacency map for fast neighbor lookup.

/**
 * @param {string} beginWord
 * @param {string} endWord
 * @param {string[]} wordList
 * @return {number}
 */
function ladderLength(beginWord, endWord, wordList) {
    const wordSet = new Set(wordList);
    if (!wordSet.has(endWord)) return 0;
    const L = beginWord.length;

    const pat = new Map();
    for (const w of wordSet) {
        for (let i = 0; i < L; i++) {
            const key = w.slice(0, i) + "*" + w.slice(i + 1);
            if (!pat.has(key)) pat.set(key, []);
            pat.get(key).push(w);
        }
    }

    const visited = new Set([beginWord]);
    const q = [[beginWord, 1]];
    let head = 0;
    while (head < q.length) {
        const [word, dist] = q[head++];
        if (word === endWord) return dist;
        for (let i = 0; i < L; i++) {
            const key = word.slice(0, i) + "*" + word.slice(i + 1);
            for (const nb of pat.get(key) || []) {
                if (!visited.has(nb)) {
                    visited.add(nb);
                    q.push([nb, dist + 1]);
                }
            }
        }
    }
    return 0;
}

module.exports = { ladderLength };
