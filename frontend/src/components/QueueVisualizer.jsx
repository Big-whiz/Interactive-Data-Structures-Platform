import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { queueApi } from '../api/api';
import { useStepEngine } from '../animations/stepEngine';
import ControlPanel from './ControlPanel';
import ComplexityPanel from './ComplexityPanel';
import { ArrowDown, ArrowUp } from 'lucide-react';

export default function QueueVisualizer() {
    const defaultCapacity = 7;
    const [elements, setElements] = useState(Array(defaultCapacity).fill(0));
    const [front, setFront] = useState(0);
    const [rear, setRear] = useState(0);
    const [capacity, setCapacity] = useState(defaultCapacity);

    const [inputValue, setInputValue] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);

    // UI state tied to the current trace step
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [explanation, setExplanation] = useState('');
    const [complexity, setComplexity] = useState('');

    const refreshState = useCallback(() => {
        queueApi.getState().then(data => {
            if (data.elements) setElements(data.elements);
            if (data.front !== undefined) setFront(data.front);
            if (data.rear !== undefined) setRear(data.rear);
            if (data.capacity) setCapacity(data.capacity);
        }).catch(console.error);
    }, []);

    const handleStep = useCallback((step, index, isReversing = false) => {
        // Evaluate the action
        switch (step.action) {
            case 'highlight_rear':
                setHighlightedIndex(step.to);
                setExplanation(`Locating rear pointer at index ${step.to} for insertion.`);
                break;
            case 'highlight_front':
                setHighlightedIndex(step.from);
                setExplanation(`Locating front pointer at index ${step.from} for removal.`);
                break;
            case 'insert':
                if (!isReversing && step.to !== -1) {
                    setElements(prev => {
                        const newElements = [...prev];
                        newElements[step.to] = step.value;
                        return newElements;
                    });
                }
                setExplanation(`Inserting value ${step.value} at rear index.`);
                break;
            case 'remove':
                if (!isReversing && step.from !== -1) {
                    setElements(prev => {
                        const newElements = [...prev];
                        newElements[step.from] = 0; // Empty
                        return newElements;
                    });
                }
                setExplanation(`Removed value from front index.`);
                break;
            case 'update_rear':
                if (!isReversing && step.to !== -1) setRear(step.to);
                setHighlightedIndex(-1);
                setExplanation('Updating rear pointer with circular wrap-around logic: (rear + 1) % capacity.');
                break;
            case 'update_front':
                if (!isReversing && step.from !== -1) setFront(step.from);
                setHighlightedIndex(-1);
                setExplanation('Updating front pointer with circular wrap-around logic: (front + 1) % capacity.');
                break;
            case 'error_full':
                setExplanation('Error: Queue is full!');
                break;
            case 'error_empty':
                setExplanation('Error: Queue is empty!');
                break;
            default:
                break;
        }
    }, []);

    const handleComplete = useCallback(() => {
        setIsExecuting(false);
        setHighlightedIndex(-1);
        setExplanation('Operation complete.');
        refreshState();
    }, [refreshState]);

    const { steps, currentIndex, isPlaying, loadTrace, play, pause, stepNext, stepPrev } = useStepEngine(
        handleStep,
        handleComplete,
        1000 // slightly slower for queue pointers
    );

    // Initial load
    useEffect(() => {
        refreshState();
    }, [refreshState]);

    const handleEnqueue = async () => {
        if (!inputValue || isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await queueApi.enqueue(parseInt(inputValue.trim()));
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
            setInputValue('');
        } catch (error) {
            console.error("Failed to enqueue", error);
            setIsExecuting(false);
        }
    };

    const handleDequeue = async () => {
        if (isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await queueApi.dequeue();
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
        } catch (error) {
            console.error("Failed to dequeue", error);
            setIsExecuting(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Queue Visualizer (Circular Array)</h2>

            <div className="flex flex-wrap gap-4 mb-8">
                <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter a number"
                    disabled={isExecuting}
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all w-48"
                />
                <button
                    onClick={handleEnqueue}
                    disabled={isExecuting || !inputValue}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Enqueue
                </button>
                <button
                    onClick={handleDequeue}
                    disabled={isExecuting}
                    className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Dequeue
                </button>
            </div>

            <div className="flex-grow flex flex-col items-center justify-center min-h-[300px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl relative overflow-hidden mb-6 p-10">

                <div className="flex gap-2">
                    {Array.from({ length: capacity }).map((_, i) => {
                        const val = elements[i];
                        const isEmpty = val === 0;
                        const isHighlighted = highlightedIndex === i;
                        const isFront = front === i;
                        const isRear = rear === i;

                        return (
                            <div key={i} className="flex flex-col items-center relative gap-2">
                                {/* Top indicators */}
                                <div className="h-8 w-full flex items-end justify-center">
                                    {isRear && (
                                        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center text-blue-600 font-bold text-sm">
                                            R
                                            <ArrowDown size={16} />
                                        </motion.div>
                                    )}
                                </div>

                                <motion.div
                                    animate={{
                                        borderColor: isHighlighted ? '#3b82f6' : '#94a3b8',
                                        backgroundColor: isHighlighted ? '#eff6ff' : (isEmpty ? '#f1f5f9' : '#ffffff'),
                                        scale: isHighlighted ? 1.05 : 1
                                    }}
                                    className={`w-16 h-16 flex items-center justify-center border-2 rounded-lg shadow-sm text-lg font-bold transition-colors ${isEmpty ? 'text-transparent' : 'text-slate-800'}`}
                                >
                                    {val}
                                </motion.div>

                                {/* Index indicator */}
                                <span className="text-xs text-slate-400 font-mono mt-1">{i}</span>

                                {/* Bottom indicators */}
                                <div className="h-8 w-full flex items-start justify-center">
                                    {isFront && (
                                        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center text-red-500 font-bold text-sm">
                                            <ArrowUp size={16} />
                                            F
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {isExecuting && steps.length > 0 && (
                <div className="animate-fade-in transition-all">
                    <ControlPanel
                        isPlaying={isPlaying}
                        onPlay={play}
                        onPause={pause}
                        onNext={stepNext}
                        onPrev={stepPrev}
                        disableNext={currentIndex >= steps.length - 1}
                        disablePrev={currentIndex <= 0}
                    />
                </div>
            )}

            <ComplexityPanel complexity={complexity} explanation={explanation} />
        </div>
    );
}
