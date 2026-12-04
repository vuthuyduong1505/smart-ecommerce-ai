import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Tag, Users } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  return (
    <section className="relative rounded-3xl overflow-hidden bg-[#EFECE4] border border-slate-200/70 shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* Left Content (VIVA bright editorial style) */}
        <div className="lg:col-span-6 p-8 sm:p-10 lg:p-14 space-y-5 relative z-10">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0D3B2E] tracking-tight leading-[1.12]">
            Nâng Tầm Trải Nghiệm <br />
            <span className="text-emerald-700">Công Nghệ Mỗi Ngày</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
            Khám phá Laptop, PC Workstation, Màn hình 4K và Linh kiện chính hãng — tối ưu cho công việc, sáng tạo và giải trí.
          </p>

          <div className="pt-1">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0D3B2E] hover:bg-[#145341] text-white text-sm font-bold shadow-sm transition-all"
            >
              <span>Mua sắm ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 3 Micro Trust Badges (VIVA style) */}
          <div className="pt-4 flex flex-wrap items-center gap-5 text-xs text-slate-700 font-medium">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-slate-800 shrink-0" />
              <span>Chất lượng chính hãng</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-slate-800 shrink-0" />
              <span>Giá tốt nhất</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-800 shrink-0" />
              <span>10K+ Khách hàng tin dùng</span>
            </div>
          </div>
        </div>

        {/* Right Editorial Tech Image */}
        <div className="lg:col-span-6 relative h-64 sm:h-80 lg:h-[400px]">
          <img
            src="/images/hero-tech.jpg"
            alt="SMARTLAP Tech Collection"
            className="w-full h-full object-cover"
          />
          {/* Sale Tag (VIVA top-right style) */}
          <div className="absolute top-5 right-5 bg-[#0D3B2E] text-white rounded-2xl px-4 py-3 text-center shadow-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#DCE8D8] block">
              Tech Sale
            </span>
            <span className="text-xs text-slate-300 block">GIẢM TỚI</span>
            <span className="text-2xl font-black leading-none block mt-0.5">20%</span>
          </div>
        </div>
      </div>
    </section>
  );
};
