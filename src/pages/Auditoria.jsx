import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FaSearch, FaSync, FaChevronLeft, FaChevronRight, FaShieldAlt } from 'react-icons/fa';

/* ══════════════════════════════════════════
   DESIGN TOKENS — mismo sistema rose/terr
══════════════════════════════════════════ */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .au-root {
    min-height: 100vh;
    background: #fef6f8;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 36px 40px 48px 28px;
  }

  @media (max-width: 1023px) {
    .au-root { margin-left: 0; padding: 24px 18px 32px; }
  }

  /* ── HEADER ── */
  .au-eyebrow {
    font-size: 10.5px; font-weight: 700; color: #c96b5f;
    letter-spacing: 0.1em; text-transform: uppercase;
    margin: 0 0 5px; display: flex; align-items: center; gap: 6px;
  }
  .au-title {
    font-size: 28px; font-weight: 800; color: #1c1417;
    letter-spacing: -0.04em; line-height: 1; margin: 0 0 6px;
  }
  .au-sub { font-size: 12px; color: #9a8890; margin: 0 0 28px; }

  /* ── SECTION LABEL ── */
  .section-label {
    font-size: 9.5px; font-weight: 700; color: #c96b5f;
    letter-spacing: 0.12em; text-transform: uppercase;
    margin-bottom: 14px; display: flex; align-items: center; gap: 6px;
  }
  .section-label::after {
    content: ''; flex: 1; height: 1px; background: #f8d0d9;
  }

  /* ── FILTROS ── */
  .au-filters {
    background: #fff;
    border: 1px solid #fce8ed;
    border-radius: 20px;
    padding: 20px 24px;
    margin-bottom: 24px;
    display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end;
    box-shadow: 0 2px 16px rgba(201,107,95,0.06);
  }

  .au-field { display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 160px; }
  .au-field-label {
    font-size: 9.5px; font-weight: 700; color: #9a8890;
    text-transform: uppercase; letter-spacing: 0.08em;
  }
  .au-input, .au-select {
    padding: 9px 13px;
    border: 1px solid #f8d0d9;
    border-radius: 10px;
    font-size: 12.5px; font-family: 'Sora', sans-serif;
    color: #1c1417; background: #fef6f8;
    outline: none; transition: border-color 0.15s;
  }
  .au-input:focus, .au-select:focus {
    border-color: #c96b5f; background: #fff;
  }

  .au-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 9px 18px; border-radius: 10px;
    font-size: 12px; font-weight: 600; font-family: 'Sora', sans-serif;
    cursor: pointer; border: none; transition: all 0.15s;
    white-space: nowrap;
  }
  .au-btn-primary {
    background: #c96b5f; color: #fff;
    box-shadow: 0 4px 14px rgba(201,107,95,0.25);
  }
  .au-btn-primary:hover { background: #b85e53; transform: translateY(-1px); }
  .au-btn-secondary {
    background: #fff; color: #6b5458;
    border: 1px solid #f8d0d9;
  }
  .au-btn-secondary:hover { background: #fef6f8; border-color: #f0b0bc; }

  /* ── STATS BAR ── */
  .au-stats {
    display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;
  }
  .au-stat {
    background: #fff; border: 1px solid #fce8ed;
    border-radius: 14px; padding: 12px 18px;
    display: flex; align-items: center; gap: 10px;
    box-shadow: 0 2px 8px rgba(201,107,95,0.05);
  }
  .au-stat-icon {
    width: 34px; height: 34px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; flex-shrink: 0;
  }
  .au-stat-val { font-size: 18px; font-weight: 800; color: #1c1417; line-height: 1; }
  .au-stat-lbl { font-size: 10px; font-weight: 600; color: #9a8890; text-transform: uppercase; letter-spacing: 0.07em; }

  /* ── TABLA ── */
  .au-table-wrap {
    background: #fff; border: 1px solid #fce8ed;
    border-radius: 20px; overflow: hidden;
    box-shadow: 0 2px 16px rgba(201,107,95,0.06);
  }
  .au-table { width: 100%; border-collapse: collapse; }
  .au-thead tr {
    background: #fef6f8;
    border-bottom: 1px solid #fce8ed;
  }
  .au-th {
    text-align: left; padding: 11px 16px;
    font-size: 9px; font-weight: 700; color: #e08898;
    text-transform: uppercase; letter-spacing: 0.1em;
    white-space: nowrap;
  }
  .au-tr { border-bottom: 1px solid #fef6f8; transition: background 0.12s; }
  .au-tr:hover { background: #fef6f8; }
  .au-tr:last-child { border-bottom: none; }
  .au-td { padding: 12px 16px; font-size: 12.5px; color: #1c1417; vertical-align: middle; }

  /* ── ACCION BADGE ── */
  .au-accion {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 9.5px; font-weight: 700; padding: 3px 10px;
    border-radius: 20px; letter-spacing: 0.05em; text-transform: uppercase;
    border: 1px solid; white-space: nowrap;
  }

  /* ── ROL BADGE ── */
  .au-rol {
    font-size: 10px; font-weight: 600; padding: 2px 8px;
    border-radius: 6px; color: #6b5458;
    background: #fef6f8; border: 1px solid #f8d0d9;
  }

  /* ── DETALLE EXPANDIBLE ── */
  .au-detalle {
    font-family: 'Courier New', monospace;
    font-size: 11px; color: #6b5458;
    background: #fef6f8; border: 1px solid #f8d0d9;
    border-radius: 8px; padding: 8px 10px;
    max-width: 280px; word-break: break-all;
    cursor: pointer; transition: background 0.15s;
    white-space: pre-wrap;
  }
  .au-detalle:hover { background: #f8d0d9; }
  .au-detalle-collapsed {
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
  }

  /* ── IP ── */
  .au-ip {
    font-family: 'Courier New', monospace;
    font-size: 11px; color: #9a8890;
  }

  /* ── FECHA ── */
  .au-fecha { font-size: 11.5px; color: #6b5458; white-space: nowrap; }
  .au-hora  { font-size: 10px;   color: #9a8890; }

  /* ── ENTIDAD ── */
  .au-entidad {
    font-size: 11px; font-weight: 600; color: #c96b5f;
    background: #fdf0f2; border: 1px solid #f5cdd4;
    padding: 2px 8px; border-radius: 6px;
    font-family: monospace;
  }

  /* ── PAGINACIÓN ── */
  .au-pagination {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 24px;
    border-top: 1px solid #fce8ed;
    flex-wrap: wrap; gap: 12px;
  }
  .au-page-info { font-size: 12px; color: #9a8890; }
  .au-page-btns { display: flex; gap: 8px; align-items: center; }
  .au-page-btn {
    width: 34px; height: 34px; border-radius: 10px;
    border: 1px solid #f8d0d9; background: #fff;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 12px; color: #6b5458;
    transition: all 0.15s; font-family: 'Sora', sans-serif;
  }
  .au-page-btn:hover:not(:disabled) { background: #fef6f8; border-color: #c96b5f; color: #c96b5f; }
  .au-page-btn:disabled { opacity: 0.35; cursor: not-allowed; }
  .au-page-btn.active { background: #c96b5f; color: #fff; border-color: #c96b5f; font-weight: 700; }

  /* ── EMPTY / LOADING ── */
  .au-empty {
    text-align: center; padding: 64px 24px;
  }
  .au-empty-icon { font-size: 44px; margin-bottom: 12px; }
  .au-empty-title { font-size: 16px; font-weight: 700; color: #1c1417; margin: 0 0 6px; }
  .au-empty-sub   { font-size: 12px; color: #9a8890; }

  @keyframes shimmer {
    0%   { background-position: -600px 0 }
    100% { background-position:  600px 0 }
  }
  .shimmer {
    background: linear-gradient(90deg, #fce8ed 25%, #f8d0d9 50%, #fce8ed 75%);
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
    border-radius: 10px;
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
    from { opacity:0; transform:translateY(10px); }
    to   { opacity:1; transform:translateY(0); }
  }
  .fade-up { animation: fadeUp 0.3s ease both; }
`;

/* ══════════════════════════════════════════
   CONSTANTES
══════════════════════════════════════════ */
const ACCIONES = [
  'LOGIN', 'LOGOUT', 'REGISTER',
  'CREAR_PRODUCTO', 'ACTUALIZAR_PRODUCTO', 'ELIMINAR_PRODUCTO',
  'CREAR_ORDEN', 'ACTUALIZAR_ESTADO_ORDEN', 'CANCELAR_ORDEN',
  'CHECKOUT',
  'CREAR_PROVEEDOR', 'ACTUALIZAR_PROVEEDOR', 'ELIMINAR_PROVEEDOR',
];

const ACCION_STYLE = {
  LOGIN:                   { bg: '#f0fdf4', color: '#16a34a', border: '#86efac' },
  LOGOUT:                  { bg: '#fef9c3', color: '#ca8a04', border: '#fde047' },
  REGISTER:                { bg: '#eff6ff', color: '#2563eb', border: '#93c5fd' },
  CREAR_PRODUCTO:          { bg: '#f0fdf4', color: '#16a34a', border: '#86efac' },
  ACTUALIZAR_PRODUCTO:     { bg: '#eff6ff', color: '#2563eb', border: '#93c5fd' },
  ELIMINAR_PRODUCTO:       { bg: '#fef2f2', color: '#dc2626', border: '#fca5a5' },
  CREAR_ORDEN:             { bg: '#faf5ff', color: '#7c3aed', border: '#c4b5fd' },
  ACTUALIZAR_ESTADO_ORDEN: { bg: '#eff6ff', color: '#2563eb', border: '#93c5fd' },
  CANCELAR_ORDEN:          { bg: '#fef2f2', color: '#dc2626', border: '#fca5a5' },
  CHECKOUT:                { bg: '#fdf0f2', color: '#c96b5f', border: '#f5cdd4' },
  CREAR_PROVEEDOR:         { bg: '#f0fdf4', color: '#16a34a', border: '#86efac' },
  ACTUALIZAR_PROVEEDOR:    { bg: '#eff6ff', color: '#2563eb', border: '#93c5fd' },
  ELIMINAR_PROVEEDOR:      { bg: '#fef2f2', color: '#dc2626', border: '#fca5a5' },
};

const fmtFecha = (iso) => {
  const d = new Date(iso);
  return {
    fecha: d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    hora:  d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
};

const fmtDetalle = (raw) => {
  if (!raw) return null;
  try {
    const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return JSON.stringify(obj, null, 2);
  } catch {
    return String(raw);
  }
};

/* ══════════════════════════════════════════
   SUBCOMPONENTES
══════════════════════════════════════════ */
const AccionBadge = ({ accion }) => {
  const s = ACCION_STYLE[accion] || { bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db' };
  return (
    <span className="au-accion" style={{ background: s.bg, color: s.color, borderColor: s.border }}>
      {accion?.replace(/_/g, ' ') || '—'}
    </span>
  );
};

const DetalleCell = ({ raw }) => {
  const [open, setOpen] = useState(false);
  const text = fmtDetalle(raw);
  if (!text) return <span style={{ color: '#c9bfc2', fontSize: 11 }}>—</span>;
  return (
    <div
      className={`au-detalle ${open ? '' : 'au-detalle-collapsed'}`}
      onClick={() => setOpen(o => !o)}
      title={open ? 'Colapsar' : 'Expandir'}
    >
      {text}
    </div>
  );
};

const SkeletonRow = () => (
  <tr className="au-tr">
    {[180, 90, 110, 130, 100, 160, 80].map((w, i) => (
      <td key={i} className="au-td">
        <div className="shimmer" style={{ height: 14, width: w }} />
      </td>
    ))}
  </tr>
);

/* ══════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════ */
const LIMIT = 50;

export default function Auditoria() {
  const [logs,    setLogs]    = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  // Filtros
  const [filters, setFilters] = useState({ accion: '', user_email: '' });
  const [applied, setApplied] = useState({ accion: '', user_email: '' });

  const fetchLogs = useCallback(async (pg = 1, f = applied) => {
    setLoading(true);
    try {
      const params = { page: pg, limit: LIMIT };
      if (f.accion)      params.accion      = f.accion;
      if (f.user_email)  params.user_email   = f.user_email;

      const res = await api.get('/audit', { params });
      setLogs(res.data.data || []);
      setTotal(res.data.total || 0);
      setPage(pg);
    } catch (err) {
      toast.error('Error al cargar los logs de auditoría');
      console.error(err);
    } finally {
      setLoading(false);
      setRefresh(false);
    }
  }, [applied]);

  useEffect(() => { fetchLogs(1, { accion: '', user_email: '' }); }, []);

  const handleSearch = () => {
    setApplied({ ...filters });
    fetchLogs(1, filters);
  };

  const handleReset = () => {
    const empty = { accion: '', user_email: '' };
    setFilters(empty);
    setApplied(empty);
    fetchLogs(1, empty);
  };

  const handleRefresh = () => {
    setRefresh(true);
    fetchLogs(page, applied);
  };

  const totalPages = Math.ceil(total / LIMIT);

  // Stats rápidas
  const statsAccion = logs.reduce((acc, l) => {
    acc[l.accion] = (acc[l.accion] || 0) + 1;
    return acc;
  }, {});
  const topAccion = Object.entries(statsAccion).sort((a, b) => b[1] - a[1])[0];
  const uniqueUsers = [...new Set(logs.map(l => l.user_email).filter(Boolean))].length;

  return (
    <div className="au-root">
      <style>{CSS}</style>

      {/* ── HEADER ── */}
      <p className="au-eyebrow">
        <span className="live-dot" /> Registro del sistema
      </p>
      <h1 className="au-title">Auditoría</h1>
      <p className="au-sub">
        {total.toLocaleString()} eventos registrados
        {applied.accion || applied.user_email ? ' (filtrado)' : ''}
      </p>

      {/* ── STATS RÁPIDAS ── */}
      <div className="au-stats">
        <div className="au-stat">
          <div className="au-stat-icon" style={{ background: '#fdf0f2', color: '#c96b5f' }}>
            <FaShieldAlt />
          </div>
          <div>
            <div className="au-stat-val">{total.toLocaleString()}</div>
            <div className="au-stat-lbl">Total eventos</div>
          </div>
        </div>
        <div className="au-stat">
          <div className="au-stat-icon" style={{ background: '#eff6ff', color: '#2563eb', fontSize: 16 }}>
            👤
          </div>
          <div>
            <div className="au-stat-val">{uniqueUsers}</div>
            <div className="au-stat-lbl">Usuarios únicos</div>
          </div>
        </div>
        {topAccion && (
          <div className="au-stat">
            <div className="au-stat-icon" style={{ background: '#f0fdf4', color: '#16a34a', fontSize: 16 }}>
              ⚡
            </div>
            <div>
              <div className="au-stat-val">{topAccion[1]}</div>
              <div className="au-stat-lbl">{topAccion[0].replace(/_/g, ' ')}</div>
            </div>
          </div>
        )}
        <div style={{ marginLeft: 'auto' }}>
          <button className="au-btn au-btn-secondary" onClick={handleRefresh}>
            <FaSync style={{ fontSize: 10, animation: refresh ? 'spin 0.7s linear infinite' : 'none' }} />
            Actualizar
          </button>
        </div>
      </div>

      {/* ── FILTROS ── */}
      <p className="section-label">Filtros</p>
      <div className="au-filters">
        <div className="au-field">
          <label className="au-field-label">Email del usuario</label>
          <input
            className="au-input"
            placeholder="usuario@ejemplo.com"
            value={filters.user_email}
            onChange={e => setFilters(f => ({ ...f, user_email: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <div className="au-field" style={{ maxWidth: 220 }}>
          <label className="au-field-label">Acción</label>
          <select
            className="au-select"
            value={filters.accion}
            onChange={e => setFilters(f => ({ ...f, accion: e.target.value }))}
          >
            <option value="">Todas las acciones</option>
            {ACCIONES.map(a => (
              <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>
        <button className="au-btn au-btn-primary" onClick={handleSearch}>
          <FaSearch style={{ fontSize: 10 }} /> Buscar
        </button>
        <button className="au-btn au-btn-secondary" onClick={handleReset}>
          Limpiar
        </button>
      </div>

      {/* ── TABLA ── */}
      <p className="section-label">Eventos</p>
      <div className="au-table-wrap">
        <table className="au-table">
          <thead className="au-thead">
            <tr>
              <th className="au-th">Usuario</th>
              <th className="au-th">Rol</th>
              <th className="au-th">Acción</th>
              <th className="au-th">Entidad</th>
              <th className="au-th">ID</th>
              <th className="au-th">Detalle</th>
              <th className="au-th">IP</th>
              <th className="au-th">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(10)].map((_, i) => <SkeletonRow key={i} />)
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div className="au-empty">
                    <div className="au-empty-icon">🔍</div>
                    <p className="au-empty-title">Sin resultados</p>
                    <p className="au-empty-sub">No hay eventos que coincidan con los filtros</p>
                  </div>
                </td>
              </tr>
            ) : (
              logs.map((log, i) => {
                const { fecha, hora } = fmtFecha(log.fecha || log.createdAt);
                return (
                  <tr key={log.id || i} className="au-tr fade-up">
                    {/* Usuario */}
                    <td className="au-td">
                      <div style={{ fontWeight: 600, fontSize: 12.5, color: '#1c1417' }}>
                        {log.user_email || <span style={{ color: '#c9bfc2' }}>Sistema</span>}
                      </div>
                      {log.user_id && (
                        <div style={{ fontSize: 10, color: '#9a8890' }}>ID {log.user_id}</div>
                      )}
                    </td>
                    {/* Rol */}
                    <td className="au-td">
                      {log.user_rol
                        ? <span className="au-rol">{log.user_rol}</span>
                        : <span style={{ color: '#c9bfc2', fontSize: 11 }}>—</span>
                      }
                    </td>
                    {/* Acción */}
                    <td className="au-td">
                      <AccionBadge accion={log.accion} />
                    </td>
                    {/* Entidad */}
                    <td className="au-td">
                      {log.entidad
                        ? <span className="au-entidad">{log.entidad}</span>
                        : <span style={{ color: '#c9bfc2', fontSize: 11 }}>—</span>
                      }
                    </td>
                    {/* Entidad ID */}
                    <td className="au-td">
                      {log.entidad_id != null
                        ? <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#6b5458' }}>#{log.entidad_id}</span>
                        : <span style={{ color: '#c9bfc2', fontSize: 11 }}>—</span>
                      }
                    </td>
                    {/* Detalle */}
                    <td className="au-td">
                      <DetalleCell raw={log.detalle} />
                    </td>
                    {/* IP */}
                    <td className="au-td">
                      <span className="au-ip">{log.ip || '—'}</span>
                    </td>
                    {/* Fecha */}
                    <td className="au-td">
                      <div className="au-fecha">{fecha}</div>
                      <div className="au-hora">{hora}</div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* ── PAGINACIÓN ── */}
        {!loading && logs.length > 0 && (
          <div className="au-pagination">
            <span className="au-page-info">
              Mostrando {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} de {total.toLocaleString()} eventos
            </span>
            <div className="au-page-btns">
              <button
                className="au-page-btn"
                onClick={() => fetchLogs(page - 1)}
                disabled={page <= 1}
              >
                <FaChevronLeft style={{ fontSize: 10 }} />
              </button>

              {/* Números de página */}
              {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                const p = Math.max(1, page - 2) + i;
                if (p > totalPages) return null;
                return (
                  <button
                    key={p}
                    className={`au-page-btn ${p === page ? 'active' : ''}`}
                    onClick={() => fetchLogs(p)}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                className="au-page-btn"
                onClick={() => fetchLogs(page + 1)}
                disabled={page >= totalPages}
              >
                <FaChevronRight style={{ fontSize: 10 }} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}