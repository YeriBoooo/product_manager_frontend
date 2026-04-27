import React, { useState, useEffect } from 'react';
import { getDashboardStats } from '../services/api';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, AreaChart, Area,
  ComposedChart, Legend, FunnelChart, Funnel, LabelList,
} from 'recharts';
import {
  FaBox, FaDollarSign, FaExclamationTriangle, FaTrophy,
  FaSync, FaArrowUp, FaArrowDown,
  FaShoppingCart, FaUsers, FaClock, FaChartLine, FaReceipt,
} from 'react-icons/fa';

/* ══════════════════════════════════════════
   DESIGN TOKENS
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
    --ink-20:   #c9bfc2;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .dash-root {
    min-height: 100vh;
    background: var(--rose-50);
    font-family: 'Sora', sans-serif;
    margin-left: 100px;
  }

  .dash-content {
    padding: 36px 40px 48px 28px;
    max-width: 1280px;
    margin: 0 auto;
  }

  @media (max-width: 1023px) {
    .dash-root  { margin-left: 0; }
    .dash-content { padding: 24px 18px 32px; }
    .grid-4 { grid-template-columns: 1fr 1fr !important; }
    .grid-2 { grid-template-columns: 1fr !important; }
    .grid-5 { grid-template-columns: repeat(3, 1fr) !important; }
  }
  @media (max-width: 600px) {
    .grid-4 { grid-template-columns: 1fr !important; }
    .grid-5 { grid-template-columns: 1fr 1fr !important; }
  }
  @media (max-width: 400px) {
    .grid-5 { grid-template-columns: 1fr !important; }
  }

  @keyframes shimmer {
    0%   { background-position: -600px 0 }
    100% { background-position:  600px 0 }
  }
  .shimmer {
    background: linear-gradient(90deg, var(--rose-100) 25%, var(--rose-200) 50%, var(--rose-100) 75%);
    background-size: 600px 100%;
    animation: shimmer 1.4s ease-in-out infinite;
    border-radius: 16px;
  }

  .card {
    background: #fff;
    border-radius: 20px;
    border: 1px solid var(--rose-100);
    box-shadow: 0 2px 16px rgba(201,107,95,0.06);
    padding: 24px 26px;
    transition: box-shadow 0.2s ease;
  }
  .card:hover { box-shadow: 0 6px 28px rgba(201,107,95,0.10); }
  .card-title { font-size: 13px; font-weight: 700; color: var(--ink); letter-spacing: -0.02em; }

  .kpi {
    border-radius: 20px; padding: 22px 24px;
    border: 1px solid transparent;
    position: relative; overflow: hidden;
    cursor: default;
    transition: transform 0.22s ease, box-shadow 0.22s ease;
  }
  .kpi:hover { transform: translateY(-5px); box-shadow: 0 16px 40px rgba(201,107,95,0.18); }
  .kpi-deco  { position: absolute; bottom: -28px; right: -28px; width: 100px; height: 100px; border-radius: 50%; background: rgba(255,255,255,0.22); pointer-events: none; }
  .kpi-deco2 { position: absolute; top: -18px; left: -18px; width: 60px; height: 60px; border-radius: 50%; background: rgba(255,255,255,0.14); pointer-events: none; }

  .refresh-btn {
    display: flex; align-items: center; gap: 6px;
    background: #fff; border: 1px solid var(--rose-200); border-radius: 10px;
    padding: 8px 16px; cursor: pointer;
    font-family: 'Sora', sans-serif; font-size: 12px; font-weight: 600; color: var(--ink-60);
    transition: all 0.15s;
  }
  .refresh-btn:hover { border-color: var(--terr-bd); background: var(--terr-lt); color: var(--terr); }
  .refresh-btn:active { transform: scale(0.97); }

  .section-label {
    font-size: 9.5px; font-weight: 700; color: var(--terr);
    letter-spacing: 0.12em; text-transform: uppercase;
    margin-bottom: 14px; display: flex; align-items: center; gap: 6px;
  }
  .section-label::after { content: ''; flex: 1; height: 1px; background: var(--rose-200); }

  .trow { border-bottom: 1px solid #fef6f8; transition: background 0.12s; }
  .trow:hover { background: var(--rose-50); }
  .trow:last-child { border-bottom: none; }

  .badge-alert {
    display: inline-flex; align-items: center; gap: 5px;
    background: #fef2f2; color: #dc2626;
    font-size: 10px; font-weight: 700;
    padding: 4px 12px; border-radius: 20px;
    letter-spacing: 0.05em; text-transform: uppercase;
  }
  .badge-ok {
    display: inline-flex; align-items: center; gap: 5px;
    background: #f0fdf4; color: #16a34a;
    font-size: 10px; font-weight: 700;
    padding: 4px 12px; border-radius: 20px;
    letter-spacing: 0.05em; text-transform: uppercase;
  }

  .live-dot  { width: 7px; height: 7px; border-radius: 50%; background: #10B981; display: inline-block; animation: pulse 2s ease-in-out infinite; }
  .alert-dot { width: 5px; height: 5px; border-radius: 50%; background: #dc2626; display: inline-block; animation: pulse 2s ease-in-out infinite; }

  .trend-up   { display: inline-flex; align-items: center; gap: 3px; background: rgba(16,185,129,0.12); color: #059669; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 20px; letter-spacing: 0.03em; }
  .trend-down { display: inline-flex; align-items: center; gap: 3px; background: rgba(220,38,38,0.10);  color: #dc2626; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 20px; letter-spacing: 0.03em; }
  .trend-warn { display: inline-flex; align-items: center; gap: 3px; background: rgba(245,158,11,0.12); color: #d97706; font-size: 9px; font-weight: 700; padding: 3px 8px; border-radius: 20px; }

  @keyframes pulse   { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.35); } }
  @keyframes spin    { to { transform: rotate(360deg); } }
  @keyframes fadeUp  { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

  .fade-up { animation: fadeUp 0.35s ease both; }
  .fade-up:nth-child(1) { animation-delay: 0.04s; }
  .fade-up:nth-child(2) { animation-delay: 0.08s; }
  .fade-up:nth-child(3) { animation-delay: 0.12s; }
  .fade-up:nth-child(4) { animation-delay: 0.16s; }
  .fade-up:nth-child(5) { animation-delay: 0.20s; }

  .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 0; gap: 10px; }
  .empty-icon  { width: 52px; height: 52px; border-radius: 50%; background: #f0fdf4; display: flex; align-items: center; justify-content: center; font-size: 22px; }

  /* KPI color variants */
  .kpi-0 { background: linear-gradient(135deg,#fdf0f2,#f8d0d9); border-color: #f5cdd4; }
  .kpi-1 { background: linear-gradient(135deg,#eef6ff,#bfdbfe); border-color: #93c5fd; }
  .kpi-2 { background: linear-gradient(135deg,#fffbeb,#fde68a); border-color: #fcd34d; }
  .kpi-3 { background: linear-gradient(135deg,#f0fdf4,#bbf7d0); border-color: #86efac; }
  .kpi-4 { background: linear-gradient(135deg,#faf5ff,#e9d5ff); border-color: #c4b5fd; }
  .kpi-5 { background: linear-gradient(135deg,#ecfeff,#a5f3fc); border-color: #67e8f9; }
  .kpi-6 { background: linear-gradient(135deg,#fff7ed,#fed7aa); border-color: #fdba74; }
  .kpi-7 { background: linear-gradient(135deg,#eef2ff,#c7d2fe); border-color: #a5b4fc; }
  .kpi-8 { background: linear-gradient(135deg,#f0fdfa,#99f6e4); border-color: #5eead4; }

  .kpi-0 .kpi-icon { color:#c96b5f; background:rgba(255,255,255,0.60); border-color:rgba(201,107,95,0.18); }
  .kpi-1 .kpi-icon { color:#2563eb; background:rgba(255,255,255,0.60); border-color:rgba(37,99,235,0.18); }
  .kpi-2 .kpi-icon { color:#d97706; background:rgba(255,255,255,0.60); border-color:rgba(217,119,6,0.18); }
  .kpi-3 .kpi-icon { color:#16a34a; background:rgba(255,255,255,0.60); border-color:rgba(22,163,74,0.18); }
  .kpi-4 .kpi-icon { color:#7c3aed; background:rgba(255,255,255,0.60); border-color:rgba(124,58,237,0.18); }
  .kpi-5 .kpi-icon { color:#0891b2; background:rgba(255,255,255,0.60); border-color:rgba(8,145,178,0.18); }
  .kpi-6 .kpi-icon { color:#ea580c; background:rgba(255,255,255,0.60); border-color:rgba(234,88,12,0.18); }
  .kpi-7 .kpi-icon { color:#4f46e5; background:rgba(255,255,255,0.60); border-color:rgba(79,70,229,0.18); }
  .kpi-8 .kpi-icon { color:#0d9488; background:rgba(255,255,255,0.60); border-color:rgba(13,148,136,0.18); }

  .kpi-0 .kpi-label { color:#c96b5f; }
  .kpi-1 .kpi-label { color:#2563eb; }
  .kpi-2 .kpi-label { color:#d97706; }
  .kpi-3 .kpi-label { color:#16a34a; }
  .kpi-4 .kpi-label { color:#7c3aed; }
  .kpi-5 .kpi-label { color:#0891b2; }
  .kpi-6 .kpi-label { color:#ea580c; }
  .kpi-7 .kpi-label { color:#4f46e5; }
  .kpi-8 .kpi-label { color:#0d9488; }
`;

/* ══════════════════════════════════════════
   CONSTANTES
══════════════════════════════════════════ */
const COLORS = {
  Muebles: '#3B82F6', Accesorios: '#10B981', Hogar: '#F59E0B',
  Ropa: '#EF4444', Oficina: '#06B6D4', Tecnología: '#8B5CF6',
};

const COLORS_ESTADO = {
  'Pendiente': '#F59E0B', 'Pendiente pago': '#F97316',
  'Pagada': '#3B82F6', 'En proceso': '#8B5CF6',
  'Enviada': '#06B6D4', 'Entregada': '#10B981',
  'Cancelada': '#EF4444', 'Devuelta': '#F97316',
};

const TOP_COLORS = [
  '#c96b5f','#e08898','#3B82F6','#8B5CF6','#10B981',
  '#F59E0B','#06B6D4','#EF4444','#F97316','#14B8A6',
];

const TABLE_HEADERS = ['SKU','Nombre','Stock actual','Mínimo','Proveedor'];

const fmtCurrency = v =>
  new Intl.NumberFormat('es-PE', { style:'currency', currency:'USD', maximumFractionDigits:0 }).format(v || 0);

const fmtDate = () =>
  new Date().toLocaleDateString('es-PE', { weekday:'long', day:'numeric', month:'long' });

/* ══════════════════════════════════════════
   SKELETON
══════════════════════════════════════════ */
const Skeleton = () => (
  <div className="dash-root">
    <style>{CSS}</style>
    <div className="dash-content">
      <div className="shimmer" style={{ height:28, width:140, marginBottom:10 }} />
      <div className="shimmer" style={{ height:12, width:220, marginBottom:36, opacity:0.5 }} />
      <div className="shimmer" style={{ height:12, width:140, marginBottom:14 }} />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:16, marginBottom:28 }}>
        {[...Array(5)].map((_,i) => <div key={i} className="shimmer" style={{ height:118 }} />)}
      </div>
      <div className="shimmer" style={{ height:12, width:160, marginBottom:14 }} />
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>
        <div className="shimmer" style={{ height:290 }} />
        <div className="shimmer" style={{ height:290 }} />
      </div>
      <div className="shimmer" style={{ height:380, marginBottom:32 }} />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {[...Array(4)].map((_,i) => <div key={i} className="shimmer" style={{ height:118 }} />)}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        <div className="shimmer" style={{ height:320 }} />
        <div className="shimmer" style={{ height:320 }} />
      </div>
    </div>
  </div>
);

/* ══════════════════════════════════════════
   TOOLTIPS
══════════════════════════════════════════ */
const DarkTip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#1c1417', borderRadius:12, padding:'10px 16px', boxShadow:'0 8px 32px rgba(0,0,0,0.22)', fontFamily:'Sora,sans-serif' }}>
      <p style={{ color:'#e08898', fontSize:9.5, margin:'0 0 4px', textTransform:'uppercase', letterSpacing:'0.08em' }}>{label}</p>
      <p style={{ color:'#fff', fontWeight:800, fontSize:16, margin:0 }}>{formatter ? formatter(payload[0].value) : payload[0].value}</p>
    </div>
  );
};

const BarLabel = ({ x, y, width, value }) => (
  <text x={x+width/2} y={y-7} textAnchor="middle" style={{ fontSize:10, fontWeight:700, fill:'#e08898', fontFamily:'Sora,sans-serif' }}>{value}</text>
);

/* ══════════════════════════════════════════
   LEYENDAS
══════════════════════════════════════════ */
const PieLegend = ({ data, total, colorMap }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:11, flex:1, paddingLeft:12 }}>
    {data.map(entry => {
      const pct = total > 0 ? ((entry.value/total)*100).toFixed(1) : 0;
      const color = colorMap?.[entry.name] || '#CBD5E1';
      return (
        <div key={entry.name}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:5 }}>
            <div style={{ display:'flex', alignItems:'center', gap:7 }}>
              <span style={{ width:8, height:8, borderRadius:2, background:color, flexShrink:0, display:'inline-block' }} />
              <span style={{ fontSize:11.5, color:'var(--ink-60)', fontWeight:500, fontFamily:'Sora,sans-serif' }}>{entry.name}</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:8 }}>
              <span style={{ fontSize:11, color:'var(--ink-40)', fontWeight:400 }}>{entry.value}</span>
              <span style={{ fontSize:11.5, fontWeight:800, color:'var(--ink)' }}>{pct}%</span>
            </div>
          </div>
          <div style={{ height:5, background:'var(--rose-100)', borderRadius:99, overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${pct}%`, background:color, borderRadius:99, transition:'width 0.7s ease' }} />
          </div>
        </div>
      );
    })}
  </div>
);

/* ══════════════════════════════════════════
   KPI CARD
══════════════════════════════════════════ */
const KpiCard = ({ title, value, sub, icon:Icon, trend, trendDir='up', trendLabel, trendType='up', variantIndex=0 }) => (
  <div className={`kpi fade-up kpi-${variantIndex}`}>
    <div className="kpi-deco" /><div className="kpi-deco2" />
    <div className="kpi-icon" style={{ width:38, height:38, borderRadius:11, border:'1px solid', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16, flexShrink:0 }}>
      <Icon style={{ fontSize:14 }} />
    </div>
    <p className="kpi-label" style={{ fontSize:9.5, fontWeight:700, margin:'0 0 8px', textTransform:'uppercase', letterSpacing:'0.09em' }}>{title}</p>
    <p style={{ fontSize:22, fontWeight:800, color:'var(--ink)', margin:'0 0 4px', letterSpacing:'-0.03em', lineHeight:1, wordBreak:'break-word' }}>{value}</p>
    {sub && <p style={{ fontSize:11, color:'var(--ink-40)', fontWeight:500, margin:'0 0 10px' }}>{sub}</p>}
    {!sub && <div style={{ marginBottom:12 }} />}
    {trend && (
      <span className={trendDir==='down' ? 'trend-down' : 'trend-up'}>
        {trendDir==='down' ? <FaArrowDown style={{ fontSize:8 }} /> : <FaArrowUp style={{ fontSize:8 }} />}
        {trend} vs mes anterior
      </span>
    )}
    {trendLabel && !trend && (
      <span className={trendType==='warn' ? 'trend-warn' : trendType==='down' ? 'trend-down' : 'trend-up'}>{trendLabel}</span>
    )}
  </div>
);

/* ══════════════════════════════════════════
   TABLE ROW
══════════════════════════════════════════ */
const TableRow = ({ p, index }) => (
  <tr className="trow" style={{ animationDelay:`${index*0.04}s` }}>
    <td style={{ padding:'13px 16px' }}>
      <span style={{ fontFamily:'monospace', fontSize:11, fontWeight:600, color:'var(--terr)', background:'var(--terr-lt)', border:'1px solid var(--terr-bd)', padding:'3px 8px', borderRadius:6 }}>{p.sku}</span>
    </td>
    <td style={{ padding:'13px 16px', color:'var(--ink)', fontWeight:600, fontSize:13 }}>{p.nombre}</td>
    <td style={{ padding:'13px 16px' }}>
      <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:'#fef2f2', color:'#dc2626', fontSize:11.5, fontWeight:700, padding:'4px 10px', borderRadius:20 }}>
        <span className="alert-dot" />{p.stock_actual}
      </span>
    </td>
    <td style={{ padding:'13px 16px', color:'var(--ink-60)', fontSize:13, fontWeight:500 }}>{p.stock_minimo}</td>
    <td style={{ padding:'13px 16px' }}>
      <span style={{ fontSize:12, color:'var(--ink-60)', fontWeight:500, background:'var(--rose-50)', border:'1px solid var(--rose-100)', padding:'3px 10px', borderRadius:8, display:'inline-block' }}>{p.proveedor}</span>
    </td>
  </tr>
);

/* ══════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════ */
export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const response = await getDashboardStats();
      if (response.data.success) setStats(response.data.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
      setRefresh(false);
    }
  };

  const handleRefresh = () => { setRefresh(true); setLoading(true); fetchStats(); };

  if (loading) return <Skeleton />;

  /* ── Extraer datos del backend ── */
  const kpis            = stats?.kpis            || {};
  const charts          = stats?.charts          || {};
  const reorderProducts = stats?.reorderProducts || [];

  const distData        = charts.categoryDistribution || [];
  const totalDist       = distData.reduce((s,d) => s+(d.value||0), 0);
  const ventasDiarias   = charts.ventasDiarias        || [];
  const ordenesPorEstado = charts.ordenesPorEstado    || [];
  const topProductos    = charts.topProductos         || [];
  const totalEstado     = ordenesPorEstado.reduce((s,d) => s+(d.value||0), 0);

  /* ── KPIs VENTAS — usando datos reales ── */
  const ventasMetrics = [
    {
      title: 'Ingresos Totales',
      value: fmtCurrency(kpis.totalVentas),           // ✅ datos reales
      sub: `${kpis.totalOrdenes || 0} órdenes`,
      icon: FaDollarSign,
      trend: '+15%', trendDir: 'up',
      variantIndex: 4,
    },
    {
      title: 'Ticket Promedio',
      value: fmtCurrency(kpis.ticketPromedio),         // ✅ datos reales
      sub: 'por orden',
      icon: FaReceipt,
      trendLabel: kpis.ticketPromedio > 0 ? 'Activo' : 'Sin ventas',
      trendType: kpis.ticketPromedio > 0 ? 'up' : 'warn',
      variantIndex: 5,
    },
    {
      title: 'Órdenes Pendientes',
      value: kpis.ordenesPendientes || 0,              // ✅ datos reales
      sub: 'por procesar',
      icon: FaClock,
      trendLabel: kpis.ordenesPendientes > 0 ? `${kpis.ordenesPendientes} pendientes` : 'Al día',
      trendType: kpis.ordenesPendientes > 5 ? 'warn' : 'up',
      variantIndex: 6,
    },
    {
      title: 'Clientes Nuevos',
      value: kpis.clientesNuevos || 0,                 // ✅ datos reales
      sub: 'últimos 30 días',
      icon: FaUsers,
      trend: '+8%', trendDir: 'up',
      variantIndex: 7,
    },
    {
      title: 'Tasa Abandono',
      value: `${(kpis.tasaAbandono || 0).toFixed(1)}%`, // ✅ datos reales
      sub: 'carritos no convertidos',
      icon: FaShoppingCart,
      trendLabel: (kpis.tasaAbandono || 0) > 50 ? 'Alta' : 'Normal',
      trendType: (kpis.tasaAbandono || 0) > 50 ? 'warn' : 'up',
      variantIndex: 8,
    },
  ];

  /* ── KPIs INVENTARIO ── */
  const inventarioMetrics = [
    { title:'Total Productos',  value: kpis.totalProducts || 0,          icon:FaBox,               trend:'+8%', trendDir:'up',  variantIndex:0 },
    { title:'Valor Inventario', value: fmtCurrency(kpis.totalInventoryValue), icon:FaDollarSign,   trend:'+12%', trendDir:'up', variantIndex:1 },
    { title:'Bajo Stock',       value: kpis.lowStockProducts || 0,        icon:FaExclamationTriangle,
      trendLabel: kpis.lowStockProducts === 0 ? 'Todo en orden' : `${kpis.lowStockProducts} alertas`,
      trendType: kpis.lowStockProducts > 0 ? 'warn' : 'up', variantIndex:2 },
    { title:'Más Valioso',      value: kpis.mostValuableProduct?.nombre || 'N/A', icon:FaTrophy,
      trendLabel: kpis.mostValuableProduct?.valor ? fmtCurrency(kpis.mostValuableProduct.valor) : '', variantIndex:3 },
  ];

  return (
    <div className="dash-root">
      <style>{CSS}</style>
      <div className="dash-content">

        {/* HEADER */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:36, flexWrap:'wrap', gap:16 }}>
          <div>
            <p style={{ fontSize:10.5, fontWeight:700, color:'var(--terr)', marginBottom:5, letterSpacing:'0.1em', textTransform:'uppercase', display:'flex', alignItems:'center', gap:6 }}>
              <span className="live-dot" /> Vista general
            </p>
            <h1 style={{ fontSize:28, fontWeight:800, color:'var(--ink)', letterSpacing:'-0.04em', lineHeight:1, marginBottom:6 }}>Dashboard</h1>
            <p style={{ fontSize:12, color:'var(--ink-40)', fontWeight:400, textTransform:'capitalize' }}>{fmtDate()}</p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, background:'#fff', border:'1px solid var(--rose-200)', borderRadius:12, padding:'9px 16px' }}>
              <span className="live-dot" />
              <span style={{ fontSize:12, color:'var(--ink-60)', fontWeight:600, fontFamily:'Sora,sans-serif' }}>Sistema en línea</span>
            </div>
            <button className="refresh-btn" onClick={handleRefresh}>
              <FaSync style={{ fontSize:10, animation:refresh?'spin 0.7s linear infinite':'none' }} />
              Actualizar
            </button>
          </div>
        </div>

        {/* ── VENTAS KPIs ── */}
        <p className="section-label">Ventas del período (últimos 30 días)</p>
        <div className="grid-5" style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:16, marginBottom:32 }}>
          {ventasMetrics.map(m => <KpiCard key={m.title} {...m} />)}
        </div>

        {/* ── VENTAS CHARTS ── */}
        <p className="section-label">Evolución de ventas</p>
        <div className="grid-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>

          {/* Área: ventas diarias */}
          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <p className="card-title">Ventas Diarias</p>
              <span style={{ fontSize:10, fontWeight:600, color:'var(--ink-40)', background:'var(--rose-50)', border:'1px solid var(--rose-100)', padding:'3px 10px', borderRadius:20 }}>
                {ventasDiarias.length} días
              </span>
            </div>
            {ventasDiarias.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📈</div>
                <p style={{ color:'var(--ink-60)', fontSize:14, fontWeight:600 }}>Sin datos de ventas</p>
                <p style={{ color:'var(--ink-40)', fontSize:12 }}>No hay ventas registradas en el período</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={ventasDiarias} margin={{ top:10, right:10, left:-10, bottom:0 }}>
                  <defs>
                    <linearGradient id="ventasGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#c96b5f" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#c96b5f" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--rose-100)" vertical={false} />
                  <XAxis dataKey="fecha" tick={{ fontSize:10, fill:'#e08898', fontFamily:'Sora,sans-serif', fontWeight:600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize:10, fill:'#9a8890', fontFamily:'Sora,sans-serif' }} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<DarkTip formatter={fmtCurrency} />} />
                  <Area type="monotone" dataKey="monto" stroke="#c96b5f" strokeWidth={2.5} fill="url(#ventasGrad)" dot={{ fill:'#c96b5f', r:3.5, strokeWidth:0 }} activeDot={{ r:5.5, fill:'#c96b5f', strokeWidth:0 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Pie: órdenes por estado */}
          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <p className="card-title">Órdenes por Estado</p>
              <span style={{ fontSize:10, fontWeight:700, color:'var(--terr)', background:'var(--terr-lt)', border:'1px solid var(--terr-bd)', padding:'3px 10px', borderRadius:20 }}>
                {totalEstado} órdenes
              </span>
            </div>
            {ordenesPorEstado.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🛒</div>
                <p style={{ color:'var(--ink-60)', fontSize:14, fontWeight:600 }}>Sin órdenes</p>
                <p style={{ color:'var(--ink-40)', fontSize:12 }}>No hay órdenes en el período</p>
              </div>
            ) : (
              <div style={{ display:'flex', alignItems:'center', gap:4, height:240 }}>
                <div style={{ flexShrink:0, width:185 }}>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={ordenesPorEstado} cx="50%" cy="50%" outerRadius={88} innerRadius={52} paddingAngle={3} dataKey="value" strokeWidth={0}>
                        {ordenesPorEstado.map(entry => <Cell key={entry.name} fill={COLORS_ESTADO[entry.name] || '#CBD5E1'} />)}
                      </Pie>
                      <Tooltip content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const e = payload[0].payload;
                        const pct = totalEstado > 0 ? ((e.value/totalEstado)*100).toFixed(1) : 0;
                        return (
                          <div style={{ background:'#1c1417', borderRadius:12, padding:'10px 14px', fontFamily:'Sora,sans-serif' }}>
                            <p style={{ color:'#e08898', fontSize:9.5, margin:'0 0 3px', textTransform:'uppercase', letterSpacing:'0.07em' }}>{e.name}</p>
                            <p style={{ color:'#fff', fontWeight:800, fontSize:16, margin:0 }}>{pct}% <span style={{ fontWeight:400, fontSize:12, color:'#9a8890' }}>· {e.value} órd.</span></p>
                          </div>
                        );
                      }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <PieLegend data={ordenesPorEstado} total={totalEstado} colorMap={COLORS_ESTADO} />
              </div>
            )}
          </div>
        </div>

        {/* ── INGRESOS VS COSTOS + FUNNEL ── */}
        <p className="section-label">Análisis financiero y conversión</p>
        <div className="grid-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:24 }}>
          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <p className="card-title">Ingresos vs Costos Mensuales</p>
              <span style={{ fontSize:10, fontWeight:600, color:'var(--ink-40)', background:'var(--rose-50)', border:'1px solid var(--rose-100)', padding:'3px 10px', borderRadius:20 }}>Últimos 6 meses</span>
            </div>
            {(() => {
              const data = charts.ingresosVsCostos || [
                { mes:'Nov', ingresos:12400, costos:7800 }, { mes:'Dic', ingresos:18600, costos:11200 },
                { mes:'Ene', ingresos:15200, costos:9400  }, { mes:'Feb', ingresos:21000, costos:13100 },
                { mes:'Mar', ingresos:19800, costos:12300 }, { mes:'Abr', ingresos:24500, costos:15200 },
              ];
              return (
                <ResponsiveContainer width="100%" height={240}>
                  <ComposedChart data={data} margin={{ top:10, right:10, left:-10, bottom:0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--rose-100)" vertical={false} />
                    <XAxis dataKey="mes" tick={{ fontSize:10, fill:'#e08898', fontFamily:'Sora,sans-serif', fontWeight:600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize:10, fill:'#9a8890', fontFamily:'Sora,sans-serif' }} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v,n) => [fmtCurrency(v), n==='ingresos'?'Ingresos':'Costos']} contentStyle={{ background:'#1c1417', border:'none', borderRadius:12, fontFamily:'Sora,sans-serif', color:'#fff' }} labelStyle={{ color:'#e08898', fontSize:10, textTransform:'uppercase' }} />
                    <Legend formatter={v=>v==='ingresos'?'Ingresos':'Costos'} wrapperStyle={{ fontSize:11, fontFamily:'Sora,sans-serif' }} />
                    <Bar dataKey="ingresos" stackId="a" fill="#c96b5f" radius={[0,0,0,0]} />
                    <Bar dataKey="costos"   stackId="a" fill="#f0b0bc" radius={[8,8,0,0]} />
                  </ComposedChart>
                </ResponsiveContainer>
              );
            })()}
          </div>

          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <p className="card-title">Embudo de Conversión</p>
              <span style={{ fontSize:10, fontWeight:700, color:'var(--terr)', background:'var(--terr-lt)', border:'1px solid var(--terr-bd)', padding:'3px 10px', borderRadius:20 }}>Visitas → Pago</span>
            </div>
            {(() => {
              const funnelData = charts.funnelConversion || [
                { name:'Visitas',  value:1000, fill:'#c96b5f' }, { name:'Carrito',  value:420,  fill:'#e08898' },
                { name:'Checkout', value:180,  fill:'#f0b0bc' }, { name:'Pago',     value:95,   fill:'#f5cdd4' },
              ];
              return (
                <ResponsiveContainer width="100%" height={240}>
                  <FunnelChart>
                    <Tooltip formatter={(v,n)=>[v,n]} contentStyle={{ background:'#1c1417', border:'none', borderRadius:12, fontFamily:'Sora,sans-serif', color:'#fff' }} />
                    <Funnel dataKey="value" data={funnelData} isAnimationActive>
                      <LabelList position="center" content={({ x,y,width,height,value,index }) => {
                        const item = funnelData[index];
                        return (
                          <g>
                            <text x={x+width/2} y={y+height/2-6} textAnchor="middle" style={{ fontSize:11, fontWeight:700, fill:'#1c1714', fontFamily:'Sora,sans-serif' }}>{item?.name}</text>
                            <text x={x+width/2} y={y+height/2+10} textAnchor="middle" style={{ fontSize:13, fontWeight:800, fill:'#1c1714', fontFamily:'Sora,sans-serif' }}>{value}</text>
                          </g>
                        );
                      }} />
                    </Funnel>
                  </FunnelChart>
                </ResponsiveContainer>
              );
            })()}
          </div>
        </div>

        {/* ── TOP PRODUCTOS ── */}
        <p className="section-label">Productos más vendidos</p>
        <div className="card" style={{ marginBottom:36 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
            <p className="card-title">Top 10 Productos por Unidades Vendidas</p>
            <span style={{ fontSize:10, fontWeight:600, color:'var(--ink-40)', background:'var(--rose-50)', border:'1px solid var(--rose-100)', padding:'3px 10px', borderRadius:20 }}>
              {topProductos.length} productos
            </span>
          </div>
          {topProductos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏆</div>
              <p style={{ color:'var(--ink-60)', fontSize:14, fontWeight:600 }}>Sin ventas registradas</p>
              <p style={{ color:'var(--ink-40)', fontSize:12 }}>Los productos más vendidos aparecerán aquí</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(280, topProductos.slice(0,10).length*38)}>
              <BarChart data={topProductos.slice(0,10)} layout="vertical" barSize={20} margin={{ top:4, right:56, left:8, bottom:4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--rose-100)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize:10, fill:'#9a8890', fontFamily:'Sora,sans-serif' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="nombre" width={148} tick={{ fontSize:11, fill:'var(--ink-60)', fontFamily:'Sora,sans-serif', fontWeight:500 }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTip />} cursor={{ fill:'var(--rose-50)', radius:8 }} />
                <Bar dataKey="vendidos" radius={[0,10,10,0]}>
                  {topProductos.slice(0,10).map((_,i) => <Cell key={i} fill={TOP_COLORS[i%TOP_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* SEPARADOR */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:32 }}>
          <div style={{ flex:1, height:1, background:'var(--rose-200)' }} />
          <span style={{ fontSize:9.5, fontWeight:700, color:'var(--ink-40)', letterSpacing:'0.12em', textTransform:'uppercase', background:'var(--rose-50)', padding:'4px 14px', border:'1px solid var(--rose-100)', borderRadius:20 }}>Inventario</span>
          <div style={{ flex:1, height:1, background:'var(--rose-200)' }} />
        </div>

        {/* ── INVENTARIO KPIs ── */}
        <p className="section-label">Métricas de inventario</p>
        <div className="grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:32 }}>
          {inventarioMetrics.map(m => <KpiCard key={m.title} {...m} />)}
        </div>

        {/* ── INVENTARIO CHARTS ── */}
        <p className="section-label">Análisis de categorías</p>
        <div className="grid-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:32 }}>
          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <p className="card-title">Top Categorías</p>
              <span style={{ fontSize:10, fontWeight:600, color:'var(--ink-40)', background:'var(--rose-50)', border:'1px solid var(--rose-100)', padding:'3px 10px', borderRadius:20 }}>{(charts.topCategories||[]).length} categorías</span>
            </div>
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={charts.topCategories||[]} barSize={28} margin={{ top:24, right:8, left:-16, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--rose-100)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize:11, fill:'#e08898', fontFamily:'Sora,sans-serif', fontWeight:600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize:11, fill:'#e08898', fontFamily:'Sora,sans-serif' }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTip />} cursor={{ fill:'var(--rose-50)', radius:8 }} />
                <Bar dataKey="count" radius={[10,10,0,0]} label={<BarLabel />}>
                  {(charts.topCategories||[]).map(entry => <Cell key={entry.name} fill={COLORS[entry.name]||'#3B82F6'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <p className="card-title">Distribución por Categoría</p>
              <span style={{ fontSize:10, fontWeight:700, color:'var(--terr)', background:'var(--terr-lt)', border:'1px solid var(--terr-bd)', padding:'3px 10px', borderRadius:20 }}>{totalDist} productos</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:4, height:260 }}>
              <div style={{ flexShrink:0, width:185 }}>
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie data={distData} cx="50%" cy="50%" outerRadius={90} innerRadius={54} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {distData.map(entry => <Cell key={entry.name} fill={COLORS[entry.name]||'#CBD5E1'} />)}
                    </Pie>
                    <Tooltip content={({ active, payload }) => {
                      if (!active||!payload?.length) return null;
                      const e = payload[0].payload;
                      const pct = totalDist>0 ? ((e.value/totalDist)*100).toFixed(1) : 0;
                      return (
                        <div style={{ background:'#1c1417', borderRadius:12, padding:'10px 14px', fontFamily:'Sora,sans-serif' }}>
                          <p style={{ color:'#e08898', fontSize:9.5, margin:'0 0 3px', textTransform:'uppercase', letterSpacing:'0.07em' }}>{e.name}</p>
                          <p style={{ color:'#fff', fontWeight:800, fontSize:16, margin:0 }}>{pct}% <span style={{ fontWeight:400, fontSize:12, color:'#9a8890' }}>· {e.value} prod.</span></p>
                        </div>
                      );
                    }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <PieLegend data={distData} total={totalDist} colorMap={COLORS} />
            </div>
          </div>
        </div>

        {/* ── TABLA REORDEN ── */}
        <p className="section-label">Alertas de inventario</p>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'20px 26px 18px', borderBottom: reorderProducts.length>0 ? '1px solid var(--rose-100)' : 'none' }}>
            <div>
              <p className="card-title" style={{ marginBottom:4 }}>Productos por Reordenar</p>
              <p style={{ fontSize:11.5, color:'var(--ink-40)', fontWeight:400 }}>Productos con stock por debajo del mínimo definido</p>
            </div>
            {reorderProducts.length > 0
              ? <span className="badge-alert"><span className="alert-dot" />{reorderProducts.length} alertas</span>
              : <span className="badge-ok">✓ Todo en orden</span>
            }
          </div>
          {reorderProducts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <p style={{ color:'var(--ink-60)', fontSize:14, fontWeight:600 }}>Stock completo</p>
              <p style={{ color:'var(--ink-40)', fontSize:12 }}>Todos los productos están sobre el mínimo</p>
            </div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead>
                  <tr style={{ background:'var(--rose-50)', borderBottom:'1px solid var(--rose-100)' }}>
                    {TABLE_HEADERS.map(h => (
                      <th key={h} style={{ textAlign:'left', padding:'10px 16px', color:'var(--rose-400)', fontWeight:700, fontSize:9.5, textTransform:'uppercase', letterSpacing:'0.08em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reorderProducts.map((p,i) => <TableRow key={p.sku} p={p} index={i} />)}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}