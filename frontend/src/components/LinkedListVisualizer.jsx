import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { listApi } from '../api/api';
import { useStepEngine } from '../animations/stepEngine';
import ControlPanel from './ControlPanel';
import ComplexityPanel from './ComplexityPanel';
import { ArrowRight, Trash2 } from 'lucide-react';

export default function LinkedListVisualizer() {
    const [nodes, setNodes] = useState([]);
    const [headId, setHeadId] = useState(-1);

    const [inputValue, setInputValue] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);

    // UI state tied to the current trace step
    const [highlightedNodeIds, setHighlightedNodeIds] = useState([]);
    const [highlightedLinkPairs, setHighlightedLinkPairs] = useState([]); // Array of {from, to}
    const [nodesToMarkDelete, setNodesToMarkDelete] = useState([]);
    // Local ephemeral nodes during creation before they are linked to the main list state
    const [floatingNodes, setFloatingNodes] = useState([]);

    const [explanation, setExplanation] = useState('');
    const [complexity, setComplexity] = useState('');

    const refreshState = useCallback(() => {
        listApi.getState().then(data => {
            setNodes(data.nodes || []);
            setHeadId(data.head_id !== undefined ? data.head_id : -1);
            setFloatingNodes([]); // Clear ephemeral state
        }).catch(console.error);
    }, []);

    const handleStep = useCallback((step, index, isReversing = false) => {
        // Evaluate the action
        switch (step.action) {
            case 'create_node':
                if (!isReversing) {
                    setFloatingNodes(prev => [...prev, { id: step.to, value: step.value }]);
                }
                setHighlightedNodeIds([step.to]);
                setExplanation(`Creating a new node in memory with value ${step.value}.`);
                break;
            case 'highlight_head':
                setHighlightedNodeIds([step.to]);
                setExplanation(`Starting traversal from the head node.`);
                break;
            case 'traverse':
                setHighlightedNodeIds([step.to]);
                setHighlightedLinkPairs([{ from: step.from, to: step.to }]);
                setExplanation(`Traversing pointer from node ${step.from} to node ${step.to}.`);
                break;
            case 'link':
                // Note: In a robust UI, we'd dynamically draw arrows. For here we just note it.
                setHighlightedNodeIds([step.from, step.to]);
                setHighlightedLinkPairs([{ from: step.from, to: step.to }]);
                setExplanation(`Linking node ${step.from} to ${step.to === -1 ? 'null' : 'node ' + step.to}.`);
                break;
            case 'update_head':
                setExplanation(`Updating the Head pointer to node ${step.to}.`);
                break;
            case 'reverse_link':
                setHighlightedNodeIds([step.from, step.to]);
                setHighlightedLinkPairs([{ from: step.from, to: step.to }]);
                setExplanation(`Reversing link pointer for node ${step.from} to point to ${step.to === -1 ? 'null' : 'node ' + step.to}.`);
                break;
            case 'mark_delete':
                if (!isReversing) {
                    setNodesToMarkDelete(prev => [...prev, step.to]);
                }
                setHighlightedNodeIds([step.to]);
                setExplanation(`Identifying node ${step.to} for deletion. Relinking pointers to bypass it.`);
                break;
            case 'delete_node':
                // The actual removal from standard layout will happen on refresh.
                setExplanation(`Deallocating node ${step.to} from memory.`);
                break;
            case 'error_empty':
                setExplanation('Error: List is empty!');
                break;
            case 'error_not_found':
                setExplanation('Error: Value not found in list.');
                break;
            case 'error_short':
                setExplanation('Error: List must have at least 2 elements to reverse.');
                break;
            default:
                break;
        }
    }, []);

    const handleComplete = useCallback(() => {
        setIsExecuting(false);
        setHighlightedNodeIds([]);
        setHighlightedLinkPairs([]);
        setNodesToMarkDelete([]);
        setFloatingNodes([]);
        setExplanation('Operation complete.');
        refreshState();
    }, [refreshState]);

    const { steps, currentIndex, isPlaying, loadTrace, play, pause, stepNext, stepPrev } = useStepEngine(
        handleStep,
        handleComplete,
        1000
    );

    useEffect(() => {
        refreshState();
    }, [refreshState]);

    const handleInsertHead = async () => {
        if (!inputValue || isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await listApi.insertHead(parseInt(inputValue.trim()));
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
            setInputValue('');
        } catch (error) {
            console.error("Failed to insert head", error);
            setIsExecuting(false);
        }
    };

    const handleInsertTail = async () => {
        if (!inputValue || isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await listApi.insertTail(parseInt(inputValue.trim()));
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
            setInputValue('');
        } catch (error) {
            console.error("Failed to insert tail", error);
            setIsExecuting(false);
        }
    };

    const handleDelete = async () => {
        if (!inputValue || isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await listApi.delete(parseInt(inputValue.trim()));
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
            setInputValue('');
        } catch (error) {
            console.error("Failed to delete", error);
            setIsExecuting(false);
        }
    };

    const handleReverse = async () => {
        if (isExecuting) return;
        setIsExecuting(true);
        try {
            const trace = await listApi.reverse();
            setComplexity(trace.complexity);
            loadTrace(trace.steps);
        } catch (error) {
            console.error("Failed to reverse", error);
            setIsExecuting(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-4">Linked List Visualizer</h2>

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
                    onClick={handleInsertHead}
                    disabled={isExecuting || !inputValue}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Insert Head
                </button>
                <button
                    onClick={handleInsertTail}
                    disabled={isExecuting || !inputValue}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Insert Tail
                </button>
                <button
                    onClick={handleDelete}
                    disabled={isExecuting || !inputValue}
                    className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Delete Value
                </button>
                <button
                    onClick={handleReverse}
                    disabled={isExecuting || nodes.length < 2}
                    className="bg-purple-500 hover:bg-purple-600 text-white font-medium py-2 px-4 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                >
                    Reverse List
                </button>
            </div>

            <div className="flex-grow flex flex-col items-start justify-center min-h-[300px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl relative overflow-x-auto overflow-y-hidden mb-6 p-10">

                <div className="flex items-center gap-2">
                    {/* Head Pointer UI */}
                    <div className="flex items-center shrink-0">
                        <div className="bg-slate-800 text-white font-bold px-3 py-2 rounded shadow-md mr-2">
                            HEAD
                        </div>
                        {headId !== -1 && <ArrowRight className="text-slate-800 mr-2" />}
                        {headId === -1 && <span className="font-mono text-slate-400">null</span>}
                    </div>

                    <AnimatePresence>
                        {nodes.map((node) => {
                            const isHighlighted = highlightedNodeIds.includes(node.id);
                            const isMarkedDelete = nodesToMarkDelete.includes(node.id);
                            const hasLinkTraversed = highlightedLinkPairs.some(p => p.from === node.id);

                            return (
                                <motion.div
                                    key={`node-${node.id}`}
                                    layout
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{
                                        opacity: isMarkedDelete ? 0.3 : 1,
                                        scale: isHighlighted ? 1.05 : 1,
                                    }}
                                    exit={{ opacity: 0, scale: 0.5, y: 50 }}
                                    className="flex items-center shrink-0"
                                >
                                    <div className={`flex items-stretch border-2 rounded-lg shadow-sm overflow-hidden transition-colors ${isHighlighted ? 'border-blue-500' : 'border-slate-400'} ${isMarkedDelete ? 'bg-red-50 border-red-400' : 'bg-white'}`}>
                                        <div className={`px-4 py-3 text-lg font-bold border-r-2 ${isHighlighted ? 'border-blue-500 text-blue-700' : 'border-slate-400 text-slate-800'} ${isMarkedDelete ? 'border-red-400 text-red-700' : ''}`}>
                                            {node.value}
                                        </div>
                                        <div className="px-2 py-3 bg-slate-100 flex items-center justify-center relative">
                                            <div className="w-2 h-2 rounded-full bg-slate-800"></div>
                                        </div>
                                    </div>

                                    {/* Link arrow to next node */}
                                    <div className={`w-12 flex justify-center ${hasLinkTraversed ? 'text-blue-500' : 'text-slate-400'} ${isMarkedDelete ? 'opacity-30' : ''}`}>
                                        {node.next_id !== -1 ? (
                                            <ArrowRight size={24} className={hasLinkTraversed ? 'stroke-[3px]' : ''} />
                                        ) : (
                                            <span className="font-mono text-sm ml-2">null</span>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>

                {/* Ephemeral newly created nodes not yet inserted */}
                {floatingNodes.length > 0 && (
                    <div className="absolute bottom-6 left-10 flex gap-4">
                        <div className="text-sm font-semibold text-slate-500 mb-2 absolute -top-6">Floating (New Node)</div>
                        {floatingNodes.map(node => (
                            <motion.div
                                key={`float-${node.id}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-stretch border-2 border-emerald-500 bg-emerald-50 rounded-lg shadow-md overflow-hidden"
                            >
                                <div className="px-4 py-3 text-lg font-bold border-r-2 border-emerald-500 text-emerald-700">
                                    {node.value}
                                </div>
                                <div className="px-2 py-3 bg-emerald-100 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-emerald-800"></div>
                                </div>
                                <div className="w-8 flex items-center justify-center text-emerald-600">
                                    <ArrowRight size={20} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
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
