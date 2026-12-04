import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  User as UserIcon,
  Laptop,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Shield,
  Settings,
  Package,
  MessageSquare,
  Heart,
  Bell,
  LayoutGrid,
  MapPin,
  Truck,
  Scale,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCompare } from '../../contexts/CompareContext';
import { notificationService } from '../../services/notificationService';

const NAV_CATEGORIES = [
  { label: 'Laptop', slug: 'laptop' },
  { label: 'Laptop Gaming', slug: 'laptop-gaming' },
  { label: 'Laptop Văn Phòng', slug: 'laptop-van-phong' },
  { label: 'PC & Máy Tính Bàn', slug: 'pc' },
  { label: 'Màn Hình', slug: 'monitor' },
  { label: 'Linh Kiện Máy Tính', slug: 'components' },
  { label: 'Phụ Kiện Công Nghệ', slug: 'accessories' },
];

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const catDropdownRef = useRef<HTMLDivElement>(null);

  const { currentUser, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { compareItems } = useCompare();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (catDropdownRef.current && !catDropdownRef.current.contains(event.target as Node)) {
        setCatDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    notificationService.getUnreadCount().then(setUnreadCount).catch(() => { });
  }, [isAuthenticated]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    if (trimmed) {
      navigate(`/products?keyword=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
    setMobileMenuOpen(false);
  };

  const handleClearSearch = () => {
    setKeyword('');
    navigate('/products');
  };

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const getDisplayName = () => {
    if (!currentUser) return 'Tài khoản';
    return currentUser.fullName || currentUser.email.split('@')[0];
  };

  const getInitials = () => {
    if (!currentUser) return 'U';
    if (currentUser.fullName) {
      const parts = currentUser.fullName.trim().split(/\s+/);
      return parts[parts.length - 1].charAt(0).toUpperCase();
    }
    return currentUser.email.charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-xs">
      {/* Top Announcement Bar (VIVA #0D3B2E) */}
      <div className="bg-[#0D3B2E] text-emerald-50 text-[11px] font-medium py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-6 lg:gap-10">
          <span className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-emerald-300" />
            Miễn phí vận chuyển toàn quốc
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Đổi trả linh hoạt 30 ngày
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            Thanh toán COD an toàn · Bảo hành chính hãng
          </span>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-[#0D3B2E] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-black tracking-tight text-[#0D3B2E] block leading-tight">
                SMART<span className="text-emerald-700">LAP</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block -mt-0.5">
                Tech Store & AI
              </span>
            </div>
          </Link>

          {/* Search bar (Pill-shape VIVA style) */}
          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-2xl hidden md:flex items-center relative"
          >
            <div className="relative w-full">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm laptop, PC, màn hình, RTX 4060, RAM DDR5..."
                className="w-full pl-5 pr-24 py-2.5 bg-slate-100 hover:bg-slate-50 focus:bg-white text-slate-900 rounded-full text-sm border border-slate-200/80 focus:border-[#0D3B2E] focus:ring-2 focus:ring-emerald-100 transition-all outline-hidden"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {keyword && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/70 transition-colors"
                    title="Xóa tìm kiếm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#0D3B2E] hover:bg-[#145341] text-white rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Tìm</span>
                </button>
              </div>
            </div>
          </form>

          {/* Right Action Icons (Account, Wishlist, Notifications, Cart) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Compare link */}
            {compareItems.length > 0 && (
              <Link
                to="/compare"
                className="hidden sm:flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl text-slate-700 hover:text-[#0D3B2E] hover:bg-slate-50 transition-colors relative"
                title="So sánh sản phẩm"
              >
                <div className="relative">
                  <Scale className="w-5 h-5" />
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                    {compareItems.length}
                  </span>
                </div>
                <span className="text-[10px] font-semibold mt-0.5 hidden lg:block">So sánh</span>
              </Link>
            )}

            {/* Notifications (when authenticated) */}
            {isAuthenticated && (
              <Link
                to="/account/notifications"
                className="hidden sm:flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl text-slate-700 hover:text-[#0D3B2E] hover:bg-slate-50 transition-colors relative"
                title="Thông báo"
              >
                <div className="relative">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#0D3B2E] text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-semibold mt-0.5 hidden lg:block">Thông báo</span>
              </Link>
            )}

            {/* Wishlist */}
            <button
              onClick={() => navigate(isAuthenticated ? '/account/wishlist' : '/login')}
              className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl text-slate-700 hover:text-[#0D3B2E] hover:bg-slate-50 transition-colors relative"
              title="Danh sách yêu thích"
            >
              <div className="relative">
                <Heart className="w-5 h-5" />
                {isAuthenticated && wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#0D3B2E] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold mt-0.5 hidden lg:block">Yêu thích</span>
            </button>

            {/* Cart */}
            <button
              onClick={() => navigate(isAuthenticated ? '/cart' : '/login')}
              className="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl text-slate-700 hover:text-[#0D3B2E] hover:bg-slate-50 transition-colors relative"
              title="Giỏ hàng"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                {isAuthenticated && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#0D3B2E] text-white text-[10px] font-bold flex items-center justify-center">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold mt-0.5 hidden lg:block">Giỏ hàng</span>
            </button>

            {/* User Account / Auth */}
            {isAuthenticated ? (
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border border-slate-200 hover:border-slate-300 bg-white transition-all shadow-2xs"
                >
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                    {getInitials()}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                    {getDisplayName()}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser?.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate">{currentUser?.email}</p>
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md bg-[#E6EFE3] text-[#0D3B2E] text-[10px] font-bold border border-emerald-200">
                          <Shield className="w-2.5 h-2.5" /> Quản trị viên
                        </span>
                      )}
                    </div>

                    <div className="py-1">
                      <Link
                        to="/account"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0D3B2E]"
                      >
                        <Settings className="w-4 h-4 text-slate-400" />
                        Tổng quan tài khoản
                      </Link>
                      <Link
                        to="/account/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0D3B2E]"
                      >
                        <Package className="w-4 h-4 text-slate-400" />
                        Đơn hàng của tôi
                      </Link>
                      <Link
                        to="/account/addresses"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0D3B2E]"
                      >
                        <MapPin className="w-4 h-4 text-slate-400" />
                        Sổ địa chỉ
                      </Link>
                      <Link
                        to="/account/wishlist"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0D3B2E]"
                      >
                        <Heart className="w-4 h-4 text-slate-400" />
                        Sản phẩm yêu thích
                      </Link>
                      <Link
                        to="/account/reviews"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0D3B2E]"
                      >
                        <MessageSquare className="w-4 h-4 text-slate-400" />
                        Đánh giá của tôi
                      </Link>

                      {isAdmin && (
                        <div className="my-1 border-t border-slate-100 pt-1">
                          <Link
                            to="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#0D3B2E] hover:bg-[#E6EFE3]"
                          >
                            <Shield className="w-4 h-4" />
                            Trang Quản Trị Admin
                          </Link>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#0D3B2E] hover:bg-[#E6EFE3] text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 pl-1">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-slate-700 hover:text-[#0D3B2E] hover:bg-slate-100 transition-colors"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0D3B2E] hover:bg-[#145341] text-white shadow-xs transition-all"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 md:hidden hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Navigation Row 2 (VIVA style: All Categories + Horizontal Nav Links) */}
        <div className="hidden md:flex items-center gap-6 py-2.5 border-t border-slate-100 text-xs font-semibold">
          <div className="relative" ref={catDropdownRef}>
            <button
              onClick={() => setCatDropdownOpen(!catDropdownOpen)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D3B2E] hover:bg-[#145341] text-white transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Tất cả danh mục</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            {catDropdownOpen && (
              <div className="absolute left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
                {NAV_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/products?categorySlug=${cat.slug}`}
                    onClick={() => setCatDropdownOpen(false)}
                    className="block px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-[#E6EFE3] hover:text-[#0D3B2E] transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <nav className="flex items-center gap-5 text-slate-700">
            <Link to="/" className="hover:text-[#0D3B2E] transition-colors">Trang chủ</Link>
            <Link to="/products" className="hover:text-[#0D3B2E] transition-colors">Tất cả sản phẩm</Link>
            <Link to="/products?categorySlug=laptop-gaming" className="hover:text-[#0D3B2E] transition-colors">Laptop Gaming</Link>
            <Link to="/products?categorySlug=pc" className="hover:text-[#0D3B2E] transition-colors">PC & Workstation</Link>
            <Link to="/products?categorySlug=monitor" className="hover:text-[#0D3B2E] transition-colors">Màn hình</Link>
            <Link to="/products?categorySlug=components" className="hover:text-[#0D3B2E] transition-colors">Linh kiện</Link>
            <Link to="/track-order" className="hover:text-[#0D3B2E] transition-colors">Tra cứu đơn</Link>
            <Link to="/support" className="hover:text-[#0D3B2E] transition-colors">Hỗ trợ</Link>
          </nav>
        </div>

        {/* Mobile Search input */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm laptop, PC, màn hình, linh kiện..."
              className="w-full pl-4 pr-20 py-2 bg-slate-100 focus:bg-white text-slate-900 rounded-full text-sm border border-slate-200 focus:border-[#0D3B2E] outline-hidden"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 px-3.5 py-1 bg-slate-900 text-white rounded-full text-xs font-semibold"
            >
              Tìm
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          {isAuthenticated ? (
            <div className="pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center">
                  {getInitials()}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{currentUser?.fullName}</p>
                  <p className="text-xs text-slate-500">{currentUser?.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50 font-semibold text-slate-700">
                  Tài khoản
                </Link>
                <Link to="/account/orders" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50 font-semibold text-slate-700">
                  Đơn hàng
                </Link>
                <Link to="/account/wishlist" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50 font-semibold text-slate-700">
                  Yêu thích
                </Link>
                <Link to="/account/addresses" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl bg-slate-50 font-semibold text-slate-700">
                  Địa chỉ
                </Link>
              </div>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 block px-3 py-2 rounded-xl bg-[#E6EFE3] text-[#0D3B2E] text-xs font-bold"
                >
                  Trang Quản Trị Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="mt-2 w-full text-left px-3 py-2 text-xs font-semibold text-[#0D3B2E]"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pb-3 border-b border-slate-100">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-[#0D3B2E] text-white text-xs font-semibold"
              >
                Đăng ký
              </Link>
            </div>
          )}

          <div className="space-y-1 text-sm font-medium text-slate-700 pt-1">
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?categorySlug=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-xl hover:bg-slate-50"
              >
                {cat.label}
              </Link>
            ))}
            <Link to="/track-order" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl hover:bg-slate-50">
              Tra cứu đơn hàng
            </Link>
            <Link to="/support" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-xl hover:bg-slate-50">
              Hỗ trợ khách hàng
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
