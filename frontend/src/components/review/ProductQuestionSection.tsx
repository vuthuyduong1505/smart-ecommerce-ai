import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Send, ShieldCheck, MessageSquare } from 'lucide-react';
import { questionService, type ProductQuestion } from '../../services/questionService';
import { useAuth } from '../../contexts/AuthContext';

interface ProductQuestionSectionProps {
  productId: string;
  productName: string;
}

export const ProductQuestionSection: React.FC<ProductQuestionSectionProps> = ({ productId, productName }) => {
  const { isAuthenticated } = useAuth();
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await questionService.getProductQuestions(productId, 0, 10);
      setQuestions(res.content);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (newQuestion.trim().length < 5) {
      setError('Vui lòng nhập câu hỏi tối thiểu 5 ký tự.');
      return;
    }
    try {
      setSubmitting(true);
      await questionService.askQuestion(productId, newQuestion.trim());
      setNewQuestion('');
      setSuccess('Câu hỏi của bạn đã được gửi thành công!');
      loadQuestions();
    } catch (err: any) {
      setError(err.message || 'Không thể gửi câu hỏi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="qa" className="bg-white rounded-3xl border border-slate-200/80 p-6 lg:p-8 shadow-xs scroll-mt-24">
      <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#0D3B2E]" />
            Hỏi & Đáp về {productName}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Đặt câu hỏi về cấu hình, nâng cấp hoặc bảo hành để được đội ngũ kỹ thuật SMARTLAP giải đáp.
          </p>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
          {questions.length} câu hỏi
        </span>
      </div>

      {/* Ask Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-6 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Ví dụ: Máy này có nâng cấp thêm được RAM hoặc SSD không?"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-[#0D3B2E] outline-hidden"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Đang gửi...' : 'Gửi câu hỏi'}</span>
            </button>
          </div>
          {error && <p className="text-xs text-[#0D3B2E] font-medium">{error}</p>}
          {success && <p className="text-xs text-emerald-600 font-medium">{success}</p>}
        </form>
      ) : (
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs text-slate-600">Đăng nhập để đặt câu hỏi cho sản phẩm này.</span>
          <Link to="/login" className="text-xs font-bold text-[#0D3B2E] hover:underline">
            Đăng nhập ngay →
          </Link>
        </div>
      )}

      {/* List */}
      {loading ? (
        <p className="text-xs text-slate-400 py-4">Đang tải câu hỏi...</p>
      ) : questions.length === 0 ? (
        <div className="py-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
          <MessageSquare className="w-8 h-8 text-slate-300" />
          <span>Chưa có câu hỏi nào. Hãy là người đầu tiên đặt câu hỏi!</span>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <div key={q.id} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-900">{q.userFullName}</span>
                  <span className="text-[11px] text-slate-400 ml-2">
                    {new Date(q.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </div>
              <p className="text-sm font-medium text-slate-800">{q.content}</p>

              {q.answers && q.answers.length > 0 && (
                <div className="pl-4 border-l-2 border-[#0D3B2E] space-y-2 mt-2">
                  {q.answers.map((ans) => (
                    <div key={ans.id} className="bg-white rounded-xl p-3 border border-slate-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0D3B2E]" />
                        <span className="text-xs font-bold text-[#0D3B2E]">{ans.userFullName}</span>
                        <span className="text-[10px] text-slate-400">
                          · {new Date(ans.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700">{ans.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
