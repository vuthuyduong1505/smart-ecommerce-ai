import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  Award,
  MessageSquare,
  HelpCircle,
  Users,
  ArrowLeft,
  LogOut,
  Laptop,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const ADMIN_NAV = [
  { label: 'Tổng quan', path: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Đơn hàng', path: '/admin/orders', icon: ShoppingBag },
  { label: 'Sản phẩm', path: '/admin/products', icon: Package },
  { label: 'Danh mục', path: '/admin/categories', icon: FolderTree },
  { label: 'Thương hiệu', path: '/admin/brands', icon: Award },
  { label: 'Đánh giá', path: '/admin/reviews', icon: MessageSquare },
  { label: 'Hỏi & Đáp', path: '/admin/questions', icon: HelpCircle },
  { label: 'Người dùng & Quyền', path: '/admin/users', icon: Users },
];

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Deep Forest Green VIVA Sidebar */}
      <aside className="w-64 bg-[#0D3B2E] text-emerald-100/80 flex-col hidden lg:flex shrink-0 border-r border-emerald-950">
        <div className="p-5 border-b border-slate-800 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0D3B2E] flex items-center justify-center text-white">
            <Laptop className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-black text-white block leading-tight">
              SMART<span className="text-emerald-400">LAP</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              Admin Portal
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${
                  active
                    ? 'bg-[#DCE8D8] text-[#0D3B2E] font-bold shadow-sm'
                    : 'text-emerald-100/80 font-semibold hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về trang bán hàng</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-300 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 lg:hidden">
            <Link to="/admin" className="font-black text-slate-900 text-sm">
              SMART<span className="text-[#0D3B2E]">LAP</span> Admin
            </Link>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Hệ thống quản trị SMARTLAP</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="lg:hidden text-xs font-semibold text-[#0D3B2E] hover:underline"
            >
              Về cửa hàng
            </Link>
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                {currentUser?.fullName?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-slate-900 leading-tight">{currentUser?.fullName}</p>
                <p className="text-[10px] text-slate-400">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Admin Nav Pills */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex gap-2 overflow-x-auto">
          {ADMIN_NAV.map((item) => {
            const active = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 p-4 sm:px-6 sm:pt-4 sm:pb-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
