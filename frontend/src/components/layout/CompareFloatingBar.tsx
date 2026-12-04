import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, X, ArrowRight } from 'lucide-react';
import { useCompare } from '../../contexts/CompareContext';

export const CompareFloatingBar: React.FC = () => {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();

  if (compareItems.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-4xl bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/80 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-3 overflow-x-auto w-full sm:w-auto">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 shrink-0">
          <Scale className="w-4 h-4" />
          <span>So sánh ({compareItems.length}/4):</span>
        </div>
        <div className="flex items-center gap-2">
          {compareItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1 text-xs max-w-[160px]"
            >
              <span className="truncate font-medium">{item.name}</span>
              <button
                onClick={() => removeFromCompare(item.id)}
                className="text-slate-400 hover:text-emerald-300 shrink-0"
                title="Bỏ khỏi so sánh"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={clearCompare}
          className="px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          Xóa hết
        </button>
        <Link
          to="/compare"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D3B2E] hover:bg-[#145341] text-white text-xs font-bold transition-colors"
        >
          <span>So sánh ngay</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
