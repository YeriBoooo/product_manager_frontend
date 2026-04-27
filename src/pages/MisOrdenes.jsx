import React, { useEffect, useState, useCallback } from 'react';
import { getMyOrders, cancelMyOrder } from '../services/api';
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

const ESTADOS_CANCELABLES  = ['pendiente', 'pendiente_pago'];
const ESTADOS_CON_FACTURA  = ['pagada', 'en_proceso', 'enviada', 'entregada'];
const VENTANA_CANCELACION  = 30 * 60 * 1000; // 30 minutos en ms

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const fmtCurrency = (val) =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 2,
  }).format(val || 0);

const fmtDate = (date) =>
  new Date(date).toLocaleDateString('es-PE', {
    day: '2-digit', month: 'long', year: 'numeric',
  });

/**
 * Dado el timestamp de creación de la orden,
 * devuelve { secsLeft, expired, urgent }
 */
const calcCountdown = (createdAt) => {
  const created  = new Date(createdAt).getTime();
  const deadline = created + VENTANA_CANCELACION;
  const now      = Date.now();
  const secsLeft = Math.max(0, Math.floor((deadline - now) / 1000));
  return {
    secsLeft,
    expired: secsLeft === 0,
    urgent:  secsLeft > 0 && secsLeft <= 5 * 60, // menos de 5 min
  };
};

