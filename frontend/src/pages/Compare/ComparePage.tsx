import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, X, ShoppingCart, Star, Laptop } from 'lucide-react';
import { useCompare } from '../../contexts/CompareContext';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/formatters';

export const ComparePage: React.FC = () => {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  if (compareItems.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 my-8">
        <Scale className="w-12 h-12 text-slate-300 mx-auto" />
        <h1 className="text-xl font-black text-slate-900">Chưa có sản phẩm để so sánh</h1>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Bấm vào biểu tượng cân so sánh trên thẻ sản phẩm để đối chiếu cấu hình CPU, RAM, GPU, màn hình và giá bán tối đa 4 sản phẩm.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold"
        >
          <Laptop className="w-4 h-4" /> Chọn sản phẩm ngay
        </Link>
      </div>
    );
  }

  const rows = [
    { label: 'Thương hiệu', render: (p: any) => p.brandName },
    { label: 'Giá bán', render: (p: any) => <span className="font-black text-[#0D3B2E]">{formatCurrency(p.salePrice)}</span> },
    { label: 'Đánh giá', render: (p: any) => <span className="inline-flex items-center gap-1 font-bold"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {p.ratingSummary?.averageRating?.toFixed(1) || '5.0'}</span> },
    { label: 'CPU', render: (p: any) => p.attributes?.cpu?.model || '—' },
    { label: 'GPU / Card đồ họa', render: (p: any) => p.attributes?.gpu?.model || '—' },
    { label: 'RAM', render: (p: any) => p.attributes?.ram?.capacityGb ? `${p.attributes.ram.capacityGb}GB ${p.attributes.ram.ramType || ''}` : '—' },
    { label: 'Ổ cứng (SSD)', render: (p: any) => p.attributes?.storage?.capacityGb ? `${p.attributes.storage.capacityGb}GB ${p.attributes.storage.storageType || ''}` : '—' },
    { label: 'Màn hình', render: (p: any) => p.attributes?.display?.sizeInches ? `${p.attributes.display.sizeInches}" ${p.attributes.display.resolution || ''} ${p.attributes.display.refreshRateHz ? p.attributes.display.refreshRateHz + 'Hz' : ''}` : '—' },
    { label: 'Trọng lượng', render: (p: any) => p.attributes?.physical?.weightKg ? `${p.attributes.physical.weightKg} kg` : '—' },
    { label: 'Tình trạng kho', render: (p: any) => p.inStock ? <span className="text-emerald-600 font-bold">Còn hàng</span> : <span className="text-[#0D3B2E] font-bold">Hết hàng</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Scale className="w-6 h-6 text-[#0D3B2E]" /> So Sánh Sản Phẩm ({compareItems.length}/4)
          </h1>
        </div>
        <button onClick={clearCompare} className="text-xs font-bold text-[#0D3B2E] hover:underline">
          Xóa tất cả so sánh
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="p-4 w-44 text-xs font-bold text-slate-500 uppercase bg-slate-50">Thông số</th>
              {compareItems.map((p) => (
                <th key={p.id} className="p-4 align-top relative min-w-[200px]">
                  <button
                    onClick={() => removeFromCompare(p.id)}
                    className="absolute top-3 right-3 p-1 rounded-full bg-slate-100 hover:bg-[#DCE8D8] text-slate-500 hover:text-[#0D3B2E]"
                    title="Bỏ khỏi so sánh"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <Link to={`/products/${p.slug}`} className="block space-y-2 pr-6">
                    <img
                      src={p.thumbnailUrl || '/images/products/laptop-ultrabook.jpg'}
                      alt={p.name}
                      className="w-full h-28 object-contain bg-slate-50 rounded-xl p-2"
                    />
                    <p className="text-xs sm:text-sm font-bold text-slate-900 hover:text-[#0D3B2E] line-clamp-2">
                      {p.name}
                    </p>
                  </Link>
                  <button
                    onClick={() => isAuthenticated && addToCart(p.id, 1)}
                    disabled={!p.inStock}
                    className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] disabled:bg-slate-200 text-white text-xs font-bold transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" /> Thêm vào giỏ
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rows.map((r) => (
              <tr key={r.label} className="hover:bg-slate-50/60">
                <td className="p-4 font-bold text-slate-600 bg-slate-50/70">{r.label}</td>
                {compareItems.map((p) => (
                  <td key={p.id} className="p-4 text-slate-800">{r.render(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
