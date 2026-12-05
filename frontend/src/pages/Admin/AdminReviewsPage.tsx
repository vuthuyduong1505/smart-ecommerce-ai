import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  MessageSquare,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { reviewService } from '../../services/reviewService';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { productService } from '../../services/productService';
import type { ProductReview } from '../../types/review';
import type { Category } from '../../types/category';
import type { Brand } from '../../types/brand';
import type { Product } from '../../types/product';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(undefined);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [productMap, setProductMap] = useState<Record<string, Product>>({});

  useEffect(() => {
    Promise.all([
      categoryService.getCategories(false),
      brandService.getActiveBrands(),
      productService.getProducts({ page: 0, size: 100 }),
    ])
      .then(([cats, brs, prods]) => {
        setCategories(cats);
        setBrands(brs);
        const map: Record<string, Product> = {};
        (prods.content || []).forEach((p) => {
          map[p.id] = p;
        });
        setProductMap(map);
      })
      .catch(() => {});
  }, []);

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await reviewService.getAdminReviews({
        keyword: keyword.trim() || undefined,
        rating: ratingFilter,
        page: currentPage,
        limit: 50,
      });
      setReviews(res.content);
      setTotalPages(res.totalPages);
      setTotalElements(res.totalElements);
    } catch (err) {
      console.error('Failed to load admin reviews', err);
    } finally {
      setLoading(false);
    }
  }, [keyword, ratingFilter, currentPage]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return (
    <div className="min-h-screen bg-slate-50 pt-0 pb-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-4 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-[#0D3B2E]" />
              Quản lý đánh giá sản phẩm
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchReviews()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Làm mới
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setCurrentPage(0);
                }}
                placeholder="Tìm theo sản phẩm, khách, mã đơn..."
                className="w-full text-xs pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white shadow-2xs focus:outline-none focus:border-[#0D3B2E]"
              />
            </div>

            {/* Category & Brand Filters */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white shadow-2xs text-xs font-semibold text-slate-700 outline-hidden focus:border-[#0D3B2E]"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white shadow-2xs text-xs font-semibold text-slate-700 outline-hidden focus:border-[#0D3B2E]"
            >
              <option value="">Tất cả thương hiệu</option>
              {brands.map((b) => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Star Filter */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <button
              onClick={() => {
                setRatingFilter(undefined);
                setCurrentPage(0);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                ratingFilter === undefined
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Tất cả sao
            </button>
            {[5, 4, 3, 2, 1].map((star) => (
              <button
                key={star}
                onClick={() => {
                  setRatingFilter(ratingFilter === star ? undefined : star);
                  setCurrentPage(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all ${
                  ratingFilter === star
                    ? 'bg-slate-800 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {star} <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Reviews Table / Cards */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Không tìm thấy đánh giá nào</h3>
            <p className="text-xs text-slate-500 mt-1">
              Thử thay đổi từ khóa hoặc bộ lọc trạng thái kiểm duyệt.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-600 font-bold uppercase text-[11px] tracking-wider">
                    <th className="py-3.5 px-4">Sản phẩm</th>
                    <th className="py-3.5 px-4">Khách hàng & Đơn hàng</th>
                    <th className="py-3.5 px-4">Đánh giá & Nhận xét</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reviews
                    .filter((rev) => {
                      const prod = productMap[rev.productId];
                      if (categoryFilter && prod) {
                        if (categoryFilter === 'laptop') {
                          if (!prod.categorySlug?.startsWith('laptop')) return false;
                        } else if (prod.categorySlug !== categoryFilter) {
                          return false;
                        }
                      }
                      if (brandFilter && prod && prod.brandName !== brandFilter) {
                        return false;
                      }
                      return true;
                    })
                    .map((rev) => (
                    <tr key={rev.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Product */}
                      <td className="py-4 px-4 align-top w-64">
                        <div className="flex items-start gap-2.5">
                          {rev.productThumbnailUrl && (
                            <img
                              src={rev.productThumbnailUrl}
                              alt={rev.productName}
                              className="w-10 h-10 rounded-lg object-contain bg-slate-50 border border-slate-100 p-0.5 shrink-0"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          )}
                          <div>
                            <Link
                              to={rev.productSlug ? `/products/${rev.productSlug}` : '#'}
                              target="_blank"
                              className="font-bold text-slate-900 hover:text-[#0D3B2E] transition-colors line-clamp-2 inline-flex items-center gap-1 group"
                            >
                              <span>{rev.productName}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#0D3B2E] shrink-0" />
                            </Link>
                          </div>
                        </div>
                      </td>

                      {/* Customer & Order */}
                      <td className="py-4 px-4 align-top w-56">
                        <div className="font-bold text-slate-900">{rev.userFullName}</div>
                        {rev.orderCode && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                            Đơn: #{rev.orderCode}
                          </div>
                        )}
                        {rev.isVerifiedPurchase && (
                          <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            Đã mua hàng
                          </div>
                        )}
                      </td>

                      {/* Rating & Content */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-1 mb-1">
                          {[1, 2, 3, 4, 5].map((st) => (
                            <Star
                              key={st}
                              className={`w-3.5 h-3.5 ${
                                st <= rev.rating
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                          <span className="text-xs font-bold text-slate-700 ml-1">
                            {rev.rating}★
                          </span>
                          <span className="text-slate-300 mx-1">•</span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>

                        <div className="font-bold text-slate-900 text-xs sm:text-sm">
                          {rev.title}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-xl whitespace-pre-line line-clamp-3">
                          {rev.content}
                        </p>

                        {rev.status === 'REJECTED' && rev.rejectionReason && (
                          <div className="mt-2 text-[11px] text-[#0D3B2E] bg-[#E6EFE3] px-2.5 py-1 rounded-md border border-emerald-200">
                            <strong>Lý do từ chối:</strong> {rev.rejectionReason}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                <span className="text-xs text-slate-500">
                  Hiển thị {reviews.length} trên tổng số {totalElements} đánh giá
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 0}
                    onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40"
                  >
                    Trang trước
                  </button>
                  <span className="text-xs font-semibold text-slate-700 px-2">
                    Trang {currentPage + 1} / {totalPages}
                  </span>
                  <button
                    disabled={currentPage >= totalPages - 1}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40"
                  >
                    Trang sau
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
