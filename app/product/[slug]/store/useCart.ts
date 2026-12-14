import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  _id: string;
  name: string;
  price: number;
  imageUrl: string;
  size: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string, size: string) => void;
  updateQuantity: (id: string, size: string, quantity: number) => void; // 🔥 NEW
  clearCart: () => void;
}

export const useCart = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      
      addItem: (newItem) => set((state) => {
        const existingItem = state.items.find((item) => item._id === newItem._id && item.size === newItem.size);
        if (existingItem) {
          return {
            items: state.items.map((item) => 
              item._id === newItem._id && item.size === newItem.size
                ? { ...item, quantity: item.quantity + newItem.quantity }
                : item
            )
          };
        }
        return { items: [...state.items, newItem] };
      }),

      removeItem: (id, size) => set((state) => ({
        items: state.items.filter((item) => !(item._id === id && item.size === size))
      })),

      // 🔥 NEW: Allows the cart page to easily change quantities!
      updateQuantity: (id, size, quantity) => set((state) => ({
        items: state.items.map((item) => 
          item._id === id && item.size === size ? { ...item, quantity } : item
        )
      })),
      
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'avuraa-cart',
    }
  )
);