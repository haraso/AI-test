import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { HelpCircle } from 'lucide-react';
import useStore from '../../store/useStore';

const QuestionNode = ({ id, data, selected }) => {
  const updateNodeData = useStore((state) => state.updateNodeData);

  const onTypeChange = (e) => {
    updateNodeData(id, { questionType: e.target.value });
  };

  const onTextChange = (e) => {
    updateNodeData(id, { questionText: e.target.value });
  };

  const onThresholdChange = (e) => {
    updateNodeData(id, { threshold: Number(e.target.value) });
  };

  return (
    <div className={`px-5 py-4 shadow-2xl rounded-2xl bg-white border-2 transition-all ${selected ? 'border-purple-500 ring-4 ring-purple-50' : 'border-gray-100 hover:border-gray-200'} min-w-[280px]`}>
      <div className="flex items-center pb-3 border-b border-gray-50 mb-4">
        <div className="rounded-lg p-1.5 bg-purple-50 text-purple-600 mr-2">
          <HelpCircle size={14} />
        </div>
        <div className="font-bold text-xs text-gray-500 uppercase tracking-wider">Kérdés beállításai</div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 ml-1">Kérdés szövege</label>
          <textarea
            className="w-full text-sm font-medium p-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none transition-all"
            rows="2"
            value={data.questionText || ''}
            onChange={onTextChange}
            placeholder="Írja be a kérdést..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 ml-1">Típus</label>
            <select
              className="w-full text-xs font-bold p-2.5 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer"
              value={data.questionType}
              onChange={onTypeChange}
            >
              <option value="yesno">Igen / Nem</option>
              <option value="numeric">Szám</option>
            </select>
          </div>

          {data.questionType === 'numeric' && (
            <div>
              <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1.5 ml-1">Határ</label>
              <input
                type="number"
                className="w-full text-xs font-bold p-2.5 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                value={data.threshold}
                onChange={onThresholdChange}
              />
            </div>
          )}
        </div>
      </div>

      {/* Handles */}
      <Handle type="target" position={Position.Top} className="w-2.5 h-2.5 bg-purple-400 border-2 border-white !-top-1.5" />

      {/* Sequence Output */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="seq"
        className="w-2.5 h-2.5 bg-gray-300 border-2 border-white !-bottom-1.5"
      />

      {/* Conditional Outputs */}
      <div className="absolute -left-3 top-1/2 -translate-y-1/2 flex flex-col items-center">
        <Handle
          type="source"
          position={Position.Left}
          id="cond-false"
          className="w-4 h-4 bg-red-400 border-2 border-white hover:scale-125 transition-transform"
        />
        <span className="text-[7px] mt-6 font-black text-red-500 uppercase tracking-tighter bg-white px-1 shadow-sm rounded border border-red-50">
          {data.questionType === 'yesno' ? 'Nem' : '< Határ'}
        </span>
      </div>

      <div className="absolute -right-3 top-1/2 -translate-y-1/2 flex flex-col items-center">
        <Handle
          type="source"
          position={Position.Right}
          id="cond-true"
          className="w-4 h-4 bg-green-400 border-2 border-white hover:scale-125 transition-transform"
        />
        <span className="text-[7px] mt-6 font-black text-green-500 uppercase tracking-tighter bg-white px-1 shadow-sm rounded border border-green-50">
          {data.questionType === 'yesno' ? 'Igen' : '>= Határ'}
        </span>
      </div>
    </div>
  );
};

export default memo(QuestionNode);
