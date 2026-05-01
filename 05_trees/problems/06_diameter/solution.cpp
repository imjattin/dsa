// Diameter of Binary Tree - O(n) time, O(h) space
// Pattern 2: recursion returns depth, separately updates a global "best".

#include <algorithm>

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
    int best = 0;

    int depth(TreeNode* node) {
        if (!node) return 0;
        int l = depth(node->left);
        int r = depth(node->right);
        best = std::max(best, l + r);                   // through-path at this node
        return 1 + std::max(l, r);                      // depth back to parent
    }

public:
    int diameterOfBinaryTree(TreeNode* root) {
        best = 0;
        depth(root);
        return best;
    }
};
