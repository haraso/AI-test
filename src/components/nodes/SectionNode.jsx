import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Layout, Trash2 } from 'lucide-react';
import useStore from '../../store/useStore';

const SectionNode = ({ id, data, selected }) => {
  const updateNodeData = useStore((state) => state.updateNodeData);
  const deleteNode = useStore((state) => state.deleteNode);

  return (
    <div className={`px-4 py-2 shadow-xl rounded-xl bg-white border-2 transition-all ${selected ? 'border-indigo-500 ring-4 ring-indigo-50' : 'border-gray-100 hover:border-gray-200'} min-w-[200px]`}>
      <div className="flex items-center justify-between pb-2 border-b border-gray-50 mb-2">
        <div className="flex items-center">
          <div className="rounded-lg p-1.5 bg-indigo-50 text-indigo-600 mr-2">
            <Layout size={14} />
          </div>
          <div className="font-bold text-xs text-gray-500 uppercase tracking-wider">Szekció</div>
        </div>
        <button
          onClick={() => deleteNode(id)}
          className="text-gray-300 hover:text-red-500 transition-colors p-1"
          title="Törlés"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="py-1">
        <input
          className="w-full text-sm font-semibold p-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          value={data.label}
          onChange={(e) => updateNodeData(id, { label: e.target.value })}
          placeholder="Szekció neve"
        />
      </div>

      <Handle
        type="target"
        position={Position.Top}
        className="w-4 h-4 bg-indigo-400 border-2 border-white !-top-2 shadow-md hover:scale-125 transition-transform"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="seq"
        className="w-4 h-4 bg-indigo-400 border-2 border-white !-bottom-2 shadow-md hover:scale-125 transition-transform"
      />
    </div>
  );
};

export default memo(SectionNode);
