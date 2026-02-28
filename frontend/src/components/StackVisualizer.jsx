import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stackApi } from '../api/api';
import { useStepEngine } from '../animations/stepEngine';
import ControlPanel from './ControlPanel';
import ComplexityPanel from './ComplexityPanel';

export default function StackVisualizer() {
    const [stackElements, setStackElements] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);

    // UI state tied to the current trace step
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [explanation, setExplanation] = useState('');
    const [complexity, setComplexity] = useState('');

    const handleStep = useCallback((step, index, isReversing = false) => {
        // Evaluate the action
        switch (step.action) {
            case 'highlight_top':
                setHighlightedIndex(stackElements.length - 1);
                setExplanation('Locating the top of the stack.');
                break;
            case 'insert':
                if (!isReversing) {
                    setStackElements(prev => [...prev, step.value]);
                }
                setExplanation(`Pushing value ${step.value} onto the stack.`);
                break;
            case 'remove':
                if (!isReversing) {
                    setStackElements(prev => prev.slice(0, -1));
                }
                setExplanation(`Popping value ${step.value} from the stack.`);
                break;
            case 'update_top':
                setHighlightedIndex(stackElements.length); // Top index after insertion
                setExplanation('Updating top pointer.');
                break;
            case 'return_value':
                setExplanation(`Peeked value: ${step.value}`);
                break;
            case 'error_empty':
                setExplanation('Error: Stack is empty!');
                break;
            default:
                break;
        }
    }, [stackElements]);

    const handleComplete = useCallback(() => {
        setIsExecuting(false);
        setHighlightedIndex(-1);
        setExplanation('Operation complete.');
        // Refresh actual state from backend just to ensure sync
        stackApi.getState().then(setStackElements).catch(console.error);
    }, []);

    const { steps, currentIndex, isPlaying, loadTrace, play, pause, stepNext, stepPrev } = useStepEngine(
        handleStep,
        handleComplete,
        800
    );

    // Initial load
    useEffect(() => {
        stackApi.getState().then(setStackElements).catch(console.error);
    }, []);

    const handlePush = async () => {
        if (!inputValue || isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await stackApi.push(parseInt(inputValue.trim()));
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
            setInputValue('');
        } catch (error) {
            console.error("Failed to push", error);
            setIsExecuting(false);
        }
    };

    const handlePop = async () => {
        if (isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await stackApi.pop();
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
        } catch (error) {
            console.error("Failed to pop", error);
            setIsExecuting(false);
        }
    };

    const handlePeek = async () => {
        if (isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await stackApi.peek();
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
        } catch (error) {
            console.error("Failed to peek", error);
            setIsExecuting(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Stack Visualizer</h2>

            <div className="flex flex-wrap gap-4 mb-8">
                <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Enter a number"
                    disabled={isExecuting}
                    className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                />
                <button
                    onClick={handlePush}
                    disabled={isExecuting || !inputValue}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Push
                </button>
                <button
                    onClick={handlePop}
                    disabled={isExecuting || stackElements.length === 0}
                    className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-6 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Pop
                </button>
                <button
                    onClick={handlePeek}
                    disabled={isExecuting || stackElements.length === 0}
                    className="bg-gray-100 border border-gray-300 hover:bg-gray-200 text-gray-800 font-medium py-2 px-6 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Peek
                </button>
            </div>

            <div className="flex-grow flex flex-col items-center justify-end min-h-[300px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl relative overflow-hidden mb-6 p-8">

                {/* Visual indicator for stack bounds */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-4 border-b-4 border-l-4 border-r-4 border-slate-400 rounded-b-lg"></div>

                <div className="flex flex-col-reverse justify-start items-center gap-2 mb-2 w-full z-10">
                    <AnimatePresence>
                        {stackElements.map((el, index) => (
                            <motion.div
                                key={`${index}-${el}`}
                                initial={{ opacity: 0, y: -50, scale: 0.8 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                    borderColor: highlightedIndex === index ? '#3b82f6' : '#d1d5db',
                                    backgroundColor: highlightedIndex === index ? '#eff6ff' : '#ffffff'
                                }}
                                exit={{ opacity: 0, x: 50, scale: 0.8 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                                className="w-32 h-12 flex items-center justify-center border-2 rounded-md shadow-sm text-lg font-bold text-slate-800"
                            >
                                {el}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
                {stackElements.length === 0 && (
                    <div className="text-slate-400 font-medium my-auto z-0 italic">Stack is Empty</div>
                )}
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
