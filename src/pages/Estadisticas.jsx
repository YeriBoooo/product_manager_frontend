import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, ScatterChart,
  Scatter, ZAxis, ReferenceLine,
} from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';

/* ─────────────────────────── ESTILOS ─────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');
.est-root { background:#faf9f7; font-family:'Sora',sans-serif; padding:32px 36px 48px 48px; margin-left: 240px; }
  .est-eyebrow { font-size:10.5px; font-weight:700; color:#c96b5f; letter-spacing:0.1em; text-transform:uppercase; margin:0 0 4px; }
  .est-title { font-size:26px; font-weight:800; color:#1c1714; letter-spacing:-0.04em; margin:0 0 6px; }
  .est-sub { font-size:12px; color:#9a9090; margin:0 0 28px; }

  .est-tabs { display:flex; gap:4px; background:#f4f1ec; border-radius:12px; padding:4px; margin-bottom:28px; flex-wrap:wrap; }
  .est-tab { padding:8px 16px; border:none; background:transparent; border-radius:9px; font-size:12px; font-weight:600; font-family:'Sora',sans-serif; color:#9a9090; cursor:pointer; transition:all 0.15s; white-space:nowrap; }
  .est-tab.active { background:#fff; color:#1c1714; box-shadow:0 1px 4px rgba(28,23,20,0.08); }

  .est-card { background:#fff; border:1px solid #f4f1ec; border-radius:16px; padding:24px; margin-bottom:20px; }
  .est-card-title { font-size:14px; font-weight:700; color:#1c1714; margin:0 0 4px; }
  .est-card-sub { font-size:11px; color:#9a9090; margin:0 0 20px; }

  .est-kpis { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:20px; }
  .est-kpi { background:#fff; border:1px solid #f4f1ec; border-radius:12px; padding:14px 20px; flex:1; min-width:150px; }
  .est-kpi-val { font-size:22px; font-weight:800; color:#1c1714; }
  .est-kpi-label { font-size:10px; color:#9a9090; text-transform:uppercase; letter-spacing:0.06em; margin-top:2px; }

  .est-table-wrap { overflow-x:auto; }
  .est-table { width:100%; border-collapse:collapse; font-family:'Sora',sans-serif; font-size:12.5px; }
  .est-table thead tr { background:#faf9f7; border-bottom:1px solid #f4f1ec; }
  .est-table thead th { text-align:left; padding:10px 16px; font-size:9.5px; font-weight:700; color:#b8a898; text-transform:uppercase; letter-spacing:0.08em; }
  .est-table tbody tr { border-bottom:1px solid #faf9f7; transition:background 0.12s; }
  .est-table tbody tr:hover { background:#fdf9f8; }
  .est-table tbody td { padding:11px 16px; color:#6b5f58; }

  .badge { display:inline-block; padding:3px 10px; border-radius:20px; font-size:10px; font-weight:700; text-transform:uppercase; }
  .badge-A { background:#dcfce7; color:#166534; border:1px solid #bbf7d0; }
  .badge-B { background:#dbeafe; color:#1e40af; border:1px solid #bfdbfe; }
  .badge-C { background:#f4f1ec; color:#9a9090; border:1px solid #e8e2d8; }
  .badge-VIP { background:#fef9c3; color:#854d0e; border:1px solid #fde68a; }
  .badge-Leal { background:#dbeafe; color:#1e40af; border:1px solid #bfdbfe; }
  .badge-Potencial { background:#dcfce7; color:#166534; border:1px solid #bbf7d0; }
  .badge-riesgo { background:#fee2e2; color:#991b1b; border:1px solid #fecaca; }

  .est-spinner { display:flex; justify-content:center; align-items:center; height:200px; }
  .spinner { width:40px; height:40px; border:3px solid #f4f1ec; border-top-color:#c96b5f; border-radius:50%; animation:spin 0.8s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }

  /* Heatmap */
  .heatmap-grid { display:grid; gap:3px; }
  .heatmap-cell { border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; color:#fff; cursor:default; transition:transform 0.1s; }
  .heatmap-cell:hover { transform:scale(1.15); }
  .heatmap-label { font-size:10px; color:#9a9090; font-weight:600; display:flex; align-items:center; justify-content:center; }

  /* Box-plot simulado */
  .boxplot-wrap { display:flex; flex-direction:column; gap:16px; padding-top:8px; }
  .boxplot-row { display:flex; align-items:center; gap:12px; }
  .boxplot-seg { font-size:11px; font-weight:700; color:#6b5f58; width:90px; flex-shrink:0; }
  .boxplot-track { position:relative; flex:1; height:28px; }
  .boxplot-line { position:absolute; top:50%; left:0; right:0; height:2px; background:#e8e2d8; transform:translateY(-50%); }
  .boxplot-box { position:absolute; top:4px; height:20px; border-radius:5px; }
  .boxplot-median { position:absolute; top:2px; width:3px; height:24px; background:#1c1714; border-radius:2px; }
  .boxplot-whisker-l { position:absolute; top:50%; width:2px; height:14px; background:#b8a898; transform:translateY(-50%); border-radius:1px; }
  .boxplot-whisker-r { position:absolute; top:50%; width:2px; height:14px; background:#b8a898; transform:translateY(-50%); border-radius:1px; }
  .boxplot-val { font-size:10px; color:#9a9090; width:70px; flex-shrink:0; text-align:right; }

  /* Cohorte */
  .cohort-wrap { overflow-x:auto; }
  .cohort-table { border-collapse:collapse; font-size:11px; font-family:'Sora',sans-serif; }
  .cohort-table th { padding:8px 14px; font-size:9px; font-weight:700; color:#b8a898; text-transform:uppercase; letter-spacing:0.06em; text-align:center; border-bottom:1px solid #f4f1ec; }
  .cohort-table td { padding:7px 12px; text-align:center; border:1px solid #f9f6f3; font-weight:600; border-radius:0; }
  .cohort-label { text-align:left !important; font-weight:700; color:#6b5f58; white-space:nowrap; }
`;

const COLORS = ['#c96b5f', '#6366f1', '#22c55e', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];
const fmtCurrency = v => `S/ ${parseFloat(v || 0).toFixed(2)}`;
const fmtPct = v => `${parseFloat(v || 0).toFixed(1)}%`;

/* ── Paleta heatmap por intensidad 0-100 ── */
function heatColor(pct) {
  if (pct >= 80) return '#c96b5f';
  if (pct >= 60) return '#e88c60';
  if (pct >= 40) return '#f59e0b';
  if (pct >= 20) return '#86efac';
  return '#d1fae5';
}

/* ── Paleta cohorte por retención ── */
function cohortColor(pct) {
  if (pct === null || pct === undefined) return '#f4f1ec';
  if (pct >= 60) return '#16a34a';
  if (pct >= 40) return '#22c55e';
  if (pct >= 20) return '#86efac';
  if (pct >= 5)  return '#bbf7d0';
  return '#f4f1ec';
}

/* ─────────────────────────── COMPONENTE ─────────────────────────── */
export default function Estadisticas() {
  const [tab, setTab]         = useState('abc');
  const [loading, setLoading] = useState(true);
  const [data, setData]       = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get('/stats');
        setData(res.data.data);
      } catch {
        toast.error('Error al cargar estadísticas');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const TABS = [
    { id: 'abc',        label: '📦 ABC' },
    { id: 'rfm',        label: '👥 RFM' },
    { id: 'tendencia',  label: '📈 Tendencia' },
    { id: 'abandono',   label: '🛒 Abandono' },
    { id: 'heatmap',    label: '🕐 Hora/Día' },
    { id: 'cohort',     label: '🔄 Cohorte' },
    { id: 'descuento',  label: '🏷️ Descuento' },
    { id: 'ticket',     label: '💰 Ticket' },
  ];

  /* ── datos de fallback para que no explote si falta algún campo ── */
  const safe = (fn) => { try { return fn(); } catch { return null; } };

  return (
    <>
      <style>{CSS}</style>
      <div className="est-root">
        <p className="est-eyebrow">✦ Análisis</p>
        <h1 className="est-title">Estadísticas Descriptivas</h1>
        <p className="est-sub">8 análisis — ABC · RFM · Tendencia · Abandono · Hora/Día · Cohorte · Descuento · Ticket</p>

        <div className="est-tabs">
          {TABS.map(t => (
            <button key={t.id}
              className={`est-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="est-spinner"><div className="spinner" /></div>
        ) : !data ? (
          <p style={{ color: '#9a9090' }}>No hay datos disponibles.</p>
        ) : (
          <>
            {/* ══════════════════ 1. ABC ══════════════════ */}
            {tab === 'abc' && (
              <>
                <div className="est-kpis">
                  {['A','B','C'].map(c => (
                    <div key={c} className="est-kpi">
                      <p className="est-kpi-val">{data.abc?.resumen?.[c] ?? '–'}</p>
                      <p className="est-kpi-label">
                        Clase {c} — {c==='A'?'Top ventas':c==='B'?'Medios':'Bajo movimiento'}
                      </p>
                    </div>
                  ))}
                  <div className="est-kpi">
                    <p className="est-kpi-val">{fmtCurrency(data.abc?.totalRevenue)}</p>
                    <p className="est-kpi-label">Revenue total</p>
                  </div>
                </div>

                <div className="est-card">
                  <p className="est-card-title">Distribución por clase</p>
                  <p className="est-card-sub">Productos clasificados por contribución al revenue</p>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={[
                          { name:'Clase A', value: data.abc?.resumen?.A ?? 0 },
                          { name:'Clase B', value: data.abc?.resumen?.B ?? 0 },
                          { name:'Clase C', value: data.abc?.resumen?.C ?? 0 },
                        ]}
                        cx="50%" cy="50%" outerRadius={80} dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}>
                        {['#22c55e','#6366f1','#9a9090'].map((c,i) => <Cell key={i} fill={c} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="est-card">
                  <p className="est-card-title">Detalle de productos</p>
                  <div className="est-table-wrap">
                    <table className="est-table">
                      <thead><tr>
                        <th>Producto</th><th>SKU</th><th>Categoría</th>
                        <th>Unidades</th><th>Revenue</th><th>% Acum.</th><th>Clase</th>
                      </tr></thead>
                      <tbody>
                        {(data.abc?.productos ?? []).map(p => (
                          <tr key={p.product_id}>
                            <td style={{fontWeight:600,color:'#1c1714'}}>{p.nombre}</td>
                            <td style={{color:'#9a9090',fontSize:11}}>{p.sku}</td>
                            <td>{p.categoria}</td>
                            <td style={{fontWeight:700}}>{p.unidades}</td>
                            <td style={{color:'#c96b5f',fontWeight:700}}>{fmtCurrency(p.revenue)}</td>
                            <td>{fmtPct(p.pct_acumulado)}</td>
                            <td><span className={`badge badge-${p.clase}`}>{p.clase}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ══════════════════ 2. RFM ══════════════════ */}
            {tab === 'rfm' && (
              <>
                <div className="est-kpis">
                  {['VIP','Leal','Potencial','En riesgo'].map(s => (
                    <div key={s} className="est-kpi">
                      <p className="est-kpi-val">
                        {(data.rfm ?? []).filter(c => c.segmento === s).length}
                      </p>
                      <p className="est-kpi-label">{s}</p>
                    </div>
                  ))}
                </div>

                {/* Gráfico de barras por segmento */}
                <div className="est-card">
                  <p className="est-card-title">Clientes por segmento</p>
                  <p className="est-card-sub">Distribución visual del análisis RFM</p>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={['VIP','Leal','Potencial','En riesgo'].map(s => ({
                      segmento: s,
                      clientes: (data.rfm ?? []).filter(c => c.segmento === s).length,
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                      <XAxis dataKey="segmento" tick={{fontSize:11}} />
                      <YAxis tick={{fontSize:10}} />
                      <Tooltip />
                      <Bar dataKey="clientes" name="Clientes" radius={[6,6,0,0]}>
                        {['VIP','Leal','Potencial','En riesgo'].map((s,i) => (
                          <Cell key={s} fill={COLORS[i]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="est-card">
                  <p className="est-card-title">Detalle RFM por cliente</p>
                  <p className="est-card-sub">Recencia · Frecuencia · Monto</p>
                  <div className="est-table-wrap">
                    <table className="est-table">
                      <thead><tr>
                        <th>Cliente</th><th>Recencia (días)</th>
                        <th>Frecuencia</th><th>Monto total</th>
                        <th>Score R</th><th>Score F</th><th>Score M</th>
                        <th>Total</th><th>Segmento</th>
                      </tr></thead>
                      <tbody>
                        {(data.rfm ?? []).map(c => (
                          <tr key={c.user_id}>
                            <td>
                              <p style={{fontWeight:600,color:'#1c1714',margin:0}}>{c.nombre}</p>
                              <p style={{fontSize:10,color:'#9a9090',margin:0}}>{c.email}</p>
                            </td>
                            <td>{c.recencia}</td>
                            <td>{c.frecuencia}</td>
                            <td style={{color:'#c96b5f',fontWeight:700}}>{fmtCurrency(c.monto)}</td>
                            <td>{c.score_r}</td>
                            <td>{c.score_f}</td>
                            <td>{c.score_m}</td>
                            <td style={{fontWeight:800,color:'#1c1714'}}>{c.score_total}</td>
                            <td>
                              <span className={`badge badge-${c.segmento==='En riesgo'?'riesgo':c.segmento}`}>
                                {c.segmento}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ══════════════════ 3. TENDENCIA ══════════════════ */}
            {tab === 'tendencia' && (
              <>
                <div className="est-card">
                  <p className="est-card-title">Tendencia de ventas + Pronóstico 7 días</p>
                  <p className="est-card-sub">Últimos 90 días con promedio móvil de 3 meses</p>
                  <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={[
                      ...(data.tendencia?.ventas ?? []).map(d => ({ ...d, tipo:'real' })),
                      ...(data.tendencia?.pronostico ?? []).map(d => ({ ...d, tipo:'forecast' })),
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                      <XAxis dataKey="dia" tick={{fontSize:10}} />
                      <YAxis tick={{fontSize:10}} />
                      <Tooltip formatter={v => fmtCurrency(v)} />
                      <Legend />
                      <Line type="monotone" dataKey="monto" name="Ventas reales"
                        stroke="#c96b5f" strokeWidth={2} dot={false} connectNulls={false} />
                      <Line type="monotone" dataKey="pronostico" name="Pronóstico"
                        stroke="#6366f1" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>

                  {(data.tendencia?.pronostico ?? []).length > 0 && (
                    <>
                      <p style={{fontSize:12,fontWeight:700,color:'#1c1714',margin:'20px 0 8px'}}>
                        Pronóstico próximos 7 días
                      </p>
                      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                        {data.tendencia.pronostico.map(p => (
                          <div key={p.dia} style={{
                            background:'#f9eeec',border:'1px solid #f0d0cb',
                            borderRadius:10,padding:'8px 14px',textAlign:'center',
                          }}>
                            <p style={{margin:0,fontSize:10,color:'#9a9090'}}>{p.dia}</p>
                            <p style={{margin:0,fontSize:14,fontWeight:800,color:'#c96b5f'}}>
                              {fmtCurrency(p.pronostico ?? p.monto)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {/* ══════════════════ 4. ABANDONO ══════════════════ */}
            {tab === 'abandono' && (
              <>
                <div className="est-kpis">
                  <div className="est-kpi">
                    <p className="est-kpi-val">{data.abandono?.totalCarritos ?? '–'}</p>
                    <p className="est-kpi-label">Carritos creados</p>
                  </div>
                  <div className="est-kpi">
                    <p className="est-kpi-val">{data.abandono?.carritosFinalizados ?? '–'}</p>
                    <p className="est-kpi-label">Finalizados</p>
                  </div>
                  <div className="est-kpi">
                    <p className="est-kpi-val" style={{color:'#dc2626'}}>
                      {fmtPct(data.abandono?.tasaAbandono)}
                    </p>
                    <p className="est-kpi-label">Tasa de abandono</p>
                  </div>
                  <div className="est-kpi">
                    <p className="est-kpi-val" style={{color:'#16a34a'}}>
                      {fmtPct(data.abandono?.tasaConversion)}
                    </p>
                    <p className="est-kpi-label">Tasa de conversión</p>
                  </div>
                </div>

                <div className="est-card">
                  <p className="est-card-title">Abandono vs Finalizados por día</p>
                  <p className="est-card-sub">Últimos 30 días</p>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={data.abandono?.tendenciaAbandono ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                      <XAxis dataKey="dia" tick={{fontSize:10}} />
                      <YAxis tick={{fontSize:10}} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="finalizados" name="Finalizados" fill="#22c55e" radius={[4,4,0,0]} />
                      <Bar dataKey="abandonados" name="Abandonados" fill="#c96b5f" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            {/* ══════════════════ 5. HEATMAP HORA/DÍA ══════════════════ */}
            {tab === 'heatmap' && (() => {
              const dias = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
              const horas = Array.from({length:24},(_,i)=>i);
              // data.heatmap: array de { dia:0-6, hora:0-23, ventas:N, monto:X }
              const matrix = data.heatmap ?? [];
              const maxMonto = Math.max(...matrix.map(c => c.monto ?? 0), 1);

              const getCell = (dia, hora) =>
                matrix.find(c => c.dia === dia && c.hora === hora);

              return (
                <>
                  <div className="est-kpis">
                    {(() => {
                      const flat = matrix;
                      const best = flat.reduce((a,b) => (b.monto>a.monto?b:a), flat[0] ?? {});
                      const totalVentas = flat.reduce((s,c) => s + (c.ventas ?? 0), 0);
                      const totalMonto  = flat.reduce((s,c) => s + (c.monto  ?? 0), 0);
                      return (
                        <>
                          <div className="est-kpi">
                            <p className="est-kpi-val">{totalVentas}</p>
                            <p className="est-kpi-label">Total órdenes (90 días)</p>
                          </div>
                          <div className="est-kpi">
                            <p className="est-kpi-val">{fmtCurrency(totalMonto)}</p>
                            <p className="est-kpi-label">Revenue total</p>
                          </div>
                          <div className="est-kpi">
                            <p className="est-kpi-val">{best.dia !== undefined ? `${dias[best.dia]} ${best.hora}h` : '–'}</p>
                            <p className="est-kpi-label">Peak de ventas</p>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <div className="est-card">
                    <p className="est-card-title">Distribución de ventas por hora y día</p>
                    <p className="est-card-sub">
                      Intensidad de monto vendido — rojo = alta actividad, verde = baja actividad
                    </p>

                    {/* Heatmap manual */}
                    <div style={{overflowX:'auto'}}>
                      <div style={{
                        display:'grid',
                        gridTemplateColumns:`60px repeat(${horas.length}, 32px)`,
                        gap:3, minWidth: 60 + 24*35,
                      }}>
                        {/* Header horas */}
                        <div />
                        {horas.map(h => (
                          <div key={h} style={{
                            textAlign:'center', fontSize:9, color:'#9a9090',
                            fontWeight:700, paddingBottom:4,
                          }}>{h}h</div>
                        ))}

                        {/* Filas por día */}
                        {dias.map((d, di) => (
                          <React.Fragment key={d}>
                            <div style={{
                              fontSize:11, fontWeight:700, color:'#6b5f58',
                              display:'flex', alignItems:'center',
                            }}>{d}</div>
                            {horas.map(h => {
                              const cell = getCell(di, h);
                              const pct = cell ? (cell.monto / maxMonto) * 100 : 0;
                              return (
                                <div key={h}
                                  title={cell ? `${d} ${h}h — ${cell.ventas} ventas · ${fmtCurrency(cell.monto)}` : 'Sin datos'}
                                  style={{
                                    width:32, height:28, borderRadius:5,
                                    background: pct > 0 ? heatColor(pct) : '#f4f1ec',
                                    opacity: pct > 0 ? 0.4 + pct/100*0.6 : 0.3,
                                    cursor:'default', transition:'transform 0.1s',
                                  }}
                                  onMouseEnter={e => e.currentTarget.style.transform='scale(1.2)'}
                                  onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
                                />
                              );
                            })}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Leyenda */}
                    <div style={{display:'flex',alignItems:'center',gap:8,marginTop:16,flexWrap:'wrap'}}>
                      <span style={{fontSize:10,color:'#9a9090'}}>Baja actividad</span>
                      {['#d1fae5','#86efac','#f59e0b','#e88c60','#c96b5f'].map((c,i) => (
                        <div key={i} style={{width:24,height:14,background:c,borderRadius:3}} />
                      ))}
                      <span style={{fontSize:10,color:'#9a9090'}}>Alta actividad</span>
                    </div>
                  </div>

                  {/* Top horas */}
                  <div className="est-card">
                    <p className="est-card-title">Top 5 horas de mayor venta</p>
                    <p className="est-card-sub">Promedio acumulado de todos los días</p>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={
                        horas.map(h => ({
                          hora: `${h}h`,
                          monto: matrix.filter(c=>c.hora===h).reduce((s,c)=>s+(c.monto??0),0),
                        })).sort((a,b)=>b.monto-a.monto).slice(0,5)
                      }>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                        <XAxis dataKey="hora" tick={{fontSize:11}} />
                        <YAxis tick={{fontSize:10}} />
                        <Tooltip formatter={v=>fmtCurrency(v)} />
                        <Bar dataKey="monto" name="Revenue" fill="#c96b5f" radius={[6,6,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              );
            })()}

            {/* ══════════════════ 6. COHORTE ══════════════════ */}
            {tab === 'cohort' && (() => {
              // data.cohorte: [{ cohorte:'2024-01', mes_0:100, mes_1:60, mes_2:45, ... }]
              const cohortes = data.cohorte ?? [];
              const maxMeses = cohortes.reduce((max, c) => {
                const keys = Object.keys(c).filter(k => k.startsWith('mes_'));
                return Math.max(max, keys.length);
              }, 0);
              const meses = Array.from({length:maxMeses},(_,i)=>i);

              return (
                <>
                  <div className="est-kpis">
                    <div className="est-kpi">
                      <p className="est-kpi-val">{cohortes.length}</p>
                      <p className="est-kpi-label">Cohortes analizadas</p>
                    </div>
                    <div className="est-kpi">
                      <p className="est-kpi-val">
                        {cohortes[0]?.mes_0 ?? '–'}
                      </p>
                      <p className="est-kpi-label">Clientes cohorte más antigua</p>
                    </div>
                    <div className="est-kpi">
                      <p className="est-kpi-val" style={{color:'#16a34a'}}>
                        {(() => {
                          const vals = cohortes.flatMap(c =>
                            meses.slice(1).map(m => {
                              const v = c[`mes_${m}`];
                              return (v != null && c.mes_0 > 0) ? (v/c.mes_0*100) : null;
                            }).filter(v=>v!==null)
                          );
                          return vals.length ? fmtPct(vals.reduce((a,b)=>a+b,0)/vals.length) : '–';
                        })()}
                      </p>
                      <p className="est-kpi-label">Retención promedio</p>
                    </div>
                  </div>

                  <div className="est-card">
                    <p className="est-card-title">Retención por cohorte de clientes</p>
                    <p className="est-card-sub">
                      % de clientes activos respecto al mes 0 — verde = alta retención
                    </p>
                    <div className="cohort-wrap">
                      <table className="cohort-table">
                        <thead>
                          <tr>
                            <th style={{textAlign:'left'}}>Cohorte</th>
                            <th>Clientes</th>
                            {meses.map(m => (
                              <th key={m}>Mes {m}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {cohortes.map(c => (
                            <tr key={c.cohorte}>
                              <td className="cohort-label">{c.cohorte}</td>
                              <td style={{fontWeight:800,color:'#1c1714'}}>{c.mes_0}</td>
                              {meses.map(m => {
                                const val = c[`mes_${m}`];
                                const pct = (val != null && c.mes_0 > 0)
                                  ? Math.round(val / c.mes_0 * 100) : null;
                                return (
                                  <td key={m} style={{
                                    background: m === 0 ? '#1c1714' : cohortColor(pct),
                                    color: m === 0 ? '#fff' : (pct >= 20 ? '#fff' : '#6b5f58'),
                                    fontWeight: 700,
                                  }}>
                                    {m === 0 ? '100%' : (pct != null ? `${pct}%` : '–')}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Curva de retención promedio */}
                  <div className="est-card">
                    <p className="est-card-title">Curva de retención promedio</p>
                    <p className="est-card-sub">Promedio de todas las cohortes por mes</p>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={meses.map(m => {
                        const vals = cohortes.map(c => {
                          const v = c[`mes_${m}`];
                          return (v != null && c.mes_0 > 0) ? (v/c.mes_0*100) : null;
                        }).filter(v=>v!==null);
                        return {
                          mes: `Mes ${m}`,
                          retencion: vals.length
                            ? parseFloat((vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1))
                            : null,
                        };
                      })}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                        <XAxis dataKey="mes" tick={{fontSize:10}} />
                        <YAxis domain={[0,100]} tick={{fontSize:10}} unit="%" />
                        <Tooltip formatter={v=>`${v}%`} />
                        <Line type="monotone" dataKey="retencion" name="Retención"
                          stroke="#22c55e" strokeWidth={2.5} dot={{r:4,fill:'#22c55e'}} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              );
            })()}

            {/* ══════════════════ 7. CORRELACIÓN DESCUENTO ══════════════════ */}
            {tab === 'descuento' && (() => {
              // data.correlacionDescuento: [{ rango:'0%', ordenes:N, volumen:X, ticket_prom:X }]
              const desc = data.correlacionDescuento ?? [];
              return (
                <>
                  <div className="est-kpis">
                    <div className="est-kpi">
                      <p className="est-kpi-val">{desc.length}</p>
                      <p className="est-kpi-label">Rangos de descuento</p>
                    </div>
                    <div className="est-kpi">
                      <p className="est-kpi-val">
                        {desc.reduce((s,d)=>s+(d.ordenes??0),0)}
                      </p>
                      <p className="est-kpi-label">Órdenes analizadas</p>
                    </div>
                    <div className="est-kpi">
                      <p className="est-kpi-val" style={{color:'#c96b5f'}}>
                        {fmtCurrency(
                          desc.reduce((s,d)=>s+(d.volumen??0),0)
                        )}
                      </p>
                      <p className="est-kpi-label">Revenue con descuentos</p>
                    </div>
                  </div>

                  <div className="est-card">
                    <p className="est-card-title">Volumen de ventas por rango de descuento</p>
                    <p className="est-card-sub">
                      ¿Los descuentos generan más volumen? Correlación descuento aplicado → revenue
                    </p>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={desc}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                        <XAxis dataKey="rango" tick={{fontSize:11}} />
                        <YAxis yAxisId="left" tick={{fontSize:10}} />
                        <YAxis yAxisId="right" orientation="right" tick={{fontSize:10}} />
                        <Tooltip formatter={(v,name)=>
                          name==='Revenue' ? fmtCurrency(v) : v
                        } />
                        <Legend />
                        <Bar yAxisId="left" dataKey="ordenes" name="Órdenes"
                          fill="#6366f1" radius={[4,4,0,0]} />
                        <Bar yAxisId="right" dataKey="volumen" name="Revenue"
                          fill="#c96b5f" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="est-card">
                    <p className="est-card-title">Ticket promedio vs descuento aplicado</p>
                    <p className="est-card-sub">
                      A mayor descuento, ¿el cliente compra más? Análisis por rango
                    </p>
                    <ResponsiveContainer width="100%" height={220}>
                      <LineChart data={desc}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                        <XAxis dataKey="rango" tick={{fontSize:11}} />
                        <YAxis tick={{fontSize:10}} />
                        <Tooltip formatter={v=>fmtCurrency(v)} />
                        <Legend />
                        <Line type="monotone" dataKey="ticket_prom" name="Ticket promedio"
                          stroke="#f59e0b" strokeWidth={2.5} dot={{r:5,fill:'#f59e0b'}} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="est-card">
                    <p className="est-card-title">Tabla resumen</p>
                    <div className="est-table-wrap">
                      <table className="est-table">
                        <thead><tr>
                          <th>Rango descuento</th>
                          <th>Órdenes</th>
                          <th>Revenue total</th>
                          <th>Ticket promedio</th>
                          <th>% del total órdenes</th>
                        </tr></thead>
                        <tbody>
                          {(() => {
                            const totalOrd = desc.reduce((s,d)=>s+(d.ordenes??0),0) || 1;
                            return desc.map(d => (
                              <tr key={d.rango}>
                                <td style={{fontWeight:700,color:'#1c1714'}}>{d.rango}</td>
                                <td>{d.ordenes}</td>
                                <td style={{color:'#c96b5f',fontWeight:700}}>{fmtCurrency(d.volumen)}</td>
                                <td>{fmtCurrency(d.ticket_prom)}</td>
                                <td>{fmtPct((d.ordenes/totalOrd)*100)}</td>
                              </tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              );
            })()}

            {/* ══════════════════ 8. TICKET PROMEDIO / BOX PLOT ══════════════════ */}
            {tab === 'ticket' && (() => {
              // data.ticketSegmentos: [{ segmento, min, q1, mediana, q3, max, promedio, count }]
              const segs = data.ticketSegmentos ?? [];
              const allMin = Math.min(...segs.map(s=>s.min??0));
              const allMax = Math.max(...segs.map(s=>s.max??1), 1);
              const rng = allMax - allMin || 1;

              const pct = v => ((v - allMin) / rng * 100).toFixed(1) + '%';

              const BOX_COLORS = ['#c96b5f','#6366f1','#22c55e','#f59e0b','#06b6d4','#ec4899'];

              return (
                <>
                  <div className="est-kpis">
                    {segs.map((s,i) => (
                      <div key={s.segmento} className="est-kpi">
                        <p className="est-kpi-val" style={{color: BOX_COLORS[i % BOX_COLORS.length]}}>
                          {fmtCurrency(s.mediana)}
                        </p>
                        <p className="est-kpi-label">Mediana — {s.segmento}</p>
                      </div>
                    ))}
                  </div>

                  {/* Box plot personalizado */}
                  <div className="est-card">
                    <p className="est-card-title">Distribución de ticket promedio por segmento</p>
                    <p className="est-card-sub">
                      Box plot — mín · Q1 · mediana · Q3 · máx. Escala normalizada al máximo global.
                    </p>
                    <div className="boxplot-wrap" style={{padding:'8px 0'}}>
                      {segs.map((s, i) => {
                        const color = BOX_COLORS[i % BOX_COLORS.length];
                        const q1L   = ((s.q1      - allMin) / rng * 100);
                        const q3L   = ((s.q3      - allMin) / rng * 100);
                        const medL  = ((s.mediana  - allMin) / rng * 100);
                        const minL  = ((s.min      - allMin) / rng * 100);
                        const maxL  = ((s.max      - allMin) / rng * 100);
                        const boxW  = q3L - q1L;

                        return (
                          <div key={s.segmento} className="boxplot-row">
                            <div className="boxplot-seg">{s.segmento}</div>
                            <div className="boxplot-track">
                              {/* línea de fondo */}
                              <div className="boxplot-line" />
                              {/* whisker izquierdo */}
                              <div className="boxplot-whisker-l" style={{left:`${minL}%`}} />
                              {/* whisker derecho */}
                              <div className="boxplot-whisker-r" style={{left:`${maxL}%`}} />
                              {/* línea de min a max */}
                              <div style={{
                                position:'absolute', top:'50%', height:2,
                                left:`${minL}%`, width:`${maxL-minL}%`,
                                background:'#d1d5db', transform:'translateY(-50%)',
                              }} />
                              {/* caja Q1-Q3 */}
                              <div className="boxplot-box" style={{
                                left:`${q1L}%`, width:`${boxW}%`,
                                background: color, opacity:0.75,
                              }} />
                              {/* mediana */}
                              <div className="boxplot-median" style={{
                                left:`calc(${medL}% - 1.5px)`,
                              }} />
                            </div>
                            <div className="boxplot-val">
                              <span style={{fontSize:9,display:'block',color:'#b8a898'}}>med</span>
                              {fmtCurrency(s.mediana)}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Leyenda mín/máx */}
                    <div style={{display:'flex',justifyContent:'space-between',marginTop:12,padding:'0 90px 0 102px'}}>
                      <span style={{fontSize:10,color:'#9a9090'}}>{fmtCurrency(allMin)} (mín)</span>
                      <span style={{fontSize:10,color:'#9a9090'}}>{fmtCurrency(allMax)} (máx)</span>
                    </div>
                  </div>

                  {/* Tabla comparativa */}
                  <div className="est-card">
                    <p className="est-card-title">Estadísticos por segmento</p>
                    <div className="est-table-wrap">
                      <table className="est-table">
                        <thead><tr>
                          <th>Segmento</th>
                          <th>Clientes</th>
                          <th>Mín</th>
                          <th>Q1</th>
                          <th>Mediana</th>
                          <th>Q3</th>
                          <th>Máx</th>
                          <th>Promedio</th>
                        </tr></thead>
                        <tbody>
                          {segs.map((s,i) => (
                            <tr key={s.segmento}>
                              <td>
                                <span style={{
                                  display:'inline-block', width:10, height:10,
                                  borderRadius:'50%', background:BOX_COLORS[i%BOX_COLORS.length],
                                  marginRight:8, verticalAlign:'middle',
                                }} />
                                <strong>{s.segmento}</strong>
                              </td>
                              <td>{s.count}</td>
                              <td>{fmtCurrency(s.min)}</td>
                              <td>{fmtCurrency(s.q1)}</td>
                              <td style={{fontWeight:700,color:'#1c1714'}}>{fmtCurrency(s.mediana)}</td>
                              <td>{fmtCurrency(s.q3)}</td>
                              <td>{fmtCurrency(s.max)}</td>
                              <td style={{color:'#c96b5f',fontWeight:700}}>{fmtCurrency(s.promedio)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Gráfico de barras comparativo */}
                  <div className="est-card">
                    <p className="est-card-title">Ticket promedio vs mediana por segmento</p>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={segs}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f4f1ec" />
                        <XAxis dataKey="segmento" tick={{fontSize:11}} />
                        <YAxis tick={{fontSize:10}} />
                        <Tooltip formatter={v=>fmtCurrency(v)} />
                        <Legend />
                        <Bar dataKey="promedio" name="Promedio" fill="#c96b5f" radius={[4,4,0,0]} />
                        <Bar dataKey="mediana"  name="Mediana"  fill="#6366f1" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              );
            })()}
          </>
        )}
      </div>
    </>
  );
}