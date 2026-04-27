import React, { useState, useEffect } from 'react';
import { getProducts, deleteProduct } from '../../services/api';
import toast from 'react-hot-toast';
import { FaEdit, FaTrash, FaSearch, FaChevronLeft, FaChevronRight, FaShoppingCart } from 'react-icons/fa';
import useCartStore from '../../stores/cartStore';

/* ─────────────────────────────────────────
   ESTILOS — mismo sistema de diseño del proyecto
───────────────────────────────────────── */
const CSS = `
  /* ── TOOLBAR ── */
  .pt-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
    padding: 18px 24px 16px;
    border-bottom: 1px solid var(--rose-100);
  }

  .pt-search-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--rose-50);
    border: 1px solid var(--rose-200);
    border-radius: 10px;
    padding: 8px 14px;
    flex: 1;
    max-width: 360px;
    transition: border-color 0.15s, background 0.15s;
  }
  .pt-search-wrap:focus-within {
    border-color: var(--terr-bd);
    background: #fff;
  }
  .pt-search-input {
    border: none; outline: none; background: transparent;
    font-size: 12px;
    color: var(--ink);
    font-family: 'Sora', sans-serif;
    width: 100%;
  }
  .pt-search-input::placeholder { color: var(--ink-40); }

  .pt-select {
    border: 1px solid var(--rose-200);
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 12px;
    font-family: 'Sora', sans-serif;
    color: var(--ink-60);
    background: #fff;
    outline: none;
    cursor: pointer;
    transition: border-color 0.15s;
  }
  .pt-select:focus { border-color: var(--terr-bd); }

  /* ── TABLE ── */
  .pt-table-wrap { overflow-x: auto; }

  .pt-table {
    width: 100%;
    border-collapse: collapse;
    font-family: 'Sora', sans-serif;
  }

  .pt-table thead tr {
    background: var(--rose-50);
    border-bottom: 1px solid var(--rose-100);
  }
  .pt-table thead th {
    text-align: left;
    padding: 11px 20px;
    font-size: 9.5px;
    font-weight: 700;
    color: var(--rose-400);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    white-space: nowrap;
  }

  .pt-row {
    border-bottom: 1px solid var(--rose-50);
    transition: background 0.12s;
    cursor: pointer;
  }
  .pt-row:hover { background: #fef9fa; }
  .pt-row:last-child { border-bottom: none; }

  .pt-row td {
    padding: 13px 20px;
    font-size: 12.5px;
    color: var(--ink-60);
    white-space: nowrap;
  }

  /* SKU chip */
  .pt-sku {
    font-family: monospace;
    font-size: 11px;
    font-weight: 600;
    color: var(--terr);
    background: var(--terr-lt);
    border: 1px solid var(--terr-bd);
    padding: 3px 8px;
    border-radius: 6px;
    display: inline-block;
  }

  /* nombre */
  .pt-name {
    font-weight: 600;
    color: var(--ink);
    font-size: 13px;
  }

  /* categoria badge */
  .pt-cat {
    font-size: 10.5px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 20px;
    display: inline-block;
    background: var(--rose-50);
    border: 1px solid var(--rose-100);
    color: var(--ink-60);
  }

  /* stock badge */
  .pt-stock-ok {
    display: inline-flex; align-items: center; gap: 5px;
    background: #f0fdf4; color: #16a34a;
    font-size: 11px; font-weight: 700;
    padding: 4px 10px; border-radius: 20px;
  }
  .pt-stock-low {
    display: inline-flex; align-items: center; gap: 5px;
    background: #fef2f2; color: #dc2626;
    font-size: 11px; font-weight: 700;
    padding: 4px 10px; border-radius: 20px;
  }
  .stock-dot-ok {
    width: 5px; height: 5px; border-radius: 50%;
    background: #16a34a; display: inline-block;
  }
  .stock-dot-low {
    width: 5px; height: 5px; border-radius: 50%;
    background: #dc2626; display: inline-block;
    animation: ptPulse 2s ease-in-out infinite;
  }

  /* precio */
  .pt-price {
    font-weight: 700;
    color: var(--ink);
    font-size: 13px;
    letter-spacing: -0.01em;
  }

  /* action buttons */
  .pt-actions { display: flex; gap: 6px; align-items: center; }

  .pt-btn-edit {
    width: 30px; height: 30px;
    border-radius: 8px;
    border: 1px solid var(--rose-200);
    background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: var(--ink-40);
    font-size: 11px;
    transition: all 0.13s;
  }
  .pt-btn-edit:hover {
    border-color: var(--terr-bd);
    background: var(--terr-lt);
    color: var(--terr);
  }

  .pt-btn-del {
    width: 30px; height: 30px;
    border-radius: 8px;
    border: 1px solid #fecaca;
    background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: #fca5a5;
    font-size: 11px;
    transition: all 0.13s;
  }
  .pt-btn-del:hover {
    border-color: #f87171;
    background: #fef2f2;
    color: #dc2626;
  }

  .pt-btn-cart {
    width: 30px; height: 30px;
    border-radius: 8px;
    border: 1px solid #f0d0cb;
    background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: #f0b0bc;
    font-size: 11px;
    transition: all 0.13s;
  }
  .pt-btn-cart:hover {
    border-color: #c96b5f;
    background: #f9eeec;
    color: #c96b5f;
  }

  /* ── LOADING ── */
  @keyframes shimmer {
    0%   { background-position: -600px 0 }
    100% { background-position:  600px 0 }
  }
  .pt-shimmer-row td {
    padding: 14px 20px;
  }
  .pt-shimmer-cell {
    height: 14px;
    border-radius: 8px;
    background: linear-gradient(90deg, var(--rose-100) 25%, var(--rose-200) 50%, var(--rose-100) 75%);
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
  }

  /* ── EMPTY STATE ── */
  .pt-empty {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 52px 0; gap: 10px;
  }
  .pt-empty-icon {
    width: 52px; height: 52px; border-radius: 50%;
    background: var(--rose-50); border: 1px solid var(--rose-100);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; margin-bottom: 4px;
  }

  /* ── PAGINATION ── */
  .pt-pagination {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 24px;
    border-top: 1px solid var(--rose-100);
    flex-wrap: wrap;
    gap: 10px;
  }
  .pt-page-info {
    font-size: 11.5px;
    color: var(--ink-40);
    font-weight: 500;
    font-family: 'Sora', sans-serif;
  }
  .pt-page-info strong { color: var(--ink-60); font-weight: 700; }

  .pt-page-btns { display: flex; gap: 6px; align-items: center; }

  .pt-page-btn {
    width: 32px; height: 32px;
    border-radius: 9px;
    border: 1px solid var(--rose-200);
    background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    color: var(--ink-60);
    font-size: 11px;
    font-family: 'Sora', sans-serif;
    font-weight: 600;
    transition: all 0.13s;
  }
  .pt-page-btn:hover:not(:disabled) {
    border-color: var(--terr-bd);
    background: var(--terr-lt);
    color: var(--terr);
  }
  .pt-page-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .pt-page-num {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--ink-60);
    padding: 0 6px;
    font-family: 'Sora', sans-serif;
  }

  @keyframes ptPulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.4; transform: scale(1.4); }
  }
`;

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
const fmtPrice = v =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 2,
  }).format(v || 0);

