import React, { useState, useEffect, useMemo } from 'react';
import useStore from '../../store/useStore';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

const FormPreview = ({ onBack }) => {
  const { nodes, edges } = useStore();
  const [currentNodeId, setCurrentNodeId] = useState(null);
  const [history, setHistory] = useState([]);
  const [formValues, setFormValues] = useState({});

  useEffect(() => {
    const startNode = nodes.find(n => n.type === 'section') || nodes[0];
    if (startNode) {
      setCurrentNodeId(startNode.id);
    }
  }, [nodes]);

  const currentNode = useMemo(() => nodes.find(n => n.id === currentNodeId), [nodes, currentNodeId]);

  const getSequentialChain = (startId) => {
    const chain = [];
    let currentId = startId;

    while (true) {
      const edge = edges.find(e => e.source === currentId && e.sourceHandle === 'seq');
      if (!edge) break;

      const nextNode = nodes.find(n => n.id === edge.target);
      if (!nextNode || nextNode.type === 'section') break;
      if (chain.find(n => n.id === nextNode.id)) break;

      chain.push(nextNode);
      currentId = nextNode.id;
    }
    return chain;
  };

  const sequentialChain = useMemo(() => {
    if (!currentNode || currentNode.type === 'section') return [];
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
        <p className="text-gray-500 mb-4">Nincs megjeleníthető tartalom.</p>
        <button onClick={onBack} className="text-indigo-600 font-bold">Vissza</button>
      </div>
    );
  }

  // Traversal logic to include conditional results in the same view if they are connected
  const renderChain = () => {
    const items = [];

    // Add current node
    items.push(currentNode);

    // If current node is a question, check its conditionals and its sequence
    if (currentNode.type === 'question') {
      // 1. Check if conditional is met
      let conditionalNodeId = null;
      if (currentNode.data.questionType === 'yesno') {
        const choice = formValues[currentNode.id];
        if (choice) {
          const handleId = choice === 'yes' ? 'cond-true' : 'cond-false';
          conditionalNodeId = edges.find(e => e.source === currentNode.id && e.sourceHandle === handleId)?.target;
        }
      } else if (currentNode.data.questionType === 'numeric') {
        const val = formValues[currentNode.id];
        if (val !== undefined && val !== '') {
          const isAbove = Number(val) >= (currentNode.data.threshold || 0);
          const handleId = isAbove ? 'cond-true' : 'cond-false';
          conditionalNodeId = edges.find(e => e.source === currentNode.id && e.sourceHandle === handleId)?.target;
        }
      }

      const conditionalNode = nodes.find(n => n.id === conditionalNodeId);
      if (conditionalNode && conditionalNode.type === 'question') {
        items.push(conditionalNode);
      }

      // 2. Check sequential
      const sequentialNodeId = edges.find(e => e.source === currentNode.id && e.sourceHandle === 'seq')?.target;
      const sequentialNode = nodes.find(n => n.id === sequentialNodeId);
      if (sequentialNode && sequentialNode.type === 'question') {
        items.push(sequentialNode);
      }
    }

    return items;
  };

  // Simplified view for the requirements:
  // If A has conditional C and sequential B:
  // Show A.
  // If A is answered -> Show C (if condition met) AND B.

  const activeItems = useMemo(() => {
    if (!currentNode) return [];
    if (currentNode.type === 'section') return [currentNode];

    const items = [{ node: currentNode, isActive: true }];

    // Check sequential
    const seqEdge = edges.find(e => e.source === currentNode.id && e.sourceHandle === 'seq');
    const seqNode = nodes.find(n => n.id === seqEdge?.target);

    // Check conditional
    let condNodeId = null;
    const val = formValues[currentNode.id];
    if (currentNode.data.questionType === 'yesno' && val) {
      condNodeId = edges.find(e => e.source === currentNode.id && e.sourceHandle === (val === 'yes' ? 'cond-true' : 'cond-false'))?.target;
    } else if (currentNode.data.questionType === 'numeric' && val !== undefined && val !== '') {
      const isAbove = Number(val) >= (currentNode.data.threshold || 0);
      condNodeId = edges.find(e => e.source === currentNode.id && e.sourceHandle === (isAbove ? 'cond-true' : 'cond-false'))?.target;
    }
    const condNode = nodes.find(n => n.id === condNodeId);

    if (condNode && condNode.type === 'question') {
       items.push({ node: condNode, isConditional: true, isLast: !edges.some(e => e.source === condNode.id) });
    }

    if (seqNode && seqNode.type === 'question') {
       items.push({ node: seqNode, isSequential: true, isLast: !edges.some(e => e.source === seqNode.id) });
    }

    return items;
  }, [currentNode, edges, nodes, formValues]);

  return (
    <div className="w-full h-full bg-gray-50 overflow-y-auto px-4 py-8 md:py-12">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <button onClick={handleBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 font-medium">
            <ArrowLeft size={18} /> Vissza
          </button>
          <button onClick={resetForm} className="text-gray-300 hover:text-red-500 transition-colors">
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="space-y-6">
          {currentNode.type === 'section' ? (
            <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100 text-center">
              <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{currentNode.data.label}</h2>
              <button
                onClick={() => handleNext(null, currentNodeId)}
                className="mt-8 px-12 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 mx-auto"
              >
                Kezdés <ArrowRight size={20} />
              </button>
            </div>
          ) : (
            activeItems.map((item, index) => (
              <div key={item.node.id} className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <QuestionItem
                  node={item.node}
                  value={formValues[item.node.id]}
                  onChange={(val) => updateValue(item.node.id, val)}
                  isLast={index === activeItems.length - 1}
                  onNext={(choice) => handleNext(choice, item.node.id)}
                />
              </div>
            ))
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
        {node.data.questionText || '...'}
      </h2>

      {node.data.questionType === 'yesno' ? (
        <div className="grid grid-cols-2 gap-4">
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
            placeholder="Érték..."
          />
          {isLast && (
            <button
              disabled={!value}
              onClick={() => onNext()}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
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
