// Serialize/Deserialize Binary Tree - O(n) time, O(n) space
// Pre-order DFS with "#" for null. Comma-separated.

#include <string>
#include <sstream>

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Codec {
    void encode(TreeNode* node, std::ostringstream& out) {
        if (!node) {
            out << "#,";
            return;
        }
        out << node->val << ",";
        encode(node->left, out);
        encode(node->right, out);
    }

    TreeNode* decode(std::istringstream& in) {
        std::string token;
        if (!std::getline(in, token, ',')) return nullptr;
        if (token == "#") return nullptr;
        TreeNode* node = new TreeNode(std::stoi(token));
        node->left  = decode(in);
        node->right = decode(in);
        return node;
    }

public:
    std::string serialize(TreeNode* root) {
        std::ostringstream out;
        encode(root, out);
        return out.str();
    }

    TreeNode* deserialize(std::string data) {
        std::istringstream in(data);
        return decode(in);
    }
};
