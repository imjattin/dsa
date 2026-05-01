// LRU Cache - O(1) per operation
// Hash map (key -> list iterator) + doubly linked list of (key, value) pairs.

#include <list>
#include <unordered_map>

class LRUCache {
    int capacity_;
    std::list<std::pair<int, int>> dll_;                            // front = MRU, back = LRU
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> map_;

public:
    LRUCache(int capacity) : capacity_(capacity) {}

    int get(int key) {
        auto it = map_.find(key);
        if (it == map_.end()) return -1;
        // Move accessed entry to front (MRU).
        dll_.splice(dll_.begin(), dll_, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = map_.find(key);
        if (it != map_.end()) {
            it->second->second = value;
            dll_.splice(dll_.begin(), dll_, it->second);
            return;
        }
        if ((int)dll_.size() == capacity_) {
            map_.erase(dll_.back().first);
            dll_.pop_back();
        }
        dll_.emplace_front(key, value);
        map_[key] = dll_.begin();
    }
};
