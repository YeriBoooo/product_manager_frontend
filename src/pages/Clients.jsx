import React, { useState, useEffect } from 'react';
import { FaSearch, FaUsers, FaEye, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .cli-root {
    min-height: 100vh;
    background: #faf9f7;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 32px 36px 48px 28px;
  }
  .cli-header {
    display: flex; align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 28px; flex-wrap: wrap; gap: 16px;
  }
  .cli-eyebrow {
    font-size: 10.5px; font-weight: 700;
    color: #c96b5f; letter-spacing: 0.1em;
    text-transform: uppercase; margin: 0 0 4px;
  }
  .cli-title {
    font-size: 26px; font-weight: 800;
    color: #1c1714; letter-spacing: -0.04em;
    margin: 0; line-height: 1;
  }
  .cli-subtitle { font-size: 12px; color: #9a9090; margin: 6px 0 0; }

  .cli-stats {
    display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap;
  }
  .cli-stat {
    background: #fff; border: 1px solid #f4f1ec;
    border-radius: 12px; padding: 12px 18px;
    display: flex; align-items: center; gap: 10px;
  }
  .cli-stat-icon {
    width: 36px; height: 36px; border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; flex-shrink: 0;
  }
  .cli-stat-val { font-size: 18px; font-weight: 800; color: #1c1714; }
  .cli-stat-label { font-size: 10px; color: #9a9090; text-transform: uppercase; letter-spacing: 0.06em; }

  .cli-toolbar {
    display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;
  }
  .cli-search-wrap {
    display: flex; align-items: center; gap: 8px;
    background: #fff; border: 1px solid #e8e2d8;
    border-radius: 10px; padding: 9px 14px;
    flex: 1; max-width: 360px;
  }
  .cli-search-wrap:focus-within { border-color: #c96b5f; }
  .cli-search-input {
    border: none; outline: none; background: transparent;
    font-size: 12.5px; font-family: 'Sora', sans-serif;
    color: #1c1714; width: 100%;
  }
  .cli-select {
    border: 1px solid #e8e2d8; border-radius: 10px;
    padding: 9px 14px; font-size: 12px;
    font-family: 'Sora', sans-serif; color: #1c1714;
    background: #fff; outline: none; cursor: pointer;
  }

  .cli-table-wrap {
    background: #fff; border: 1px solid #f4f1ec;
    border-radius: 16px; overflow: hidden;
  }
  .cli-table {
    width: 100%; border-collapse: collapse;
    font-family: 'Sora', sans-serif;
  }
  .cli-table thead tr {
    background: #faf9f7; border-bottom: 1px solid #f4f1ec;
  }
  .cli-table thead th {
    text-align: left; padding: 11px 20px;
    font-size: 9.5px; font-weight: 700;
    color: #b8a898; text-transform: uppercase;
    letter-spacing: 0.08em; white-space: nowrap;
  }
  .cli-row { border-bottom: 1px solid #faf9f7; transition: background 0.12s; }
  .cli-row:hover { background: #fdf9f8; }
  .cli-row:last-child { border-bottom: none; }
  .cli-row td { padding: 13px 20px; font-size: 12.5px; color: #6b5f58; }

  .cli-avatar {
    width: 34px; height: 34px; border-radius: 50%;
    background: linear-gradient(135deg, #e8c5bd, #c96b5f);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; color: #fff;
    flex-shrink: 0;
  }
  .cli-name { font-weight: 600; color: #1c1714; font-size: 13px; }
  .cli-email { font-size: 11px; color: #9a9090; margin-top: 2px; }

  .cli-badge {
    display: inline-block; padding: 3px 10px;
    border-radius: 20px; font-size: 10px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.04em;
  }
  .badge-vip      { background: #fef9c3; color: #854d0e; border: 1px solid #fde68a; }
  .badge-recurrente { background: #dbeafe; color: #1e40af; border: 1px solid #bfdbfe; }
  .badge-nuevo    { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
  .badge-inactivo { background: #f4f1ec; color: #9a9090; border: 1px solid #e8e2d8; }

  .cli-btn {
    width: 30px; height: 30px; border-radius: 8px;
    border: 1px solid #e8e2d8; background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 12px; color: #9a9090;
    transition: all 0.13s;
  }
  .cli-btn:hover { border-color: #f0d0cb; background: #f9eeec; color: #c96b5f; }

  /* Modal detalle */
  .cli-modal-overlay {
    position: fixed; inset: 0;
    background: rgba(28,23,20,0.45);
    display: flex; align-items: center; justify-content: center;
    z-index: 50; padding: 20px; backdrop-filter: blur(2px);
  }
  .cli-modal {
    background: #fff; border-radius: 22px;
    border: 1px solid #f4f1ec;
    box-shadow: 0 24px 64px rgba(28,23,20,0.18);
    width: 100%; max-width: 560px;
    max-height: 90vh; overflow-y: auto; padding: 28px;
  }
  .cli-modal-title {
    font-size: 18px; font-weight: 800;
    color: #1c1714; margin: 0 0 20px;
  }
  .cli-detail-row {
    display: flex; justify-content: space-between;
    padding: 10px 0; border-bottom: 1px solid #f4f1ec;
    font-size: 13px;
  }
  .cli-detail-row:last-child { border-bottom: none; }
  .cli-detail-label { color: #9a9090; font-weight: 500; }
  .cli-detail-val { color: #1c1714; font-weight: 600; }
`;

const SEGMENTOS = [
  { value: 'todos',      label: 'Todos' },
  { value: 'vip',        label: '⭐ VIP' },
  { value: 'recurrente', label: '🔁 Recurrentes' },
  { value: 'nuevo',      label: '🆕 Nuevos' },
  { value: 'inactivo',   label: '💤 Inactivos' },
];

const fmtPrice = v => new Intl.NumberFormat('es-PE', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2
}).format(v || 0);

const fmtDate = d => d ? new Date(d).toLocaleDateString('es-PE', {
  day: '2-digit', month: 'short', year: 'numeric'
}) : '—';

export default function Clients() {
  const [clients, setClients]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [segmento, setSegmento]   = useState('todos');
  const [selected, setSelected]   = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/clients', { params: { search, limit: 100 } });
      if (res.data.success) setClients(res.data.data);
    } catch {
      toast.error('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClients(); }, [search]);

  const filtered = segmento === 'todos'
    ? clients
    : clients.filter(c => c.segmento === segmento);

  const stats = {
    total:      clients.length,
    vip:        clients.filter(c => c.segmento === 'vip').length,
    recurrente: clients.filter(c => c.segmento === 'recurrente').length,
    inactivo:   clients.filter(c => c.segmento === 'inactivo').length,
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/clients/${id}/toggle`);
      toast.success('Estado actualizado');
      fetchClients();
    } catch {
      toast.error('Error al actualizar');
    }
  };

  const handleView = async (id) => {
    try {
      const res = await api.get(`/clients/${id}`);
      if (res.data.success) {
        setSelected(res.data.data);
        setShowModal(true);
      }
    } catch {
      toast.error('Error al cargar cliente');
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="cli-root">

        {/* Header */}
        <div className="cli-header">
          <div>
            <p className="cli-eyebrow">✦ Gestión</p>
            <h1 className="cli-title">Clientes</h1>
            <p className="cli-subtitle">Segmentación y gestión de clientes registrados</p>
          </div>
        </div>

        {/* Stats */}
        <div className="cli-stats">
          <div className="cli-stat">
            <div className="cli-stat-icon" style={{ background: '#f9eeec', color: '#c96b5f' }}>
              <FaUsers />
            </div>
            <div>
              <p className="cli-stat-val">{stats.total}</p>
              <p className="cli-stat-label">Total clientes</p>
            </div>
          </div>
          <div className="cli-stat">
            <div className="cli-stat-icon" style={{ background: '#fef9c3', color: '#854d0e' }}>⭐</div>
            <div>
              <p className="cli-stat-val">{stats.vip}</p>
              <p className="cli-stat-label">VIP</p>
            </div>
          </div>
          <div className="cli-stat">
            <div className="cli-stat-icon" style={{ background: '#dbeafe', color: '#1e40af' }}>🔁</div>
            <div>
              <p className="cli-stat-val">{stats.recurrente}</p>
              <p className="cli-stat-label">Recurrentes</p>
            </div>
          </div>
          <div className="cli-stat">
            <div className="cli-stat-icon" style={{ background: '#f4f1ec', color: '#9a9090' }}>💤</div>
            <div>
              <p className="cli-stat-val">{stats.inactivo}</p>
              <p className="cli-stat-label">Inactivos</p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="cli-toolbar">
          <div className="cli-search-wrap">
            <FaSearch style={{ color: '#b8a898', fontSize: 11 }} />
            <input
              className="cli-search-input"
              placeholder="Buscar por nombre o email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="cli-select" value={segmento}
            onChange={e => setSegmento(e.target.value)}>
            {SEGMENTOS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <span style={{ fontSize: 12, color: '#9a9090', alignSelf: 'center' }}>
            {filtered.length} clientes
          </span>
        </div>

        {/* Tabla */}
        <div className="cli-table-wrap">
          <table className="cli-table">
            <thead>
              <tr>
                {['Cliente', 'Segmento', 'Órdenes', 'Total gastado', 'Última compra', 'Registro', 'Acciones'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 32, color: '#9a9090' }}>Cargando...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 48, color: '#9a9090' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>👥</div>
                  <p style={{ margin: 0, fontWeight: 600 }}>Sin clientes</p>
                </td></tr>
              ) : (
                filtered.map(c => (
                  <tr key={c.id} className="cli-row">
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="cli-avatar">
                          {c.nombre?.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="cli-name">{c.nombre}</p>
                          <p className="cli-email">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`cli-badge badge-${c.segmento}`}>
                        {c.segmento}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: '#1c1714' }}>{c.total_ordenes}</td>
                    <td style={{ fontWeight: 700, color: '#c96b5f' }}>{fmtPrice(c.total_gastado)}</td>
                    <td>{fmtDate(c.ultima_compra)}</td>
                    <td>{fmtDate(c.fecha_registro)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="cli-btn" onClick={() => handleView(c.id)} title="Ver detalle">
                          <FaEye />
                        </button>
                        <button className="cli-btn" onClick={() => handleToggle(c.id)}
                          title={c.activo ? 'Desactivar' : 'Activar'}
                          style={{ color: c.activo ? '#16a34a' : '#dc2626' }}>
                          {c.activo ? <FaToggleOn /> : <FaToggleOff />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal detalle */}
      {showModal && selected && (
        <div className="cli-modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="cli-modal">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div className="cli-avatar" style={{ width: 48, height: 48, fontSize: 16 }}>
                {selected.nombre?.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="cli-modal-title" style={{ margin: 0 }}>{selected.nombre}</h2>
                <p style={{ margin: 0, fontSize: 12, color: '#9a9090' }}>{selected.email}</p>
              </div>
              <span className={`cli-badge badge-${selected.segmento}`} style={{ marginLeft: 'auto' }}>
                {selected.segmento}
              </span>
            </div>

            <div className="cli-detail-row">
              <span className="cli-detail-label">Total órdenes</span>
              <span className="cli-detail-val">{selected.total_ordenes}</span>
            </div>
            <div className="cli-detail-row">
              <span className="cli-detail-label">Total gastado</span>
              <span className="cli-detail-val" style={{ color: '#c96b5f' }}>{fmtPrice(selected.total_gastado)}</span>
            </div>
            <div className="cli-detail-row">
              <span className="cli-detail-label">Última compra</span>
              <span className="cli-detail-val">{fmtDate(selected.ultima_compra)}</span>
            </div>
            <div className="cli-detail-row">
              <span className="cli-detail-label">Fecha registro</span>
              <span className="cli-detail-val">{fmtDate(selected.fecha_registro)}</span>
            </div>
            <div className="cli-detail-row">
              <span className="cli-detail-label">Estado</span>
              <span className="cli-detail-val" style={{ color: selected.activo ? '#16a34a' : '#dc2626' }}>
                {selected.activo ? 'Activo' : 'Inactivo'}
              </span>
            </div>

            {selected.ordenes?.length > 0 && (
              <>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#9a9090', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '16px 0 8px' }}>
                  Últimas órdenes
                </p>
                {selected.ordenes.slice(0, 5).map(o => (
                  <div key={o.id} className="cli-detail-row">
                    <span className="cli-detail-label">Orden #{o.id}</span>
                    <span className="cli-detail-val">{fmtPrice(o.total)} · {fmtDate(o.fecha)}</span>
                  </div>
                ))}
              </>
            )}

            <button
              onClick={() => setShowModal(false)}
              style={{
                marginTop: 20, width: '100%', padding: '10px',
                background: '#c96b5f', color: '#fff', border: 'none',
                borderRadius: 10, fontSize: 13, fontWeight: 600,
                fontFamily: "'Sora', sans-serif", cursor: 'pointer'
              }}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
}