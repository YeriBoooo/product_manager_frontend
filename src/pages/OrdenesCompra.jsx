import React, { useState, useEffect } from 'react';
import { FaPlus, FaSearch, FaBoxOpen, FaEye, FaCheck, FaTimes, FaShippingFast } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .oc-root {
    min-height: 100vh; background: #faf9f7;
    font-family: 'Sora', sans-serif;
    margin-left: 240px; padding: 32px 36px 48px 28px;
  }
  .oc-header {
    display: flex; align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 28px; flex-wrap: wrap; gap: 16px;
  }
  .oc-eyebrow {
    font-size: 10.5px; font-weight: 700; color: #c96b5f;
    letter-spacing: 0.1em; text-transform: uppercase; margin: 0 0 4px;
  }
  .oc-title {
    font-size: 26px; font-weight: 800; color: #1c1714;
    letter-spacing: -0.04em; margin: 0; line-height: 1;
  }
  .oc-subtitle { font-size: 12px; color: #9a9090; margin: 6px 0 0; }

  .btn-new {
    display: inline-flex; align-items: center; gap: 8px;
    background: #c96b5f; color: #fff; border: none;
    border-radius: 12px; padding: 11px 20px;
    font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; box-shadow: 0 4px 14px rgba(201,107,95,0.35);
    transition: all 0.15s;
  }
  .btn-new:hover { background: #b85e53; transform: translateY(-2px); }

  .oc-toolbar {
    display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; align-items: center;
  }
  .oc-search-wrap {
    display: flex; align-items: center; gap: 8px;
    background: #fff; border: 1px solid #e8e2d8;
    border-radius: 10px; padding: 9px 14px;
    flex: 1; max-width: 320px; transition: border-color 0.15s;
  }
  .oc-search-wrap:focus-within { border-color: #c96b5f; }
  .oc-search-input {
    border: none; outline: none; background: transparent;
    font-size: 12.5px; font-family: 'Sora', sans-serif;
    color: #1c1714; width: 100%;
  }
  .oc-filter-select {
    padding: 9px 14px; border: 1px solid #e8e2d8;
    border-radius: 10px; font-size: 12.5px;
    font-family: 'Sora', sans-serif; color: #1c1714;
    background: #fff; outline: none; cursor: pointer;
  }

  /* Tabla */
  .oc-table-wrap {
    background: #fff; border: 1px solid #f4f1ec;
    border-radius: 16px; overflow: hidden;
  }
  .oc-table { width: 100%; border-collapse: collapse; }
  .oc-table th {
    padding: 12px 16px; text-align: left;
    font-size: 10px; font-weight: 700; color: #b8a898;
    text-transform: uppercase; letter-spacing: 0.08em;
    background: #faf9f7; border-bottom: 1px solid #f4f1ec;
  }
  .oc-table td {
    padding: 14px 16px; font-size: 12.5px; color: #1c1714;
    border-bottom: 1px solid #f9f7f4;
  }
  .oc-table tr:last-child td { border-bottom: none; }
  .oc-table tr:hover td { background: #fdfcfb; }

  .badge {
    display: inline-flex; align-items: center;
    padding: 3px 10px; border-radius: 20px;
    font-size: 10.5px; font-weight: 600; white-space: nowrap;
  }
  .badge-borrador  { background: #f3f4f6; color: #6b7280; }
  .badge-enviada   { background: #eff6ff; color: #3b82f6; }
  .badge-parcial   { background: #fffbeb; color: #d97706; }
  .badge-recibida  { background: #f0fdf4; color: #16a34a; }
  .badge-cancelada { background: #fef2f2; color: #dc2626; }

  .oc-btn-action {
    width: 28px; height: 28px; border-radius: 7px;
    border: 1px solid #e8e2d8; background: #fff;
    display: inline-flex; align-items: center; justify-content: center;
    cursor: pointer; color: #9a9090; font-size: 11px;
    transition: all 0.13s; margin-right: 4px;
  }
  .oc-btn-action:hover { border-color: #f0d0cb; background: #f9eeec; color: #c96b5f; }
  .oc-btn-action.green:hover { border-color: #bbf7d0; background: #f0fdf4; color: #16a34a; }
  .oc-btn-action.red:hover { border-color: #fecaca; background: #fef2f2; color: #dc2626; }

  .oc-empty {
    text-align: center; padding: 64px 0; color: #9a9090;
  }

  /* Modal overlay */
  .oc-overlay {
    position: fixed; inset: 0; background: rgba(28,23,20,0.45);
    display: flex; align-items: center; justify-content: center;
    z-index: 50; padding: 20px; backdrop-filter: blur(2px);
  }
  .oc-modal {
    background: #fff; border-radius: 22px;
    border: 1px solid #f4f1ec;
    box-shadow: 0 24px 64px rgba(28,23,20,0.18);
    width: 100%; max-width: 580px;
    max-height: 90vh; overflow-y: auto; padding: 28px;
  }
  .oc-modal-title {
    font-size: 18px; font-weight: 800; color: #1c1714; margin: 0 0 20px;
  }
  .oc-field { margin-bottom: 14px; }
  .oc-label {
    display: block; font-size: 10.5px; font-weight: 600;
    color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.08em; margin-bottom: 6px;
  }
  .oc-input {
    width: 100%; padding: 10px 14px;
    border: 1px solid #e8e2d8; border-radius: 10px;
    font-size: 13px; font-family: 'Sora', sans-serif;
    color: #1c1714; background: #faf9f7; outline: none;
    box-sizing: border-box; transition: border-color 0.15s;
  }
  .oc-input:focus { border-color: #c96b5f; background: #fff; }
  .oc-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  /* Items de la orden */
  .oc-items-header {
    display: flex; align-items: center; justify-content: space-between;
    margin: 18px 0 10px;
  }
  .oc-items-title {
    font-size: 11px; font-weight: 700; color: #9a9090;
    text-transform: uppercase; letter-spacing: 0.08em;
  }
  .btn-add-item {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 12px; border-radius: 8px;
    border: 1px dashed #c96b5f; background: transparent;
    color: #c96b5f; font-size: 11px; font-weight: 600;
    font-family: 'Sora', sans-serif; cursor: pointer;
    transition: all 0.13s;
  }
  .btn-add-item:hover { background: #f9eeec; }

  .oc-item-row {
    display: grid; grid-template-columns: 2fr 1fr 1fr auto;
    gap: 8px; align-items: center; margin-bottom: 8px;
  }
  .oc-item-remove {
    width: 26px; height: 26px; border-radius: 6px;
    border: 1px solid #fecaca; background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: #fca5a5; font-size: 10px;
    transition: all 0.13s;
  }
  .oc-item-remove:hover { background: #fef2f2; color: #dc2626; }

  .oc-total-row {
    display: flex; justify-content: flex-end; align-items: center;
    gap: 12px; margin-top: 12px; padding-top: 12px;
    border-top: 1px solid #f4f1ec;
    font-size: 13px; color: #6b5f58;
  }
  .oc-total-amount {
    font-size: 18px; font-weight: 800; color: #1c1714;
  }

  .oc-modal-footer {
    display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;
  }
  .oc-btn-cancel {
    padding: 10px 20px; border-radius: 10px;
    border: 1px solid #e8e2d8; background: #fff;
    font-size: 13px; font-weight: 600;
    font-family: 'Sora', sans-serif; color: #6b5f58; cursor: pointer;
  }
  .oc-btn-save {
    padding: 10px 20px; border-radius: 10px;
    border: none; background: #c96b5f; color: #fff;
    font-size: 13px; font-weight: 600;
    font-family: 'Sora', sans-serif; cursor: pointer;
    transition: background 0.15s;
  }
  .oc-btn-save:hover { background: #b85e53; }
  .oc-btn-save:disabled { background: #e8e2d8; cursor: not-allowed; }

  /* Modal detalle */
  .oc-detail-section { margin-bottom: 18px; }
  .oc-detail-label {
    font-size: 10px; font-weight: 700; color: #b8a898;
    text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px;
  }
  .oc-detail-value { font-size: 13px; color: #1c1714; font-weight: 500; }
  .oc-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
  .oc-recibir-row {
    display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
    gap: 8px; align-items: center;
    padding: 10px 0; border-bottom: 1px solid #f4f1ec;
    font-size: 12.5px;
  }
  .oc-recibir-header {
    display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
    gap: 8px; padding: 0 0 8px;
    font-size: 10px; font-weight: 700; color: #b8a898;
    text-transform: uppercase; letter-spacing: 0.06em;
  }
`;

const ESTADOS_BADGE = {
  borrador:  'badge-borrador',
  enviada:   'badge-enviada',
  parcial:   'badge-parcial',
  recibida:  'badge-recibida',
  cancelada: 'badge-cancelada',
};

const emptyItem = { product_id: '', cantidad_pedida: 1, precio_unitario: '' };

export default function OrdenesCompra() {
  const [orders, setOrders]         = useState([]);
  const [suppliers, setSuppliers]   = useState([]);
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filterEstado, setFilter]   = useState('');

  // Modal crear
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm]             = useState({ supplier_id: '', fecha_esperada: '', notas: '' });
  const [items, setItems]           = useState([{ ...emptyItem }]);
  const [saving, setSaving]         = useState(false);

  // Modal detalle / recibir
  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail]         = useState(null);
  const [recibir, setRecibir]       = useState({}); // { item_id: cantidad }

  // ── Fetch ────────────────────────────────────────────
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (filterEstado) params.estado = filterEstado;
      const res = await api.get('/purchase-orders', { params });
      if (res.data.success) setOrders(res.data.data);
    } catch { toast.error('Error al cargar órdenes'); }
    finally { setLoading(false); }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/suppliers', { params: { limit: 100 } });
      if (res.data.success) setSuppliers(res.data.data);
    } catch {}
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch {}
  };

  useEffect(() => {
    fetchOrders();
    fetchSuppliers();
    fetchProducts();
  }, [filterEstado]);

  // ── Filtro local por búsqueda ─────────────────────────
  const filtered = orders.filter(o =>
    o.numero_orden?.toLowerCase().includes(search.toLowerCase()) ||
    o.Supplier?.nombre?.toLowerCase().includes(search.toLowerCase())
  );

  // ── Calcular total del form ──────────────────────────
  const calcTotal = () => {
    const sub = items.reduce((s, i) => s + (parseFloat(i.precio_unitario) || 0) * (parseInt(i.cantidad_pedida) || 0), 0);
    return { subtotal: sub, igv: sub * 0.18, total: sub * 1.18 };
  };

  // ── Items del form ───────────────────────────────────
  const addItem    = () => setItems(p => [...p, { ...emptyItem }]);
  const removeItem = (idx) => setItems(p => p.filter((_, i) => i !== idx));
  const setItem    = (idx, key, val) => setItems(p => p.map((it, i) => i === idx ? { ...it, [key]: val } : it));

  // Autocompletar precio al seleccionar producto
  const onProductChange = (idx, productId) => {
    const prod = products.find(p => p.id === parseInt(productId));
    setItems(prev => prev.map((it, i) => i === idx
      ? { ...it, product_id: productId, precio_unitario: prod ? prod.precio_compra : '' }
      : it
    ));
  };

  // ── Crear orden ──────────────────────────────────────
  const handleCreate = async () => {
    if (!form.supplier_id) return toast.error('Selecciona un proveedor');
    if (items.some(i => !i.product_id || !i.cantidad_pedida || !i.precio_unitario)) {
      return toast.error('Completa todos los campos de cada producto');
    }
    setSaving(true);
    try {
      await api.post('/purchase-orders', {
        supplier_id:    parseInt(form.supplier_id),
        fecha_esperada: form.fecha_esperada || undefined,
        notas:          form.notas || undefined,
        items: items.map(i => ({
          product_id:      parseInt(i.product_id),
          cantidad_pedida: parseInt(i.cantidad_pedida),
          precio_unitario: parseFloat(i.precio_unitario),
        }))
      });
      toast.success('Orden de compra creada');
      setShowCreate(false);
      setForm({ supplier_id: '', fecha_esperada: '', notas: '' });
      setItems([{ ...emptyItem }]);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear');
    } finally { setSaving(false); }
  };

  // ── Ver detalle ──────────────────────────────────────
  const openDetail = async (id) => {
    try {
      const res = await api.get(`/purchase-orders/${id}`);
      setDetail(res.data.data);
      // Inicializar cantidades a recibir
      const init = {};
      res.data.data.PurchaseOrderItems?.forEach(it => { init[it.id] = 0; });
      setRecibir(init);
      setShowDetail(true);
    } catch { toast.error('Error al cargar detalle'); }
  };

  // ── Recibir mercadería ───────────────────────────────
  const handleRecibir = async () => {
    const itemsRecibir = Object.entries(recibir)
      .filter(([, v]) => parseInt(v) > 0)
      .map(([id, cantidad]) => ({ purchase_order_item_id: parseInt(id), cantidad_recibida: parseInt(cantidad) }));

    if (itemsRecibir.length === 0) return toast.error('Ingresa al menos una cantidad a recibir');

    try {
      const res = await api.post(`/purchase-orders/${detail.id}/recibir`, { items: itemsRecibir });
      toast.success(res.data.message);
      setShowDetail(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al recibir');
    }
  };

  // ── Cambiar estado ───────────────────────────────────
  const handleEstado = async (id, estado) => {
    try {
      await api.patch(`/purchase-orders/${id}/estado`, { estado });
      toast.success(`Estado actualizado a "${estado}"`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar');
    }
  };

  // ── Cancelar ─────────────────────────────────────────
  const handleCancel = async (id, numero) => {
    if (!window.confirm(`¿Cancelar la orden ${numero}?`)) return;
    try {
      await api.delete(`/purchase-orders/${id}`);
      toast.success('Orden cancelada');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cancelar');
    }
  };

  const { subtotal, igv, total } = calcTotal();

  return (
    <>
      <style>{CSS}</style>
      <div className="oc-root">

        {/* Header */}
        <div className="oc-header">
          <div>
            <p className="oc-eyebrow">✦ Inventario</p>
            <h1 className="oc-title">Órdenes de Compra</h1>
            <p className="oc-subtitle">Gestiona las órdenes de compra a proveedores</p>
          </div>
          <button className="btn-new" onClick={() => setShowCreate(true)}>
            <FaPlus /> Nueva Orden
          </button>
        </div>

        {/* Toolbar */}
        <div className="oc-toolbar">
          <div className="oc-search-wrap">
            <FaSearch style={{ color: '#b8a898', fontSize: 11 }} />
            <input className="oc-search-input"
              placeholder="Buscar por número o proveedor…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="oc-filter-select" value={filterEstado} onChange={e => setFilter(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="borrador">Borrador</option>
            <option value="enviada">Enviada</option>
            <option value="parcial">Parcial</option>
            <option value="recibida">Recibida</option>
            <option value="cancelada">Cancelada</option>
          </select>
          <span style={{ fontSize: 12, color: '#9a9090', alignSelf: 'center' }}>
            {filtered.length} órdenes
          </span>
        </div>

        {/* Tabla */}
        <div className="oc-table-wrap">
          <table className="oc-table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Proveedor</th>
                <th>Estado</th>
                <th>Total</th>
                <th>Fecha esperada</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: '#9a9090', padding: 40 }}>Cargando...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="oc-empty">
                      <div style={{ fontSize: 40, marginBottom: 10 }}>📦</div>
                      <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px' }}>Sin órdenes</p>
                      <p style={{ fontSize: 12, margin: 0 }}>Crea tu primera orden de compra</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{o.numero_orden}</td>
                  <td>{o.Supplier?.nombre || '—'}</td>
                  <td>
                    <span className={`badge ${ESTADOS_BADGE[o.estado] || ''}`}>
                      {o.estado}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>
                    ${parseFloat(o.total).toFixed(2)}
                  </td>
                  <td style={{ color: '#9a9090' }}>{o.fecha_esperada || '—'}</td>
                  <td>
                    <button className="oc-btn-action" title="Ver detalle" onClick={() => openDetail(o.id)}>
                      <FaEye />
                    </button>
                    {o.estado === 'borrador' && (
                      <button className="oc-btn-action green" title="Marcar como enviada"
                        onClick={() => handleEstado(o.id, 'enviada')}>
                        <FaShippingFast />
                      </button>
                    )}
                    {(o.estado === 'enviada' || o.estado === 'parcial') && (
                      <button className="oc-btn-action green" title="Recibir mercadería"
                        onClick={() => openDetail(o.id)}>
                        <FaCheck />
                      </button>
                    )}
                    {o.estado === 'borrador' && (
                      <button className="oc-btn-action red" title="Cancelar"
                        onClick={() => handleCancel(o.id, o.numero_orden)}>
                        <FaTimes />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal Crear ── */}
      {showCreate && (
        <div className="oc-overlay" onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="oc-modal">
            <h2 className="oc-modal-title">Nueva Orden de Compra</h2>

            <div className="oc-grid-2">
              <div className="oc-field">
                <label className="oc-label">Proveedor *</label>
                <select className="oc-input" value={form.supplier_id}
                  onChange={e => setForm(f => ({ ...f, supplier_id: e.target.value }))}>
                  <option value="">Seleccionar...</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </div>
              <div className="oc-field">
                <label className="oc-label">Fecha esperada</label>
                <input type="date" className="oc-input" value={form.fecha_esperada}
                  onChange={e => setForm(f => ({ ...f, fecha_esperada: e.target.value }))} />
              </div>
            </div>

            <div className="oc-field">
              <label className="oc-label">Notas</label>
              <textarea className="oc-input" rows={2} value={form.notas}
                onChange={e => setForm(f => ({ ...f, notas: e.target.value }))}
                placeholder="Instrucciones adicionales..." style={{ resize: 'vertical' }} />
            </div>

            {/* Items */}
            <div className="oc-items-header">
              <span className="oc-items-title">Productos</span>
              <button className="btn-add-item" onClick={addItem}><FaPlus /> Agregar producto</button>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="oc-item-row">
                <select className="oc-input" value={item.product_id}
                  onChange={e => onProductChange(idx, e.target.value)}>
                  <option value="">Producto...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.nombre} ({p.sku})</option>)}
                </select>
                <input type="number" className="oc-input" placeholder="Cant." min={1}
                  value={item.cantidad_pedida}
                  onChange={e => setItem(idx, 'cantidad_pedida', e.target.value)} />
                <input type="number" className="oc-input" placeholder="Precio unit." min={0} step="0.01"
                  value={item.precio_unitario}
                  onChange={e => setItem(idx, 'precio_unitario', e.target.value)} />
                <button className="oc-item-remove" onClick={() => removeItem(idx)}
                  disabled={items.length === 1}><FaTimes /></button>
              </div>
            ))}

            <div className="oc-total-row">
              <span>Subtotal: <strong>${subtotal.toFixed(2)}</strong></span>
              <span>IGV 18%: <strong>${igv.toFixed(2)}</strong></span>
              <span className="oc-total-amount">Total: ${total.toFixed(2)}</span>
            </div>

            <div className="oc-modal-footer">
              <button className="oc-btn-cancel" onClick={() => setShowCreate(false)}>Cancelar</button>
              <button className="oc-btn-save" onClick={handleCreate} disabled={saving}>
                {saving ? 'Creando...' : 'Crear orden'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Detalle / Recibir ── */}
      {showDetail && detail && (
        <div className="oc-overlay" onClick={e => e.target === e.currentTarget && setShowDetail(false)}>
          <div className="oc-modal">
            <h2 className="oc-modal-title">
              {detail.numero_orden}
              <span className={`badge ${ESTADOS_BADGE[detail.estado]}`}
                style={{ marginLeft: 10, fontSize: 11 }}>{detail.estado}</span>
            </h2>

            <div className="oc-detail-grid">
              <div>
                <p className="oc-detail-label">Proveedor</p>
                <p className="oc-detail-value">{detail.Supplier?.nombre}</p>
              </div>
              <div>
                <p className="oc-detail-label">Fecha esperada</p>
                <p className="oc-detail-value">{detail.fecha_esperada || '—'}</p>
              </div>
              <div>
                <p className="oc-detail-label">Total</p>
                <p className="oc-detail-value" style={{ fontWeight: 800 }}>
                  ${parseFloat(detail.total).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="oc-detail-label">Fecha recepción</p>
                <p className="oc-detail-value">{detail.fecha_recepcion || '—'}</p>
              </div>
            </div>

            {detail.notas && (
              <div className="oc-detail-section">
                <p className="oc-detail-label">Notas</p>
                <p className="oc-detail-value">{detail.notas}</p>
              </div>
            )}

            {/* Tabla de items */}
            <div className="oc-recibir-header">
              <span>Producto</span>
              <span>Pedido</span>
              <span>Recibido</span>
              {(detail.estado === 'enviada' || detail.estado === 'parcial') && <span>Recibir ahora</span>}
            </div>

            {detail.PurchaseOrderItems?.map(it => (
              <div key={it.id} className="oc-recibir-row">
                <span style={{ fontWeight: 600 }}>{it.Product?.nombre}</span>
                <span>{it.cantidad_pedida}</span>
                <span style={{ color: it.cantidad_recibida >= it.cantidad_pedida ? '#16a34a' : '#d97706' }}>
                  {it.cantidad_recibida}
                </span>
                {(detail.estado === 'enviada' || detail.estado === 'parcial') && (
                  <input type="number" className="oc-input" min={0}
                    max={it.cantidad_pedida - it.cantidad_recibida}
                    value={recibir[it.id] || 0}
                    onChange={e => setRecibir(r => ({ ...r, [it.id]: e.target.value }))}
                    style={{ padding: '6px 10px' }} />
                )}
              </div>
            ))}

            <div className="oc-modal-footer">
              <button className="oc-btn-cancel" onClick={() => setShowDetail(false)}>Cerrar</button>
              {(detail.estado === 'enviada' || detail.estado === 'parcial') && (
                <button className="oc-btn-save" onClick={handleRecibir}>
                  Confirmar recepción
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}