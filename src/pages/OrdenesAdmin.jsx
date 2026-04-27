import React, { useEffect, useState } from 'react';
import { getAllOrders, updateOrderStatus } from '../services/api';
import toast from 'react-hot-toast';

const ESTADO_CONFIG = {
  pendiente:       { label: 'Pendiente',       bg: '#fffbeb', color: '#b45309', border: '#fcd34d' },
  pendiente_pago:  { label: 'Pendiente pago',  bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd' },
  pagada:          { label: 'Pagada',           bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd' },
  en_proceso:      { label: 'En proceso',       bg: '#faf5ff', color: '#6d28d9', border: '#c4b5fd' },
  enviada:         { label: 'Enviada',          bg: '#ecfeff', color: '#0e7490', border: '#67e8f9' },
  entregada:       { label: 'Entregada',        bg: '#f0fdf4', color: '#15803d', border: '#86efac' },
  cancelada:       { label: 'Cancelada',        bg: '#fef2f2', color: '#b91c1c', border: '#fca5a5' },
};

const TRANSICIONES = {
  pendiente:      ['pagada', 'cancelada'],
  pendiente_pago: ['pagada', 'cancelada'],
  pagada:         ['en_proceso', 'cancelada'],
  en_proceso:     ['enviada', 'cancelada'],
  enviada:        ['entregada'],
  entregada:      [],
  cancelada:      [],
};

const ESTADOS_FILTRO = ['', 'pendiente', 'pendiente_pago', 'pagada', 'en_proceso', 'enviada', 'entregada', 'cancelada'];

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .oa-root {
    min-height: 100vh;
    background: #faf9f7;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 36px 40px 60px 28px;
  }

  .oa-eyebrow {
    font-size: 10.5px; font-weight: 700; color: #c96b5f;
    letter-spacing: 0.12em; text-transform: uppercase;
    margin: 0 0 6px; display: flex; align-items: center; gap: 7px;
  }
  .oa-title {
    font-size: 30px; font-weight: 800; color: #1c1417;
    letter-spacing: -0.04em; line-height: 1; margin: 0 0 6px;
  }
  .oa-sub { font-size: 12.5px; color: #9a8890; margin: 0 0 28px; }

  /* ── Filtros ── */
  .oa-filters {
    display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px;
  }
  .oa-filter-btn {
    padding: 6px 14px; border-radius: 20px;
    font-size: 11px; font-weight: 600; font-family: 'Sora', sans-serif;
    border: 1px solid #e8e2d8; background: #fff; color: #6b5f58;
    cursor: pointer; transition: all 0.15s; white-space: nowrap;
  }
  .oa-filter-btn:hover { border-color: #c96b5f; color: #c96b5f; }
  .oa-filter-btn.active { background: #c96b5f; color: #fff; border-color: #c96b5f; }

  /* ── Cards ── */
  .oa-card {
    background: #fff;
    border: 1px solid #f4f1ec;
    border-radius: 18px;
    box-shadow: 0 2px 12px rgba(201,107,95,0.04);
    margin-bottom: 12px;
    overflow: hidden;
    transition: box-shadow 0.2s, border-color 0.2s;
  }
  .oa-card:hover { box-shadow: 0 6px 24px rgba(201,107,95,0.09); border-color: #f5bec8; }

  .oa-card-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 22px; cursor: pointer; transition: background 0.15s; gap: 12px;
  }
  .oa-card-header:hover { background: #fef6f8; }

  .oa-order-id   { font-size: 14px; font-weight: 700; color: #1c1417; margin: 0 0 2px; }
  .oa-order-meta { font-size: 11px; color: #9a8890; margin: 0; }

  .oa-badge {
    font-size: 10px; font-weight: 700;
    padding: 4px 11px; border-radius: 20px;
    border: 1px solid; letter-spacing: 0.05em;
    text-transform: uppercase; white-space: nowrap; flex-shrink: 0;
  }

  .oa-total { font-size: 15px; font-weight: 800; color: #1c1417; white-space: nowrap; }

  .oa-chevron {
    font-size: 10px; color: #c9bfc2; margin-left: 10px;
    transition: transform 0.2s; flex-shrink: 0;
  }
  .oa-chevron.open { transform: rotate(180deg); }

  /* ── Detail panel ── */
  .oa-detail {
    border-top: 1px solid #f4f1ec;
    padding: 20px 22px;
    background: #fef6f8;
  }

  .oa-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .oa-th {
    text-align: left; padding: 0 10px 10px;
    font-size: 9.5px; font-weight: 700; color: #9a8890;
    text-transform: uppercase; letter-spacing: 0.09em;
  }
  .oa-th.right { text-align: right; }
  .oa-th.center { text-align: center; }
  .oa-td { padding: 10px 10px; color: #1c1417; border-top: 1px solid #f0e8ea; }
  .oa-td.muted  { color: #9a8890; font-size: 11px; }
  .oa-td.center { text-align: center; }
  .oa-td.right  { text-align: right; font-weight: 700; }

  .oa-tfoot td {
    padding-top: 12px; font-size: 14px; font-weight: 800;
    color: #1c1417; border-top: 2px solid #f5bec8;
  }

  /* ── Acciones de estado ── */
  .oa-actions {
    display: flex; align-items: center; gap: 10px;
    margin-top: 16px; flex-wrap: wrap;
  }
  .oa-actions-label {
    font-size: 11px; font-weight: 600; color: #9a8890;
    text-transform: uppercase; letter-spacing: 0.08em;
  }
  .oa-state-btn {
    padding: 7px 16px; border-radius: 10px;
    font-size: 12px; font-weight: 600; font-family: 'Sora', sans-serif;
    cursor: pointer; transition: all 0.15s; border: 1px solid;
  }
  .oa-state-btn.next {
    background: #f0fdf4; color: #15803d; border-color: #86efac;
  }
  .oa-state-btn.next:hover { background: #dcfce7; }
  .oa-state-btn.cancel {
    background: #fef2f2; color: #b91c1c; border-color: #fca5a5;
  }
  .oa-state-btn.cancel:hover { background: #fee2e2; }

  /* ── Info envío ── */
  .oa-info-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;
  }
  .oa-info-box {
    background: #fff; border: 1px solid #f0e8ea;
    border-radius: 10px; padding: 12px 14px;
  }
  .oa-info-label {
    font-size: 9.5px; font-weight: 700; color: #9a8890;
    text-transform: uppercase; letter-spacing: 0.09em; margin: 0 0 4px;
  }
  .oa-info-val { font-size: 12.5px; color: #1c1417; margin: 0; font-weight: 500; }

  /* ── Empty ── */
  .oa-empty {
    text-align: center; padding: 80px 24px;
    background: #fff; border-radius: 20px; border: 1px solid #f4f1ec;
  }
  .oa-empty-icon  { font-size: 48px; margin-bottom: 14px; }
  .oa-empty-title { font-size: 17px; font-weight: 700; color: #1c1417; margin: 0 0 6px; }
  .oa-empty-sub   { font-size: 12px; color: #9a8890; }

  /* ── Shimmer ── */
  .oa-shimmer {
    background: linear-gradient(90deg, #f4f1ec 25%, #ede8e0 50%, #f4f1ec 75%);
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
    border-radius: 14px;
  }
  @keyframes shimmer {
    0%   { background-position: -600px 0 }
    100% { background-position:  600px 0 }
  }

  /* ── Paginación ── */
  .oa-pagination {
    display: flex; justify-content: center; align-items: center;
    gap: 10px; margin-top: 28px;
  }
  .oa-page-btn {
    padding: 8px 18px; border-radius: 10px;
    font-size: 12px; font-weight: 600; font-family: 'Sora', sans-serif;
    border: 1px solid #e8e2d8; background: #fff; color: #6b5f58;
    cursor: pointer; transition: all 0.15s;
  }
  .oa-page-btn:hover:not(:disabled) { border-color: #c96b5f; color: #c96b5f; }
  .oa-page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .oa-page-info { font-size: 12px; color: #9a8890; }

  /* ── Live dot ── */
  .live-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: #10B981; display: inline-block;
    animation: pulse-dot 2s ease-in-out infinite;
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.5; transform: scale(1.35); }
  }

  @media (max-width: 1023px) {
    .oa-root { margin-left: 0; padding: 24px 16px 40px; }
    .oa-info-grid { grid-template-columns: 1fr; }
  }
`;

const fmtCurrency = (val) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val || 0);

const fmtDate = (date) =>
  new Date(date).toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });

const EstadoBadge = ({ estado }) => {
  const cfg = ESTADO_CONFIG[estado] || { label: estado, bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db' };
  return (
    <span className="oa-badge" style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}>
      {cfg.label}
    </span>
  );
};

const LIMIT = 15;

export default function OrdenesAdmin() {
  const [orders,       setOrders]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [expanded,     setExpanded]     = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [page,         setPage]         = useState(1);
  const [total,        setTotal]        = useState(0);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = { page, limit: LIMIT };
      if (filtroEstado) params.estado = filtroEstado;
      const res = await getAllOrders(params);
      setOrders(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch {
      toast.error('No se pudieron cargar las órdenes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [filtroEstado, page]);

  const handleStatusChange = async (orderId, nuevoEstado) => {
    try {
      await updateOrderStatus(orderId, nuevoEstado);
      toast.success(`Estado actualizado a "${nuevoEstado}"`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar');
    }
  };

  const toggle = (id) => setExpanded(prev => prev === id ? null : id);
  const totalPages = Math.ceil(total / LIMIT);

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <div className="oa-root">
        <style>{CSS}</style>
        <div className="oa-shimmer" style={{ height: 18, width: 100, marginBottom: 8 }} />
        <div className="oa-shimmer" style={{ height: 28, width: 220, marginBottom: 8, opacity: 0.6 }} />
        <div className="oa-shimmer" style={{ height: 12, width: 160, marginBottom: 28, opacity: 0.4 }} />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="oa-shimmer" style={{ height: 68, marginBottom: 10 }} />
        ))}
      </div>
    );
  }

  return (
    <div className="oa-root">
      <style>{CSS}</style>

      {/* ── Header ── */}
      <p className="oa-eyebrow"><span className="live-dot" /> Panel de administración</p>
      <h1 className="oa-title">Gestión de Órdenes</h1>
      <p className="oa-sub">{total} {total === 1 ? 'orden en total' : 'órdenes en total'}</p>

      {/* ── Filtros ── */}
      <div className="oa-filters">
        {ESTADOS_FILTRO.map(e => (
          <button
            key={e}
            className={`oa-filter-btn${filtroEstado === e ? ' active' : ''}`}
            onClick={() => { setFiltroEstado(e); setPage(1); }}
          >
            {e === '' ? 'Todas' : ESTADO_CONFIG[e]?.label || e}
          </button>
        ))}
      </div>

      {/* ── Empty ── */}
      {orders.length === 0 ? (
        <div className="oa-empty">
          <div className="oa-empty-icon">📋</div>
          <p className="oa-empty-title">Sin órdenes</p>
          <p className="oa-empty-sub">No hay órdenes con ese filtro</p>
        </div>
      ) : (
        orders.map(order => {
          const isOpen    = expanded === order.id;
          const items     = order.OrderItems || [];
          const siguiente = TRANSICIONES[order.estado] || [];

          return (
            <div key={order.id} className="oa-card">

              {/* ── Cabecera ── */}
              <div className="oa-card-header" onClick={() => toggle(order.id)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                  <div style={{ minWidth: 0 }}>
                    <p className="oa-order-id">Orden #{order.id}</p>
                    <p className="oa-order-meta">
                      {order.User?.nombre || 'Cliente'} · {order.User?.email || '—'} · {fmtDate(order.fecha || order.createdAt)}
                    </p>
                  </div>
                  <EstadoBadge estado={order.estado} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  <span className="oa-total">{fmtCurrency(order.total)}</span>
                  <span className={`oa-chevron${isOpen ? ' open' : ''}`}>▼</span>
                </div>
              </div>

              {/* ── Detalle expandible ── */}
              {isOpen && (
                <div className="oa-detail">

                  {/* Info de envío */}
                  {order.shipping_address_nombre && (
                    <div className="oa-info-grid">
                      <div className="oa-info-box">
                        <p className="oa-info-label">Destinatario</p>
                        <p className="oa-info-val">
                          {order.shipping_address_nombre}<br />
                          <span style={{ fontSize: 11, color: '#9a8890' }}>{order.shipping_address_email}</span>
                        </p>
                      </div>
                      <div className="oa-info-box">
                        <p className="oa-info-label">Dirección</p>
                        <p className="oa-info-val">
                          {order.shipping_address_direccion}, {order.shipping_address_ciudad}
                          <br />
                          <span style={{ fontSize: 11, color: '#9a8890' }}>{order.shipping_address_departamento}</span>
                        </p>
                      </div>
                      <div className="oa-info-box">
                        <p className="oa-info-label">Método de envío</p>
                        <p className="oa-info-val">{order.shipping_method || '—'}</p>
                      </div>
                      <div className="oa-info-box">
                        <p className="oa-info-label">Método de pago</p>
                        <p className="oa-info-val">{order.payment_method || '—'}</p>
                      </div>
                    </div>
                  )}

                  {/* Tabla de items */}
                  <table className="oa-table">
                    <thead>
                      <tr>
                        <th className="oa-th">Producto</th>
                        <th className="oa-th">SKU</th>
                        <th className="oa-th center">Cant.</th>
                        <th className="oa-th right">Precio unit.</th>
                        <th className="oa-th right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td className="oa-td" colSpan={5} style={{ textAlign: 'center', color: '#9a8890' }}>
                            Sin productos
                          </td>
                        </tr>
                      ) : (
                        items.map(item => (
                          <tr key={item.id}>
                            <td className="oa-td">{item.Product?.nombre || `Producto #${item.product_id}`}</td>
                            <td className="oa-td muted">{item.Product?.sku || '—'}</td>
                            <td className="oa-td center">{item.cantidad}</td>
                            <td className="oa-td right" style={{ fontWeight: 400, color: '#6b5458' }}>
                              {fmtCurrency(item.precio_unitario)}
                            </td>
                            <td className="oa-td right">
                              {fmtCurrency(parseFloat(item.precio_unitario) * item.cantidad)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="oa-tfoot">
                        <td colSpan={4} style={{ textAlign: 'right', color: '#6b5458', fontWeight: 600, fontSize: 13 }}>
                          Total
                        </td>
                        <td style={{ textAlign: 'right' }}>{fmtCurrency(order.total)}</td>
                      </tr>
                    </tfoot>
                  </table>

                  {/* Botones cambio de estado */}
                  {siguiente.length > 0 && (
                    <div className="oa-actions">
                      <span className="oa-actions-label">Cambiar a:</span>
                      {siguiente.map(nuevoEstado => (
                        <button
                          key={nuevoEstado}
                          className={`oa-state-btn ${nuevoEstado === 'cancelada' ? 'cancel' : 'next'}`}
                          onClick={() => handleStatusChange(order.id, nuevoEstado)}
                        >
                          {nuevoEstado === 'cancelada' ? '✕' : '→'} {ESTADO_CONFIG[nuevoEstado]?.label || nuevoEstado}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}

      {/* ── Paginación ── */}
      {totalPages > 1 && (
        <div className="oa-pagination">
          <button className="oa-page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            ← Anterior
          </button>
          <span className="oa-page-info">{page} / {totalPages}</span>
          <button className="oa-page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}