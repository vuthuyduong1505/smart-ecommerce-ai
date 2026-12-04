import React, { useState } from 'react';
import { Search, Truck, Package, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { orderService } from '../../services/orderService';
import type { OrderResponse } from '../../types/order';
import { formatCurrency } from '../../utils/formatters';

const STEPS = [
  { key: 'PENDING', label: 'Đặt hàng' },
  { key: 'CONFIRMED', label: 'Đã xác nhận' },
  { key: 'PROCESSING', label: 'Đang đóng gói' },
  { key: 'SHIPPED', label: 'Đang giao hàng' },
  { key: 'DELIVERED', label: 'Giao thành công' },
];

export const TrackOrderPage: React.FC = () => {
  const [orderCode, setOrderCode] = useState('');
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderCode.trim()) return;
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await orderService.trackOrder(orderCode.trim());
      setOrder(res);
    } catch (err: any) {
      setError(err.message || 'Không tìm thấy đơn hàng với mã này.');
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order ? STEPS.findIndex((s) => s.key === order.orderStatus) : -1;
  const isCancelled = order?.orderStatus === 'CANCELLED' || order?.orderStatus === 'EXPIRED';

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-8">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-3">
          <Truck className="w-7 h-7 text-[#0D3B2E]" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Tra Cứu Hành Trình Đơn Hàng</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Nhập mã đơn hàng (ví dụ: ORD-20261205-XXXX) để kiểm tra tiến độ xử lý & giao nhận.
        </p>
      </div>

      <form onSubmit={handleTrack} className="bg-white rounded-2xl border border-slate-200 p-3 flex gap-2 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="Nhập mã đơn hàng (ORD-...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 text-sm outline-hidden"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs sm:text-sm font-bold transition-colors"
        >
          {loading ? 'Đang tìm...' : 'Tra cứu'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-2xl bg-[#E6EFE3] border border-emerald-200 text-[#0D3B2E] text-xs sm:text-sm text-center font-medium">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-400 font-semibold">Mã đơn hàng</p>
              <h2 className="text-lg font-black text-slate-900">#{order.orderCode}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Tổng thanh toán (COD)</p>
              <p className="text-lg font-black text-[#0D3B2E] tabular-nums">{formatCurrency(order.grandTotal)}</p>
            </div>
          </div>

          {isCancelled ? (
            <div className="p-4 rounded-2xl bg-[#E6EFE3] border border-emerald-200 text-[#0D3B2E] flex items-center gap-3 text-xs font-bold">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>Đơn hàng này đã bị hủy hoặc hết hạn ({order.orderStatus}).</span>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2 pt-2">
              {STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                        done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    </div>
                    <span className={`text-[11px] font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h3 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#0D3B2E]" /> Sản phẩm trong đơn
            </h3>
            {order.items.map((it, i) => (
              <div key={i} className="flex items-center justify-between text-xs py-1.5">
                <span className="font-medium text-slate-800">{it.quantity}x {it.productName}</span>
                <span className="font-bold text-slate-900 tabular-nums">{formatCurrency(it.totalPrice)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
