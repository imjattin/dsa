// Group Anagrams - O(n * k) time, O(n * k) space
// Key = string of letter counts. Anagrams have identical count strings.

/**
 * @param {string[]} strs
 * @return {string[][]}
 */
function groupAnagrams(strs) {
    const groups = new Map();
    for (const s of strs) {
        const counts = new Array(26).fill(0);
        for (const c of s) counts[c.charCodeAt(0) - 97]++;
        const key = counts.join(',');           // unique canonical form
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(s);
    }
    return Array.from(groups.values());
}

module.exports = { groupAnagrams };
