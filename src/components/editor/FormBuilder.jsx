import React, { useCallback, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Panel,
  MarkerType,
  EdgeLabelRenderer
} from 'reactflow';
import 'reactflow/dist/style.css';

import useStore from '../../store/useStore';
import SectionNode from '../nodes/SectionNode';
import QuestionNode from '../nodes/QuestionNode';
import { Plus, Save, Play, Trash2, ChevronRight, ChevronLeft, Menu, X } from 'lucide-react';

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
    deleteEdge,
    saveToLocalStorage
  } = useStore();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const reactFlowWrapper = useRef(null);

  const onAddNewSection = () => {
    addNode('section', { x: 100, y: 100 });
  };

  const onAddNewQuestion = () => {
    addNode('question', { x: 100, y: 100 });
  };

  const edgeWithStyling = edges.map(edge => {
    let style = { strokeWidth: 2, stroke: '#94a3b8' };
    let markerEnd = { type: MarkerType.ArrowClosed, color: '#94a3b8' };

    if (edge.sourceHandle === 'cond-true') {
      style = { stroke: '#22c55e', strokeWidth: 3 };
      markerEnd = { type: MarkerType.ArrowClosed, color: '#22c55e' };
    } else if (edge.sourceHandle === 'cond-false') {
      style = { stroke: '#ef4444', strokeWidth: 3 };
      markerEnd = { type: MarkerType.ArrowClosed, color: '#ef4444' };
    }

    return {
      ...edge,
      style,
      markerEnd,
      data: { onDelete: () => deleteEdge(edge.id) }
    };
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
        onEdgeClick={(event, edge) => {
          if (window.confirm('Biztosan törölni szeretné ezt a kapcsolatot?')) {
            deleteEdge(edge.id);
          }
        }}
        fitView
      >
        <Background color="#f1f5f9" gap={20} />
        <Controls className="!bg-white !shadow-xl !border-none !rounded-xl overflow-hidden" />

        {/* Toggle Button for Sidebar */}
        <Panel position="top-right" className="z-50">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-3 bg-white rounded-2xl shadow-2xl border border-gray-100 text-indigo-600 hover:bg-gray-50 transition-all"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </Panel>

        {/* Collapsible Sidebar */}
        {isSidebarOpen && (
          <Panel position="top-right" className="mt-14">
            <div className="bg-white/90 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-white flex flex-col gap-4 min-w-[220px] animate-in fade-in slide-in-from-right-4 duration-200">
              <div>
                <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3 ml-1">Elem hozzáadása</h3>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={onAddNewSection}
                    className="flex items-center gap-3 px-4 py-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all text-xs font-bold"
                  >
                    <Plus size={16} /> Új Szekció
                  </button>
                  <button
                    onClick={onAddNewQuestion}
                    className="flex items-center gap-3 px-4 py-3 bg-purple-600 text-white rounded-2xl shadow-lg shadow-purple-100 hover:bg-purple-700 hover:-translate-y-0.5 transition-all text-xs font-bold"
                  >
                    <Plus size={16} /> Új Kérdés
                  </button>
                </div>
              </div>

              <div className="h-px bg-gray-100" />

              <div>
                <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-3 ml-1">Műveletek</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={saveToLocalStorage}
                    className="flex flex-col items-center justify-center gap-1 p-3 bg-gray-50 text-gray-700 rounded-2xl hover:bg-gray-100 transition-all text-[10px] font-bold border border-gray-100"
                    title="Mentés"
                  >
                    <Save size={18} />
                    Mentés
                  </button>
                  <button
                    onClick={onPreview}
                    className="flex flex-col items-center justify-center gap-1 p-3 bg-green-50 text-green-700 rounded-2xl hover:bg-green-100 transition-all text-[10px] font-bold border border-green-100"
                    title="Előnézet"
                  >
                    <Play size={18} />
                    Indítás
                  </button>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 p-3 rounded-2xl text-[10px] text-amber-700 font-medium leading-relaxed">
                <p><strong>Tipp:</strong> Törléshez kattintson az összekötő vonalra vagy a kártyán lévő kuka ikonra.</p>
              </div>
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
};

export default FormBuilder;
