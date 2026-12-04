import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  ShoppingCart,
  Zap,
  ChevronRight,
  Share2,
  FileText,
  CheckCircle2,
  Layers,
  Package,
  Minus,
  Plus,
  Heart,
  Scale,
} from 'lucide-react';
import { productService } from '../../services/productService';
import type { Product, ProductVariant } from '../../types/product';
import { ProductSpecTable } from '../../components/product/ProductSpecTable';
import { ProductCard } from '../../components/product/ProductCard';
import { ProductThumbnail } from '../../components/common/ProductThumbnail';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { formatCurrency, calculateDiscountPercent } from '../../utils/formatters';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCompare } from '../../contexts/CompareContext';
import { ProductReviewSection } from '../../components/review/ProductReviewSection';
import { ProductQuestionSection } from '../../components/review/ProductQuestionSection';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isInCompare, addToCompare, removeFromCompare } = useCompare();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [buyQuantity, setBuyQuantity] = useState<number>(1);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  useEffect(() => {
    const cleanSlug = slug ? slug.split('#')[0].split('?')[0].trim() : '';
    if (!cleanSlug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);
        let data: Product;
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(cleanSlug);
        if (isObjectId) {
          try {
            data = await productService.getProductById(cleanSlug);
          } catch (e: any) {
            data = await productService.getProductBySlug(cleanSlug);
          }
        } else {
          try {
            data = await productService.getProductBySlug(cleanSlug);
          } catch (e: any) {
            data = await productService.getProductById(cleanSlug);
          }
        }
        setProduct(data);
        setSelectedVariant(data.variants && data.variants.length > 0 ? data.variants[0] : null);
        productService.getRelatedProducts(data.id, 4).then(setRelatedProducts).catch(() => setRelatedProducts([]));
        const defaultImg =
          data.thumbnailUrl ||
          (data.images && data.images.length > 0 ? data.images[0] : '');
        setSelectedImage(defaultImg);
        if (window.location.hash === '#reviews') {
          setTimeout(() => {
            const el = document.getElementById('reviews');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }, 200);
        }
      } catch (err: any) {
        if (err.response?.status === 404 || err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.response?.data?.message || err.message || 'Không thể tải thông tin chi tiết sản phẩm');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
      navigate('/login', { state: { from: `/products/${product.slug}` } });
      return;
    }
    setActionLoading(true);
    try {
      await addToCart(product.id, buyQuantity, selectedVariant?.sku, selectedVariant?.label);
      setToastMessage(`Đã thêm ${buyQuantity} sản phẩm vào giỏ hàng thành công!`);
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể thêm vào giỏ hàng.';
      alert(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để tiến hành mua hàng.');
      navigate('/login', { state: { from: `/products/${product.slug}` } });
      return;
    }
    setActionLoading(true);
    try {
      await addToCart(product.id, buyQuantity, selectedVariant?.sku, selectedVariant?.label);
      navigate('/checkout');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể thực hiện mua ngay.';
      alert(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const showPlaceholderActionToast = (actionName: string) => {
    setToastMessage(`Chức năng "${actionName}" đang ở trạng thái giao diện thử nghiệm.`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  if (loading) {
    return (
      <div className="py-24">
        <LoadingSpinner message="Đang tải thông tin chi tiết sản phẩm từ Catalog..." />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-[#E6EFE3] text-[#0D3B2E] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xs">
          <XCircle className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Không tìm thấy sản phẩm
        </h1>
        <p className="text-slate-600 mb-8 max-w-md mx-auto">
          Sản phẩm bạn đang tìm kiếm không tồn tại trong Catalog dữ liệu hoặc đường dẫn không chính xác.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại
          </button>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0D3B2E] hover:bg-[#145341] text-white font-semibold rounded-xl transition-all shadow-md"
          >
            Xem danh sách Laptop
          </Link>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <ErrorState
          title="Không thể tải sản phẩm"
          message={error || 'Đã có lỗi xảy ra'}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  const discountPercent = calculateDiscountPercent(product.listPrice, product.salePrice);
  const images = product.images && product.images.length > 0
    ? product.images
    : product.thumbnailUrl
    ? [product.thumbnailUrl]
    : [];

  return (
    <div className="bg-slate-50/60 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-slide-up max-w-md">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span className="text-xs font-medium leading-relaxed">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs text-slate-500 overflow-x-auto whitespace-nowrap">
            <Link to="/" className="hover:text-[#0D3B2E] transition-colors">
              Trang chủ
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <Link to="/products" className="hover:text-[#0D3B2E] transition-colors">
              Laptop
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-900 font-semibold truncate max-w-xs sm:max-w-md">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Back Button */}
        <div className="mb-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0D3B2E] transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Quay lại danh sách sản phẩm
          </button>
        </div>

        {/* Main Product Box */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 lg:p-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left: Product Media */}
            <div className="lg:col-span-5 flex flex-col">
              {/* Main Image Preview */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/70 mb-4 bg-slate-50">
                <ProductThumbnail
                  src={selectedImage}
                  alt={product.name}
                  brandName={product.brandName}
                  aspectRatio="aspect-4/3"
                  isDetail={true}
                />

                {discountPercent != null && discountPercent > 0 && (
                  <span className="absolute top-4 left-4 bg-[#0D3B2E] text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm z-10">
                    Giảm {discountPercent}%
                  </span>
                )}
              </div>

              {/* Thumbnails list if multiple */}
              {images.length > 1 && !selectedImage.includes('example.com') && (
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`relative w-18 h-18 rounded-xl border-2 overflow-hidden shrink-0 bg-slate-50 p-1 transition-all ${
                        selectedImage === img
                          ? 'border-[#0D3B2E] shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} thumbnail ${idx}`}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Technical / Catalog Attributes Note */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <FileText className="w-4 h-4 text-slate-600 shrink-0" />
                  <span className="font-medium text-[11px]">Thông số từ nhà sản xuất</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-[11px]">Dữ liệu Catalog xác thực</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Layers className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="font-medium text-[11px]">Phân loại cấu hình chi tiết</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Package className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-medium text-[11px]">Số lượng kho thực tế</span>
                </div>
              </div>
            </div>

            {/* Right: Info & Pricing */}
            <div className="lg:col-span-7 flex flex-col">
              {/* Brand and SKU */}
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="text-xs font-bold text-[#0D3B2E] uppercase tracking-wider bg-[#E6EFE3] px-3 py-1 rounded-md border border-emerald-200">
                  {product.brandName}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Mã SKU: {product.sku}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-4">
                {product.name}
              </h1>

              {/* Stock status badge */}
              <div className="flex items-center gap-4 mb-6">
                {product.inStock ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Còn hàng ({product.inventory?.availableStock ?? 0} máy sẵn có trong kho)
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B2E] bg-[#E6EFE3] px-3 py-1 rounded-full border border-emerald-200">
                    <XCircle className="w-4 h-4 text-[#0D3B2E]" />
                    Tạm hết hàng
                  </div>
                )}
                <span className="text-xs text-slate-400">|</span>
                <span className="text-xs text-slate-500">
                  Phân loại: <strong className="text-slate-700 font-semibold">{product.categorySlug}</strong>
                </span>
              </div>

              {/* Price Block */}
              <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/80 mb-5">
                <div className="text-xs text-slate-500 font-medium mb-1">Giá bán niêm yết:</div>
                <div className="flex items-baseline flex-wrap gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold text-[#0D3B2E] tabular-nums">
                    {formatCurrency(selectedVariant?.salePrice ?? product.salePrice)}
                  </span>
                  {(selectedVariant?.listPrice ?? product.listPrice) > (selectedVariant?.salePrice ?? product.salePrice) && (
                    <span className="text-base text-slate-400 line-through font-medium tabular-nums">
                      {formatCurrency(selectedVariant?.listPrice ?? product.listPrice)}
                    </span>
                  )}
                  {discountPercent != null && discountPercent > 0 && (
                    <span className="bg-[#DCE8D8] text-[#0D3B2E] text-xs font-bold px-2 py-0.5 rounded-md">
                      Tiết kiệm {discountPercent}%
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 mt-2 flex items-center gap-3">
                  <span>* Đã bao gồm VAT & Bảo hành chính hãng.</span>
                  {product.soldCount ? <span>· Đã bán {product.soldCount} sản phẩm</span> : null}
                </div>
              </div>

              {/* Variants Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-6">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2.5">
                    Chọn phiên bản cấu hình / màu sắc:
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {product.variants.map((v) => {
                      const active = selectedVariant?.sku === v.sku;
                      return (
                        <button
                          key={v.sku}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-2 ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          {v.colorHex && (
                            <span
                              className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                              style={{ backgroundColor: v.colorHex }}
                            />
                          )}
                          <span>{v.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Key Specs Highlights */}
              {product.attributes && (
                <div className="mb-6">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                    Tóm tắt cấu hình chính:
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    {product.attributes.cpu?.model && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">CPU</span>
                        <span className="font-semibold text-slate-800 line-clamp-1">{product.attributes.cpu.model}</span>
                      </div>
                    )}
                    {product.attributes.ram?.capacityGb && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">RAM</span>
                        <span className="font-semibold text-slate-800">
                          {product.attributes.ram.capacityGb} GB {product.attributes.ram.ramType || ''}
                        </span>
                      </div>
                    )}
                    {product.attributes.storage?.capacityGb && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Ổ cứng</span>
                        <span className="font-semibold text-slate-800">
                          {product.attributes.storage.capacityGb >= 1000
                            ? `${product.attributes.storage.capacityGb / 1000} TB`
                            : `${product.attributes.storage.capacityGb} GB`} {product.attributes.storage.storageType || ''}
                        </span>
                      </div>
                    )}
                    {product.attributes.gpu?.model && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">GPU</span>
                        <span className="font-semibold text-slate-800 line-clamp-1">{product.attributes.gpu.model}</span>
                      </div>
                    )}
                    {product.attributes.display?.sizeInches && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Màn hình</span>
                        <span className="font-semibold text-slate-800">
                          {product.attributes.display.sizeInches}" {product.attributes.display.resolution || ''}
                        </span>
                      </div>
                    )}
                    {product.attributes.physical?.weightKg && (
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Trọng lượng</span>
                        <span className="font-semibold text-slate-800">
                          {product.attributes.physical.weightKg} kg
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Short Description */}
              {product.shortDescription && (
                <div className="mb-6 text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {product.shortDescription}
                </div>
              )}

              {/* Quantity Selector & Action Buttons */}
              <div className="mt-auto pt-4 space-y-3">
                {product.inStock && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-700">Số lượng:</span>
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setBuyQuantity((q) => Math.max(1, q - 1))}
                        disabled={buyQuantity <= 1 || actionLoading}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-bold text-slate-800">{buyQuantity}</span>
                      <button
                        type="button"
                        onClick={() => setBuyQuantity((q) => Math.min(10, q + 1))}
                        disabled={buyQuantity >= 10 || actionLoading}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-xs text-slate-400">
                      (Tối đa 10 sản phẩm/lần)
                    </span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!product.inStock || actionLoading}
                    className="flex-1 py-3.5 px-6 rounded-xl font-bold border-2 border-[#0D3B2E] text-[#0D3B2E] hover:bg-[#E6EFE3] transition-all flex items-center justify-center gap-2 disabled:border-slate-300 disabled:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>{actionLoading ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!product.inStock || actionLoading}
                    className="flex-1 py-3.5 px-6 rounded-xl font-bold bg-[#0D3B2E] hover:bg-[#145341] text-white shadow-lg shadow-rose-600/25 transition-all flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
                  >
                    <Zap className="w-5 h-5" />
                    <span>Mua ngay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        navigate('/login');
                        return;
                      }
                      toggleWishlist(product.id);
                    }}
                    title="Thêm vào yêu thích"
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-center ${
                      isInWishlist(product.id)
                        ? 'bg-[#0D3B2E] text-white border-[#0D3B2E]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-white' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isInCompare(product.id)) {
                        removeFromCompare(product.id);
                      } else {
                        const res = addToCompare(product);
                        if (!res.added && res.message) alert(res.message);
                      }
                    }}
                    title="So sánh sản phẩm"
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-center ${
                      isInCompare(product.id)
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Scale className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: product.name, url: window.location.href });
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        showPlaceholderActionToast('Đã sao chép liên kết vào bộ nhớ tạm');
                      }
                    }}
                    title="Chia sẻ sản phẩm"
                    className="p-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Specs & Description Section - Optimized Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (Wide): Full Specifications Table */}
          <div className="lg:col-span-7">
            <ProductSpecTable attributes={product.attributes} />
          </div>

          {/* Right Column: Full Description & Tags */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 lg:p-7 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100">
                Đặc điểm nổi bật & Mô tả sản phẩm
              </h2>
              <div className="prose prose-slate max-w-none text-slate-700 text-sm leading-relaxed space-y-4">
                {product.description ? (
                  <div className="whitespace-pre-line">{product.description}</div>
                ) : (
                  <p>
                    Sản phẩm <strong>{product.name}</strong> thuộc phân khúc laptop chính hãng của thương hiệu <strong>{product.brandName}</strong>. Các thông số phần cứng được thể hiện chi tiết tại bảng cấu hình bên cạnh, phản ánh chính xác dữ liệu từ Catalog hệ thống.
                  </p>
                )}
              </div>

              {/* Product Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <span className="text-xs font-semibold text-slate-400 block mb-2">Thẻ từ khóa:</span>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Reviews & Rating Summary */}
        <ProductReviewSection productId={product.id} productName={product.name} />

        {/* Product Q&A */}
        <div className="mt-8">
          <ProductQuestionSection productId={product.id} productName={product.name} />
        </div>

        {/* Related Products (You May Also Like) */}
        {relatedProducts.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-5">
              Có Thể Bạn Sẽ Thích
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
