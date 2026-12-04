import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Scale, Check } from 'lucide-react';
import type { Product } from '../../types/product';
import { ProductThumbnail } from '../common/ProductThumbnail';
import { formatCurrency, calculateDiscountPercent } from '../../utils/formatters';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCompare } from '../../contexts/CompareContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isInCompare, addToCompare, removeFromCompare } = useCompare();

  const [adding, setAdding] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const discount = calculateDiscountPercent(product.listPrice, product.salePrice);
  const liked = isInWishlist(product.id);
  const compared = isInCompare(product.id);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!product.inStock) return;
    try {
      setAdding(true);
      const firstVariant = product.variants && product.variants.length > 0 ? product.variants[0] : undefined;
      await addToCart(product.id, 1, firstVariant?.sku, firstVariant?.label);
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 1500);
    } catch (err: any) {
      alert(err.message || 'Không thể thêm vào giỏ hàng');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product.id);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (compared) {
      removeFromCompare(product.id);
    } else {
      const res = addToCompare(product);
      if (!res.added && res.message) {
        alert(res.message);
      }
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Image Section */}
      <Link to={`/products/${product.slug}`} className="relative bg-slate-50 overflow-hidden block">
        <ProductThumbnail
          src={product.thumbnailUrl}
          alt={product.name}
          brandName={product.brandName}
          aspectRatio="aspect-4/3"
        />

        {/* Discount Badge */}
        {discount != null && discount > 0 && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#0D3B2E] text-white text-[11px] font-bold shadow-xs">
            -{discount}%
          </span>
        )}

        {/* Top-Right Quick Actions (Wishlist & Compare) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={handleWishlist}
            title={liked ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition-all ${liked
                ? 'bg-[#0D3B2E] text-white border-[#0D3B2E] shadow-xs'
                : 'bg-white/90 text-slate-600 border-slate-200 hover:text-[#0D3B2E] hover:border-rose-300'
              }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-white' : ''}`} />
          </button>
          <button
            onClick={handleCompare}
            title={compared ? 'Bỏ so sánh' : 'So sánh sản phẩm'}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition-all ${compared
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white/90 text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Out of stock overlay */}
        {!product.inStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
              Tạm hết hàng
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            <span>{product.brandName}</span>
            {product.soldCount ? (
              <span className="text-[10px] font-medium normal-case text-slate-400">
                Đã bán {product.soldCount}
              </span>
            ) : null}
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="font-bold text-sm text-slate-900 hover:text-[#0D3B2E] transition-colors line-clamp-2 leading-snug min-h-[40px]"
          >
            {product.name}
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
            </div>
            <span className="text-xs font-bold text-slate-700">
              {product.ratingSummary?.averageRating ? product.ratingSummary.averageRating.toFixed(1) : '5.0'}
            </span>
            <span className="text-[11px] text-slate-400">
              ({product.ratingSummary?.totalReviews || 0})
            </span>
          </div>
        </div>

        {/* Price + Quick Add to Cart (VIVA style) */}
        <div className="pt-2 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <div className="text-base font-black text-[#0D3B2E] tabular-nums leading-tight">
              {formatCurrency(product.salePrice)}
            </div>
            {product.listPrice > product.salePrice && (
              <div className="text-[11px] text-slate-400 line-through tabular-nums mt-0.5">
                {formatCurrency(product.listPrice)}
              </div>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={!product.inStock || adding}
            title="Thêm nhanh vào giỏ hàng"
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 shadow-xs ${addedSuccess
                ? 'bg-emerald-600 text-white'
                : product.inStock
                  ? 'bg-slate-900 hover:bg-[#0D3B2E] text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
          >
            {addedSuccess ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
