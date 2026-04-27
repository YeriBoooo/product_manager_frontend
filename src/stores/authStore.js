import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      token:        null,
      refreshToken: null,
      user:         null,

      login: async (accessToken, refreshToken, user) => {
        localStorage.setItem('token', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({ token: accessToken, refreshToken, user });

        // ✅ SINCRONIZAR CARRITO AL LOGIN
        await get().syncCartToBackend();
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        set({ token: null, refreshToken: null, user: null });
      },

      setToken: (accessToken) => {
        localStorage.setItem('token', accessToken);
        set({ token: accessToken });
      },

      isAuthenticated: () => !!localStorage.getItem('token'),

      hasRole: (roles) => {
        const user = get().user;
        if (!user) return false;
        return roles.includes(user.rol);
      },

      // ✅ NUEVA FUNCIÓN: Sincronizar carrito al login
      syncCartToBackend: async () => {
        try {
          console.log('\n=== SYNC CARRITO AL LOGIN ===');
          
          // ✅ IMPORTANTE: Obtener items del localStorage directamente
          const cartStorageString = localStorage.getItem('cart-storage');
          let items = [];
          
          if (cartStorageString) {
            try {
              const cartStorage = JSON.parse(cartStorageString);
              items = cartStorage.state?.items || [];
              console.log(`📦 Items encontrados en localStorage: ${items.length}`);
              items.forEach(i => console.log(`  - ${i.nombre} (x${i.cantidad})`));
            } catch (err) {
              console.error('❌ Error parseando cart-storage:', err);
            }
          } else {
            console.log('ℹ️ No hay cart-storage en localStorage');
          }

          if (items.length === 0) {
            console.log('✅ Carrito vacío, nada que sincronizar');
            return;
          }

          console.log(`\n📤 Sincronizando ${items.length} items al backend...`);

          // Por cada item en el carrito local, agregarlo al backend
          for (const item of items) {
            try {
              console.log(`→ Sincronizando: ${item.nombre} (ID: ${item.id}, Cantidad: ${item.cantidad})`);
              
              const response = await api.post('/cart/items', {
                product_id: item.id,
                cantidad: item.cantidad
              });

              console.log(`✅ ${item.nombre} sincronizado correctamente`);
            } catch (itemErr) {
              console.error(`❌ Error sincronizando ${item.nombre}:`, itemErr.response?.data || itemErr.message);
            }
          }

          console.log('\n✅ SINCRONIZACIÓN COMPLETADA');

        } catch (err) {
          console.error('❌ Error en syncCartToBackend:', err);
        }
      }
    }),
    { name: 'auth-storage' }
  )
);

export default useAuthStore;