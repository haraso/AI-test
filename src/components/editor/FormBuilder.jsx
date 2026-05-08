import React, { useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Panel,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';

import useStore from '../../store/useStore';
import SectionNode from '../nodes/SectionNode';
import QuestionNode from '../nodes/QuestionNode';
import { Plus, Save, Play, Trash2 } from 'lucide-react';

const nodeTypes = {
  section: SectionNode,
  question: QuestionNode,
};

const defaultEdgeOptions = {
  style: { strokeWidth: 2, stroke: '#94a3b8' },
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#94a3b8',
  },
};

const FormBuilder = ({ onPreview }) => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    saveToLocalStorage
  } = useStore();

  const reactFlowWrapper = useRef(null);

  const onAddNewSection = () => {
    addNode('section', { x: Math.random() * 100, y: Math.random() * 100 });
  };

  const onAddNewQuestion = () => {
    addNode('question', { x: Math.random() * 100, y: Math.random() * 100 });
  };

  const edgeWithStyling = edges.map(edge => {
    if (edge.sourceHandle === 'cond-true') return { ...edge, style: { stroke: '#22c55e', strokeWidth: 3 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' } };
    if (edge.sourceHandle === 'cond-false') return { ...edge, style: { stroke: '#ef4444', strokeWidth: 3 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' } };
    return { ...edge, ...defaultEdgeOptions };
  });

  return (
    <div className="w-full h-full relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edgeWithStyling}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
      >
        <Background color="#f1f5f9" gap={20} />
        <Controls className="!bg-white !shadow-xl !border-none !rounded-xl overflow-hidden" />

        <Panel position="top-right" className="flex flex-col gap-3">
          <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-white flex flex-col gap-2">
            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1 ml-1">Elem hozzáadása</h3>
            <button
              onClick={onAddNewSection}
              className="flex items-center gap-3 px-4 py-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all text-xs font-bold"
            >
              <Plus size={16} /> Új Szekció
            </button>
            <button
              onClick={onAddNewQuestion}
              className="flex items-center gap-3 px-4 py-2.5 bg-purple-600 text-white rounded-xl shadow-lg shadow-purple-200 hover:bg-purple-700 hover:-translate-y-0.5 transition-all text-xs font-bold"
            >
              <Plus size={16} /> Új Kérdés
            </button>

            <div className="h-px bg-gray-100 my-2" />

            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-1 ml-1">Műveletek</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={saveToLocalStorage}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-gray-800 text-white rounded-xl hover:bg-black transition-all text-xs font-bold"
                title="Mentés"
              >
                <Save size={16} />
              </button>
              <button
                onClick={onPreview}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all text-xs font-bold"
                title="Előnézet"
              >
                <Play size={16} />
              </button>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl text-[10px] text-amber-700 font-medium max-w-[200px]">
            <p><strong>Tipp:</strong> Húzzon vonalat a pontok között. A színes pontok a feltételes elágazások!</p>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default FormBuilder;