/* ─────────────────────────────────────────
   COMPONENTE
───────────────────────────────────────── */
const ProductTable = ({ onEdit, onStatsChange }) => {
  const [products,       setProducts]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState('');
  const [currentPage,    setCurrentPage]    = useState(1);
  const [totalPages,     setTotalPages]     = useState(1);
  const [totalItems,     setTotalItems]     = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories,     setCategories]     = useState([]);
console.log(products);
  const addItem = useCartStore(s => s.addItem);

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addItem(product, 1);
    toast.success(`${product.nombre} agregado al carrito`);
  };

  /* ── Fetch productos ── */
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await getProducts({
        search,
        category: categoryFilter,
        page: currentPage,
        limit: 10,
      });
      if (response.data.success) {
        const data       = response.data.data;
        const pagination = response.data.pagination;
        setProducts(data);
        setTotalPages(pagination.pages);
        setTotalItems(pagination.total || data.length);

        const uniqueCats = [...new Set(data.map(p => p.categoria).filter(Boolean))];
        setCategories(uniqueCats);

        if (onStatsChange) {
          onStatsChange({
            total:      pagination.total || data.length,
            categories: uniqueCats.length,
          });
        }
      }
    } catch (error) {
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, currentPage, categoryFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter]);

  /* ── Eliminar ── */
  const handleDelete = async (e, id, nombre) => {
    e.stopPropagation();
    if (!window.confirm(`¿Eliminar el producto "${nombre}"?`)) return;
    try {
      await deleteProduct(id);
      toast.success('Producto eliminado');
      fetchProducts();
    } catch {
      toast.error('Error al eliminar producto');
    }
  };

  /* ── Skeleton rows ── */
  const SkeletonRows = () => (
    <>
      {[...Array(8)].map((_, i) => (
        <tr key={i} className="pt-shimmer-row">
          {[80, 140, 90, 70, 70, 60].map((w, j) => (
            <td key={j}>
              <div className="pt-shimmer-cell" style={{ width: w }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );

  return (
    <>
      <style>{CSS}</style>

      {/* ── TOOLBAR ── */}
      <div className="pt-toolbar">
        <div className="pt-search-wrap">
          <FaSearch style={{ color: 'var(--ink-40)', fontSize: 11, flexShrink: 0 }} />
          <input
            className="pt-search-input"
            type="text"
            placeholder="Buscar por nombre, SKU o categoría…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="pt-select"
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="all">Todas las categorías</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* ── TABLE ── */}
      <div className="pt-table-wrap">
        <table className="pt-table">
          <thead>
            <tr>
              {['Imagen', 'SKU', 'Nombre', 'Categoría', 'Stock', 'Precio venta', 'Acciones'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows />
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 0 }}>
                  <div className="pt-empty">
                    <div className="pt-empty-icon">📦</div>
                    <p style={{ color: 'var(--ink-60)', fontSize: 14, fontWeight: 600, margin: 0 }}>
                      Sin resultados
                    </p>
                    <p style={{ color: 'var(--ink-40)', fontSize: 12, margin: 0 }}>
                      Intenta con otro término de búsqueda
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map(product => {
                const stockOk = product.stock_actual >= product.stock_minimo;
                return (
                  <tr
                    key={product.id}
                    className="pt-row"
                    onClick={() => onEdit(product)}
                  >
                  <td>
                    {product.imagen ? (
                      <img
                        src={product.imagen}
                        alt={product.nombre}
                        style={{
                          width: '40px',
                          height: '40px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid var(--rose-200)'
                        }}
                      />
                    ) : (
                      <span style={{ fontSize: 10, color: 'var(--ink-40)' }}>Sin imagen</span>
                    )}
                  </td>
                    <td><span className="pt-sku">{product.sku}</span></td>
                    <td><span className="pt-name">{product.nombre}</span></td>
                    <td><span className="pt-cat">{product.categoria}</span></td>
                    <td>
                      <span className={stockOk ? 'pt-stock-ok' : 'pt-stock-low'}>
                        <span className={stockOk ? 'stock-dot-ok' : 'stock-dot-low'} />
                        {product.stock_actual} / {product.stock_minimo}
                      </span>
                    </td>
                    <td><span className="pt-price">{fmtPrice(product.precio_venta)}</span></td>
                    <td>
                      <div className="pt-actions">
                        <button
                          className="pt-btn-cart"
                          onClick={e => handleAddToCart(e, product)}
                          title="Agregar al carrito"
                        >
                          <FaShoppingCart />
                        </button>
                        <button
                          className="pt-btn-edit"
                          onClick={e => { e.stopPropagation(); onEdit(product); }}
                          title="Editar"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="pt-btn-del"
                          onClick={e => handleDelete(e, product.id, product.nombre)}
                          title="Eliminar"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── PAGINACIÓN ── */}
      <div className="pt-pagination">
        <p className="pt-page-info">
          Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
          {totalItems > 0 && <> · <strong>{totalItems}</strong> productos</>}
        </p>
        <div className="pt-page-btns">
          <button
            className="pt-page-btn"
            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            title="Anterior"
          >
            <FaChevronLeft />
          </button>
          <span className="pt-page-num">{currentPage}</span>
          <button
            className="pt-page-btn"
            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
            title="Siguiente"
          >
            <FaChevronRight />
          </button>
        </div>
      </div>
    </>
  );
};

export default ProductTable;