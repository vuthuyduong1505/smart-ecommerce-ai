import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Star, Laptop } from 'lucide-react';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCart } from '../../contexts/CartContext';
import { formatCurrency, calculateDiscountPercent } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const WishlistPage: React.FC = () => {
  const { wishlist, loading, toggleWishlist, removeItems } = useWishlist();
  const { addToCart } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const items = wishlist?.items || [];
  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(items.map((i) => i.product.id));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkAddToCart = async () => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      for (const pid of selectedIds) {
        await addToCart(pid, 1);
      }
      setSelectedIds([]);
    } finally {
      setBusy(false);
    }
  };

  const handleBulkRemove = async () => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      await removeItems(selectedIds);
      setSelectedIds([]);
    } finally {
      setBusy(false);
    }
  };

  if (loading && !wishlist) return <LoadingSpinner text="Đang tải danh sách yêu thích..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Heart className="w-6 h-6 text-[#0D3B2E] fill-rose-600" /> Sản Phẩm Yêu Thích ({items.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">Lưu lại các mẫu laptop, PC, màn hình bạn quan tâm để mua sau.</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <Heart className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Danh sách yêu thích đang trống</h3>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors"
          >
            <Laptop className="w-4 h-4" /> Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {/* Bulk Action Bar (VIVA style) */}
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-3">
            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="w-4 h-4 accent-[#0D3B2E] rounded"
              />
              <span>Chọn tất cả ({selectedIds.length}/{items.length})</span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handleBulkAddToCart}
                disabled={selectedIds.length === 0 || busy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0D3B2E] hover:bg-[#145341] disabled:opacity-40 text-white text-xs font-bold transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" /> Thêm vào giỏ
              </button>
              <button
                onClick={handleBulkRemove}
                disabled={selectedIds.length === 0 || busy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-emerald-200 text-[#0D3B2E] hover:bg-[#E6EFE3] disabled:opacity-40 text-xs font-bold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Xóa đã chọn
              </button>
            </div>
          </div>

          {/* Items */}
          <div className="divide-y divide-slate-100">
            {items.map(({ product }) => {
              const discount = calculateDiscountPercent(product.listPrice, product.salePrice);
              return (
                <div key={product.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(product.id)}
                      onChange={() => toggleOne(product.id)}
                      className="w-4 h-4 accent-[#0D3B2E] rounded shrink-0"
                    />
                    <Link to={`/products/${product.slug}`} className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-1.5 shrink-0">
                      <img
                        src={product.thumbnailUrl || '/images/products/laptop-ultrabook.jpg'}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link to={`/products/${product.slug}`} className="font-bold text-sm text-slate-900 hover:text-[#0D3B2E] line-clamp-1">
                        {product.name}
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {product.ratingSummary?.averageRating?.toFixed(1) || '5.0'}
                        </span>
                        <span>·</span>
                        <span className={product.inStock ? 'text-emerald-600 font-semibold' : 'text-[#0D3B2E] font-semibold'}>
                          {product.inStock ? 'Còn hàng' : 'Hết hàng'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-black text-red-600 tabular-nums">
                        {formatCurrency(product.salePrice)}
                      </span>
                      {discount != null && discount > 0 && (
                        <>
                          <span className="text-xs text-slate-400 line-through tabular-nums">
                            {formatCurrency(product.listPrice)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-red-50 text-red-600 text-[10px] font-bold">
                            -{discount}%
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      onClick={async () => {
                        await addToCart(product.id, 1);
                      }}
                      disabled={!product.inStock}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D3B2E] hover:bg-[#145341] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Thêm vào giỏ
                    </button>

                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-[#0D3B2E] hover:bg-[#E6EFE3] transition-colors"
                      title="Xóa khỏi yêu thích"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
