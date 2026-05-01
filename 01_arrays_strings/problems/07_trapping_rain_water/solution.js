// Trapping Rain Water — O(n) time, O(1) space
// Approach: opposite-ends two pointers with running maxes; process the side whose max is the bottleneck.
// Invariant: cols outside [left, right] credited correctly; leftMax = max(h[0..left−1]); rightMax = max(h[right+1..]).
// Why O(n): one pointer moves per iteration; monovariant (right − left) drops by 1; ≤ n iterations.
// Library: none — only primitive arithmetic and comparison.
// See: README.md · ../../notes/02_two_pointers.md

/**
 * @param {number[]} height
 * @return {number}
 */
function trap(height) {
    let left = 0, right = height.length - 1;
    let leftMax = 0, rightMax = 0;
    let water = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            if (height[left] >= leftMax) leftMax = height[left];
            else water += leftMax - height[left];
            left++;
        } else {
            if (height[right] >= rightMax) rightMax = height[right];
            else water += rightMax - height[right];
            right--;
        }
    }
    return water;
}

module.exports = { trap };
