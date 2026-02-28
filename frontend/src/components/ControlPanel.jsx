import React from 'react';
import { Play, Pause, SkipForward, SkipBack } from 'lucide-react';

export default function ControlPanel({ isPlaying, onPlay, onPause, onNext, onPrev, disableNext, disablePrev }) {
    return (
        <div className="flex items-center justify-center space-x-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <button
                onClick={onPrev}
                disabled={disablePrev}
                className="p-2 rounded-full hover:bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Previous Step"
            >
                <SkipBack size={20} />
            </button>

            {isPlaying ? (
                <button
                    onClick={onPause}
                    className="p-3 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                    title="Pause"
                >
                    <Pause size={24} />
                </button>
            ) : (
                <button
                    onClick={onPlay}
                    disabled={disableNext}
                    className="p-3 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Play"
                >
                    <Play size={24} fill="currentColor" />
                </button>
            )}

            <button
                onClick={onNext}
                disabled={disableNext}
                className="p-2 rounded-full hover:bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Next Step"
            >
                <SkipForward size={20} />
            </button>
        </div>
    );
}
