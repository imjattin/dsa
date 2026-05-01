// Minimum Window Substring — O(n + m) time, O(σ) space
// Approach: sliding window with char-count state and `formed` counter (# distinct chars whose req is met).
// Invariant: formed = #{c ∈ need : have[c] ≥ need[c]}; window valid ⇔ formed == required.
// Why O(n+m): right advances n times; left advances ≤ n times across the whole run (aggregate amortized).
// Library: Map (engine-defined hash; O(1) avg). String.slice (O(L) copy; called once at end).
// See: README.md · ../../notes/03_sliding_window.md · ../../../02_hashing/notes/01_how_hashing_works.md

/**
 * @param {string} s
 * @param {string} t
 * @return {string}
 */
function minWindow(s, t) {
    if (!t || s.length < t.length) return "";

    const need = new Map();
    for (const c of t) need.set(c, (need.get(c) || 0) + 1);
    const required = need.size;
    const have = new Map();
    let formed = 0;

    let left = 0;
    let bestLen = Infinity;
    let bestL = 0;

    for (let right = 0; right < s.length; right++) {
        const c = s[right];
        if (need.has(c)) {
            have.set(c, (have.get(c) || 0) + 1);
            if (have.get(c) === need.get(c)) formed++;       // exactly met
        }

        while (formed === required) {                        // shrink while still valid
            if (right - left + 1 < bestLen) {
                bestLen = right - left + 1;
                bestL = left;
            }
            const lc = s[left];
            if (need.has(lc)) {
                have.set(lc, have.get(lc) - 1);
                if (have.get(lc) < need.get(lc)) formed--;
            }
            left++;
        }
    }
    return bestLen === Infinity ? "" : s.slice(bestL, bestL + bestLen);
}

module.exports = { minWindow };
