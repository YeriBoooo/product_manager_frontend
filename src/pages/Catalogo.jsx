import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, getCategories } from '../services/api';
import useCartStore from '../stores/cartStore';
import toast from 'react-hot-toast';
import { FaSearch, FaShoppingCart, FaFilter } from 'react-icons/fa';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .cat-root { min-height:100vh; background:#faf9f7; font-family:'Sora',sans-serif;  margin-left: 240px;  padding:32px 36px 48px 28px; }
  .cat-eyebrow { font-size:10.5px; font-weight:700; color:#c96b5f; letter-spacing:0.1em; text-transform:uppercase; margin:0 0 4px; }
  .cat-title { font-size:26px; font-weight:800; color:#1c1714; letter-spacing:-0.04em; margin:0 0 6px; }
  .cat-sub { font-size:12px; color:#9a9090; margin:0 0 24px; }

  .cat-toolbar { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:24px; align-items:center; }
  .cat-search-wrap { display:flex; align-items:center; gap:8px; background:#fff; border:1px solid #e8e2d8; border-radius:10px; padding:9px 14px; flex:1; max-width:360px; }
  .cat-search-wrap:focus-within { border-color:#c96b5f; }
  .cat-search-input { border:none; outline:none; background:transparent; font-size:12.5px; font-family:'Sora',sans-serif; color:#1c1714; width:100%; }
  .cat-select { border:1px solid #e8e2d8; border-radius:10px; padding:9px 14px; font-size:12px; font-family:'Sora',sans-serif; color:#1c1714; background:#fff; outline:none; cursor:pointer; }
  .cat-select:focus { border-color:#c96b5f; }
  .cat-count { font-size:12px; color:#9a9090; align-self:center; }

  .cat-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:16px; }

  .cat-card { background:#fff; border:1px solid #f4f1ec; border-radius:16px; overflow:hidden; transition:box-shadow 0.15s,transform 0.15s; }
  .cat-card:hover { box-shadow:0 8px 24px rgba(28,23,20,0.10); transform:translateY(-2px); }

  .cat-img { width:100%; height:140px; background:linear-gradient(135deg,#f9eeec,#f4f1ec); display:flex; align-items:center; justify-content:center; font-size:40px; }
  .cat-body { padding:14px; }
  .cat-categoria { font-size:9.5px; font-weight:700; color:#c96b5f; text-transform:uppercase; letter-spacing:0.08em; margin:0 0 4px; }
  .cat-nombre { font-size:13.5px; font-weight:700; color:#1c1714; margin:0 0 4px; line-height:1.3; }
  .cat-sku { font-size:10px; color:#9a9090; margin:0 0 10px; }
  .cat-precio { font-size:18px; font-weight:800; color:#c96b5f; margin:0 0 12px; }
  .cat-stock { font-size:10.5px; margin:0 0 12px; }
  .cat-stock-ok { color:#16a34a; }
  .cat-stock-low { color:#d97706; }
  .cat-stock-out { color:#dc2626; }

  .cat-qty-wrap { display:flex; align-items:center; gap:8px; margin-bottom:10px; }
  .cat-qty-btn { width:28px; height:28px; border:1px solid #e8e2d8; border-radius:7px; background:#fff; cursor:pointer; font-size:14px; font-weight:700; color:#6b5f58; display:flex; align-items:center; justify-content:center; transition:all 0.12s; }
  .cat-qty-btn:hover { border-color:#c96b5f; color:#c96b5f; }
  .cat-qty-val { font-size:13px; font-weight:700; color:#1c1714; min-width:20px; text-align:center; }

  .cat-btn-detail { width:100%; padding:8px; background:#fff; color:#c96b5f; border:1px solid #f0d0cb; border-radius:10px; font-size:12px; font-weight:600; font-family:'Sora',sans-serif; cursor:pointer; margin-bottom:8px; transition:all 0.13s; }
  .cat-btn-detail:hover { background:#faf9f7; border-color:#c96b5f; }

  .cat-btn { width:100%; padding:9px; background:#c96b5f; color:#fff; border:none; border-radius:10px; font-size:12.5px; font-weight:700; font-family:'Sora',sans-serif; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:7px; transition:all 0.13s; }
  .cat-btn:hover { background:#b85e53; }
  .cat-btn:disabled { background:#e8e2d8; color:#9a9090; cursor:not-allowed; }

  .cat-empty { text-align:center; padding:64px 0; color:#9a9090; }
  .cat-spinner { display:flex; justify-content:center; align-items:center; height:300px; }
  .spinner { width:40px; height:40px; border:3px solid #f4f1ec; border-top-color:#c96b5f; border-radius:50%; animation:spin 0.8s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }
`;

const EMOJI_POR_CATEGORIA = {
  electronica: '💻', ropa: '👕', alimentos: '🍎', hogar: '🏠',
  deportes: '⚽', libros: '📚', juguetes: '🧸', salud: '💊',
  tecnologia: '💻', muebles: '🪑', default: '📦',
};

const getEmoji = (cat) => {
  if (!cat) return '📦';
  const key = cat.toLowerCase();
  return EMOJI_POR_CATEGORIA[key] || EMOJI_POR_CATEGORIA.default;
};

const fmtPrice = (v) => `S/ ${parseFloat(v || 0).toFixed(2)}`;

export default function Catalogo() {
  const navigate = useNavigate();
  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [categoria,  setCategoria]  = useState('');
  const [categorias, setCategorias] = useState([]);
  const [cantidades, setCantidades] = useState({});

  const { addItem } = useCartStore();

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await getProducts({ limit: 100 });
        const lista = res.data?.data || [];
        setProducts(lista);
        const cats = [...new Set(lista.map(p => p.categoria).filter(Boolean))];
        setCategorias(cats);
      } catch {
        toast.error('Error al cargar productos');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = products.filter(p => {
    const matchSearch = !search ||
      p.nombre?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchCat = !categoria || p.categoria === categoria;
    return matchSearch && matchCat;
  });

  const getCantidad = (id) => cantidades[id] || 1;

  const setCantidad = (id, val) => {
    const max = products.find(p => p.id === id)?.stock_actual || 99;
    const nueva = Math.max(1, Math.min(max, val));
    setCantidades(prev => ({ ...prev, [id]: nueva }));
  };

  const handleAdd = (product) => {
    if (product.stock_actual <= 0) return;
    const cantidad = getCantidad(product.id);
    addItem(product, cantidad);
    toast.success(`${product.nombre} agregado al carrito`);
    setCantidades(prev => ({ ...prev, [product.id]: 1 }));
  };

  const getStockLabel = (stock) => {
    if (stock <= 0)  return { label: 'Sin stock',              cls: 'cat-stock-out' };
    if (stock <= 5)  return { label: `Últimas ${stock} unidades`, cls: 'cat-stock-low' };
    return           { label: `${stock} disponibles`,          cls: 'cat-stock-ok'  };
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="cat-root">
        <p className="cat-eyebrow">✦ Tienda</p>
        <h1 className="cat-title">Catálogo de Productos</h1>
        <p className="cat-sub">Explora nuestros productos y agrega al carrito</p>

        <div className="cat-toolbar">
          <div className="cat-search-wrap">
            <FaSearch style={{ color:'#b8a898', fontSize:11 }} />
            <input className="cat-search-input"
              placeholder="Buscar producto o SKU…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="cat-select" value={categoria}
            onChange={e => setCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {categorias.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <span className="cat-count">{filtered.length} productos</span>
        </div>

        {loading ? (
          <div className="cat-spinner"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="cat-empty">
            <p style={{ fontSize:40, margin:'0 0 12px' }}>🔍</p>
            <p style={{ fontWeight:600, margin:0 }}>No se encontraron productos</p>
          </div>
        ) : (
          <div className="cat-grid">
            {filtered.map(product => {
              const { label, cls } = getStockLabel(product.stock_actual);
              const sinStock = product.stock_actual <= 0;
              const cantidad = getCantidad(product.id);

              return (
                <div key={product.id} className="cat-card">
                  <div className="cat-img">
                    {product.imagen ? (
                      <img
                        src={product.imagen}
                        alt={product.nombre}
                        style={{
                          width: '100%',
                          height: '140px',
                          objectFit: 'cover',
                          display: 'block'
                        }}
                        onError={(e) => {
                          // evita imagen rota visible
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <span style={{ fontSize: 40 }}>
                        {getEmoji(product.categoria)}
                      </span>
                    )}
                  </div>
                  <div className="cat-body">
                    <p className="cat-categoria">{product.categoria || 'Sin categoría'}</p>
                    <p className="cat-nombre">{product.nombre}</p>
                    <p className="cat-sku">SKU: {product.sku}</p>
                    <p className="cat-precio">{fmtPrice(product.precio_venta)}</p>
                    <p className={`cat-stock ${cls}`}>● {label}</p>

                    {!sinStock && (
                      <div className="cat-qty-wrap">
                        <button className="cat-qty-btn"
                          onClick={() => setCantidad(product.id, cantidad - 1)}>−</button>
                        <span className="cat-qty-val">{cantidad}</span>
                        <button className="cat-qty-btn"
                          onClick={() => setCantidad(product.id, cantidad + 1)}>+</button>
                        <span style={{ fontSize:10, color:'#9a9090' }}>máx {product.stock_actual}</span>
                      </div>
                    )}

                    <button
                      className="cat-btn-detail"
                      onClick={() => navigate(`/producto/${product.id}`)}
                    >
                      Ver detalle
                    </button>

                    <button
                      className="cat-btn"
                      disabled={sinStock}
                      onClick={() => handleAdd(product)}
                    >
                      <FaShoppingCart style={{ fontSize:11 }} />
                      {sinStock ? 'Sin stock' : 'Agregar al carrito'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}