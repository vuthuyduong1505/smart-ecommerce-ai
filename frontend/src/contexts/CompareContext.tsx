import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product } from '../types/product';

interface CompareContextType {
  compareItems: Product[];
  addToCompare: (product: Product) => { added: boolean; message?: string };
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isInCompare: (productId: string) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);
const STORAGE_KEY = 'smartlap_compare_items';
const MAX_COMPARE = 4;

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [compareItems, setCompareItems] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } catch {
      // ignore
    }
  }, [compareItems]);

  const isInCompare = (productId: string) => compareItems.some((p) => p.id === productId);

  const addToCompare = (product: Product): { added: boolean; message?: string } => {
    if (isInCompare(product.id)) {
      return { added: true };
    }
    if (compareItems.length >= MAX_COMPARE) {
      return { added: false, message: `Chỉ có thể so sánh tối đa ${MAX_COMPARE} sản phẩm cùng lúc.` };
    }
    setCompareItems((prev) => [...prev, product]);
    return { added: true };
  };

  const removeFromCompare = (productId: string) => {
    setCompareItems((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearCompare = () => {
    setCompareItems([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = (): CompareContextType => {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return ctx;
};
