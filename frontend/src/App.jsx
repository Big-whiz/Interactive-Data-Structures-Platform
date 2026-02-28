import { useState, useEffect } from 'react'
import StackVisualizer from './components/StackVisualizer'
import QueueVisualizer from './components/QueueVisualizer'
import LinkedListVisualizer from './components/LinkedListVisualizer'
import { Moon, Sun } from 'lucide-react'
import './index.css'

function App() {
    const [activeTab, setActiveTab] = useState('stack');
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDark]);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100 p-8 font-sans transition-colors duration-200">
            <header className="max-w-5xl mx-auto mb-8 relative">
                <div className="text-center">
                    <h1 className="text-4xl font-extrabold text-blue-600 dark:text-blue-400 mb-2">
                        Interactive Data Structures
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                        Learn algorithms through step-by-step visualization and analysis.
                    </p>
                </div>
                <button
                    onClick={() => setIsDark(!isDark)}
                    className="absolute right-0 top-0 p-3 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                    title="Toggle Dark Mode"
                >
                    {isDark ? <Sun className="text-yellow-500" size={24} /> : <Moon className="text-slate-700" size={24} />}
                </button>
            </header>

            <nav className="max-w-4xl mx-auto mb-6 flex justify-center space-x-2">
                <button
                    onClick={() => setActiveTab('stack')}
                    className={`px-6 py-2 rounded-full font-semibold transition-all shadow-sm border ${activeTab === 'stack' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 border-gray-200 dark:border-slate-600'}`}
                >
                    Stack
                </button>
                <button
                    onClick={() => setActiveTab('queue')}
                    className={`px-6 py-2 rounded-full font-semibold transition-all shadow-sm border ${activeTab === 'queue' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 border-gray-200 dark:border-slate-600'}`}
                >
                    Queue
                </button>
                <button
                    onClick={() => setActiveTab('linkedlist')}
                    className={`px-6 py-2 rounded-full font-semibold transition-all shadow-sm border ${activeTab === 'linkedlist' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 border-gray-200 dark:border-slate-600'}`}
                >
                    Linked List
                </button>
            </nav>

            <main className="max-w-4xl mx-auto">
                {activeTab === 'stack' && <StackVisualizer />}
                {activeTab === 'queue' && <QueueVisualizer />}
                {activeTab === 'linkedlist' && <LinkedListVisualizer />}
            </main>
        </div>
    )
}

export default App
