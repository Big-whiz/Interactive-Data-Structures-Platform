#pragma once

#include <vector>
#include <string>
#include <stdexcept>
#include "TraceStep.h"

template<typename T>
class CircularQueue {
private:
    std::vector<T> elements; // Represents fixed array
    int capacity;
    int front;
    int rear;
    int count;

public:
    CircularQueue(int cap = 7) : capacity(cap), front(0), rear(0), count(0) {
        elements.resize(capacity, T()); // Initialize with defaults
    }

    ExecutionTrace enqueue(T value) {
        ExecutionTrace trace;
        trace.complexity = "O(1)";

        if (count == capacity) {
            trace.steps.push_back({"error_full", -1, -1, -1});
            return trace;
        }

        trace.steps.push_back({"highlight_rear", -1, -1, rear});
        
        elements[rear] = value;
        trace.steps.push_back({"insert", (int)value, -1, rear});

        rear = (rear + 1) % capacity;
        count++;

        trace.steps.push_back({"update_rear", -1, -1, rear});
        return trace;
    }

    ExecutionTrace dequeue() {
        ExecutionTrace trace;
        trace.complexity = "O(1)";

        if (count == 0) {
            trace.steps.push_back({"error_empty", -1, -1, -1});
            return trace;
        }

        trace.steps.push_back({"highlight_front", -1, front, -1});
        
        T value = elements[front];
        T empty_val = T(); // Default
        
        // Logical remove
        trace.steps.push_back({"remove", (int)value, front, -1});
        elements[front] = empty_val;

        front = (front + 1) % capacity;
        count--;

        trace.steps.push_back({"update_front", -1, front, -1});
        return trace;
    }

    crow::json::wvalue getState() const {
        crow::json::wvalue res;
        for (int i = 0; i < capacity; ++i) {
            res["elements"][i] = elements[i];
        }
        res["capacity"] = capacity;
        res["front"] = front;
        res["rear"] = rear;
        res["count"] = count;
        return res;
    }
};
