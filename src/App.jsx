import React, { useState, useEffect } from 'react';
import FormBuilder from './components/editor/FormBuilder';
import FormPreview from './components/preview/FormPreview';
import useStore from './store/useStore';

function App() {
  const [mode, setMode] = useState('editor'); // 'editor' | 'preview'
  const loadFromLocalStorage = useStore((state) => state.loadFromLocalStorage);

  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  return (
    <div className="h-screen w-screen bg-gray-50 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M10 13l2 2 4-4"/></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">FormFlow Prototípus</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Node-alapú űrlapépítő</p>
          </div>
        </div>

        <div className="bg-gray-100 p-1 rounded-lg flex gap-1">
          <button
            onClick={() => setMode('editor')}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${mode === 'editor' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Szerkesztő
          </button>
          <button
            onClick={() => setMode('preview')}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${mode === 'preview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Előnézet
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        {mode === 'editor' ? (
          <FormBuilder onPreview={() => setMode('preview')} />
        ) : (
          <FormPreview onBack={() => setMode('editor')} />
        )}
      </main>
    </div>
  );
}

export default App;
