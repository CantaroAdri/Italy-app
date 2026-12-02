import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product) => {
        const currentItems = get().items;
        const existingIndex = currentItems.findIndex((i) => i.id === product.id);

        if (existingIndex > -1) {
          const updated = [...currentItems];
          const currentQty = updated[existingIndex].quantity;
          // Validar no superar stock disponible
          if (currentQty < product.stock) {
            updated[existingIndex].quantity += 1;
            set({ items: updated, isOpen: true });
          } else {
            alert(`Stock máximo alcanzado (${product.stock} unidades disponibles).`);
          }
        } else {
          if (product.stock > 0) {
            set({
              items: [...currentItems, { ...product, quantity: 1 }],
              isOpen: true,
            });
          }
        }
      },

      updateQuantity: (productId, newQuantity) => {
        if (newQuantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === productId
              ? { ...item, quantity: Math.min(newQuantity, item.stock) }
              : item
          ),
        });
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.id !== productId) });
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'tienda-repuestos-cart', // Nombre en localStorage
      partialize: (state) => ({ items: state.items }), // Solo persistimos los items, no si el drawer estaba abierto
    }
  )
);