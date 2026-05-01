// Longest Substring Without Repeating Characters — O(n) time, O(min(n, σ)) space
// Approach: sliding window; map char→latest-index; on collision *inside window*, jump left past it.
// Invariant: window s[left..right−1] has no duplicates; lastSeen[c] = c's index when c is in-window.
// Why O(n): each right advances once; left only advances; no nested loop (jumps not iterates).
// Library: Map (engine-defined hash table with real key identity; O(1) avg). Use Map not Object — see lang guide.
// See: README.md · ../../notes/03_sliding_window.md · ../../../02_hashing/notes/01_how_hashing_works.md

/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
    const lastSeen = new Map();
    let left = 0, best = 0;
    for (let right = 0; right < s.length; right++) {
        const c = s[right];
        if (lastSeen.has(c) && lastSeen.get(c) >= left) {
            left = lastSeen.get(c) + 1;                    // jump past previous in-window occurrence
        }
        lastSeen.set(c, right);
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}

module.exports = { lengthOfLongestSubstring };
