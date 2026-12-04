import React, { useEffect, useState, useCallback } from 'react';
import { MapPin, Plus, Trash2, CheckCircle2, Edit2, X } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../contexts/AuthContext';
import type { UserAddress } from '../../types/auth';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AccountAddressesPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [receiverName, setReceiverName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [street, setStreet] = useState('');
  const [ward, setWard] = useState('');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await authService.getAddresses();
      setAddresses(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setReceiverName('');
    setPhoneNumber('');
    setStreet('');
    setWard('');
    setDistrict('');
    setProvince('');
    setIsDefault(addresses.length === 0);
    setModalOpen(true);
  };

  const openEdit = (addr: UserAddress) => {
    setEditingId(addr.id || null);
    setReceiverName(addr.receiverName);
    setPhoneNumber(addr.phoneNumber);
    setStreet(addr.street);
    setWard(addr.ward || '');
    setDistrict(addr.district || '');
    setProvince(addr.province || '');
    setIsDefault(!!addr.isDefault);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload: UserAddress = {
        receiverName: receiverName.trim(),
        phoneNumber: phoneNumber.trim(),
        street: street.trim(),
        ward: ward.trim(),
        district: district.trim(),
        province: province.trim(),
        isDefault,
      };
      const updated = editingId
        ? await authService.updateAddress(editingId, payload)
        : await authService.addAddress(payload);
      setAddresses(updated);
      setModalOpen(false);
      await refreshUser();
    } catch (err: any) {
      alert(err.message || 'Không thể lưu địa chỉ');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    const updated = await authService.setDefaultAddress(id);
    setAddresses(updated);
    await refreshUser();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xóa địa chỉ này?')) return;
    const updated = await authService.deleteAddress(id);
    setAddresses(updated);
    await refreshUser();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-[#0D3B2E]" /> Sổ Địa Chỉ Giao Hàng
          </h1>
          <p className="text-xs text-slate-500 mt-1">Lưu sẵn địa chỉ để thanh toán COD nhanh chóng chỉ với 1 chạm.</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white text-xs font-bold transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm địa chỉ mới
        </button>
      </div>

      {loading ? <LoadingSpinner /> : addresses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          Bạn chưa lưu địa chỉ giao hàng nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className={`bg-white rounded-2xl border p-5 space-y-3 ${
                addr.isDefault ? 'border-slate-900 shadow-sm' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-slate-900">{addr.receiverName}</p>
                  <p className="text-xs text-slate-500">{addr.phoneNumber}</p>
                </div>
                {addr.isDefault && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Mặc định
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                {[addr.street, addr.ward, addr.district, addr.province].filter(Boolean).join(', ')}
              </p>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                {!addr.isDefault && addr.id ? (
                  <button
                    onClick={() => handleSetDefault(addr.id!)}
                    className="font-bold text-slate-700 hover:text-[#0D3B2E]"
                  >
                    Đặt làm mặc định
                  </button>
                ) : <span />}
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(addr)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {addr.id && (
                    <button onClick={() => handleDelete(addr.id!)} className="p-1.5 rounded-lg text-[#0D3B2E] hover:bg-[#E6EFE3]">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-black text-slate-900">
                {editingId ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <input required placeholder="Họ và tên người nhận *" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              <input required placeholder="Số điện thoại *" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              <input required placeholder="Số nhà, tên đường *" value={street} onChange={(e) => setStreet(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Phường / Xã" value={ward} onChange={(e) => setWard(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
                <input placeholder="Quận / Huyện" value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              </div>
              <input required placeholder="Tỉnh / Thành phố *" value={province} onChange={(e) => setProvince(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="accent-[#0D3B2E]" />
                <span className="font-semibold text-slate-700">Đặt làm địa chỉ mặc định</span>
              </label>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold">Hủy</button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-[#0D3B2E] text-white font-bold">
                  {saving ? 'Đang lưu...' : 'Lưu địa chỉ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
