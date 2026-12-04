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
  Star,
  CheckCircle2,
  Mail,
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

const TESTIMONIALS = [
  {
    name: 'Minh Tuấn N.',
    role: 'Software Engineer',
    quote: 'Mua ThinkPad X1 Carbon tại SMARTLAP giao hàng cực nhanh, thông số cấu hình rõ ràng đúng thực tế.',
  },
  {
    name: 'Thùy Dương V.',
    role: 'UI/UX Designer',
    quote: 'Màn hình Dell UltraSharp 4K và Asus ROG Zephyrus OLED đóng gói cẩn thận, bảo hành chuẩn hãng.',
  },
  {
    name: 'Hoàng Nam P.',
    role: 'AI Researcher',
    quote: 'Build PC RTX 4080 Super và nâng cấp SSD NVMe Samsung 990 Pro rất ưng ý, giá tốt hơn thị trường.',
  },
];

export const HomePage: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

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
          {/* 3. Top Picks For You */}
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

          {/* 5. New Arrivals */}
          {newArrivals.length > 0 && (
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

          {/* 6. Brands Strip */}
          {brands.length > 0 && (
            <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-2xs">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg sm:text-xl font-black text-slate-900">Thương Hiệu Chính Hãng</h2>
                <Link to="/products" className="text-xs font-bold text-[#0D3B2E] hover:underline">
                  Tất cả hãng →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {brands.map((b) => (
                  <Link
                    key={b.id}
                    to={`/products?brandName=${encodeURIComponent(b.name)}`}
                    className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-900 hover:text-white border border-slate-200 text-xs font-bold text-slate-700 transition-colors"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 7. Customer Testimonials (VIVA style) */}
          <section>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Khách Hàng Tin Tưởng SMARTLAP
              </h2>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
                <span className="text-[#0D3B2E]">4.9/5</span>
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <span className="text-slate-400 font-normal">Đánh giá trung bình</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        {t.name}
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      </p>
                      <p className="text-[11px] text-slate-400">{t.role}</p>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">"{t.quote}"</p>
                </div>
              ))}
            </div>
          </section>

          {/* 8. Newsletter Banner (VIVA #0D3B2E style) */}
          <section className="rounded-3xl bg-[#0D3B2E] text-white p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-[#DCE8D8] shrink-0">
                <Mail className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black">Nhận Tin Khuyến Mãi Công Nghệ</h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Cập nhật nhanh ưu đãi giảm giá laptop, PC & linh kiện mới nhất hàng tuần.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5 min-w-[300px] sm:min-w-[400px]">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Nhập địa chỉ email của bạn..."
                className="flex-1 px-4 py-3 rounded-xl bg-white text-slate-900 text-sm outline-hidden"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#DCE8D8] hover:bg-white text-[#0D3B2E] text-sm font-bold transition-colors shrink-0"
              >
                {subscribed ? 'Đã đăng ký!' : 'Đăng ký'}
              </button>
            </form>
          </section>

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
