import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, FolderTree } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { adminService } from '../../services/adminService';
import type { Category } from '../../types/category';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await categoryService.getCategories(false);
      setCategories(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await adminService.createCategory({ name: name.trim(), slug: slug.trim(), description: description.trim(), isActive: true, sortOrder: categories.length + 1 });
      setName('');
      setSlug('');
      setDescription('');
      load();
    } catch (err: any) {
      alert(err.message || 'Không thể tạo danh mục');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Category) => {
    if (!window.confirm(`Xóa danh mục "${c.name}"?`)) return;
    try {
      await adminService.deleteCategory(c.id);
      load();
    } catch (err: any) {
      alert(err.message || 'Không thể xóa danh mục đang có sản phẩm.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
          <FolderTree className="w-6 h-6 text-[#0D3B2E]" /> Quản Lý Danh Mục
        </h1>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Tên danh mục *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Slug *</label>
          <input required value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1">Mô tả</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold">
          <Plus className="w-4 h-4" /> Thêm danh mục
        </button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
              <tr>
                <th className="py-3 px-4">Tên danh mục</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Mô tả</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                  <td className="py-3 px-4 font-mono text-slate-500">{c.slug}</td>
                  <td className="py-3 px-4 text-slate-600">{c.description}</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => handleDelete(c)} className="p-1.5 rounded-lg text-[#0D3B2E] hover:bg-[#E6EFE3]">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
