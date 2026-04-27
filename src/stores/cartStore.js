import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, cantidad = 1) => {
        console.log('🔵 addItem LLAMADO:', { id: product.id, nombre: product.nombre, cantidad });
        const items = get().items;
        const existing = items.find(i => i.id === product.id);
        if (existing) {
          console.log('✏️ Producto ya existe, aumentando cantidad');
          set({
            items: items.map(i =>
              i.id === product.id
                ? { ...i, cantidad: i.cantidad + cantidad }
                : i
            )
          });
        } else {
          console.log('✨ Nuevo producto, agregando');
          set({ items: [...items, { ...product, cantidad }] });
        }
        console.log('📦 Items después:', get().items);
      },

      removeItem: (id) => {
        set({ items: get().items.filter(i => i.id !== id) });
      },

      updateCantidad: (id, cantidad) => {
        if (cantidad < 1) return;
        set({
          items: get().items.map(i =>
            i.id === id ? { ...i, cantidad } : i
          )
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => get().items.reduce((sum, i) => sum + i.cantidad, 0),

      getTotalPrice: () =>
        get().items.reduce((sum, i) => sum + parseFloat(i.precio_venta) * i.cantidad, 0),
    }),
    { name: 'cart-storage' }
  )
);

export default useCartStore;