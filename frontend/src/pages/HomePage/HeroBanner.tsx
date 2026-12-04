import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Award } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  return (
    <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-xl border border-slate-800">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* Left Content */}
        <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-600/20 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider">
            <span>Ưu đãi công nghệ 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15]">
            Nâng Tầm Hiệu Suất <br />
            <span className="text-rose-500">Công Nghệ Đỉnh Cao</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-lg leading-relaxed">
            Khám phá bộ sưu tập Laptop, PC Workstation, Màn hình 4K và Linh kiện chính hãng với cấu hình minh bạch, giá tốt nhất và giao hàng toàn quốc.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-lg shadow-rose-600/30 transition-all"
            >
              <span>Mua sắm ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products?categorySlug=laptop-gaming"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold border border-white/15 transition-all"
            >
              <span>Laptop Gaming</span>
            </Link>
          </div>

          {/* 3 Micro Trust Badges (VIVA style) */}
          <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Chính hãng 100%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Freeship toàn quốc</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Bảo hành tận tâm</span>
            </div>
          </div>
        </div>

        {/* Right Editorial Tech Image */}
        <div className="lg:col-span-6 relative h-64 sm:h-80 lg:h-[430px]">
          <img
            src="/images/hero-tech.jpg"
            alt="SMARTLAP Flagship Tech Collection"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/20 to-transparent lg:block hidden" />
          {/* Promo Badge (VIVA style) */}
          <div className="absolute top-5 right-5 bg-slate-900/90 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 text-center shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400 block">
              Tech Sale
            </span>
            <span className="text-xl font-black text-white block leading-tight">
              GIẢM TỚI 20%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
