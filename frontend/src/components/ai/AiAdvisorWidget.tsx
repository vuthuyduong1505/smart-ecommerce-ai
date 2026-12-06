import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, X, Send, Sparkles, Bot } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { aiService, type AiChatTurn, type AiSuggestedProduct } from '../../services/aiService';
import { formatCurrency } from '../../utils/formatters';

interface UiMessage extends AiChatTurn {
  products?: AiSuggestedProduct[];
}

const QUICK_PROMPTS = [
  'Laptop gaming dưới 30 triệu',
  'Màn hình 4K làm đồ họa',
  'Laptop văn phòng mỏng nhẹ',
];

export const AiAdvisorWidget: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      role: 'assistant',
      content: 'Xin chào! Mình là trợ lý AI của SMARTLAP. Bạn đang tìm laptop, PC hay màn hình với ngân sách khoảng bao nhiêu?',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (!isAuthenticated) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: UiMessage = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const historyPayload: AiChatTurn[] = nextMessages
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await aiService.chat(trimmed, historyPayload);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          products: res.suggestedProducts || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Xin lỗi, trợ lý AI hiện đang tạm bận. Bạn vui lòng thử lại sau ít phút nhé.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          title="Trợ lý AI SMARTLAP"
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#0D3B2E] hover:bg-[#145341] text-white shadow-2xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <Sparkles className="w-6 h-6 text-[#DCE8D8]" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-3rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#0D3B2E] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#DCE8D8]" />
              </div>
              <div>
                <p className="text-xs font-bold">Trợ Lý AI SMARTLAP</p>
                <p className="text-[10px] text-[#DCE8D8]">Tư vấn cấu hình theo nhu cầu</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/70">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#0D3B2E] text-white rounded-br-xs'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-xs shadow-2xs'
                  }`}
                >
                  {m.content}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-[88%]">
                    {m.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/products/${p.slug}`}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/80 hover:border-[#0D3B2E] transition-colors shadow-2xs"
                      >
                        {p.thumbnailUrl && (
                          <img
                            src={p.thumbnailUrl}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-contain bg-slate-50 shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] font-extrabold text-red-600">
                            {formatCurrency(p.salePrice)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-[11px] text-slate-400 italic flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 animate-pulse" />
                <span>Đang tìm sản phẩm phù hợp...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-3 py-1.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="px-2.5 py-1 rounded-full bg-[#F4F7F4] hover:bg-[#E6EFE3] text-[#0D3B2E] text-[10px] font-semibold whitespace-nowrap transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập nhu cầu của bạn..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-[#0D3B2E] outline-hidden"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-xl bg-[#0D3B2E] hover:bg-[#145341] text-white disabled:opacity-40 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
