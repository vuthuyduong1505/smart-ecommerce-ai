import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Laptop,
  Monitor,
  Cpu,
  HardDrive,
  Keyboard,
  LayoutGrid,
  Truck,
  RotateCcw,
  ShieldCheck,
  Headphones,
  Gamepad2,
  Briefcase,
} from 'lucide-react';
import { HeroBanner } from './HeroBanner';
import { ProductCard } from '../../components/product/ProductCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { productService } from '../../services/productService';
import { brandService } from '../../services/brandService';
import { aiService } from '../../services/aiService';
import { useAuth } from '../../contexts/AuthContext';
import type { Product } from '../../types/product';
import type { Brand } from '../../types/brand';

const TECH_CATEGORY_STRIP = [
  { label: 'Laptop Gaming', slug: 'laptop-gaming', icon: Gamepad2, bg: 'bg-[#E6EFE3] text-[#0D3B2E]' },
  { label: 'Văn Phòng', slug: 'laptop-van-phong', icon: Briefcase, bg: 'bg-sky-50 text-sky-600' },
  { label: 'PC Workstation', slug: 'pc', icon: Cpu, bg: 'bg-indigo-50 text-indigo-600' },
  { label: 'Màn Hình 4K', slug: 'monitor', icon: Monitor, bg: 'bg-emerald-50 text-emerald-600' },
  { label: 'Linh Kiện', slug: 'components', icon: HardDrive, bg: 'bg-amber-50 text-amber-600' },
  { label: 'Phụ Kiện', slug: 'accessories', icon: Keyboard, bg: 'bg-purple-50 text-purple-600' },
  { label: 'Tất cả Laptop', slug: 'laptop', icon: Laptop, bg: 'bg-slate-100 text-slate-700' },
  { label: 'Xem tất cả', slug: '', icon: LayoutGrid, bg: 'bg-slate-900 text-white' },
];

