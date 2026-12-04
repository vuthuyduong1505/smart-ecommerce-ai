import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Archive,
  ShoppingBag,
  Users,
  DollarSign,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { adminService, type AdminDashboardSummary } from '../../services/adminService';
import { formatCurrency } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminDashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboardSummary()
      .then(setSummary)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Đang tải thống kê hệ thống..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Tổng Quan Quản Trị</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Theo dõi nhanh tình trạng sản phẩm, tồn kho, đơn hàng và doanh thu COD.
          </p>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors"
        >
          <span>Quản lý sản phẩm</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Product KPIs (VIVA style 5 cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Tổng sản phẩm</span>
            <Package className="w-4 h-4 text-slate-700" />
          </div>
          <p className="text-2xl font-black text-slate-900 tabular-nums">{summary?.totalProducts ?? 0}</p>
        </div>

        <div className="bg-emerald-50/60 rounded-2xl border border-emerald-200/70 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-700">Đang còn hàng</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-900 tabular-nums">{summary?.inStockProducts ?? 0}</p>
        </div>

        <div className="bg-amber-50/60 rounded-2xl border border-amber-200/70 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-700">Sắp hết hàng</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-900 tabular-nums">{summary?.lowStockProducts ?? 0}</p>
        </div>

        <div className="bg-[#E6EFE3]/60 rounded-2xl border border-emerald-200/70 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#0D3B2E]">Hết hàng</span>
            <XCircle className="w-4 h-4 text-[#0D3B2E]" />
          </div>
          <p className="text-2xl font-black text-rose-900 tabular-nums">{summary?.outOfStockProducts ?? 0}</p>
        </div>

        <div className="bg-slate-100/80 rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600">Nháp / Đã ẩn</span>
            <Archive className="w-4 h-4 text-slate-500" />
          </div>
          <p className="text-2xl font-black text-slate-800 tabular-nums">{summary?.inactiveProducts ?? 0}</p>
        </div>
      </div>

      {/* Business KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E6EFE3] text-[#0D3B2E] flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Doanh thu đã giao</p>
            <p className="text-lg font-black text-slate-900 tabular-nums mt-0.5">
              {formatCurrency(summary?.totalRevenue ?? 0)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Tổng đơn hàng</p>
            <p className="text-lg font-black text-slate-900 tabular-nums mt-0.5">{summary?.totalOrders ?? 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Đơn chờ xử lý</p>
            <p className="text-lg font-black text-slate-900 tabular-nums mt-0.5">{summary?.pendingOrders ?? 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Tổng tài khoản</p>
            <p className="text-lg font-black text-slate-900 tabular-nums mt-0.5">{summary?.totalUsers ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link to="/admin/orders" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-rose-300 transition-all group">
          <h3 className="font-bold text-slate-900 group-hover:text-[#0D3B2E]">Xử lý Đơn hàng →</h3>
          <p className="text-xs text-slate-500 mt-1">Xác nhận đơn COD, chuyển trạng thái giao hàng và hoàn thành đơn.</p>
        </Link>
        <Link to="/admin/questions" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-rose-300 transition-all group">
          <h3 className="font-bold text-slate-900 group-hover:text-[#0D3B2E]">Trả lời Hỏi & Đáp →</h3>
          <p className="text-xs text-slate-500 mt-1">Giải đáp thắc mắc kỹ thuật của khách hàng trên trang sản phẩm.</p>
        </Link>
        <Link to="/admin/users" className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-rose-300 transition-all group">
          <h3 className="font-bold text-slate-900 group-hover:text-[#0D3B2E]">Quản lý Người dùng →</h3>
          <p className="text-xs text-slate-500 mt-1">Khóa/mở khóa tài khoản và phân quyền Quản trị viên an toàn.</p>
        </Link>
      </div>
    </div>
  );
};
