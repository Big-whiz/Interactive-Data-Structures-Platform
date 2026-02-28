import React from 'react';

export default function ComplexityPanel({ complexity, explanation }) {
    if (!complexity) return null;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm font-mono">
                    Time: {complexity}
                </span>
            </h3>
            <div className="text-gray-600 bg-gray-50 border-l-4 border-blue-500 p-3 rounded">
                <p className="text-sm font-medium">Step Explanation:</p>
                <p className="text-gray-800 mt-1">{explanation || "Executing operation..."}</p>
            </div>
        </div>
    );
}
