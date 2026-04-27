import React, { useState, useEffect } from 'react';
import { getCategories } from '../services/api';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FaFilter, FaDownload, FaChartBar,
  FaClipboardList, FaCheckCircle, FaFilePdf,
} from 'react-icons/fa';

/* ══════════════════════════════════════════
   DESIGN TOKENS — paleta rosa / terracota
══════════════════════════════════════════ */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  :root {
    --rose-50:  #fef6f8;
    --rose-100: #fce8ed;
    --rose-200: #f8d0d9;
    --rose-300: #f0b0bc;
    --rose-400: #e08898;
    --terr:     #c96b5f;
    --terr-lt:  #fdf0f2;
    --terr-bd:  #f5cdd4;
    --ink:      #1c1417;
    --ink-60:   #6b5458;
    --ink-40:   #9a8890;
    --green:    #059669;
    --green-lt: #f0fdf4;
    --green-bd: #a7f3d0;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .rep-root {
    min-height: 100vh;
    background: var(--rose-50);
    font-family: 'Sora', sans-serif;
    padding: 36px 40px 52px;
    max-width: 1100px;
    margin: 0 auto;
  }

  /* ── HEADER ── */
  .rep-eyebrow {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--terr);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .rep-eyebrow-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: var(--terr);
    display: inline-block;
    opacity: 0.5;
  }
  .rep-title {
    font-size: 28px;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: -0.04em;
    line-height: 1;
    margin-bottom: 7px;
  }
  .rep-subtitle {
    font-size: 12.5px;
    color: var(--ink-40);
    font-weight: 400;
    line-height: 1.5;
  }

  /* ── SECTION LABEL ── */
  .section-label {
    font-size: 9.5px;
    font-weight: 700;
    color: var(--terr);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
  }
  .section-label::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--rose-200);
  }

  /* ── GRID ── */
  .rep-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  @media (max-width: 860px) {
    .rep-root  { padding: 24px 18px 36px; }
    .rep-grid  { grid-template-columns: 1fr; }
    .rep-info  { grid-template-columns: 1fr; }
    .rep-title { font-size: 23px; }
  }

  /* ── REPORT CARD ── */
  .rep-card {
    background: #fff;
    border-radius: 22px;
    border: 1px solid var(--rose-100);
    box-shadow: 0 2px 16px rgba(201,107,95,0.07);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    transition: box-shadow 0.22s ease, transform 0.22s ease;
  }
  .rep-card:hover {
    box-shadow: 0 10px 32px rgba(201,107,95,0.13);
    transform: translateY(-3px);
  }
  .rep-card-top    { padding: 26px 26px 20px; flex: 1; }
  .rep-card-footer { padding: 0 26px 26px; }

  /* ── CARD HEADER ── */
  .rep-card-icon-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .rep-card-icon {
    width: 48px; height: 48px;
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    font-size: 19px;
    flex-shrink: 0;
  }
  .rep-card-icon.op   {
    background: linear-gradient(135deg, #fdf0f2, #f8d0d9);
    border: 1px solid var(--terr-bd);
    color: var(--terr);
  }
  .rep-card-icon.mgmt {
    background: linear-gradient(135deg, #f0fdf4, #d1fae5);
    border: 1px solid var(--green-bd);
    color: var(--green);
  }

  /* ── BADGES ── */
  .rep-type-badge {
    font-size: 9.5px;
    font-weight: 700;
    padding: 4px 11px;
    border-radius: 20px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  .rep-type-badge.op   { background: var(--rose-100);  color: var(--terr);  border: 1px solid var(--terr-bd);  }
  .rep-type-badge.mgmt { background: var(--green-lt);  color: var(--green); border: 1px solid var(--green-bd); }

  /* ── CARD BODY ── */
  .rep-card-name {
    font-size: 18px;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: -0.03em;
    margin-bottom: 7px;
  }
  .rep-card-desc {
    font-size: 12.5px;
    color: var(--ink-40);
    font-weight: 400;
    line-height: 1.6;
    margin-bottom: 20px;
  }

  /* ── DIVIDER ── */
  .rep-divider {
    height: 1px;
    background: var(--rose-100);
    margin-bottom: 20px;
  }

  /* ── SELECTOR CATEGORÍA ── */
  .rep-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10.5px;
    font-weight: 700;
    color: var(--ink-60);
    text-transform: uppercase;
    letter-spacing: 0.07em;
    margin-bottom: 8px;
  }
  .rep-select {
    width: 100%;
    background: var(--rose-50);
    border: 1px solid var(--rose-200);
    border-radius: 11px;
    padding: 10px 36px 10px 14px;
    font-family: 'Sora', sans-serif;
    font-size: 13px;
    color: var(--ink);
    font-weight: 500;
    outline: none;
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23e08898' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 13px center;
  }
  .rep-select:focus {
    border-color: var(--terr-bd);
    background-color: #fff;
    box-shadow: 0 0 0 3px rgba(201,107,95,0.10);
  }

  /* ── INCLUDES LIST ── */
  .rep-includes {
    background: var(--rose-50);
    border: 1px solid var(--rose-100);
    border-radius: 14px;
    padding: 16px 18px;
  }
  .rep-includes-title {
    font-size: 10px;
    font-weight: 700;
    color: var(--ink-60);
    text-transform: uppercase;
    letter-spacing: 0.09em;
    margin-bottom: 12px;
  }
  .rep-includes-list {
    display: flex;
    flex-direction: column;
    gap: 9px;
    list-style: none;
  }
  .rep-includes-item {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 12.5px;
    color: var(--ink-60);
    font-weight: 500;
  }
  .rep-includes-item svg { color: #10B981; font-size: 11px; flex-shrink: 0; }

  /* ── BOTÓN PRINCIPAL ── */
  .rep-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    border: none;
    border-radius: 13px;
    padding: 13px 20px;
    font-family: 'Sora', sans-serif;
    font-size: 13.5px;
    font-weight: 700;
    cursor: pointer;
    letter-spacing: -0.01em;
    transition: background 0.15s, transform 0.15s, box-shadow 0.15s, opacity 0.15s;
  }
  .rep-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
    box-shadow: none !important;
  }
  .rep-btn:active:not(:disabled) { transform: scale(0.98) !important; }

  .rep-btn.op {
    background: var(--terr);
    color: #fff;
    box-shadow: 0 4px 16px rgba(201,107,95,0.32);
  }
  .rep-btn.op:hover:not(:disabled) {
    background: #b85e53;
    transform: translateY(-2px);
    box-shadow: 0 10px 26px rgba(201,107,95,0.38);
  }
  .rep-btn.mgmt {
    background: var(--green);
    color: #fff;
    box-shadow: 0 4px 16px rgba(5,150,105,0.28);
  }
  .rep-btn.mgmt:hover:not(:disabled) {
    background: #047857;
    transform: translateY(-2px);
    box-shadow: 0 10px 26px rgba(5,150,105,0.34);
  }
  .rep-btn-icon {
    width: 24px; height: 24px;
    border-radius: 7px;
    background: rgba(255,255,255,0.22);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; flex-shrink: 0;
  }

  /* ── SPINNER ── */
  .rep-spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: rep-spin 0.65s linear infinite;
    flex-shrink: 0;
  }
  @keyframes rep-spin { to { transform: rotate(360deg); } }

  /* ── INFO STRIP ── */
  .rep-info {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .rep-info-card {
    background: #fff;
    border-radius: 16px;
    border: 1px solid var(--rose-100);
    padding: 18px 20px;
    display: flex;
    gap: 14px;
    align-items: flex-start;
    transition: box-shadow 0.2s;
  }
  .rep-info-card:hover { box-shadow: 0 4px 18px rgba(201,107,95,0.09); }
  .rep-info-stripe {
    width: 4px; border-radius: 4px;
    flex-shrink: 0; align-self: stretch; min-height: 44px;
  }
  .rep-info-title {
    font-size: 13px; font-weight: 700;
    color: var(--ink); letter-spacing: -0.01em; margin-bottom: 5px;
  }
  .rep-info-text {
    font-size: 12px; color: var(--ink-40);
    font-weight: 400; line-height: 1.6;
  }

  /* ── ANIMACIÓN ENTRADA ── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .fade-up-1 { animation: fadeUp 0.3s ease 0.05s both; }
  .fade-up-2 { animation: fadeUp 0.3s ease 0.12s both; }
  .fade-up-3 { animation: fadeUp 0.3s ease 0.18s both; }
`;

/* ── URL base de la API ── */
const API_BASE = 'http://localhost:5000/api';

/* ── Ítems que incluye el reporte de gestión ── */
const MGMT_ITEMS = [
  'KPIs clave del dashboard',
  'Top 10 categorías con más productos',
  'Distribución de valor por categoría',
  'Lista de productos a reordenar',
  'Análisis de bajo stock',
];

/* ══════════════════════════════════════════
   HELPER — descarga un Blob como archivo
══════════════════════════════════════════ */
const downloadBlob = (data, filename) => {
  const url  = window.URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href  = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

/* ══════════════════════════════════════════
   SUB-COMPONENTE — botón con spinner
══════════════════════════════════════════ */
const ReportButton = ({ loading, onClick, variant, label, loadingLabel }) => (
  <button
    className={`rep-btn ${variant}`}
    onClick={onClick}
    disabled={loading}
    aria-busy={loading}
  >
    {loading ? (
      <>
        <span className="rep-spinner" aria-hidden="true" />
        {loadingLabel}
      </>
    ) : (
      <>
        <span className="rep-btn-icon" aria-hidden="true"><FaDownload /></span>
        {label}
      </>
    )}
  </button>
);

/* ══════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════ */
const Reports = () => {
  const [categories,     setCategories]     = useState([]);
  const [selectedCat,    setSelectedCat]    = useState('all');
  const [generatingOp,   setGeneratingOp]   = useState(false);
  const [generatingMgmt, setGeneratingMgmt] = useState(false);

  /* Carga categorías al montar para el selector del reporte operacional */
  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      if (res.data.success) setCategories(res.data.data);
    } catch (err) {
      console.error('Error al cargar categorías:', err);
    }
  };

  /* Genera el reporte operacional (puede filtrarse por categoría) */
  const generateOperationalReport = async () => {
    setGeneratingOp(true);
    try {
      const res = await axios.post(
        `${API_BASE}/reports/operational`,
        { category: selectedCat },
        { responseType: 'blob' }
      );
      downloadBlob(res.data, `reporte_operacional_${Date.now()}.pdf`);
      toast.success('Reporte operacional generado exitosamente');
    } catch (err) {
      console.error(err);
      toast.error('Error al generar el reporte operacional');
    } finally {
      setGeneratingOp(false);
    }
  };

  /* Genera el reporte de gestión (sin filtros, datos completos) */
  const generateManagementReport = async () => {
    setGeneratingMgmt(true);
    try {
      const res = await axios.post(
        `${API_BASE}/reports/management`,
        {},
        { responseType: 'blob' }
      );
      downloadBlob(res.data, `reporte_gestion_${Date.now()}.pdf`);
      toast.success('Reporte de gestión generado exitosamente');
    } catch (err) {
      console.error(err);
      toast.error('Error al generar el reporte de gestión');
    } finally {
      setGeneratingMgmt(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>

      <div className="rep-root">

        {/* ── HEADER ── */}
        <header style={{ marginBottom: 36 }} className="fade-up-1">
          <p className="rep-eyebrow">
            <span className="rep-eyebrow-dot" />
            Documentación
          </p>
          <h1 className="rep-title">Reportes</h1>
          <p className="rep-subtitle">Genera y descarga reportes PDF del estado actual del inventario</p>
        </header>

        {/* ── CARDS ── */}
        <p className="section-label">Tipos de reporte</p>
        <div className="rep-grid fade-up-2" style={{ marginBottom: 32 }}>

          {/* ─── Reporte Operacional ─── */}
          <div className="rep-card">
            <div className="rep-card-top">
              <div className="rep-card-icon-row">
                <div className="rep-card-icon op" aria-hidden="true">
                  <FaClipboardList />
                </div>
                <span className="rep-type-badge op">Operacional</span>
              </div>

              <h2 className="rep-card-name">Reporte Operacional</h2>
              <p className="rep-card-desc">
                Listado detallado del inventario actual con opción de filtro
                por categoría. Ideal para el seguimiento diario de existencias.
              </p>

              <div className="rep-divider" />

              {/* Selector de categoría */}
              <div>
                <p className="rep-label">
                  <FaFilter style={{ fontSize: 9 }} />
                  Filtrar por categoría
                </p>
                <select
                  className="rep-select"
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  aria-label="Filtrar reporte por categoría"
                >
                  <option value="all">Todas las categorías</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rep-card-footer">
              <ReportButton
                loading={generatingOp}
                onClick={generateOperationalReport}
                variant="op"
                label="Generar Reporte Operacional"
                loadingLabel="Generando PDF..."
              />
            </div>
          </div>

          {/* ─── Reporte de Gestión ─── */}
          <div className="rep-card">
            <div className="rep-card-top">
              <div className="rep-card-icon-row">
                <div className="rep-card-icon mgmt" aria-hidden="true">
                  <FaChartBar />
                </div>
                <span className="rep-type-badge mgmt">Estratégico</span>
              </div>

              <h2 className="rep-card-name">Reporte de Gestión</h2>
              <p className="rep-card-desc">
                Análisis estratégico completo del inventario. Diseñado para la
                toma de decisiones con KPIs y alertas de bajo stock.
              </p>

              <div className="rep-divider" />

              {/* Lista de contenido incluido */}
              <div className="rep-includes" role="list" aria-label="Contenido del reporte">
                <p className="rep-includes-title">Contenido incluido</p>
                <ul className="rep-includes-list">
                  {MGMT_ITEMS.map((item) => (
                    <li key={item} className="rep-includes-item" role="listitem">
                      <FaCheckCircle aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rep-card-footer">
              <ReportButton
                loading={generatingMgmt}
                onClick={generateManagementReport}
                variant="mgmt"
                label="Generar Reporte de Gestión"
                loadingLabel="Generando PDF..."
              />
            </div>
          </div>

        </div>

        {/* ── INFO STRIP ── */}
        <p className="section-label">¿Cuándo usar cada uno?</p>
        <div className="rep-info fade-up-3">
          <div className="rep-info-card">
            <div className="rep-info-stripe" style={{ background: 'var(--terr)' }} />
            <div>
              <p className="rep-info-title">Reporte Operacional</p>
              <p className="rep-info-text">
                Ideal para operaciones diarias y seguimiento detallado del
                inventario. Permite filtrar por categoría para análisis específicos.
              </p>
            </div>
          </div>
          <div className="rep-info-card">
            <div className="rep-info-stripe" style={{ background: 'var(--green)' }} />
            <div>
              <p className="rep-info-title">Reporte de Gestión</p>
              <p className="rep-info-text">
                Diseñado para la toma de decisiones estratégicas. Incluye análisis
                completo de KPIs y alertas de bajo stock.
              </p>
            </div>
          </div>
        </div>

      </div>
    </>
  );
};

export default Reports;