const fmtCountdown = (secs) => {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

/* ─── CSS ─────────────────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .mo-root {
    min-height: 100vh;
    background: #fef6f8;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 36px 40px 60px 28px;
  }
  .mo-eyebrow {
    font-size: 10.5px; font-weight: 700; color: #c96b5f;
    letter-spacing: 0.12em; text-transform: uppercase;
    margin: 0 0 6px; display: flex; align-items: center; gap: 7px;
  }
  .mo-title {
    font-size: 30px; font-weight: 800; color: #1c1417;
    letter-spacing: -0.04em; line-height: 1; margin: 0 0 6px;
  }
  .mo-sub { font-size: 12.5px; color: #9a8890; margin: 0 0 32px; }

  .mo-card {
    background: #fff;
    border: 1px solid #fce8ed;
    border-radius: 18px;
    box-shadow: 0 2px 12px rgba(201,107,95,0.05);
    margin-bottom: 14px;
    overflow: hidden;
    transition: box-shadow 0.2s, border-color 0.2s;
  }
  .mo-card:hover { box-shadow: 0 6px 24px rgba(201,107,95,0.10); border-color: #f5bec8; }

  .mo-card-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 18px 22px; cursor: pointer; transition: background 0.15s; gap: 12px;
  }
  .mo-card-header:hover { background: #fef6f8; }

  .mo-order-id   { font-size: 14px; font-weight: 700; color: #1c1417; margin: 0 0 3px; }
  .mo-order-date { font-size: 11px; color: #9a8890; margin: 0; }

  .mo-badge {
    font-size: 10px; font-weight: 700;
    padding: 4px 11px; border-radius: 20px;
    border: 1px solid; letter-spacing: 0.05em;
    text-transform: uppercase; white-space: nowrap;
  }
  .mo-total { font-size: 16px; font-weight: 800; color: #1c1417; white-space: nowrap; }

  .mo-chevron {
    font-size: 10px; color: #c9bfc2; margin-left: 10px;
    transition: transform 0.2s; flex-shrink: 0;
  }
  .mo-chevron.open { transform: rotate(180deg); }

  .mo-detail {
    border-top: 1px solid #fce8ed;
    padding: 22px 22px 20px;
    background: #fef6f8;
  }

  .mo-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .mo-th {
    text-align: left; padding: 0 10px 10px;
    font-size: 9.5px; font-weight: 700; color: #9a8890;
    text-transform: uppercase; letter-spacing: 0.09em;
  }
  .mo-th.right  { text-align: right; }
  .mo-th.center { text-align: center; }
  .mo-td { padding: 11px 10px; color: #1c1417; border-top: 1px solid #fce8ed; }
  .mo-td.center { text-align: center; color: #6b5458; }
  .mo-td.right  { text-align: right; }
  .mo-td.price  { color: #6b5458; }
  .mo-td.bold   { font-weight: 700; }

  .mo-tfoot td {
    padding-top: 14px; font-size: 15px; font-weight: 800;
    color: #1c1417; border-top: 2px solid #f5bec8;
  }

  .mo-actions {
    display: flex; justify-content: flex-end; align-items: center;
    gap: 10px; margin-top: 18px; flex-wrap: wrap;
  }
  .mo-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 9px 18px; border-radius: 10px;
    font-size: 12px; font-weight: 600;
    font-family: 'Sora', sans-serif;
    cursor: pointer; transition: all 0.15s; border: 1px solid;
  }
  .mo-btn-factura { background: #fff7f5; color: #c96b5f; border-color: #f5bec8; }
  .mo-btn-factura:hover:not(:disabled) { background: #feede9; border-color: #c96b5f; }
  .mo-btn-factura:disabled { opacity: 0.6; cursor: wait; }
  .mo-btn-cancel  { background: #fff; color: #dc2626; border-color: #fca5a5; }
  .mo-btn-cancel:hover:not(:disabled) { background: #fef2f2; }
  .mo-btn-cancel:disabled {
    opacity: 0.45; cursor: not-allowed;
    background: #f9fafb; color: #9ca3af; border-color: #e5e7eb;
  }

  /* ── Countdown badge ── */
  .mo-countdown {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 12px; border-radius: 8px;
    font-size: 11.5px; font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    border: 1px solid;
    transition: all 0.4s;
  }
  .mo-countdown.ok {
    background: #f0fdf4; color: #15803d; border-color: #86efac;
  }
  .mo-countdown.urgent {
    background: #fff7ed; color: #c2410c; border-color: #fdba74;
    animation: mo-pulse-border 1s ease-in-out infinite;
  }
  .mo-countdown.expired {
    background: #f9fafb; color: #9ca3af; border-color: #e5e7eb;
  }
  .mo-countdown-dot {
    width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
  }
  .ok     .mo-countdown-dot { background: #22c55e; animation: mo-blink 2s infinite; }
  .urgent .mo-countdown-dot { background: #f97316; animation: mo-blink 0.7s infinite; }
  .expired .mo-countdown-dot { background: #d1d5db; }

  @keyframes mo-blink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.25; }
  }
  @keyframes mo-pulse-border {
    0%, 100% { box-shadow: 0 0 0 0 rgba(249,115,22,0.25); }
    50%       { box-shadow: 0 0 0 4px rgba(249,115,22,0.10); }
  }

  .mo-cancel-wrap {
    display: flex; flex-direction: column; align-items: flex-end; gap: 5px;
  }
  .mo-cancel-hint {
    font-size: 10px; color: #9ca3af; font-weight: 500;
  }

  .mo-empty {
    text-align: center; padding: 80px 24px;
    background: #fff; border-radius: 20px; border: 1px solid #fce8ed;
  }
  .mo-empty-icon  { font-size: 52px; margin-bottom: 16px; }
  .mo-empty-title { font-size: 18px; font-weight: 700; color: #1c1417; margin: 0 0 8px; }
  .mo-empty-sub   { font-size: 13px; color: #9a8890; }

  .mo-shimmer {
    background: linear-gradient(90deg, #fce8ed 25%, #f8d0d9 50%, #fce8ed 75%);
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
    border-radius: 14px;
  }
  @keyframes shimmer {
    0%   { background-position: -600px 0 }
    100% { background-position:  600px 0 }
  }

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
    .mo-root { margin-left: 0; padding: 24px 16px 40px; }
  }
  @media (max-width: 600px) {
    .mo-card-header { flex-wrap: wrap; gap: 10px; }
    .mo-actions { justify-content: stretch; }
    .mo-btn { flex: 1; justify-content: center; }
  }
`;

/* ─── Componente: Countdown de cancelación ───────────────────────────────── */
function CancelCountdown({ createdAt }) {
  const [state, setState] = useState(() => calcCountdown(createdAt));

  useEffect(() => {
    if (state.expired) return;
    const id = setInterval(() => {
      const next = calcCountdown(createdAt);
      setState(next);
      if (next.expired) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [createdAt, state.expired]);

  const cls = state.expired ? 'expired' : state.urgent ? 'urgent' : 'ok';
  const label = state.expired
    ? 'Ventana cerrada'
    : `Cancela en ${fmtCountdown(state.secsLeft)}`;

  return (
    <span className={`mo-countdown ${cls}`}>
      <span className="mo-countdown-dot" />
      {label}
    </span>
  );
}

/* ─── Componente: Botón cancelar con countdown ───────────────────────────── */
function BtnCancelar({ order, onCancel }) {
  const [cdState, setCdState] = useState(() => calcCountdown(order.fecha || order.createdAt));

  useEffect(() => {
    if (cdState.expired) return;
    const id = setInterval(() => {
      const next = calcCountdown(order.fecha || order.createdAt);
      setCdState(next);
      if (next.expired) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [order.fecha, order.createdAt, cdState.expired]);

  return (
    <div className="mo-cancel-wrap">
      <CancelCountdown createdAt={order.fecha || order.createdAt} />
      <button
        className="mo-btn mo-btn-cancel"
        onClick={() => !cdState.expired && onCancel(order.id)}
        disabled={cdState.expired}
        title={cdState.expired ? 'El período de cancelación ha vencido' : 'Cancelar esta orden'}
      >
        ✕ Cancelar orden
      </button>
      {cdState.expired && (
        <span className="mo-cancel-hint">
          Solo se puede cancelar dentro de los 30 min posteriores a la compra
        </span>
      )}
    </div>
  );
}

/* ─── Componente: Botón descargar factura ────────────────────────────────── */
const BtnFactura = ({ orderId }) => {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(
        `http://localhost:5000/api/orders/my/${orderId}/factura`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'No se pudo generar la factura');
      }

      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `factura-orden-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Factura descargada correctamente');
    } catch (err) {
      toast.error(err.message || 'Error al descargar la factura');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className="mo-btn mo-btn-factura"
      onClick={handleDownload}
      disabled={loading}
      title="Descargar factura en PDF"
    >
      <svg
        width="14" height="14" viewBox="0 0 14 14"
        fill="none" xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true" style={{ flexShrink: 0 }}
      >
        <path
          d="M2 1.5A.5.5 0 0 1 2.5 1H8l3.5 3.5V12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-11Z"
          stroke="#c96b5f" strokeWidth="1" fill="none"
        />
        <path d="M8 1v3.5H11.5" stroke="#c96b5f" strokeWidth="1" fill="none" />
        <path
          d="M4.5 8.5h5M4.5 10.5h3"
          stroke="#c96b5f" strokeWidth="1" strokeLinecap="round"
        />
      </svg>
      {loading ? 'Generando…' : 'Descargar factura'}
    </button>
  );
};

/* ─── Componente principal ───────────────────────────────────────────────── */
export default function MisOrdenes() {
  const [orders,   setOrders]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getMyOrders();
      setOrders(res.data.data || []);
    } catch {
      toast.error('No se pudieron cargar tus órdenes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleCancel = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar esta orden?')) return;
    try {
      await cancelMyOrder(id);
      toast.success('Orden cancelada correctamente');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo cancelar la orden');
    }
  };

  const toggle = (id) => setExpanded(prev => (prev === id ? null : id));

  /* ── Skeleton ── */
  if (loading) {
    return (
      <div className="mo-root">
        <style>{CSS}</style>
        <div className="mo-shimmer" style={{ height: 18, width: 100, marginBottom: 8 }} />
        <div className="mo-shimmer" style={{ height: 28, width: 200, marginBottom: 8, opacity: 0.6 }} />
        <div className="mo-shimmer" style={{ height: 12, width: 160, marginBottom: 32, opacity: 0.4 }} />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="mo-shimmer" style={{ height: 70, marginBottom: 12 }} />
        ))}
      </div>
    );
  }

  return (
    <div className="mo-root">
      <style>{CSS}</style>

      {/* Encabezado */}
      <p className="mo-eyebrow">
        <span className="live-dot" />
        Historial de compras
      </p>
      <h1 className="mo-title">Mis Órdenes</h1>
      <p className="mo-sub">
        {orders.length === 0
          ? 'Aún no tienes órdenes'
          : `${orders.length} ${orders.length === 1 ? 'orden encontrada' : 'órdenes encontradas'}`}
      </p>

      {/* Estado vacío */}
      {orders.length === 0 ? (
        <div className="mo-empty">
          <div className="mo-empty-icon">📦</div>
          <p className="mo-empty-title">Aún no tienes órdenes</p>
          <p className="mo-empty-sub">Cuando realices una compra aparecerá aquí</p>
        </div>
      ) : (
        orders.map(order => {
          const isOpen     = expanded === order.id;
          const canCancel  = ESTADOS_CANCELABLES.includes(order.estado);
          const hasFactura = ESTADOS_CON_FACTURA.includes(order.estado);
          const items      = order.OrderItems || order.items || order.orderItems || [];

          return (
            <div key={order.id} className="mo-card">

              {/* Cabecera */}
              <div className="mo-card-header" onClick={() => toggle(order.id)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                  <div style={{ minWidth: 0 }}>
                    <p className="mo-order-id">Orden #{order.id}</p>
                    <p className="mo-order-date">{fmtDate(order.fecha || order.createdAt)}</p>
                  </div>
                  <EstadoBadge estado={order.estado} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                  <span className="mo-total">{fmtCurrency(order.total)}</span>
                  <span className={`mo-chevron${isOpen ? ' open' : ''}`}>▼</span>
                </div>
              </div>

              {/* Panel expandible */}
              {isOpen && (
                <div className="mo-detail">
                  <table className="mo-table">
                    <thead>
                      <tr>
                        <th className="mo-th">Producto</th>
                        <th className="mo-th center">Cant.</th>
                        <th className="mo-th right">Precio unit.</th>
                        <th className="mo-th right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td
                            className="mo-td"
                            colSpan={4}
                            style={{ textAlign: 'center', color: '#9a8890' }}
                          >
                            Sin productos registrados
                          </td>
                        </tr>
                      ) : (
                        items.map(item => {
                          const precio   = parseFloat(item.precio_unitario || 0);
                          const cantidad = item.cantidad || 1;
                          return (
                            <tr key={item.id}>
                              <td className="mo-td">
                                {item.Product?.nombre
                                  || item.producto?.nombre
                                  || `Producto #${item.product_id}`}
                              </td>
                              <td className="mo-td center">{cantidad}</td>
                              <td className="mo-td right price">{fmtCurrency(precio)}</td>
                              <td className="mo-td right bold">
                                {fmtCurrency(precio * cantidad)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="mo-tfoot">
                        <td
                          colSpan={3}
                          style={{ textAlign: 'right', color: '#6b5458', fontWeight: 600, fontSize: 13 }}
                        >
                          Total
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {fmtCurrency(order.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>

                  {/* Acciones */}
                  {(canCancel || hasFactura) && (
                    <div className="mo-actions">
                      {hasFactura && <BtnFactura orderId={order.id} />}
                      {canCancel && (
                        <BtnCancelar order={order} onCancel={handleCancel} />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

/* ─── EstadoBadge ────────────────────────────────────────────────────────── */
function EstadoBadge({ estado }) {
  const cfg = ESTADO_CONFIG[estado] || {
    label: estado, bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db',
  };
  return (
    <span
      className="mo-badge"
      style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    >
      {cfg.label}
    </span>
  );
}