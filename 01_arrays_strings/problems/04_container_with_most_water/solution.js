// Container With Most Water — O(n) time, O(1) space
// Approach: opposite-ends two pointers; record area, advance the shorter side (it is dominated).
// Invariant: best ≥ best container using any pair we've already discarded.
// Why O(n): one pointer moves per iteration; monovariant (right − left) drops by 1; ≤ n iterations.
// Library: Math.min/Math.max (built-in static methods; for 2 numeric args, single compiled compare).
// See: README.md · ../../notes/02_two_pointers.md

/**
 * @param {number[]} height
 * @return {number}
 */
function maxArea(height) {
    let left = 0, right = height.length - 1;
    let best = 0;
    while (left < right) {
        const h = Math.min(height[left], height[right]);
        const area = h * (right - left);
        if (area > best) best = area;
        if (height[left] < height[right]) left++;           // discard shorter
        else right--;
    }
    return best;
}

module.exports = { maxArea };
