import { useState, useRef, useCallback } from 'react';

/**
 * Custom hook for managing step-by-step trace animations.
 * @param {Function} onStep - Callback fired when a step executes.
 * @param {Function} onComplete - Callback fired when trace is fully executed.
 * @param {number} delayMs - Delay between steps in ms.
 */
export function useStepEngine(onStep, onComplete, delayMs = 600) {
    const [steps, setSteps] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [isPlaying, setIsPlaying] = useState(false);

    // Using refs for interval and latest state to avoid dependency cycles in effects
    const intervalRef = useRef(null);
    const stateRef = useRef({ steps, currentIndex });

    // Keep refs in sync
    stateRef.current = { steps, currentIndex };

    const stopTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const play = useCallback(() => {
        if (stateRef.current.currentIndex >= stateRef.current.steps.length - 1) return;
        setIsPlaying(true);
        stopTimer();

        intervalRef.current = setInterval(() => {
            const { steps: currentSteps, currentIndex: idx } = stateRef.current;
            if (idx >= currentSteps.length - 1) {
                stopTimer();
                setIsPlaying(false);
                if (onComplete) onComplete();
            } else {
                const nextIndex = idx + 1;
                setCurrentIndex(nextIndex);
                if (onStep) onStep(currentSteps[nextIndex], nextIndex);
            }
        }, delayMs);
    }, [delayMs, onStep, onComplete, stopTimer]);

    const pause = useCallback(() => {
        setIsPlaying(false);
        stopTimer();
    }, [stopTimer]);

    const stepNext = useCallback(() => {
        pause();
        const { steps: currentSteps, currentIndex: idx } = stateRef.current;
        if (idx < currentSteps.length - 1) {
            const nextIndex = idx + 1;
            setCurrentIndex(nextIndex);
            if (onStep) onStep(currentSteps[nextIndex], nextIndex);
            if (nextIndex >= currentSteps.length - 1 && onComplete) onComplete();
        }
    }, [pause, onStep, onComplete]);

    const stepPrev = useCallback(() => {
        pause();
        const { steps: currentSteps, currentIndex: idx } = stateRef.current;
        if (idx > 0) {
            const prevIndex = idx - 1;
            setCurrentIndex(prevIndex);
            // Notice: stepping backwards might require a distinct handler to *undo* actions in the UI
            // For now, returning the *target* state or re-applying from 0 to prevIndex is safest.
            if (onStep) onStep(currentSteps[prevIndex], prevIndex, true);
        }
    }, [pause, onStep]);

    const loadTrace = useCallback((newSteps) => {
        pause();
        setSteps(newSteps);
        setCurrentIndex(-1);
        // Automatically start playing when loaded
        setTimeout(() => {
            play();
        }, 50);
    }, [pause, play]);

    return {
        steps,
        currentIndex,
        isPlaying,
        loadTrace,
        play,
        pause,
        stepNext,
        stepPrev,
    };
}
