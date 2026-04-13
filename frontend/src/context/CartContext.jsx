import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'restorent-cart';

function loadInitialState() {
  if (typeof window === 'undefined') {
    return { items: [], tableNumber: '' };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], tableNumber: '' };
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      tableNumber: parsed.tableNumber || '',
    };
  } catch {
    return { items: [], tableNumber: '' };
  }
}

export function CartProvider({ children }) {
  const initial = loadInitialState();
  const [items, setItems] = useState(initial.items);
  const [tableNumber, setTableNumberState] = useState(initial.tableNumber);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, tableNumber })
      );
    } catch {
      // ignore quota errors
    }
  }, [items, tableNumber]);

  const addItem = (product, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((it) => it._id === product._id);
      if (existing) {
        return prev.map((it) =>
          it._id === product._id
            ? { ...it, quantity: it.quantity + qty }
            : it
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: qty,
        },
      ];
    });
  };

  const updateQuantity = (id, qty) => {
    if (qty <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) =>
      prev.map((it) => (it._id === id ? { ...it, quantity: qty } : it))
    );
  };

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it._id !== id));
  };

  const clearCart = () => setItems([]);

  const setTableNumber = (value) => {
    if (value) setTableNumberState(String(value));
  };

  const totalItems = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, it) => sum + it.price * it.quantity, 0),
    [items]
  );

  const value = {
    items,
    tableNumber,
    setTableNumber,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
