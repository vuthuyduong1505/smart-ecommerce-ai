import React, { useEffect, useState } from 'react';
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
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { productService } from '../../services/productService';
import { aiService } from '../../services/aiService';
import type { Product } from '../../types/product';
import { ProductCard } from '../product/ProductCard';

export const AccountLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const { wishlistCount, wishlist } = useWishlist();
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const isWishlistPage = location.pathname.includes('/account/wishlist');

  useEffect(() => {
    if (!isWishlistPage) return;
    aiService
      .getRecommendations(4)
      .then((res) => {
        if (res.products && res.products.length > 0) {
          setRecommendedProducts(res.products);
          return;
        }
        return productService.getProducts({ page: 0, size: 8 }).then((fallback) => setRecommendedProducts(fallback.content || []));
      })
      .catch(() => {
        productService
          .getProducts({ page: 0, size: 8 })
          .then((fallback) => setRecommendedProducts(fallback.content || []))
          .catch(() => {});
      });
  }, [isWishlistPage, wishlistCount]);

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
    <div className="py-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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

      {/* Full-width Có Thể Bạn Sẽ Thích on Wishlist page */}
      {isWishlistPage && recommendedProducts.length > 0 && (
        <section className="mt-10 pt-8 border-t border-slate-200/70">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Có Thể Bạn Sẽ Thích
            </h2>
            <Link
              to="/products"
              className="text-xs font-bold text-[#0D3B2E] hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommendedProducts
              .filter((p) => !(wishlist?.items || []).some((item) => item.product.id === p.id))
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      )}
    </div>
  );
};
