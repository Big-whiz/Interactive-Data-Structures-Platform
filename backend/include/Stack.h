#pragma once

#include <vector>
#include "TraceStep.h"

template<typename T>
class Stack {
private:
    std::vector<T> elements;

public:
    ExecutionTrace push(T value) {
        ExecutionTrace trace;
        trace.complexity = "O(1)";

        trace.steps.push_back({"highlight_top", -1, -1, -1});
        
        elements.push_back(value);
        
        trace.steps.push_back({"insert", (int)value, -1, -1});
        trace.steps.push_back({"update_top", (int)value, -1, -1});

        return trace;
    }

    ExecutionTrace pop() {
        ExecutionTrace trace;
        trace.complexity = "O(1)";

        if (elements.empty()) {
            trace.steps.push_back({"error_empty", -1, -1, -1});
            return trace;
        }

        trace.steps.push_back({"highlight_top", -1, -1, -1});
        
        T value = elements.back();
        elements.pop_back();

        trace.steps.push_back({"remove", (int)value, -1, -1});
        
        if (elements.empty()) {
            trace.steps.push_back({"update_top", -1, -1, -1}); // null conceptually
        } else {
            trace.steps.push_back({"update_top", (int)elements.back(), -1, -1});
        }

        return trace;
    }

    ExecutionTrace peek() {
        ExecutionTrace trace;
        trace.complexity = "O(1)";

        if (elements.empty()) {
            trace.steps.push_back({"error_empty", -1, -1, -1});
            return trace;
        }

        trace.steps.push_back({"highlight_top", -1, -1, -1});
        trace.steps.push_back({"return_value", (int)elements.back(), -1, -1});

        return trace;
    }

    const std::vector<T>& getState() const {
        return elements;
    }
};
