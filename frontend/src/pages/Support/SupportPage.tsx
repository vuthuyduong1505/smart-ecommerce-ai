import React from 'react';
import { Link } from 'react-router-dom';
import { Headphones, ShieldCheck, Truck, RotateCcw, HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'SMARTLAP hỗ trợ những phương thức thanh toán nào?',
    a: 'Hiện tại SMARTLAP hỗ trợ thanh toán tiền mặt khi nhận hàng (COD) toàn quốc. Bạn được kiểm tra ngoại quan sản phẩm trước khi thanh toán.',
  },
  {
    q: 'Chính sách bảo hành và đổi trả như thế nào?',
    a: 'Tất cả sản phẩm Laptop, PC, Màn hình và Linh kiện được bảo hành chính hãng 12–36 tháng và hỗ trợ 1 đổi 1 trong 30 ngày nếu phát sinh lỗi phần cứng từ nhà sản xuất.',
  },
  {
    q: 'Làm sao để theo dõi tiến trình đơn hàng của tôi?',
    a: 'Bạn có thể vào mục Tài khoản → Đơn hàng của tôi, hoặc sử dụng trang Tra cứu đơn hàng với mã đơn ORD-... để xem trạng thái theo thời gian thực.',
  },
  {
    q: 'Tôi có thể chọn cấu hình RAM/SSD khác nhau cho Laptop không?',
    a: 'Có. Trên trang Chi tiết sản phẩm, bạn có thể chọn các phiên bản cấu hình/màu sắc sẵn có trước khi bấm Thêm vào giỏ hàng hoặc Mua ngay.',
  },
];

export const SupportPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-10">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-3">
          <Headphones className="w-7 h-7 text-[#0D3B2E]" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Trung Tâm Hỗ Trợ Khách Hàng</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Giải đáp thắc mắc về đặt hàng, vận chuyển, bảo hành và hỗ trợ kỹ thuật SMARTLAP.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
          <Truck className="w-6 h-6 text-[#0D3B2E]" />
          <h3 className="font-bold text-sm text-slate-900">Giao hàng miễn phí</h3>
          <p className="text-xs text-slate-500">Freeship toàn quốc, giao nhanh 2–4h nội thành Hà Nội & TP.HCM.</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
          <RotateCcw className="w-6 h-6 text-[#0D3B2E]" />
          <h3 className="font-bold text-sm text-slate-900">Đổi trả 30 ngày</h3>
          <p className="text-xs text-slate-500">Hỗ trợ đổi mới miễn phí trong 30 ngày đầu nếu có lỗi phần cứng.</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#0D3B2E]" />
          <h3 className="font-bold text-sm text-slate-900">Bảo hành chính hãng</h3>
          <p className="text-xs text-slate-500">100% sản phẩm có tem bảo hành và xuất hóa đơn đầy đủ.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 space-y-5 shadow-xs">
        <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#0D3B2E]" /> Câu Hỏi Thường Gặp (FAQ)
        </h2>
        <div className="divide-y divide-slate-100">
          {FAQS.map((item, idx) => (
            <div key={idx} className="py-4 space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <Link
          to="/track-order"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors"
        >
          Tra cứu đơn hàng ngay →
        </Link>
      </div>
    </div>
  );
};
