import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Heart,
  MapPin,
  User as UserIcon,
  MessageSquare,
  Bell,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useWishlist } from '../../contexts/WishlistContext';

export const AccountLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { wishlistCount } = useWishlist();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Tổng quan tài khoản', path: '/account', icon: LayoutDashboard, exact: true },
    { label: 'Đơn hàng của tôi', path: '/account/orders', icon: Package },
    { label: 'Sản phẩm yêu thích', path: '/account/wishlist', icon: Heart, badge: wishlistCount },
    { label: 'Sổ địa chỉ', path: '/account/addresses', icon: MapPin },
    { label: 'Hồ sơ & Bảo mật', path: '/account/profile', icon: UserIcon },
    { label: 'Đánh giá của tôi', path: '/account/reviews', icon: MessageSquare },
    { label: 'Thông báo', path: '/account/notifications', icon: Bell },
  ];

  const initial = currentUser?.fullName?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start py-2">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-black text-lg flex items-center justify-center shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-slate-900 truncate">{currentUser?.fullName}</p>
            <p className="text-xs text-slate-400 truncate">{currentUser?.email}</p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#E6EFE3] text-[#0D3B2E] shadow-2xs'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#0D3B2E]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-[#0D3B2E] text-white' : 'bg-slate-100 text-slate-700'}`}>
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#0D3B2E] hover:bg-[#E6EFE3] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 min-w-0">
        <Outlet />
      </div>
    </div>
  );
};
