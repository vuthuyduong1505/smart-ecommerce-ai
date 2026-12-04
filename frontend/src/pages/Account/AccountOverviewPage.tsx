import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Heart,
  MapPin,
  Bell,
  ArrowRight,
  User as UserIcon,
  Edit2,
} from 'lucide-react';
import { authService, type UserOverviewResponse } from '../../services/authService';
import { formatCurrency } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AccountOverviewPage: React.FC = () => {
  const [overview, setOverview] = useState<UserOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService
      .getOverview()
      .then(setOverview)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Đang tải tổng quan tài khoản..." />;
  if (!overview) return null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner (VIVA style) */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <h1 className="text-xl sm:text-2xl font-black">
            Xin chào, {overview.user.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Quản lý đơn hàng, sản phẩm yêu thích, sổ địa chỉ và thông tin bảo mật của bạn tại SMARTLAP.
          </p>
        </div>
        <Link
          to="/account/profile"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-[#E6EFE3] text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
        >
          <Edit2 className="w-3.5 h-3.5" />
          <span>Chỉnh sửa hồ sơ</span>
        </Link>
      </div>

      {/* 4 KPI Cards (VIVA style) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/account/orders" className="bg-emerald-50/70 border border-emerald-200/70 rounded-2xl p-4 hover:shadow-sm transition-all">
          <Package className="w-5 h-5 text-emerald-700 mb-2" />
          <p className="text-xs font-semibold text-slate-600">Đơn hàng</p>
          <p className="text-2xl font-black text-slate-900 mt-0.5">{overview.totalOrders}</p>
          <span className="text-[11px] font-bold text-emerald-700 mt-2 inline-block">Xem đơn hàng →</span>
        </Link>

        <Link to="/account/wishlist" className="bg-[#E6EFE3]/70 border border-emerald-200/70 rounded-2xl p-4 hover:shadow-sm transition-all">
          <Heart className="w-5 h-5 text-[#0D3B2E] mb-2" />
          <p className="text-xs font-semibold text-slate-600">Yêu thích</p>
          <p className="text-2xl font-black text-slate-900 mt-0.5">{overview.wishlistCount}</p>
          <span className="text-[11px] font-bold text-[#0D3B2E] mt-2 inline-block">Xem Wishlist →</span>
        </Link>

        <Link to="/account/addresses" className="bg-amber-50/70 border border-amber-200/70 rounded-2xl p-4 hover:shadow-sm transition-all">
          <MapPin className="w-5 h-5 text-amber-700 mb-2" />
          <p className="text-xs font-semibold text-slate-600">Địa chỉ đã lưu</p>
          <p className="text-2xl font-black text-slate-900 mt-0.5">{overview.addressCount}</p>
          <span className="text-[11px] font-bold text-amber-700 mt-2 inline-block">Quản lý địa chỉ →</span>
        </Link>

        <Link to="/account/notifications" className="bg-sky-50/70 border border-sky-200/70 rounded-2xl p-4 hover:shadow-sm transition-all">
          <Bell className="w-5 h-5 text-sky-700 mb-2" />
          <p className="text-xs font-semibold text-slate-600">Thông báo mới</p>
          <p className="text-2xl font-black text-slate-900 mt-0.5">{overview.unreadNotificationCount}</p>
          <span className="text-[11px] font-bold text-sky-700 mt-2 inline-block">Xem thông báo →</span>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-black text-slate-900">Đơn Hàng Gần Đây</h2>
          <Link to="/account/orders" className="text-xs font-bold text-[#0D3B2E] hover:underline flex items-center gap-1">
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {overview.recentOrders.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">Bạn chưa có đơn hàng nào.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {overview.recentOrders.map((o) => (
              <div key={o.id} className="py-3.5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900">#{o.orderCode}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(o.createdAt).toLocaleDateString('vi-VN')} · {o.items.length} sản phẩm
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                  {o.orderStatus}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-[#0D3B2E] tabular-nums">
                    {formatCurrency(o.grandTotal)}
                  </span>
                  <Link
                    to={`/account/orders/${o.id}`}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Chi tiết
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Account Details & Default Address */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#0D3B2E]" /> Thông Tin Cá Nhân
          </h3>
          <div className="text-xs space-y-1.5 text-slate-600">
            <p><strong>Họ và tên:</strong> {overview.user.fullName}</p>
            <p><strong>Email:</strong> {overview.user.email}</p>
            <p><strong>Số điện thoại:</strong> {overview.user.phoneNumber || 'Chưa cập nhật'}</p>
          </div>
          <Link to="/account/profile" className="inline-block text-xs font-bold text-[#0D3B2E] hover:underline pt-1">
            Cập nhật thông tin →
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#0D3B2E]" /> Địa Chỉ Mặc Định
          </h3>
          {overview.defaultAddress ? (
            <div className="text-xs space-y-1 text-slate-600">
              <p className="font-bold text-slate-900">
                {overview.defaultAddress.receiverName} · {overview.defaultAddress.phoneNumber}
              </p>
              <p>
                {[overview.defaultAddress.street, overview.defaultAddress.ward, overview.defaultAddress.district, overview.defaultAddress.province]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Chưa có địa chỉ giao hàng được lưu.</p>
          )}
          <Link to="/account/addresses" className="inline-block text-xs font-bold text-[#0D3B2E] hover:underline pt-1">
            Quản lý sổ địa chỉ →
          </Link>
        </div>
      </div>
    </div>
  );
};
