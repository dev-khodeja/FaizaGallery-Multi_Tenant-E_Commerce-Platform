import React, { createContext, useContext, useEffect, useReducer } from 'react';

const CartContext = createContext(null);

// Carts are per-store so items from different organizations never mix.
const storageKeyFor = (orgSlug) => `shoppiyo_cart_${orgSlug}`;

const loadInitialCart = (orgSlug) => {
  try {
    const stored = localStorage.getItem(storageKeyFor(orgSlug));
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action.payload;
      const existing = state.find((i) => i.product === item.product);
      if (existing) {
        return state.map((i) =>
          i.product === item.product ? { ...i, qty: Math.min(i.qty + item.qty, i.stock) } : i
        );
      }
      return [...state, item];
    }
    case 'UPDATE_QTY':
      return state.map((i) =>
        i.product === action.payload.product ? { ...i, qty: action.payload.qty } : i
      );
    case 'REMOVE_ITEM':
      return state.filter((i) => i.product !== action.payload.product);
    case 'CLEAR_CART':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ orgSlug, children }) {
  const [items, dispatch] = useReducer(reducer, orgSlug, loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(storageKeyFor(orgSlug), JSON.stringify(items));
    } catch {
      // storage unavailable (private mode / quota)
    }
  }, [orgSlug, items]);

  const addItem = (item) => dispatch({ type: 'ADD_ITEM', payload: { item } });
  const updateQty = (product, qty) => dispatch({ type: 'UPDATE_QTY', payload: { product, qty } });
  const removeItem = (product) => dispatch({ type: 'REMOVE_ITEM', payload: { product } });
  const clearCart = () => dispatch({ type: 'CLEAR_CART' });

  const itemsPrice = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, itemsPrice, totalQty }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
