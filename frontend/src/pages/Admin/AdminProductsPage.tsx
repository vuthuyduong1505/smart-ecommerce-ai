import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Archive,
} from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { adminService, type AdminDashboardSummary } from '../../services/adminService';
import type { Product } from '../../types/product';
import type { Category } from '../../types/category';
import type { Brand } from '../../types/brand';
import { formatCurrency } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Pagination } from '../../components/common/Pagination';

const STATUS_TABS = [
  { key: '', label: 'Tất cả' },
  { key: 'ACTIVE', label: 'Đang bán' },
  { key: 'DRAFT', label: 'Nháp' },
  { key: 'ARCHIVED', label: 'Đã lưu trữ' },
];

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [statusTab, setStatusTab] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formSku, setFormSku] = useState('');
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formBrandId, setFormBrandId] = useState('');
  const [formListPrice, setFormListPrice] = useState('25000000');
  const [formSalePrice, setFormSalePrice] = useState('22990000');
  const [formStock, setFormStock] = useState('10');
  const [formThumb, setFormThumb] = useState('/images/products/laptop-ultrabook.jpg');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formStatus, setFormStatus] = useState('ACTIVE');

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [prodRes, sumRes] = await Promise.all([
        productService.getProducts({
          keyword: keyword.trim() || undefined,
          status: statusTab || undefined,
          categorySlug: categoryFilter || undefined,
          page,
          size: 10,
          sortBy: 'createdAt',
          sortDirection: 'DESC',
        }),
        adminService.getDashboardSummary(),
      ]);
      setProducts(prodRes.content);
      setTotalPages(prodRes.totalPages);
      setSummary(sumRes);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [keyword, statusTab, categoryFilter, page]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    Promise.all([categoryService.getCategories(false), brandService.getActiveBrands()])
      .then(([cats, brs]) => {
        setCategories(cats);
        setBrands(brs);
      })
      .catch(() => {});
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormError(null);
    setFormSku('');
    setFormName('');
    setFormSlug('');
    setFormCategoryId(categories[0]?.id || '');
    setFormBrandId(brands[0]?.id || '');
    setFormListPrice('25000000');
    setFormSalePrice('22990000');
    setFormStock('10');
    setFormThumb('/images/products/laptop-ultrabook.jpg');
    setFormShortDesc('');
    setFormStatus('ACTIVE');
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormError(null);
    setFormSku(p.sku);
    setFormName(p.name);
    setFormSlug(p.slug);
    setFormCategoryId(p.categoryId);
    setFormBrandId(p.brandId);
    setFormListPrice(String(p.listPrice));
    setFormSalePrice(String(p.salePrice));
    setFormStock(String(p.inventory?.quantity ?? 0));
    setFormThumb(p.thumbnailUrl || '/images/products/laptop-ultrabook.jpg');
    setFormShortDesc(p.shortDescription || '');
    setFormStatus(p.status);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      setSaving(true);
      const selectedCat = categories.find((c) => c.id === formCategoryId);
      const isLaptop = selectedCat?.slug?.includes('laptop');
      const baseAttributes = editingProduct?.attributes || (isLaptop
        ? {
            cpu: { model: 'Intel Core Ultra 7 155H', cores: 16 },
            gpu: { model: 'Intel Arc Graphics', vramGb: 0 },
            ram: { capacityGb: 16, ramType: 'LPDDR5X' },
            storage: { capacityGb: 512, storageType: 'SSD NVMe Gen4' },
            display: { sizeInches: 14.0, resolution: 'FHD+', refreshRateHz: 60 },
            useCases: ['OFFICE'],
          }
        : { useCases: ['OFFICE'] });

      if (editingProduct) {
        await adminService.updateProduct(editingProduct.id, {
          name: formName.trim(),
          slug: formSlug.trim(),
          categoryId: formCategoryId,
          brandId: formBrandId,
          listPrice: Number(formListPrice),
          salePrice: Number(formSalePrice),
          inventory: {
            quantity: Number(formStock),
            reserved: editingProduct.inventory?.reserved ?? 0,
          },
          status: formStatus,
          thumbnailUrl: formThumb.trim(),
          images: [formThumb.trim()],
          shortDescription: formShortDesc.trim(),
          attributes: baseAttributes,
        });
      } else {
        await adminService.createProduct({
          sku: formSku.trim().toUpperCase(),
          name: formName.trim(),
          slug: formSlug.trim().toLowerCase(),
          categoryId: formCategoryId,
          brandId: formBrandId,
          listPrice: Number(formListPrice),
          salePrice: Number(formSalePrice),
          inventory: { quantity: Number(formStock), reserved: 0 },
          status: formStatus,
          thumbnailUrl: formThumb.trim(),
          images: [formThumb.trim()],
          shortDescription: formShortDesc.trim(),
          attributes: baseAttributes,
        });
      }
      setModalOpen(false);
      fetchAll();
    } catch (err: any) {
      setFormError(err.message || 'Không thể lưu sản phẩm.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (p: Product) => {
    const nextStatus = p.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE';
    try {
      await adminService.updateProductStatus(p.id, nextStatus);
      fetchAll();
    } catch (err: any) {
      alert(err.message || 'Không thể đổi trạng thái');
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Bạn có chắc muốn lưu trữ/ẩn sản phẩm "${p.name}"?`)) return;
    try {
      await adminService.deleteProduct(p.id);
      fetchAll();
    } catch (err: any) {
      alert(err.message || 'Không thể xóa sản phẩm');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Quản Lý Sản Phẩm</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Thêm mới, chỉnh sửa thông số, theo dõi tồn kho và trạng thái hiển thị sản phẩm.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm sản phẩm</span>
        </button>
      </div>

      {/* 5 KPI Cards (VIVA style) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
          <Package className="w-5 h-5 text-slate-700" />
          <div>
            <p className="text-[11px] text-slate-500 font-semibold">Tổng SP</p>
            <p className="text-lg font-black text-slate-900">{summary?.totalProducts ?? 0}</p>
          </div>
        </div>
        <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200/70 p-3.5 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-[11px] text-emerald-700 font-semibold">Còn hàng</p>
            <p className="text-lg font-black text-emerald-900">{summary?.inStockProducts ?? 0}</p>
          </div>
        </div>
        <div className="bg-amber-50/70 rounded-2xl border border-amber-200/70 p-3.5 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <div>
            <p className="text-[11px] text-amber-700 font-semibold">Sắp hết</p>
            <p className="text-lg font-black text-amber-900">{summary?.lowStockProducts ?? 0}</p>
          </div>
        </div>
        <div className="bg-[#E6EFE3]/70 rounded-2xl border border-emerald-200/70 p-3.5 flex items-center gap-3">
          <XCircle className="w-5 h-5 text-[#0D3B2E]" />
          <div>
            <p className="text-[11px] text-[#0D3B2E] font-semibold">Hết hàng</p>
            <p className="text-lg font-black text-rose-900">{summary?.outOfStockProducts ?? 0}</p>
          </div>
        </div>
        <div className="bg-slate-100 rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3">
          <Archive className="w-5 h-5 text-slate-600" />
          <div>
            <p className="text-[11px] text-slate-600 font-semibold">Đã ẩn/Nháp</p>
            <p className="text-lg font-black text-slate-800">{summary?.inactiveProducts ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Status Tabs */}
        <div className="flex items-center gap-6 px-5 pt-3 border-b border-slate-100 overflow-x-auto">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setStatusTab(t.key);
                setPage(0);
              }}
              className={`pb-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                statusTab === t.key
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="p-4 flex flex-col sm:flex-row gap-3 border-b border-slate-100">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
              placeholder="Tìm theo tên sản phẩm, mã SKU..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-[#0D3B2E] outline-hidden"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-hidden"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-16">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Sản phẩm</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Danh mục</th>
                  <th className="py-3.5 px-4 text-right">Giá bán</th>
                  <th className="py-3.5 px-4 text-center">Tồn kho</th>
                  <th className="py-3.5 px-4 text-center">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products.map((p) => {
                  const avail = p.inventory?.availableStock ?? 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.thumbnailUrl || '/images/products/laptop-ultrabook.jpg'}
                            alt={p.name}
                            className="w-11 h-11 rounded-xl object-contain bg-slate-50 border border-slate-200 p-1 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 line-clamp-1 max-w-[240px]">{p.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {p.brandName} · {p.variants?.length || 0} biến thể
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{p.sku}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {p.categorySlug}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <p className="font-bold text-[#0D3B2E] tabular-nums">{formatCurrency(p.salePrice)}</p>
                        {p.listPrice > p.salePrice && (
                          <p className="text-[10px] text-slate-400 line-through tabular-nums">
                            {formatCurrency(p.listPrice)}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-bold tabular-nums">
                        <span className={avail <= 0 ? 'text-[#0D3B2E]' : avail <= 5 ? 'text-amber-600' : 'text-emerald-600'}>
                          {avail}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(p)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            title="Chỉnh sửa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p)}
                            className="p-1.5 rounded-lg text-[#0D3B2E] hover:bg-[#E6EFE3]"
                            title="Lưu trữ / Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-black text-slate-900">
                {editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-[#E6EFE3] border border-emerald-200 text-[#0D3B2E] text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mã SKU *</label>
                  <input
                    required
                    disabled={!!editingProduct}
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="VD: LAP-DELL-099"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Slug URL *</label>
                  <input
                    required
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    placeholder="vd-laptop-dell-moi"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tên sản phẩm *</label>
                <input
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Danh mục *</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Thương hiệu *</label>
                  <select
                    value={formBrandId}
                    onChange={(e) => setFormBrandId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Giá niêm yết *</label>
                  <input
                    type="number"
                    required
                    value={formListPrice}
                    onChange={(e) => setFormListPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Giá bán *</label>
                  <input
                    type="number"
                    required
                    value={formSalePrice}
                    onChange={(e) => setFormSalePrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Số lượng kho *</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Ảnh đại diện</label>
                  <input
                    value={formThumb}
                    onChange={(e) => setFormThumb(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Trạng thái</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="ACTIVE">ACTIVE (Đang bán)</option>
                    <option value="DRAFT">DRAFT (Nháp)</option>
                    <option value="ARCHIVED">ARCHIVED (Lưu trữ)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mô tả ngắn</label>
                <textarea
                  rows={2}
                  value={formShortDesc}
                  onChange={(e) => setFormShortDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white font-bold transition-colors"
                >
                  {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
