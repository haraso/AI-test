import React, { useState, useEffect, useMemo } from 'react';
import useStore from '../../store/useStore';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

const FormPreview = ({ onBack }) => {
  const { nodes, edges } = useStore();
  const [currentNodeId, setCurrentNodeId] = useState(null);
  const [history, setHistory] = useState([]);
  const [formValues, setFormValues] = useState({});

  // Start with the first section
  useEffect(() => {
    const startNode = nodes.find(n => n.type === 'section') || nodes[0];
    if (startNode) {
      setCurrentNodeId(startNode.id);
    }
  }, [nodes]);

  const currentNode = useMemo(() => nodes.find(n => n.id === currentNodeId), [nodes, currentNodeId]);

  // Find all sequential nodes connected to this node's bottom
  const getSequentialChain = (startId) => {
    const chain = [];
    let currentId = startId;

    while (true) {
      const edge = edges.find(e => e.source === currentId && e.sourceHandle === 'seq');
      if (!edge) break;

      const nextNode = nodes.find(n => n.id === edge.target);
      if (!nextNode || nextNode.type === 'section') break;

      // If we find a question, check if it's already in the chain to avoid infinite loops
      if (chain.find(n => n.id === nextNode.id)) break;

      chain.push(nextNode);
      currentId = nextNode.id;
    }
    return chain;
  };

  const sequentialChain = useMemo(() => {
    if (!currentNode) return [];
    if (currentNode.type === 'section') return [];
    return getSequentialChain(currentNodeId);
  }, [currentNode, edges, nodes, currentNodeId]);

  const handleNext = (choice, lastNodeId) => {
    const lastNode = nodes.find(n => n.id === lastNodeId);
    if (!lastNode) return;

    let nextNodeId = null;

    if (lastNode.type === 'section') {
      const edge = edges.find(e => e.source === lastNodeId);
      if (edge) nextNodeId = edge.target;
    } else if (lastNode.type === 'question') {
      if (lastNode.data.questionType === 'yesno') {
        const handleId = choice === 'yes' ? 'cond-true' : 'cond-false';
        const edge = edges.find(e => e.source === lastNodeId && e.sourceHandle === handleId);
        nextNodeId = edge ? edge.target : edges.find(e => e.source === lastNodeId && e.sourceHandle === 'seq')?.target;
      } else if (lastNode.data.questionType === 'numeric') {
        const val = Number(formValues[lastNodeId] || 0);
        const isAbove = val >= (lastNode.data.threshold || 0);
        const handleId = isAbove ? 'cond-true' : 'cond-false';
        const edge = edges.find(e => e.source === lastNodeId && e.sourceHandle === handleId);
        nextNodeId = edge ? edge.target : edges.find(e => e.source === lastNodeId && e.sourceHandle === 'seq')?.target;
      }
    }

    if (nextNodeId) {
      setHistory([...history, currentNodeId]);
      setCurrentNodeId(nextNodeId);
    } else {
      alert('Az űrlap véget ért.');
    }
  };

  const handleBack = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory(history.slice(0, -1));
      setCurrentNodeId(prev);
    } else {
      onBack();
    }
  };

  const resetForm = () => {
    const startNode = nodes.find(n => n.type === 'section') || nodes[0];
    setCurrentNodeId(startNode?.id);
    setHistory([]);
    setFormValues({});
  };

  const updateValue = (nodeId, value) => {
    setFormValues(prev => ({ ...prev, [nodeId]: value }));
  };

  if (!currentNode) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <p className="text-gray-500 mb-4">Nincs megjeleníthető tartalom. Adjon hozzá szekciókat és kérdéseket a szerkesztőben!</p>
        <button onClick={onBack} className="text-indigo-600 font-bold">Vissza a szerkesztőhöz</button>
      </div>
    );
  }

  const lastInChain = sequentialChain.length > 0 ? sequentialChain[sequentialChain.length - 1] : currentNode;

  return (
    <div className="w-full h-full bg-gray-50 overflow-y-auto px-4 py-8 md:py-12">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <button onClick={handleBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 font-medium transition-colors">
            <ArrowLeft size={18} /> Vissza
          </button>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">
             {currentNode.type === 'section' ? 'Szekció kezdete' : 'Kérdések'}
          </div>
          <button onClick={resetForm} className="text-gray-300 hover:text-red-500 transition-colors" title="Újraindítás">
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="space-y-6">
          {currentNode.type === 'section' ? (
            <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100 text-center">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>
              </div>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{currentNode.data.label}</h2>
              <p className="text-gray-500 mb-8">Készen áll az űrlap kitöltésére? Kattintson a gombra a kezdéshez.</p>
              <button
                onClick={() => handleNext(null, currentNodeId)}
                className="w-full md:w-auto px-12 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-3 mx-auto"
              >
                Kezdés <ArrowRight size={20} />
              </button>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                <QuestionItem
                  node={currentNode}
                  value={formValues[currentNode.id]}
                  onChange={(val) => updateValue(currentNode.id, val)}
                  isLast={sequentialChain.length === 0}
                  onNext={(choice) => handleNext(choice, currentNode.id)}
                />
              </div>

              {sequentialChain.map((node, index) => (
                <div key={node.id} className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                  <QuestionItem
                    node={node}
                    value={formValues[node.id]}
                    onChange={(val) => updateValue(node.id, val)}
                    isLast={index === sequentialChain.length - 1}
                    onNext={(choice) => handleNext(choice, node.id)}
                  />
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const QuestionItem = ({ node, value, onChange, isLast, onNext }) => {
  return (
    <div>
      <span className="inline-block px-3 py-1 bg-purple-50 text-purple-600 text-[10px] font-black uppercase tracking-widest rounded-lg mb-6">
        Kérdés
      </span>
      <h2 className="text-2xl font-extrabold text-gray-900 mb-8 leading-tight">
        {node.data.questionText || 'Üres kérdés?'}
      </h2>

      {node.data.questionType === 'yesno' ? (
        <div className={`grid ${isLast ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
          <button
            onClick={() => {
              onChange('no');
              if (isLast) onNext('no');
            }}
            className={`py-4 border-2 rounded-2xl font-bold transition-all ${value === 'no' ? 'bg-red-50 border-red-200 text-red-700' : 'border-gray-50 hover:bg-gray-50 text-gray-600'}`}
          >
            Nem
          </button>
          <button
            onClick={() => {
              onChange('yes');
              if (isLast) onNext('yes');
            }}
            className={`py-4 border-2 rounded-2xl font-bold transition-all ${value === 'yes' ? 'bg-green-50 border-green-200 text-green-700' : 'border-gray-50 hover:bg-gray-50 text-gray-600'}`}
          >
            Igen
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <input
            type="number"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-4 bg-gray-50 border-none rounded-2xl text-xl font-bold focus:ring-4 focus:ring-purple-50 outline-none transition-all"
            placeholder="Adja meg az értéket..."
          />
          {isLast && (
            <button
              disabled={!value}
              onClick={() => onNext()}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
            >
              Folytatás <ArrowRight size={20} />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FormPreview;
