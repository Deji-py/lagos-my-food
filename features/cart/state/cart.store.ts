// cart.store.ts
import { create } from "zustand";

// Cart Item type
export interface CartItem {
  id: string; // Cart item ID from server (needed for API calls)
  depotId: string;
  productId: string;
  productName: string;
  sellingPrice: string;
  quantity: number;
  packageSize: string;
  unit: string;
}

// Cart State type
export interface CartState {
  items: CartItem[];

  // Actions
  addItem: (item: Omit<CartItem, "quantity">, quantity: number) => void;
  setDepotItems: (depotId: string, items: Omit<CartItem, "depotId">[]) => void;
  updateQuantity: (
    depotId: string,
    productId: string,
    quantity: number,
  ) => void;
  updateQuantityByCartItemId: (cartItemId: string, quantity: number) => void;
  removeItem: (depotId: string, productId: string) => void;
  removeItemByCartItemId: (cartItemId: string) => void;
  clearCart: () => void;

  // Getters
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getItemByProductId: (
    depotId: string,
    productId: string,
  ) => CartItem | undefined;
  getItemByCartItemId: (cartItemId: string) => CartItem | undefined;
}

// Create cart store WITHOUT persistence - server is source of truth
export const useCartStore = create<CartState>()((set, get) => ({
  items: [],

  addItem: (item, quantity) =>
    set((state) => {
      const existingItem = state.items.find(
        (i) => i.productId === item.productId && i.depotId === item.depotId,
      );

      if (existingItem) {
        // If item exists, update its quantity
        return {
          items: state.items.map((i) =>
            i.productId === item.productId && i.depotId === item.depotId
              ? { ...i, quantity: i.quantity + quantity }
              : i,
          ),
        };
      }

      // Add new item to cart
      return {
        items: [
          ...state.items,
          {
            ...item,
            quantity,
          },
        ],
      };
    }),

  setDepotItems: (depotId, items) =>
    set((state) => ({
      items: [
        ...state.items.filter((item) => item.depotId !== depotId),
        ...items.map((item) => ({ ...item, depotId })),
      ],
    })),

  updateQuantity: (depotId, productId, quantity) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId && item.depotId === depotId
          ? { ...item, quantity: Math.max(0, quantity) }
          : item,
      ),
    })),

  updateQuantityByCartItemId: (cartItemId, quantity) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === cartItemId
          ? { ...item, quantity: Math.max(0, quantity) }
          : item,
      ),
    })),

  removeItem: (depotId, productId) =>
    set((state) => ({
      items: state.items.filter(
        (item) => !(item.productId === productId && item.depotId === depotId),
      ),
    })),

  removeItemByCartItemId: (cartItemId) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== cartItemId),
    })),

  clearCart: () => set({ items: [] }),

  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      const price = parseFloat(item.sellingPrice);
      return total + price * item.quantity;
    }, 0);
  },

  getItemByProductId: (depotId, productId) => {
    return get().items.find(
      (item) => item.productId === productId && item.depotId === depotId,
    );
  },

  getItemByCartItemId: (cartItemId) => {
    return get().items.find((item) => item.id === cartItemId);
  },
}));
