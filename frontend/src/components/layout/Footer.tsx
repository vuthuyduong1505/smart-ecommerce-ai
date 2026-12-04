import React from 'react';
import { Laptop, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0D3B2E] text-emerald-100/80 mt-16 border-t border-emerald-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#0D3B2E] flex items-center justify-center text-white font-bold">
                <Laptop className="w-5 h-5" />
              </div>
              <span className="text-lg font-black tracking-tight text-white">
                SMART<span className="text-emerald-400">LAP</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hệ thống bán lẻ thiết bị công nghệ chính hãng: Laptop, PC, Màn hình, Linh kiện và Phụ kiện cao cấp với trải nghiệm mua sắm thông minh.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Danh Mục Sản Phẩm</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/products?categorySlug=laptop" className="hover:text-white transition-colors">Laptop Chính Hãng</Link></li>
              <li><Link to="/products?categorySlug=pc" className="hover:text-white transition-colors">PC Gaming & Workstation</Link></li>
              <li><Link to="/products?categorySlug=monitor" className="hover:text-white transition-colors">Màn Hình Đồ Họa & Gaming</Link></li>
              <li><Link to="/products?categorySlug=components" className="hover:text-white transition-colors">Linh Kiện Máy Tính (GPU/SSD/RAM)</Link></li>
              <li><Link to="/products?categorySlug=accessories" className="hover:text-white transition-colors">Phụ Kiện Công Nghệ</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Hỗ Trợ Khách Hàng</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/track-order" className="hover:text-white transition-colors">Tra cứu đơn hàng</Link></li>
              <li><Link to="/compare" className="hover:text-white transition-colors">So sánh sản phẩm</Link></li>
              <li><Link to="/support" className="hover:text-white transition-colors">Trung tâm hỗ trợ & FAQ</Link></li>
              <li><Link to="/account/orders" className="hover:text-white transition-colors">Lịch sử mua hàng</Link></li>
              <li><Link to="/account/wishlist" className="hover:text-white transition-colors">Danh sách yêu thích</Link></li>
            </ul>
          </div>

          {/* Brands */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Thương Hiệu Nổi Bật</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/products?brandName=Apple" className="hover:text-white transition-colors">Apple MacBook</Link></li>
              <li><Link to="/products?brandName=Dell" className="hover:text-white transition-colors">Dell (XPS, UltraSharp)</Link></li>
              <li><Link to="/products?brandName=Asus" className="hover:text-white transition-colors">Asus (ROG, TUF, Zenbook)</Link></li>
              <li><Link to="/products?brandName=Lenovo" className="hover:text-white transition-colors">Lenovo (ThinkPad, Legion)</Link></li>
              <li><Link to="/products?brandName=LG" className="hover:text-white transition-colors">LG & Samsung</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© 2026 SMARTLAP Tech Store. Bảo lưu mọi quyền.</p>
          <div className="flex items-center gap-1 text-slate-500">
            <span>Xây dựng bằng</span>
            <Heart className="w-3.5 h-3.5 text-emerald-400 fill-rose-500" />
            <span>React + TypeScript + Spring Boot + MongoDB</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
