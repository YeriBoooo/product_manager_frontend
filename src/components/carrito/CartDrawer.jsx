import React from 'react';
import { FaTimes, FaTrash, FaShoppingBag } from 'react-icons/fa';
import useCartStore from '../../stores/cartStore';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer({ open, onClose }) {
  const navigate = useNavigate(); // ✅ CORRECTO: dentro del componente

  const { items, removeItem, updateCantidad, clearCart, getTotalPrice } = useCartStore();

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(28,23,20,0.35)',
            zIndex: 998,
            backdropFilter: 'blur(2px)'
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: 'fixed',
        top: 0, right: 0,
        width: 380,
        height: '100vh',
        background: '#fff',
        boxShadow: '-4px 0 24px rgba(28,23,20,0.12)',
        zIndex: 999,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Sora', sans-serif",
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s ease'
      }}>

        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '1px solid #f4f1ec',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FaShoppingBag style={{ color: '#c96b5f', fontSize: 16 }} />
            <span style={{ fontWeight: 600, fontSize: 14, color: '#1c1714' }}>
              Carrito ({items.length})
            </span>
          </div>
          <button onClick={onClose} style={{
            border: 'none', background: 'none',
            cursor: 'pointer', color: '#9a9090', fontSize: 16
          }}>
            <FaTimes />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
          {items.length === 0 ? (
            <div style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              height: '100%', color: '#9a9090', gap: 12
            }}>
              <FaShoppingBag style={{ fontSize: 40, opacity: 0.3 }} />
              <p style={{ fontSize: 13 }}>Tu carrito está vacío</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} style={{
                display: 'flex', gap: 12, alignItems: 'center',
                padding: '12px 0',
                borderBottom: '1px solid #f4f1ec'
              }}>
                <div style={{
                  width: 44, height: 44,
                  background: '#f9eeec',
                  borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, flexShrink: 0
                }}>📦</div>

                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 12.5, fontWeight: 600, color: '#1c1714', margin: 0 }}>
                    {item.nombre}
                  </p>
                  <p style={{ fontSize: 11.5, color: '#9a9090', margin: '2px 0 0' }}>
                    S/ {parseFloat(item.precio_venta).toFixed(2)}
                  </p>
                </div>

                {/* Cantidad */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    onClick={() => updateCantidad(item.id, item.cantidad - 1)}
                    style={{
                      width: 24, height: 24, border: '1px solid #e8e2d8',
                      borderRadius: 6, background: '#fff', cursor: 'pointer',
                      fontSize: 14, color: '#6b5f58'
                    }}>−</button>
                  <span style={{ fontSize: 12, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>
                    {item.cantidad}
                  </span>
                  <button
                    onClick={() => updateCantidad(item.id, item.cantidad + 1)}
                    style={{
                      width: 24, height: 24, border: '1px solid #e8e2d8',
                      borderRadius: 6, background: '#fff', cursor: 'pointer',
                      fontSize: 14, color: '#6b5f58'
                    }}>+</button>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  style={{
                    border: 'none', background: 'none',
                    cursor: 'pointer', color: '#c96b5f', fontSize: 13
                  }}>
                  <FaTrash />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid #f4f1ec' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              marginBottom: 12
            }}>
              <span style={{ fontSize: 13, color: '#6b5f58' }}>Total</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#1c1714' }}>
                S/ {getTotalPrice().toFixed(2)}
              </span>
            </div>

            <button
              onClick={clearCart}
              style={{
                width: '100%', padding: '10px',
                background: '#f9eeec', border: '1px solid #f0d0cb',
                borderRadius: 8, cursor: 'pointer',
                fontSize: 12.5, color: '#c96b5f', fontWeight: 600,
                marginBottom: 8
              }}>
              Vaciar carrito
            </button>

            <button
              onClick={() => navigate('/checkout')} // ✅ ya navega
              style={{
                width: '100%', padding: '10px',
                background: '#c96b5f', border: 'none',
                borderRadius: 8, cursor: 'pointer',
                fontSize: 12.5, color: '#fff', fontWeight: 600
              }}>
              Proceder al checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}