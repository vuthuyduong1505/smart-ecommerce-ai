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
  { key: 'ARCHIVED', label: 'Đã ẩn' },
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
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState('ACTIVE');
  const [formCpu, setFormCpu] = useState('');
  const [formCpuCores, setFormCpuCores] = useState('');
  const [formGpu, setFormGpu] = useState('');
  const [formGpuVram, setFormGpuVram] = useState('');
  const [formRam, setFormRam] = useState('');
  const [formRamType, setFormRamType] = useState('');
  const [formStorage, setFormStorage] = useState('');
  const [formStorageType, setFormStorageType] = useState('');
  const [formDisplaySize, setFormDisplaySize] = useState('');
  const [formDisplayRes, setFormDisplayRes] = useState('');
  const [formRefreshRate, setFormRefreshRate] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const baseParams = {
        keyword: keyword.trim() || undefined,
        categorySlug: categoryFilter === 'laptop' ? undefined : categoryFilter || undefined,
        sortBy: 'createdAt',
        sortDirection: 'DESC' as const,
      };

      const [sumRes, ...prodResponses] = await Promise.all([
        adminService.getDashboardSummary(),
        ...(statusTab === 'ACTIVE'
          ? [productService.getProducts({ ...baseParams, status: 'ACTIVE', page, size: 10 })]
          : statusTab === 'ARCHIVED'
          ? [
              productService.getProducts({ ...baseParams, status: 'ARCHIVED', page: 0, size: 50 }),
              productService.getProducts({ ...baseParams, status: 'DRAFT', page: 0, size: 50 }),
            ]
          : [
              productService.getProducts({ ...baseParams, status: 'ACTIVE', page: 0, size: 50 }),
              productService.getProducts({ ...baseParams, status: 'ARCHIVED', page: 0, size: 50 }),
              productService.getProducts({ ...baseParams, status: 'DRAFT', page: 0, size: 50 }),
            ]),
      ]);

      if (statusTab === 'ACTIVE' && categoryFilter !== 'laptop') {
        const res = prodResponses[0];
        setProducts(res.content);
        setTotalPages(res.totalPages);
      } else {
        let merged = prodResponses.flatMap((r) => r.content);
        if (categoryFilter === 'laptop') {
          merged = merged.filter((p) => p.categorySlug?.startsWith('laptop'));
        }
        setProducts(merged.slice(page * 10, (page + 1) * 10));
        setTotalPages(Math.max(1, Math.ceil(merged.length / 10)));
      }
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
    setFormDescription('');
    setFormStatus('ACTIVE');
    setFormCpu('');
    setFormCpuCores('');
    setFormGpu('');
    setFormGpuVram('');
    setFormRam('');
    setFormRamType('');
    setFormStorage('');
    setFormStorageType('');
    setFormDisplaySize('');
    setFormDisplayRes('');
    setFormRefreshRate('');
    setFormWeight('');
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
    setFormDescription(p.description || '');
    setFormStatus(p.status);
    setFormCpu(p.attributes?.cpu?.model || '');
    setFormCpuCores(p.attributes?.cpu?.cores ? String(p.attributes.cpu.cores) : '');
    setFormGpu(p.attributes?.gpu?.model || '');
    setFormGpuVram(p.attributes?.gpu?.vramGb ? String(p.attributes.gpu.vramGb) : '');
    setFormRam(p.attributes?.ram?.capacityGb ? String(p.attributes.ram.capacityGb) : '');
    setFormRamType(p.attributes?.ram?.ramType || '');
    setFormStorage(p.attributes?.storage?.capacityGb ? String(p.attributes.storage.capacityGb) : '');
    setFormStorageType(p.attributes?.storage?.storageType || '');
    setFormDisplaySize(p.attributes?.display?.sizeInches ? String(p.attributes.display.sizeInches) : '');
    setFormDisplayRes(p.attributes?.display?.resolution || '');
    setFormRefreshRate(p.attributes?.display?.refreshRateHz ? String(p.attributes.display.refreshRateHz) : '');
    setFormWeight(p.attributes?.physical?.weightKg ? String(p.attributes.physical.weightKg) : '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      setSaving(true);
      const baseAttributes: Record<string, any> = {
        ...(editingProduct?.attributes || {}),
        useCases: editingProduct?.attributes?.useCases || ['OFFICE'],
      };
      if (formCpu.trim() || formCpuCores.trim()) {
        baseAttributes.cpu = {
          ...(formCpu.trim() ? { model: formCpu.trim() } : {}),
          ...(formCpuCores.trim() ? { cores: Number(formCpuCores) } : {}),
        };
      } else delete baseAttributes.cpu;

      if (formGpu.trim() || formGpuVram.trim()) {
        baseAttributes.gpu = {
          ...(formGpu.trim() ? { model: formGpu.trim() } : {}),
          ...(formGpuVram.trim() ? { vramGb: Number(formGpuVram) } : {}),
        };
      } else delete baseAttributes.gpu;

      if (formRam.trim() || formRamType.trim()) {
        baseAttributes.ram = {
          ...(formRam.trim() ? { capacityGb: Number(formRam) } : {}),
          ...(formRamType.trim() ? { ramType: formRamType.trim() } : {}),
        };
      } else delete baseAttributes.ram;
      if (formStorage.trim() || formStorageType.trim()) {
        baseAttributes.storage = {
          ...(baseAttributes.storage || {}),
          ...(formStorage.trim() ? { capacityGb: Number(formStorage) } : {}),
          ...(formStorageType.trim() ? { storageType: formStorageType.trim() } : {}),
        };
      }
      if (formDisplaySize.trim() || formDisplayRes.trim() || formRefreshRate.trim()) {
        baseAttributes.display = {
          ...(baseAttributes.display || {}),
          ...(formDisplaySize.trim() ? { sizeInches: Number(formDisplaySize) } : {}),
          ...(formDisplayRes.trim() ? { resolution: formDisplayRes.trim() } : {}),
          ...(formRefreshRate.trim() ? { refreshRateHz: Number(formRefreshRate) } : {}),
        };
      }
      if (formWeight.trim()) {
        baseAttributes.physical = { ...(baseAttributes.physical || {}), weightKg: Number(formWeight) };
      }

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
          description: formDescription.trim(),
          attributes: baseAttributes,
        });
      } else {
        await adminService.createProduct({
          sku: formSku.trim().toUpperCase(),
          name: formName.trim(),
          slug: formSlug.trim() || formName.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
          categoryId: formCategoryId,
          brandId: formBrandId,
          listPrice: Number(formListPrice),
          salePrice: Number(formSalePrice),
          inventory: { quantity: Number(formStock), reserved: 0 },
          status: formStatus,
          thumbnailUrl: formThumb.trim(),
          images: [formThumb.trim()],
          shortDescription: formShortDesc.trim(),
          description: formDescription.trim(),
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

      {/* 5 KPI Cards (VIVA style - clickable to filter) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={() => {
            setStatusTab('');
            setStockFilter('ALL');
            setPage(0);
          }}
          className={`text-left bg-white rounded-2xl border p-3.5 flex items-center gap-3 transition-all cursor-pointer hover:shadow-md ${
            statusTab === '' && stockFilter === 'ALL' ? 'border-[#0D3B2E] ring-2 ring-[#0D3B2E]/15' : 'border-slate-200'
          }`}
        >
          <Package className="w-5 h-5 text-slate-700" />
          <div>
            <p className="text-[11px] text-slate-500 font-semibold">Tổng SP</p>
            <p className="text-lg font-black text-slate-900">{summary?.totalProducts ?? 0}</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('');
            setStockFilter('IN_STOCK');
            setPage(0);
          }}
          className={`text-left bg-emerald-50/70 rounded-2xl border p-3.5 flex items-center gap-3 transition-all cursor-pointer hover:shadow-md ${
            stockFilter === 'IN_STOCK' ? 'border-emerald-600 ring-2 ring-emerald-600/20' : 'border-emerald-200/70'
          }`}
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <div>
            <p className="text-[11px] text-emerald-700 font-semibold">Còn hàng</p>
            <p className="text-lg font-black text-emerald-900">{summary?.inStockProducts ?? 0}</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('');
            setStockFilter('LOW_STOCK');
            setPage(0);
          }}
          className={`text-left bg-amber-50/70 rounded-2xl border p-3.5 flex items-center gap-3 transition-all cursor-pointer hover:shadow-md ${
            stockFilter === 'LOW_STOCK' ? 'border-amber-600 ring-2 ring-amber-600/20' : 'border-amber-200/70'
          }`}
        >
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <div>
            <p className="text-[11px] text-amber-700 font-semibold">Sắp hết</p>
            <p className="text-lg font-black text-amber-900">{summary?.lowStockProducts ?? 0}</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('');
            setStockFilter('OUT_OF_STOCK');
            setPage(0);
          }}
          className={`text-left bg-[#E6EFE3]/70 rounded-2xl border p-3.5 flex items-center gap-3 transition-all cursor-pointer hover:shadow-md ${
            stockFilter === 'OUT_OF_STOCK' ? 'border-[#0D3B2E] ring-2 ring-[#0D3B2E]/20' : 'border-emerald-200/70'
          }`}
        >
          <XCircle className="w-5 h-5 text-[#0D3B2E]" />
          <div>
            <p className="text-[11px] text-[#0D3B2E] font-semibold">Hết hàng</p>
            <p className="text-lg font-black text-[#0D3B2E]">{summary?.outOfStockProducts ?? 0}</p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            setStatusTab('ARCHIVED');
            setStockFilter('ALL');
            setPage(0);
          }}
          className={`text-left bg-slate-100 rounded-2xl border p-3.5 flex items-center gap-3 transition-all cursor-pointer hover:shadow-md ${
            statusTab === 'ARCHIVED' ? 'border-slate-700 ring-2 ring-slate-700/15' : 'border-slate-200'
          }`}
        >
          <Archive className="w-5 h-5 text-slate-600" />
          <div>
            <p className="text-[11px] text-slate-600 font-semibold">Đã ẩn</p>
            <p className="text-lg font-black text-slate-800">{summary?.inactiveProducts ?? 0}</p>
          </div>
        </button>
      </div>

      {/* Search & Category Filter (Above Table Card) */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            placeholder="Tìm theo tên sản phẩm, mã SP..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:border-[#0D3B2E] outline-hidden shadow-2xs"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(0);
          }}
          className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 outline-hidden shadow-2xs"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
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
                setStockFilter('ALL');
                setPage(0);
              }}
              className={`pb-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                statusTab === t.key && stockFilter === 'ALL'
                  ? 'border-[#0D3B2E] text-[#0D3B2E]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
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
                  <th className="py-3.5 px-4">Mã SP</th>
                  <th className="py-3.5 px-4">Danh mục</th>
                  <th className="py-3.5 px-4 text-right">Giá bán</th>
                  <th className="py-3.5 px-4 text-center">Tồn kho</th>
                  <th className="py-3.5 px-4 text-center">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products
                  .filter((p) => {
                    const avail = p.inventory?.availableStock ?? 0;
                    if (stockFilter === 'IN_STOCK') return avail > 5;
                    if (stockFilter === 'LOW_STOCK') return avail > 0 && avail <= 5;
                    if (stockFilter === 'OUT_OF_STOCK') return avail <= 0;
                    return true;
                  })
                  .map((p) => {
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
                              {p.brandName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">{p.sku}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                          {({
                            laptop: 'Laptop',
                            'laptop-gaming': 'Laptop Gaming',
                            'laptop-van-phong': 'Laptop Văn Phòng',
                            pc: 'PC & Workstation',
                            monitor: 'Màn Hình',
                            components: 'Linh Kiện',
                            accessories: 'Phụ Kiện',
                            tablet: 'Máy Tính Bảng',
                            phone: 'Điện Thoại',
                          } as Record<string, string>)[p.categorySlug] || p.categorySlug}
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
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            p.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {({
                            ACTIVE: 'Đang bán',
                            DRAFT: 'Đã ẩn',
                            ARCHIVED: 'Đã ẩn',
                          } as Record<string, string>)[p.status] || p.status}
                        </span>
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
          <div className="p-4 border-t border-slate-100 flex justify-center">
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
              <div>
                <label className="font-bold text-slate-700 block mb-1">Mã SP *</label>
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
                  <div className="flex items-center gap-3">
                    {formThumb && (
                      <img
                        src={formThumb}
                        alt="Preview"
                        className="w-11 h-11 rounded-xl object-contain bg-slate-50 border border-slate-200 shrink-0"
                      />
                    )}
                    <label className="px-3.5 py-2 rounded-xl bg-[#E6EFE3] hover:bg-[#DCE8D8] text-[#0D3B2E] text-xs font-bold cursor-pointer shrink-0 transition-colors">
                      Tải ảnh
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setFormThumb(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Trạng thái</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  >
                    <option value="ACTIVE">Đang bán (ACTIVE)</option>
                    <option value="ARCHIVED">Đã ẩn (ARCHIVED)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Đặc điểm nổi bật & Mô tả sản phẩm</label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Nhập mô tả chi tiết và các điểm nổi bật của sản phẩm..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-[#0D3B2E] outline-hidden"
                />
              </div>

              {/* Dynamic Technical Specs by Category */}
              {(() => {
                const catSlug = categories.find((c) => c.id === formCategoryId)?.slug || '';
                const isComputer = catSlug.includes('laptop') || catSlug === 'pc';
                const isMonitor = catSlug === 'monitor';
                const isComponent = catSlug === 'components';
                const isMobile = catSlug === 'phone' || catSlug === 'tablet';
                return (
                  <div className="p-4 rounded-2xl bg-[#F4F7F4] border border-emerald-200/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-[#0D3B2E] uppercase tracking-wider">
                        Thông số kỹ thuật ({categories.find((c) => c.id === formCategoryId)?.name || 'Chung'})
                      </h4>
                    </div>

                    {isComputer && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">CPU</label>
                          <input value={formCpu} onChange={(e) => setFormCpu(e.target.value)} placeholder="VD: Intel Core Ultra 7 155H" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Số nhân CPU</label>
                          <input type="number" value={formCpuCores} onChange={(e) => setFormCpuCores(e.target.value)} placeholder="VD: 16" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Card đồ họa (GPU)</label>
                          <input value={formGpu} onChange={(e) => setFormGpu(e.target.value)} placeholder="VD: RTX 4060" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">VRAM (GB)</label>
                          <input type="number" value={formGpuVram} onChange={(e) => setFormGpuVram(e.target.value)} placeholder="VD: 8" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">RAM (GB)</label>
                          <input type="number" value={formRam} onChange={(e) => setFormRam(e.target.value)} placeholder="VD: 16" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Chuẩn RAM</label>
                          <input value={formRamType} onChange={(e) => setFormRamType(e.target.value)} placeholder="VD: DDR5" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Ổ cứng (GB)</label>
                          <input type="number" value={formStorage} onChange={(e) => setFormStorage(e.target.value)} placeholder="VD: 512" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Màn hình (inch)</label>
                          <input type="number" step="0.1" value={formDisplaySize} onChange={(e) => setFormDisplaySize(e.target.value)} placeholder="VD: 15.6" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Trọng lượng (kg)</label>
                          <input type="number" step="0.1" value={formWeight} onChange={(e) => setFormWeight(e.target.value)} placeholder="VD: 1.8" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                      </div>
                    )}

                    {isMonitor && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Kích thước (inch)</label>
                          <input type="number" step="0.1" value={formDisplaySize} onChange={(e) => setFormDisplaySize(e.target.value)} placeholder="VD: 27" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Độ phân giải</label>
                          <input value={formDisplayRes} onChange={(e) => setFormDisplayRes(e.target.value)} placeholder="VD: 4K UHD IPS" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Tần số quét (Hz)</label>
                          <input type="number" value={formRefreshRate} onChange={(e) => setFormRefreshRate(e.target.value)} placeholder="VD: 144" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                      </div>
                    )}

                    {isComponent && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Dung lượng (GB)</label>
                          <input type="number" value={formStorage} onChange={(e) => setFormStorage(e.target.value)} placeholder="VD: 1000" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Chuẩn / Loại</label>
                          <input value={formStorageType} onChange={(e) => setFormStorageType(e.target.value)} placeholder="VD: SSD NVMe Gen4" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                      </div>
                    )}

                    {isMobile && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Chip / Vi xử lý</label>
                          <input value={formCpu} onChange={(e) => setFormCpu(e.target.value)} placeholder="VD: Apple A18 Pro / Snapdragon 8 Gen 3" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">RAM (GB)</label>
                          <input type="number" value={formRam} onChange={(e) => setFormRam(e.target.value)} placeholder="VD: 8" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Bộ nhớ trong (GB)</label>
                          <input type="number" value={formStorage} onChange={(e) => setFormStorage(e.target.value)} placeholder="VD: 256" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Màn hình (inch)</label>
                          <input type="number" step="0.1" value={formDisplaySize} onChange={(e) => setFormDisplaySize(e.target.value)} placeholder="VD: 6.7 / 11" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Độ phân giải</label>
                          <input value={formDisplayRes} onChange={(e) => setFormDisplayRes(e.target.value)} placeholder="VD: OLED Super Retina XDR" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Trọng lượng (kg)</label>
                          <input type="number" step="0.01" value={formWeight} onChange={(e) => setFormWeight(e.target.value)} placeholder="VD: 0.22" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                      </div>
                    )}

                    {!isComputer && !isMonitor && !isComponent && !isMobile && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Trọng lượng (kg)</label>
                          <input type="number" step="0.01" value={formWeight} onChange={(e) => setFormWeight(e.target.value)} placeholder="VD: 0.35" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Kích thước (inch)</label>
                          <input type="number" step="0.1" value={formDisplaySize} onChange={(e) => setFormDisplaySize(e.target.value)} placeholder="VD: 11" className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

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
