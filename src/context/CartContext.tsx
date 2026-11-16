import React, { createContext, useContext, useState, useCallback } from "react";
import type { MenuItem } from "@/data/menuData";

export interface CartItem {
  lineKey: string;
  item: MenuItem;
  quantity: number;
  note?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: MenuItem, quantityToAdd?: number, note?: string) => void;
  removeItem: (lineKeyOrItemId: string) => void;
  updateQuantity: (lineKeyOrItemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function buildLineKey(itemId: string, note?: string): string {
  const clean = note?.trim();
  return clean ? `${itemId}::${clean.toLowerCase()}` : itemId;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((item: MenuItem, quantityToAdd = 1, note?: string) => {
    const qty = Math.max(1, quantityToAdd);
    const cleanNote = note?.trim() || undefined;
    const lineKey = buildLineKey(item.id, cleanNote);

    setItems((prev) => {
      const existing = prev.find((ci) => ci.lineKey === lineKey);
      if (existing) {
        return prev.map((ci) =>
          ci.lineKey === lineKey ? { ...ci, quantity: ci.quantity + qty } : ci
        );
      }
      return [...prev, { lineKey, item, quantity: qty, note: cleanNote }];
    });
  }, []);

  const removeItem = useCallback((lineKeyOrItemId: string) => {
    setItems((prev) =>
      prev.filter((ci) => ci.lineKey !== lineKeyOrItemId && ci.item.id !== lineKeyOrItemId)
    );
  }, []);

  const updateQuantity = useCallback((lineKeyOrItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) =>
        prev.filter((ci) => ci.lineKey !== lineKeyOrItemId && ci.item.id !== lineKeyOrItemId)
      );
    } else {
      setItems((prev) =>
        prev.map((ci) =>
          ci.lineKey === lineKeyOrItemId || ci.item.id === lineKeyOrItemId
            ? { ...ci, quantity }
            : ci
        )
      );
    }
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((sum, ci) => sum + ci.quantity, 0);
  const totalPrice = items.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
