// cart.store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

// Cart Item type
export interface CartItem {
  id: string;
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
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;

  // Getters
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getItemByProductId: (productId: string) => CartItem | undefined;
}

// Create cart store with persistence
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item, quantity) =>
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.productId === item.productId && i.depotId === item.depotId
          );

          if (existingItem) {
            // If item exists, update its quantity
            return {
              items: state.items.map((i) =>
                i.productId === item.productId && i.depotId === item.depotId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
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

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.max(0, quantity) }
              : item
          ),
        })),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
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

      getItemByProductId: (productId) => {
        return get().items.find((item) => item.productId === productId);
      },
    }),
    {
      name: "cart-storage", // localStorage key
    }
  )
);
