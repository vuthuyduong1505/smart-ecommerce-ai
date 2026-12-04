import React, { useEffect, useState, useCallback } from 'react';
import { HelpCircle, Send, Trash2 } from 'lucide-react';
import { questionService, type ProductQuestion } from '../../services/questionService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminQuestionsPage: React.FC = () => {
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await questionService.getAdminQuestions(0, 20);
      setQuestions(res.content);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleReply = async (id: string) => {
    const content = (replyMap[id] || '').trim();
    if (!content) return;
    try {
      await questionService.answerQuestion(id, content);
      setReplyMap((prev) => ({ ...prev, [id]: '' }));
      load();
    } catch (err: any) {
      alert(err.message || 'Không thể gửi câu trả lời');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xóa câu hỏi này?')) return;
    await questionService.deleteQuestion(id);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
        <HelpCircle className="w-6 h-6 text-[#0D3B2E]" /> Quản Lý Hỏi & Đáp (Q&A)
      </h1>

      {loading ? <LoadingSpinner /> : questions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          Chưa có câu hỏi nào từ khách hàng.
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#0D3B2E] uppercase">{q.productName}</span>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{q.content}</p>
                  <p className="text-[11px] text-slate-400">
                    Người hỏi: {q.userFullName} · {new Date(q.createdAt).toLocaleString('vi-VN')}
                  </p>
                </div>
                <button onClick={() => handleDelete(q.id)} className="p-1.5 text-[#0D3B2E] hover:bg-[#E6EFE3] rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {q.answers.length > 0 && (
                <div className="pl-3 border-l-2 border-emerald-500 space-y-1.5">
                  {q.answers.map((a) => (
                    <div key={a.id} className="text-xs bg-slate-50 p-2.5 rounded-xl">
                      <strong className="text-emerald-700">{a.userFullName}:</strong> {a.content}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <input
                  value={replyMap[q.id] || ''}
                  onChange={(e) => setReplyMap((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Nhập câu trả lời của Admin..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  onClick={() => handleReply(q.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold"
                >
                  <Send className="w-3.5 h-3.5" /> Trả lời
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
