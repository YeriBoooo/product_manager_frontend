import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHeart, FaShoppingCart, FaTrash, FaArrowRight } from 'react-icons/fa';
import api from '../services/api';
import useCartStore from '../stores/cartStore';
import toast from 'react-hot-toast';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .ml-root {
    min-height: 100vh;
    background: #fef6f8;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 36px 40px 48px 28px;
  }
  @media (max-width: 1023px) {
    .ml-root { margin-left: 0; padding: 24px 18px 32px; }
    .ml-grid { grid-template-columns: repeat(2, 1fr) !important; }
  }
  @media (max-width: 600px) {
    .ml-grid { grid-template-columns: 1fr !important; }
  }

  /* ── HEADER ── */
  .ml-eyebrow {
    font-size: 10.5px; font-weight: 700; color: #c96b5f;
    letter-spacing: 0.1em; text-transform: uppercase;
    margin: 0 0 5px; display: flex; align-items: center; gap: 6px;
  }
  .ml-title {
    font-size: 28px; font-weight: 800; color: #1c1417;
    letter-spacing: -0.04em; line-height: 1; margin: 0 0 6px;
  }
  .ml-sub { font-size: 12px; color: #9a8890; margin: 0 0 32px; }

  /* ── GRID ── */
  .ml-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }

  /* ── CARD ── */
  .ml-card {
    background: #fff;
    border: 1px solid #fce8ed;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 2px 16px rgba(201,107,95,0.06);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .ml-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 32px rgba(201,107,95,0.14);
  }

  /* ── IMAGEN ── */
  .ml-img {
    height: 140px;
    background: linear-gradient(135deg, #fdf0f2, #f8d0d9);
    display: flex; align-items: center; justify-content: center;
    font-size: 52px; position: relative; cursor: pointer;
  }
  .ml-img-overlay {
    position: absolute; inset: 0;
    background: rgba(201,107,95,0.06);
    opacity: 0; transition: opacity 0.15s;
    display: flex; align-items: center; justify-content: center;
  }
  .ml-card:hover .ml-img-overlay { opacity: 1; }
  .ml-img-arrow {
    background: #c96b5f; color: #fff;
    width: 36px; height: 36px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
  }

  /* ── BODY ── */
  .ml-body { padding: 16px 18px; }
  .ml-cat {
    font-size: 9.5px; font-weight: 700; color: #c96b5f;
    text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 4px;
  }
  .ml-nombre {
    font-size: 14px; font-weight: 700; color: #1c1417;
    margin: 0 0 4px; line-height: 1.3;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .ml-precio {
    font-size: 17px; font-weight: 800; color: #c96b5f;
    margin: 0 0 10px;
  }

  /* ── STOCK BADGE ── */
  .ml-stock {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 10px; font-weight: 700; padding: 3px 10px;
    border-radius: 20px; margin-bottom: 14px;
  }
  .ml-stock-ok  { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
  .ml-stock-low { background: #fffbeb; color: #d97706; border: 1px solid #fde68a; }
  .ml-stock-out { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }

  /* ── ACCIONES ── */
  .ml-actions {
    display: flex; gap: 8px;
    border-top: 1px solid #fce8ed;
    padding: 12px 18px;
    background: #fef6f8;
  }
  .ml-btn-cart {
    flex: 1; padding: 9px 12px;
    background: #c96b5f; color: #fff;
    border: none; border-radius: 10px;
    font-size: 12px; font-weight: 700;
    font-family: 'Sora', sans-serif;
    cursor: pointer; display: flex; align-items: center;
    justify-content: center; gap: 6px;
    transition: all 0.13s;
    box-shadow: 0 3px 10px rgba(201,107,95,0.25);
  }
  .ml-btn-cart:hover { background: #b85e53; transform: translateY(-1px); }
  .ml-btn-cart:disabled { background: #e8e2d8; color: #9a9090; cursor: not-allowed; transform: none; box-shadow: none; }
  .ml-btn-del {
    width: 38px; height: 38px;
    border: 1px solid #fce8ed; background: #fff;
    border-radius: 10px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    color: #c9bfc2; font-size: 13px;
    transition: all 0.13s;
  }
  .ml-btn-del:hover { border-color: #fca5a5; background: #fef2f2; color: #dc2626; }

  /* ── EMPTY ── */
  .ml-empty {
    text-align: center; padding: 80px 24px;
    background: #fff; border-radius: 24px;
    border: 1px solid #fce8ed;
  }
  .ml-empty-icon { font-size: 56px; margin-bottom: 16px; }
  .ml-empty-title { font-size: 20px; font-weight: 800; color: #1c1417; margin: 0 0 8px; }
  .ml-empty-sub   { font-size: 13px; color: #9a8890; margin: 0 0 24px; }
  .ml-empty-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 24px; background: #c96b5f; color: #fff;
    border: none; border-radius: 12px;
    font-size: 13px; font-weight: 700;
    font-family: 'Sora', sans-serif;
    cursor: pointer; transition: all 0.13s;
    box-shadow: 0 4px 14px rgba(201,107,95,0.3);
  }
  .ml-empty-btn:hover { background: #b85e53; transform: translateY(-1px); }

  /* ── SHIMMER ── */
  @keyframes shimmer {
    0%   { background-position: -600px 0 }
    100% { background-position:  600px 0 }
  }
  .shimmer {
    background: linear-gradient(90deg, #fce8ed 25%, #f8d0d9 50%, #fce8ed 75%);
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
    border-radius: 16px;
  }

  .live-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: #10B981; display: inline-block;
    animation: pulse 2s ease-in-out infinite;
  }
  @keyframes pulse {
    0%,100% { opacity:1; transform:scale(1); }
    50%      { opacity:0.5; transform:scale(1.35); }
  }
  @keyframes fadeUp {
    from { opacity:0; transform:translateY(12px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .fade-up { animation: fadeUp 0.3s ease both; }
`;

const EMOJI = {
  tecnologia:'💻', muebles:'🪑', ropa:'👕', alimentos:'🍎',
  hogar:'🏠', deportes:'⚽', libros:'📚', default:'📦',
};
const getEmoji = cat => EMOJI[cat?.toLowerCase()] || EMOJI.default;
const fmtPrice = v => `S/ ${parseFloat(v||0).toFixed(2)}`;

const getStockInfo = stock => {
  if (stock <= 0) return { label: 'Sin stock',                cls: 'ml-stock-out' };
  if (stock <= 5) return { label: `Últimas ${stock} uds.`,   cls: 'ml-stock-low' };
  return           { label: `${stock} disponibles`,          cls: 'ml-stock-ok'  };
};

export default function MiLista() {
  const navigate        = useNavigate();
  const { addItem }     = useCartStore();
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [removing, setRemoving] = useState(null);

  useEffect(() => { fetchWishlist(); }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const res = await api.get('/wishlist');
      setItems(res.data.data || []);
    } catch {
      toast.error('No se pudo cargar tu lista de deseos');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId, nombre) => {
    setRemoving(productId);
    try {
      await api.delete(`/wishlist/${productId}`);
      setItems(prev => prev.filter(i => i.product_id !== productId));
      toast.success(`${nombre} eliminado de favoritos`);
    } catch {
      toast.error('No se pudo eliminar');
    } finally {
      setRemoving(null);
    }
  };

  const handleAddToCart = (product) => {
    if (product.stock_actual <= 0) return;
    addItem(product, 1);
    toast.success(`${product.nombre} agregado al carrito 🛒`);
  };

  /* ── LOADING ── */
  if (loading) return (
    <div className="ml-root">
      <style>{CSS}</style>
      <div className="shimmer" style={{ height:20, width:120, marginBottom:8 }} />
      <div className="shimmer" style={{ height:14, width:200, marginBottom:32, opacity:0.5 }} />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:18 }}>
        {[...Array(6)].map((_,i) => (
          <div key={i} className="shimmer" style={{ height:280 }} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="ml-root">
      <style>{CSS}</style>

      {/* HEADER */}
      <p className="ml-eyebrow"><span className="live-dot" /> Mis favoritos</p>
      <h1 className="ml-title">Mi Lista de Deseos</h1>
      <p className="ml-sub">
        {items.length === 0
          ? 'Aún no tienes productos guardados'
          : `${items.length} ${items.length === 1 ? 'producto guardado' : 'productos guardados'}`}
      </p>

      {/* EMPTY STATE */}
      {items.length === 0 ? (
        <div className="ml-empty">
          <div className="ml-empty-icon">🤍</div>
          <p className="ml-empty-title">Tu lista está vacía</p>
          <p className="ml-empty-sub">
            Guarda los productos que te gustan para comprarlos después
          </p>
          <button className="ml-empty-btn" onClick={() => navigate('/catalogo')}>
            Ver catálogo <FaArrowRight style={{ fontSize:11 }} />
          </button>
        </div>
      ) : (
        <div className="ml-grid">
          {items.map((item, idx) => {
            const p = item.Product || {};
            const { label: stockLabel, cls: stockCls } = getStockInfo(p.stock_actual);
            const sinStock = p.stock_actual <= 0;
            return (
              <div key={item.id} className="ml-card fade-up" style={{ animationDelay:`${idx*0.05}s` }}>

                {/* Imagen */}
<div className="ml-img" onClick={() => navigate(`/producto/${p.id}`)}>
  
  {p.imagen ? (
    <img
      src={`http://localhost:8000/${p.imagen}`}
      alt={p.nombre}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover'
      }}
      onError={(e) => {
        e.target.onerror = null;
        e.target.src = '/no-image.png'; // fallback opcional
      }}
    />
  ) : (
    <span style={{ fontSize: 52 }}>
      {getEmoji(p.categoria)}
    </span>
  )}

  <div className="ml-img-overlay">
    <div className="ml-img-arrow">
      <FaArrowRight />
    </div>
  </div>

</div>

                {/* Body */}
                <div className="ml-body">
                  <p className="ml-cat">{p.categoria}</p>
                  <p className="ml-nombre" title={p.nombre}>{p.nombre}</p>
                  <p className="ml-precio">{fmtPrice(p.precio_venta)}</p>
                  <span className={`ml-stock ${stockCls}`}>● {stockLabel}</span>
                </div>

                {/* Acciones */}
                <div className="ml-actions">
                  <button
                    className="ml-btn-cart"
                    disabled={sinStock}
                    onClick={() => handleAddToCart(p)}
                  >
                    <FaShoppingCart style={{ fontSize:11 }} />
                    {sinStock ? 'Sin stock' : 'Al carrito'}
                  </button>
                  <button
                    className="ml-btn-del"
                    onClick={() => handleRemove(p.id, p.nombre)}
                    disabled={removing === p.id}
                    title="Eliminar de favoritos"
                  >
                    {removing === p.id
                      ? <span style={{ fontSize:10 }}>...</span>
                      : <FaTrash />}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}