export const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [featuredRes, newestRes, brandsRes] = await Promise.all([
        productService.getProducts({ size: 8, sortBy: 'soldCount', sortDirection: 'DESC' }),
        productService.getProducts({ size: 5, sortBy: 'createdAt', sortDirection: 'DESC' }),
        brandService.getActiveBrands(),
      ]);

      setFeaturedProducts(featuredRes.content);
      setNewArrivals(newestRes.content);
      setBrands(brandsRes);
    } catch (err: any) {
      setError(err.message || 'Không thể tải dữ liệu trang chủ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecommendedProducts([]);
      return;
    }
    aiService
      .getRecommendations(5)
      .then((res) => {
        if (res.products && res.products.length > 0) {
          setRecommendedProducts(res.products);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);



  return (
    <div className="space-y-14 pb-6">
      {/* 1. Hero Banner */}
      <HeroBanner />

      {/* 2. Category Circular Icon Strip (VIVA style) */}
      <section>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 sm:gap-4">
          {TECH_CATEGORY_STRIP.map((item) => {
            const Icon = item.icon;
            const target = item.slug ? `/products?categorySlug=${item.slug}` : '/products';
            return (
              <Link
                key={item.label}
                to={target}
                className="group flex flex-col items-center text-center p-2 rounded-2xl hover:bg-white hover:shadow-sm transition-all"
              >
                <div className={`w-14 h-14 rounded-full ${item.bg} flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="mt-2.5 text-xs font-bold text-slate-700 group-hover:text-[#0D3B2E] transition-colors line-clamp-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {loading && <LoadingSpinner text="Đang tải danh mục sản phẩm công nghệ..." />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && (
        <>
          {/* 3a. Có Thể Bạn Sẽ Thích (Only when logged in, placed before Sản Phẩm Nổi Bật) */}
          {isAuthenticated && (recommendedProducts.length > 0 || newArrivals.length > 0) && (
            <section>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Có Thể Bạn Sẽ Thích
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Gợi ý cá nhân hóa bằng AI dựa trên nhu cầu của bạn
                  </p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D3B2E] hover:text-[#0D3B2E]"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {(recommendedProducts.length > 0 ? recommendedProducts : newArrivals)
                  .slice(0, 5)
                  .map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
              </div>
            </section>
          )}

          {/* 3b. Top Picks For You */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Sản Phẩm Nổi Bật
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Được khách hàng lựa chọn nhiều nhất tại SMARTLAP
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D3B2E] hover:text-[#0D3B2E]"
              >
                <span>Xem tất cả</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {featuredProducts.slice(0, 5).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          {/* 4. 3 Promotional Banners (VIVA style adapted for Tech) */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link
              to="/products?useCase=GAMING"
              className="group rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50 border border-emerald-200 p-6 flex items-center justify-between hover:shadow-md transition-all"
            >
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D3B2E]">
                  Hiệu năng tối đa
                </span>
                <h3 className="text-lg font-black text-slate-900">Gaming & RTX Series</h3>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 group-hover:text-[#0D3B2E]">
                  Khám phá ngay <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <img src="/images/products/laptop-gaming.jpg" alt="Gaming" className="w-24 h-20 object-contain rounded-xl" />
            </Link>

            <Link
              to="/products?useCase=DATA_AI"
              className="group rounded-2xl bg-gradient-to-br from-slate-100 to-indigo-50 border border-slate-200 p-6 flex items-center justify-between hover:shadow-md transition-all"
            >
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Lập trình & AI
                </span>
                <h3 className="text-lg font-black text-slate-900">Workstation & PC</h3>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 group-hover:text-[#0D3B2E]">
                  Khám phá ngay <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <img src="/images/products/pc-gaming.jpg" alt="Workstation" className="w-24 h-20 object-contain rounded-xl" />
            </Link>

            <Link
              to="/products?categorySlug=monitor"
              className="group rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 p-6 flex items-center justify-between hover:shadow-md transition-all"
            >
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Góc làm việc chuẩn
                </span>
                <h3 className="text-lg font-black text-slate-900">Màn Hình 4K & Gear</h3>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 group-hover:text-[#0D3B2E]">
                  Khám phá ngay <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              <img src="/images/products/monitor-4k.jpg" alt="Monitor" className="w-24 h-20 object-contain rounded-xl" />
            </Link>
          </section>

          {/* 5. New Arrivals (Only for guests) */}
          {!isAuthenticated && newArrivals.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Sản Phẩm Mới Về
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Cập nhật liên tục các mẫu thiết bị công nghệ mới nhất
                  </p>
                </div>
                <Link
                  to="/products?sortBy=createdAt&sortDirection=DESC"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D3B2E] hover:text-[#0D3B2E]"
                >
                  <span>Xem thêm</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {newArrivals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* 6. Brands Strip (VIVA #0D3B2E elevated showcase) */}
          {brands.length > 0 && (
            <section className="rounded-2xl bg-[#0D3B2E] text-white p-4 sm:p-5 shadow-lg border border-emerald-950">
              <div className="flex items-center justify-between gap-4 mb-3.5">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Thương Hiệu Chính Hãng
                </h2>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DCE8D8] hover:bg-white text-[#0D3B2E] text-xs font-bold transition-colors shrink-0"
                >
                  <span>Xem tất cả hãng</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {brands.slice(0, 8).map((b) => {
                  const slug = b.name.toLowerCase().replace(/[^a-z0-9]/g, '');
                  const logoSrc = `https://cdn.simpleicons.org/${slug}`;
                  return (
                    <Link
                      key={b.id}
                      to={`/products?brandName=${encodeURIComponent(b.name)}`}
                      className="group rounded-xl bg-white hover:bg-[#DCE8D8] px-3 py-3.5 flex flex-col items-center justify-center gap-2 transition-all duration-200 shadow-sm"
                    >
                      <div className="h-7 w-full flex items-center justify-center">
                        <img
                          src={logoSrc}
                          alt={b.name}
                          loading="lazy"
                          className="max-h-6 w-auto max-w-[72px] object-contain transition-transform duration-200 group-hover:scale-105"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#0D3B2E] whitespace-nowrap">
                        {b.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* 9. 4 Service Guarantees Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
              <Truck className="w-6 h-6 text-[#0D3B2E] shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-900">Miễn phí giao hàng</p>
                <p className="text-[11px] text-slate-500">Áp dụng toàn quốc</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
              <RotateCcw className="w-6 h-6 text-[#0D3B2E] shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-900">Đổi trả 30 ngày</p>
                <p className="text-[11px] text-slate-500">Lỗi 1 đổi 1 phần cứng</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-[#0D3B2E] shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-900">Thanh toán an toàn</p>
                <p className="text-[11px] text-slate-500">COD kiểm hàng khi nhận</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
              <Headphones className="w-6 h-6 text-[#0D3B2E] shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-900">Hỗ trợ kỹ thuật 24/7</p>
                <p className="text-[11px] text-slate-500">Tư vấn cấu hình tận tâm</p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
