import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaArrowLeft, FaStar, FaHeart, FaTrash } from 'react-icons/fa';
import { getProducts } from '../services/api';
import api from '../services/api';
import useCartStore from '../stores/cartStore';
import useAuthStore from '../stores/authStore';
import toast from 'react-hot-toast';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .pd-root { min-height:100vh; background:#faf9f7; font-family:'Sora',sans-serif; padding:32px 36px 48px 28px; }
  .pd-back { display:inline-flex; align-items:center; gap:8px; font-size:12.5px; font-weight:600; color:#9a9090; cursor:pointer; margin-bottom:24px; background:none; border:none; font-family:'Sora',sans-serif; transition:color 0.13s; }
  .pd-back:hover { color:#c96b5f; }
  .pd-grid { display:grid; grid-template-columns:1fr 1fr; gap:40px; align-items:start; }
  .pd-img-wrap { background:#fff; border:1px solid #f4f1ec; border-radius:20px; overflow:hidden; aspect-ratio:1; display:flex; align-items:center; justify-content:center; font-size:100px; }
  .pd-categoria { font-size:10.5px; font-weight:700; color:#c96b5f; text-transform:uppercase; letter-spacing:0.1em; margin:0 0 8px; }
  .pd-nombre { font-size:28px; font-weight:800; color:#1c1714; letter-spacing:-0.03em; margin:0 0 8px; line-height:1.2; }
  .pd-sku { font-size:11px; color:#9a9090; margin:0 0 16px; font-family:monospace; }
  .pd-precio { font-size:32px; font-weight:800; color:#c96b5f; margin:0 0 16px; }
  .pd-stock-badge { display:inline-flex; align-items:center; gap:6px; padding:5px 14px; border-radius:20px; font-size:11.5px; font-weight:700; margin-bottom:20px; }
  .pd-stock-ok  { background:#f0fdf4; color:#16a34a; border:1px solid #bbf7d0; }
  .pd-stock-low { background:#fffbeb; color:#d97706; border:1px solid #fde68a; }
  .pd-stock-out { background:#fef2f2; color:#dc2626; border:1px solid #fecaca; }
  .pd-divider { height:1px; background:#f4f1ec; margin:20px 0; }
  .pd-desc-title { font-size:11px; font-weight:700; color:#9a9090; text-transform:uppercase; letter-spacing:0.08em; margin:0 0 8px; }
  .pd-desc { font-size:13.5px; color:#6b5f58; line-height:1.7; margin:0 0 20px; }
  .pd-attrs { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:20px; }
  .pd-attr { background:#faf9f7; border:1px solid #f4f1ec; border-radius:10px; padding:10px 14px; }
  .pd-attr-label { font-size:9.5px; font-weight:700; color:#9a9090; text-transform:uppercase; letter-spacing:0.06em; display:block; margin-bottom:2px; }
  .pd-attr-val { font-size:13px; font-weight:600; color:#1c1714; }
  .pd-qty-wrap { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
  .pd-qty-label { font-size:11px; font-weight:700; color:#9a9090; text-transform:uppercase; letter-spacing:0.06em; }
  .pd-qty-controls { display:flex; align-items:center; gap:8px; background:#fff; border:1px solid #e8e2d8; border-radius:10px; padding:4px 8px; }
  .pd-qty-btn { width:30px; height:30px; border:none; background:transparent; cursor:pointer; font-size:16px; font-weight:700; color:#6b5f58; display:flex; align-items:center; justify-content:center; border-radius:7px; transition:all 0.12s; }
  .pd-qty-btn:hover { background:#f9eeec; color:#c96b5f; }
  .pd-qty-val { font-size:15px; font-weight:800; color:#1c1714; min-width:32px; text-align:center; }
  .pd-actions { display:flex; gap:10px; }
  .pd-btn-cart { flex:1; padding:13px; background:#c96b5f; color:#fff; border:none; border-radius:12px; font-size:14px; font-weight:700; font-family:'Sora',sans-serif; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:all 0.13s; box-shadow:0 4px 14px rgba(201,107,95,0.3); }
  .pd-btn-cart:hover { background:#b85e53; transform:translateY(-1px); }
  .pd-btn-cart:disabled { background:#e8e2d8; color:#9a9090; cursor:not-allowed; transform:none; box-shadow:none; }
  .pd-btn-wish { width:48px; height:48px; border:1px solid #e8e2d8; background:#fff; border-radius:12px; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:16px; color:#9a9090; transition:all 0.13s; }
  .pd-btn-wish:hover { border-color:#f0d0cb; background:#f9eeec; color:#c96b5f; }
  .pd-btn-wish.wished { border-color:#c96b5f; background:#f9eeec; color:#c96b5f; }
  .pd-related { margin-top:48px; }
  .pd-related-title { font-size:18px; font-weight:800; color:#1c1714; margin:0 0 20px; }
  .pd-related-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:14px; }
  .pd-rel-card { background:#fff; border:1px solid #f4f1ec; border-radius:14px; overflow:hidden; cursor:pointer; transition:all 0.15s; }
  .pd-rel-card:hover { box-shadow:0 6px 18px rgba(28,23,20,0.09); transform:translateY(-2px); }
  .pd-rel-img { height:100px; background:linear-gradient(135deg,#f9eeec,#f4f1ec); display:flex; align-items:center; justify-content:center; font-size:32px; }
  .pd-rel-body { padding:10px; }
  .pd-rel-nombre { font-size:12px; font-weight:700; color:#1c1714; margin:0 0 4px; line-height:1.3; }
  .pd-rel-precio { font-size:13px; font-weight:800; color:#c96b5f; margin:0; }
  .pd-loading { display:flex; justify-content:center; align-items:center; height:400px; }
  .spinner { width:40px; height:40px; border:3px solid #f4f1ec; border-top-color:#c96b5f; border-radius:50%; animation:spin 0.8s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }

  /* ── RESEÑAS ── */
  .rv-section { margin-top:48px; }
  .rv-title { font-size:20px; font-weight:800; color:#1c1714; margin:0 0 24px; }
  .rv-summary { display:flex; gap:24px; align-items:center; background:#fff; border:1px solid #f4f1ec; border-radius:16px; padding:20px 24px; margin-bottom:24px; }
  .rv-score { font-size:48px; font-weight:800; color:#c96b5f; line-height:1; }
  .rv-score-sub { font-size:11px; color:#9a9090; margin-top:4px; }
  .rv-bars { flex:1; display:flex; flex-direction:column; gap:6px; }
  .rv-bar-row { display:flex; align-items:center; gap:8px; font-size:11px; color:#6b5f58; }
  .rv-bar-track { flex:1; height:6px; background:#f4f1ec; border-radius:99px; overflow:hidden; }
  .rv-bar-fill { height:100%; background:#c96b5f; border-radius:99px; transition:width 0.5s ease; }
  .rv-stars { display:flex; gap:2px; }
  .rv-star { color:#f59e0b; font-size:14px; }
  .rv-star-empty { color:#e8e2d8; font-size:14px; }
  .rv-form { background:#fff; border:1px solid #f4f1ec; border-radius:16px; padding:20px 24px; margin-bottom:24px; }
  .rv-form-title { font-size:13px; font-weight:700; color:#1c1714; margin:0 0 14px; }
  .rv-form-stars { display:flex; gap:6px; margin-bottom:12px; cursor:pointer; }
  .rv-form-star { font-size:24px; transition:transform 0.1s; }
  .rv-form-star:hover { transform:scale(1.2); }
  .rv-textarea { width:100%; border:1px solid #e8e2d8; border-radius:10px; padding:10px 14px; font-size:13px; font-family:'Sora',sans-serif; color:#1c1714; background:#faf9f7; outline:none; resize:vertical; min-height:80px; transition:border-color 0.15s; }
  .rv-textarea:focus { border-color:#c96b5f; background:#fff; }
  .rv-submit { margin-top:10px; padding:10px 24px; background:#c96b5f; color:#fff; border:none; border-radius:10px; font-size:13px; font-weight:700; font-family:'Sora',sans-serif; cursor:pointer; transition:all 0.13s; }
  .rv-submit:hover { background:#b85e53; }
  .rv-submit:disabled { opacity:0.6; cursor:not-allowed; }
  .rv-list { display:flex; flex-direction:column; gap:12px; }
  .rv-card { background:#fff; border:1px solid #f4f1ec; border-radius:14px; padding:16px 20px; }
  .rv-card-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; }
  .rv-author { font-size:13px; font-weight:700; color:#1c1714; }
  .rv-fecha { font-size:10.5px; color:#9a9090; }
  .rv-comentario { font-size:13px; color:#6b5f58; line-height:1.6; margin:0; }
  .rv-delete { background:none; border:none; cursor:pointer; color:#9a9090; font-size:11px; display:flex; align-items:center; gap:4px; padding:4px 8px; border-radius:6px; transition:all 0.13s; }
  .rv-delete:hover { background:#fef2f2; color:#dc2626; }

  @media (max-width:768px) {
    .pd-grid { grid-template-columns:1fr; }
    .pd-attrs { grid-template-columns:1fr; }
    .rv-summary { flex-direction:column; }
  }
`;

const EMOJI_POR_CATEGORIA = {
  tecnologia: '💻', muebles: '🪑', ropa: '👕', alimentos: '🍎',
  hogar: '🏠', deportes: '⚽', libros: '📚', default: '📦',
};
const getEmoji = (cat) => EMOJI_POR_CATEGORIA[cat?.toLowerCase()] || EMOJI_POR_CATEGORIA.default;
const fmtPrice = (v) => `S/ ${parseFloat(v || 0).toFixed(2)}`;
const fmtDate  = (d) => new Date(d).toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });

const Stars = ({ rating, size = 14 }) => (
  <span className="rv-stars">
    {[1,2,3,4,5].map(s => (
      <FaStar key={s} className={s <= rating ? 'rv-star' : 'rv-star-empty'} style={{ fontSize: size }} />
    ))}
  </span>
);

export default function ProductoDetalle() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const { addItem } = useCartStore();
  const { user }    = useAuthStore();

  const [product,  setProduct]  = useState(null);
  const [related,  setRelated]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [cantidad, setCantidad] = useState(1);

  // ── Wishlist — ahora persistente en BD ──
  const [wished,    setWished]    = useState(false);
  const [wishLoading, setWishLoading] = useState(false);

  // Reseñas
  const [reviews,      setReviews]      = useState([]);
  const [rvStats,      setRvStats]      = useState({ total:0, promedio:0, distribucion:[] });
  const [rvRating,     setRvRating]     = useState(0);
  const [rvHover,      setRvHover]      = useState(0);
  const [rvComentario, setRvComentario] = useState('');
  const [rvLoading,    setRvLoading]    = useState(false);

  useEffect(() => { fetchProduct(); }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await getProducts({ limit: 1000 });
      const lista = res.data?.products || res.data?.data || res.data || [];
      const found = lista.find(p => p.id === parseInt(id));
      if (!found) { toast.error('Producto no encontrado'); navigate('/catalogo'); return; }
      setProduct(found);
      setCantidad(1);
      setRelated(lista.filter(p => p.categoria === found.categoria && p.id !== found.id).slice(0, 4));
      fetchReviews(found.id);
      checkWishlist(found.id);
    } catch { toast.error('Error al cargar producto'); }
    finally { setLoading(false); }
  };

  // ── Verifica si está en wishlist ──
  const checkWishlist = async (productId) => {
    if (!user) return;
    try {
      const res = await api.get(`/wishlist/check/${productId}`);
      setWished(res.data.inWishlist);
    } catch {}
  };

  // ── Toggle wishlist ──
  const handleWishToggle = async () => {
    if (!user) return toast.error('Inicia sesión para guardar favoritos');
    if (wishLoading) return;
    setWishLoading(true);
    try {
      if (wished) {
        await api.delete(`/wishlist/${product.id}`);
        setWished(false);
        toast.success('Eliminado de favoritos');
      } else {
        await api.post(`/wishlist/${product.id}`);
        setWished(true);
        toast.success('Agregado a favoritos ❤️');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar favoritos');
    } finally { setWishLoading(false); }
  };

  const fetchReviews = async (productId) => {
    try {
      const res = await api.get(`/reviews/${productId}`);
      if (res.data.success) {
        setReviews(res.data.data.reviews || []);
        setRvStats({
          total:        res.data.data.total,
          promedio:     res.data.data.promedio,
          distribucion: res.data.data.distribucion || [],
        });
      }
    } catch {}
  };

  const handleAdd = () => {
    if (!product || product.stock_actual <= 0) return;
    addItem(product, cantidad);
    toast.success(`${product.nombre} agregado al carrito`);
  };

  const handleSubmitReview = async () => {
    if (!rvRating) return toast.error('Selecciona una calificación');
    setRvLoading(true);
    try {
      await api.post(`/reviews/${product.id}`, { rating: rvRating, comentario: rvComentario });
      toast.success('Reseña publicada');
      setRvRating(0);
      setRvComentario('');
      fetchReviews(product.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo publicar');
    } finally { setRvLoading(false); }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Eliminar esta reseña?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Reseña eliminada');
      fetchReviews(product.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo eliminar');
    }
  };

  const getStockInfo = (stock) => {
    if (stock <= 0)  return { label: 'Sin stock',                cls: 'pd-stock-out' };
    if (stock <= 5)  return { label: `Últimas ${stock} unidades`, cls: 'pd-stock-low' };
    return           { label: `${stock} unidades disponibles`,   cls: 'pd-stock-ok'  };
  };

  if (loading) return (
    <><style>{CSS}</style>
      <div className="pd-root"><div className="pd-loading"><div className="spinner" /></div></div>
    </>
  );
  if (!product) return null;

  const { label: stockLabel, cls: stockCls } = getStockInfo(product.stock_actual);
  const sinStock  = product.stock_actual <= 0;
  const isCliente = user?.rol === 'cliente';
  const isAdmin   = user?.rol === 'admin';

  return (
    <><style>{CSS}</style>
    <div className="pd-root">

      <button className="pd-back" onClick={() => navigate('/catalogo')}>
        <FaArrowLeft /> Volver al catálogo
      </button>

      <div className="pd-grid">
        <div className="pd-img-wrap">
  {product.imagen ? (
    <img
      src={product.imagen}
      alt={product.nombre}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        borderRadius: '20px'
      }}
      onError={(e) => {
        e.target.onerror = null;
        e.target.src = 'https://via.placeholder.com/400?text=Sin+Imagen';
      }}
    />
  ) : (
    getEmoji(product.categoria)
  )}
</div>

        <div className="pd-info">
          <p className="pd-categoria">{product.categoria}</p>
          <h1 className="pd-nombre">{product.nombre}</h1>
          <p className="pd-sku">SKU: {product.sku}</p>

          {rvStats.total > 0 && (
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
              <Stars rating={Math.round(rvStats.promedio)} />
              <span style={{ fontSize:13, fontWeight:700, color:'#1c1714' }}>{rvStats.promedio}</span>
              <span style={{ fontSize:11, color:'#9a9090' }}>({rvStats.total} reseñas)</span>
            </div>
          )}

          <p className="pd-precio">{fmtPrice(product.precio_venta)}</p>
          <span className={`pd-stock-badge ${stockCls}`}>● {stockLabel}</span>
          <div className="pd-divider" />

          {product.descripcion && (
            <><p className="pd-desc-title">Descripción</p>
              <p className="pd-desc">{product.descripcion}</p></>
          )}

          <div className="pd-attrs">
            <div className="pd-attr">
              <span className="pd-attr-label">Precio compra</span>
              <span className="pd-attr-val">{fmtPrice(product.precio_compra)}</span>
            </div>
            <div className="pd-attr">
              <span className="pd-attr-label">Stock mínimo</span>
              <span className="pd-attr-val">{product.stock_minimo} unidades</span>
            </div>
            {product.proveedor && (
              <div className="pd-attr">
                <span className="pd-attr-label">Proveedor</span>
                <span className="pd-attr-val">{product.proveedor}</span>
              </div>
            )}
            <div className="pd-attr">
              <span className="pd-attr-label">Categoría</span>
              <span className="pd-attr-val">{product.categoria}</span>
            </div>
          </div>

          <div className="pd-divider" />

          {!sinStock && (
            <div className="pd-qty-wrap">
              <span className="pd-qty-label">Cantidad</span>
              <div className="pd-qty-controls">
                <button className="pd-qty-btn" onClick={() => setCantidad(c => Math.max(1, c-1))}>−</button>
                <span className="pd-qty-val">{cantidad}</span>
                <button className="pd-qty-btn" onClick={() => setCantidad(c => Math.min(product.stock_actual, c+1))}>+</button>
              </div>
              <span style={{ fontSize:11, color:'#9a9090' }}>máx {product.stock_actual}</span>
            </div>
          )}

          <div className="pd-actions">
            <button className="pd-btn-cart" disabled={sinStock} onClick={handleAdd}>
              <FaShoppingCart />
              {sinStock ? 'Sin stock' : 'Agregar al carrito'}
            </button>
            {/* ── Botón wishlist persistente ── */}
            <button
              className={`pd-btn-wish ${wished ? 'wished' : ''}`}
              onClick={handleWishToggle}
              disabled={wishLoading}
              title={wished ? 'Quitar de favoritos' : 'Agregar a favoritos'}
            >
              <FaHeart />
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="pd-related">
          <h2 className="pd-related-title">Productos relacionados</h2>
          <div className="pd-related-grid">
            {related.map(p => (
              <div key={p.id} className="pd-rel-card" onClick={() => navigate(`/producto/${p.id}`)}>
                <div className="pd-rel-img">{getEmoji(p.categoria)}</div>
                <div className="pd-rel-body">
                  <p className="pd-rel-nombre">{p.nombre}</p>
                  <p className="pd-rel-precio">{fmtPrice(p.precio_venta)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════ RESEÑAS ══════════════ */}
      <div className="rv-section">
        <h2 className="rv-title">Reseñas del producto</h2>

        {rvStats.total > 0 && (
          <div className="rv-summary">
            <div style={{ textAlign:'center' }}>
              <div className="rv-score">{rvStats.promedio}</div>
              <Stars rating={Math.round(rvStats.promedio)} size={16} />
              <div className="rv-score-sub">{rvStats.total} reseñas</div>
            </div>
            <div className="rv-bars">
              {[5,4,3,2,1].map(star => {
                const d = rvStats.distribucion.find(x => x.stars === star);
                const pct = rvStats.total > 0 ? ((d?.count || 0) / rvStats.total) * 100 : 0;
                return (
                  <div key={star} className="rv-bar-row">
                    <span>{star} ★</span>
                    <div className="rv-bar-track">
                      <div className="rv-bar-fill" style={{ width:`${pct}%` }} />
                    </div>
                    <span style={{ minWidth:24 }}>{d?.count || 0}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isCliente && (
          <div className="rv-form">
            <p className="rv-form-title">Escribe tu reseña</p>
            <div className="rv-form-stars">
              {[1,2,3,4,5].map(s => (
                <FaStar key={s} className="rv-form-star"
                  style={{ color: s <= (rvHover || rvRating) ? '#f59e0b' : '#e8e2d8' }}
                  onMouseEnter={() => setRvHover(s)}
                  onMouseLeave={() => setRvHover(0)}
                  onClick={() => setRvRating(s)}
                />
              ))}
              {rvRating > 0 && (
                <span style={{ fontSize:12, color:'#9a9090', alignSelf:'center', marginLeft:8 }}>
                  {['','Muy malo','Malo','Regular','Bueno','Excelente'][rvRating]}
                </span>
              )}
            </div>
            <textarea className="rv-textarea"
              placeholder="Cuéntanos tu experiencia con este producto..."
              value={rvComentario}
              onChange={e => setRvComentario(e.target.value)}
            />
            <button className="rv-submit" onClick={handleSubmitReview} disabled={rvLoading}>
              {rvLoading ? 'Publicando...' : 'Publicar reseña'}
            </button>
          </div>
        )}

        {reviews.length === 0 ? (
          <div style={{ textAlign:'center', padding:'32px 0', color:'#9a9090' }}>
            <p style={{ fontSize:32, margin:'0 0 8px' }}>💬</p>
            <p style={{ fontWeight:600 }}>Sin reseñas aún</p>
            <p style={{ fontSize:12 }}>Sé el primero en opinar</p>
          </div>
        ) : (
          <div className="rv-list">
            {reviews.map(r => (
              <div key={r.id} className="rv-card">
                <div className="rv-card-header">
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{
                      width:32, height:32, borderRadius:'50%',
                      background:'linear-gradient(135deg,#e8c5bd,#c96b5f)',
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:11, fontWeight:700, color:'#fff', flexShrink:0,
                    }}>
                      {r.User?.nombre?.substring(0,2).toUpperCase() || 'US'}
                    </div>
                    <div>
                      <p className="rv-author">{r.User?.nombre || 'Usuario'}</p>
                      <Stars rating={r.rating} size={11} />
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <span className="rv-fecha">{fmtDate(r.fecha)}</span>
                    {(user?.id === r.user_id || isAdmin) && (
                      <button className="rv-delete" onClick={() => handleDeleteReview(r.id)}>
                        <FaTrash style={{ fontSize:10 }} /> Eliminar
                      </button>
                    )}
                  </div>
                </div>
                {r.comentario && <p className="rv-comentario">{r.comentario}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
    </>
  );
}