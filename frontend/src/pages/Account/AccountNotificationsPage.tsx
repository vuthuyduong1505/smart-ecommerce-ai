import React, { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck, CircleDot } from 'lucide-react';
import { notificationService, type NotificationItem } from '../../services/notificationService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AccountNotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationService.getMyNotifications(0, 20);
      setItems(res.content);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id: string) => {
    await notificationService.markAsRead(id);
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, isRead: true } : it)));
  };

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    setItems((prev) => prev.map((it) => ({ ...it, isRead: true })));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#0D3B2E]" /> Thông Báo Của Tôi
          </h1>
          <p className="text-xs text-slate-500 mt-1">Cập nhật trạng thái đơn hàng và thông tin từ hệ thống.</p>
        </div>
        {items.some((i) => !i.isRead) && (
          <button
            onClick={handleMarkAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors"
          >
            <CheckCheck className="w-4 h-4" /> Đánh dấu tất cả đã đọc
          </button>
        )}
      </div>

      {loading ? <LoadingSpinner /> : items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          Bạn chưa có thông báo nào.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && handleMarkRead(n.id)}
              className={`p-5 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                n.isRead ? 'bg-white' : 'bg-[#E6EFE3]/40 hover:bg-[#E6EFE3]/70'
              }`}
            >
              <div className="flex items-start gap-3">
                <CircleDot className={`w-4 h-4 mt-0.5 shrink-0 ${n.isRead ? 'text-slate-300' : 'text-[#0D3B2E]'}`} />
                <div>
                  <p className={`text-sm ${n.isRead ? 'font-semibold text-slate-700' : 'font-bold text-slate-900'}`}>
                    {n.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {new Date(n.createdAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              {!n.isRead && (
                <span className="px-2 py-0.5 rounded-full bg-[#0D3B2E] text-white text-[10px] font-bold shrink-0">
                  Mới
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
