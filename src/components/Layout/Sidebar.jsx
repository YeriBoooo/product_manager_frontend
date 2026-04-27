import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FaChartBar, FaBox, FaTachometerAlt, FaFileAlt,
  FaBell, FaCog, FaSignOutAlt, FaSearch, FaShoppingCart,
  FaClipboardList, FaListAlt, FaUsers, FaTruck, FaChartLine, FaStore,
  FaShieldAlt, FaUserCircle, FaHeart, FaBoxOpen,
} from 'react-icons/fa';
import useCartStore from '../../stores/cartStore';
import useAuthStore from '../../stores/authStore';

/**
 * Menú por rol — basado estrictamente en la especificación del documento:
 *
 * admin          → todo
 * gerente_ventas → dashboard, reportes, órdenes ventas, clientes, estadísticas
 * gerente_invent → productos, proveedores, órdenes compra, reportes
 * vendedor       → productos (solo lectura via Products), órdenes ventas
 * cliente        → catálogo, checkout, mis órdenes, mi lista, perfil
 * invitado       → catálogo (solo navegar, sin comprar)
 *
 * Nota: catálogo se muestra a todos los roles autenticados porque cualquiera
 * puede ver productos. El checkout y mis-ordenes solo a cliente/admin.
 */
const getMenuItems = (rol) => {
  const items = [];

  // ── Dashboard ── admin + gerente_ventas
  if (['admin', 'gerente_ventas'].includes(rol)) {
    items.push({ path: '/dashboard', name: 'Dashboard', icon: FaTachometerAlt });
  }

  // ── Catálogo (navegar) ── todos los roles autenticados lo ven
  items.push({ path: '/catalogo', name: 'Catálogo', icon: FaStore });

  // ── Acciones de compra ── solo cliente y admin
  if (['admin', 'cliente'].includes(rol)) {
    items.push({ path: '/checkout',    name: 'Checkout',    icon: FaShoppingCart });
    items.push({ path: '/mis-ordenes', name: 'Mis Órdenes', icon: FaClipboardList });
    items.push({ path: '/mi-lista',    name: 'Mi Lista',    icon: FaHeart });
  }

  // ── Gestión de productos ── admin, gerente_inventario, vendedor
  // (vendedor solo lectura en el backend, pero ve la página)
  if (['admin', 'gerente_inventario', 'vendedor'].includes(rol)) {
    items.push({ path: '/products', name: 'Productos', icon: FaBox });
  }

  // ── Proveedores ── admin, gerente_inventario
  if (['admin', 'gerente_inventario'].includes(rol)) {
    items.push({ path: '/suppliers',      name: 'Proveedores',     icon: FaTruck });
    items.push({ path: '/ordenes-compra', name: 'Órdenes Compra',  icon: FaBoxOpen });
  }

  // ── Órdenes de venta ── admin, gerente_ventas, vendedor
  if (['admin', 'gerente_ventas', 'vendedor'].includes(rol)) {
    items.push({ path: '/ordenes', name: 'Órdenes', icon: FaListAlt });
  }

  // ── Clientes ── admin, gerente_ventas
  if (['admin', 'gerente_ventas'].includes(rol)) {
    items.push({ path: '/clients', name: 'Clientes', icon: FaUsers });
  }

  // ── Estadísticas ── admin, gerente_ventas
  if (['admin', 'gerente_ventas'].includes(rol)) {
    items.push({ path: '/estadisticas', name: 'Estadísticas', icon: FaChartLine });
  }

  // ── Reportes ── admin, gerente_ventas, gerente_inventario
  if (['admin', 'gerente_ventas', 'gerente_inventario'].includes(rol)) {
    items.push({ path: '/reports', name: 'Reportes', icon: FaFileAlt });
  }

  // ── Auditoría ── solo admin
  if (rol === 'admin') {
    items.push({ path: '/auditoria', name: 'Auditoría', icon: FaShieldAlt });
  }

  // ── Perfil ── todos
  items.push({ path: '/perfil', name: 'Mi Perfil', icon: FaUserCircle });

  return items;
};

const bottomItems = [
  { path: '/settings',      name: 'Ajustes', icon: FaCog },
  { path: '/notifications', name: 'Alertas', icon: FaBell, badge: '3' },
];

function CartBadge() {
  const total = useCartStore(s => s.getTotalItems());
  if (total === 0) return null;
  return (
    <span style={{
      background: '#c96b5f', color: '#fff',
      fontSize: 9.5, fontWeight: 700,
      padding: '2px 6px', borderRadius: 5,
    }}>{total}</span>
  );
}

export default function Sidebar({ onCartOpen }) {
  const [searchVal, setSearchVal] = useState('');
  const { user } = useAuthStore();

  const menuItems = getMenuItems(user?.rol || 'invitado');
  const filtered  = menuItems.filter(i =>
    i.name.toLowerCase().includes(searchVal.toLowerCase())
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap');

        :root {
          --sand-50:  #faf9f7; --sand-100: #f4f1ec; --sand-200: #e8e2d8;
          --sand-300: #d2c8b8; --sand-400: #b8a898;
          --terr: #c96b5f; --terr-lt: #f9eeec; --terr-bd: #f0d0cb;
          --ink: #1c1714; --ink-60: #6b5f58; --ink-40: #9a9090;
        }
        .sb { width:240px; height:100vh; background:#fff; border-right:1px solid var(--sand-100); display:flex; flex-direction:column; position:fixed; left:0; top:0; font-family:'Sora',sans-serif; overflow:hidden; box-shadow:2px 0 16px rgba(28,23,20,0.06); }
        .sb-logo { padding:20px 16px 16px; border-bottom:1px solid var(--sand-100); }
        .sb-brand { display:flex; align-items:center; gap:10px; }
        .sb-mark { width:34px; height:34px; background:var(--terr-lt); border:1px solid var(--terr-bd); border-radius:10px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .sb-title { font-size:12.5px; font-weight:600; color:var(--ink); letter-spacing:-0.02em; line-height:1.25; margin:0; }
        .sb-sub { font-size:10px; color:var(--sand-400); font-weight:300; margin-top:1px; }
        .sb-online { display:inline-flex; align-items:center; gap:5px; margin-top:11px; background:var(--sand-50); border:1px solid var(--sand-100); padding:3px 10px; border-radius:6px; }
        .sb-dot { width:5px; height:5px; border-radius:50%; background:#22c55e; animation:sbBlink 2.8s ease-in-out infinite; flex-shrink:0; }
        .sb-online-txt { font-size:9.5px; color:var(--ink-60); font-weight:500; }
        .sb-search { padding:10px 12px; border-bottom:1px solid var(--sand-100); }
        .sb-search-wrap { display:flex; align-items:center; gap:7px; background:var(--sand-50); border:1px solid var(--sand-100); padding:7px 11px; border-radius:8px; transition:border-color 0.15s,background 0.15s; }
        .sb-search-wrap:focus-within { border-color:var(--terr-bd); background:#fff; }
        .sb-search-input { border:none; outline:none; background:transparent; font-size:11.5px; color:var(--ink); font-family:'Sora',sans-serif; width:100%; }
        .sb-search-input::placeholder { color:var(--ink-40); }
        .sb-section { padding:12px 16px 4px; font-size:8.5px; font-weight:700; color:var(--sand-300); letter-spacing:0.14em; text-transform:uppercase; }
        .sb-nav { flex:1; padding:3px 8px; display:flex; flex-direction:column; gap:1px; overflow-y:auto; }
        .sb-nav::-webkit-scrollbar { width:2px; }
        .sb-nav::-webkit-scrollbar-thumb { background:var(--sand-200); border-radius:4px; }
        .sb-link { display:flex; align-items:center; gap:9px; padding:8px 10px; border-radius:8px; text-decoration:none; color:var(--ink-60); font-size:12.5px; font-weight:400; letter-spacing:-0.01em; border:1px solid transparent; transition:background 0.13s,color 0.13s; position:relative; }
        .sb-link:hover { background:var(--sand-50); }
        .sb-link.active { background:var(--terr-lt); border-color:var(--terr-bd); color:var(--ink); font-weight:600; }
        .sb-link.active::after { content:''; position:absolute; right:-1px; top:25%; bottom:25%; width:2px; background:var(--terr); border-radius:2px 0 0 2px; }
        .sb-icon { width:28px; height:28px; display:flex; align-items:center; justify-content:center; flex-shrink:0; background:var(--sand-100); border:1px solid transparent; border-radius:7px; transition:background 0.13s,border-color 0.13s; font-size:12px; color:var(--sand-400); }
        .sb-link.active .sb-icon { background:#fff; border-color:var(--terr-bd); color:var(--terr); }
        .sb-link:hover:not(.active) .sb-icon { background:var(--sand-200); }
        .sb-badge { font-size:9.5px; font-weight:600; padding:2px 7px; background:var(--sand-100); color:var(--ink-60); border:1px solid var(--sand-200); border-radius:5px; }
        .sb-link.active .sb-badge { background:var(--terr-lt); color:var(--terr); border-color:var(--terr-bd); }
        .sb-divider { height:1px; background:var(--sand-100); margin:5px 10px; }
        .sb-bottom { padding:3px 8px 5px; }
        .sb-footer { padding:10px 12px; border-top:1px solid var(--sand-100); display:flex; align-items:center; gap:10px; cursor:pointer; transition:background 0.13s; }
        .sb-footer:hover { background:var(--sand-50); }
        .sb-avatar { width:32px; height:32px; border-radius:50%; background:linear-gradient(135deg,#e8c5bd,var(--terr)); display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; color:#fff; letter-spacing:0.04em; flex-shrink:0; }
        .sb-user-name { font-size:12px; font-weight:600; color:var(--ink); line-height:1.3; }
        .sb-user-role { font-size:9.5px; color:var(--ink-40); margin-top:1px; }
        @keyframes sbBlink { 0%,100% { opacity:1; } 55% { opacity:0.2; } }
      `}</style>

      <div className="sb">
        {/* Logo */}
        <div className="sb-logo">
          <div className="sb-brand">
            <div className="sb-mark">
              <FaChartBar style={{ color: 'var(--terr)', fontSize: 14 }} />
            </div>
            <div>
              <p className="sb-title">Gestión de Productos</p>
              <p className="sb-sub">PYMES Inventory</p>
            </div>
          </div>
          <div className="sb-online">
            <span className="sb-dot" />
            <span className="sb-online-txt">Sistema en línea</span>
          </div>
        </div>

        {/* Buscador */}
        <div className="sb-search">
          <div className="sb-search-wrap">
            <FaSearch style={{ color: 'var(--ink-40)', fontSize: 10, flexShrink: 0 }} />
            <input className="sb-search-input" placeholder="Buscar sección…"
              value={searchVal} onChange={e => setSearchVal(e.target.value)} />
          </div>
        </div>

        <p className="sb-section">Menú principal</p>

        {/* Nav */}
        <nav className="sb-nav">
          {filtered.length === 0 ? (
            <p style={{ fontSize: 11, color: 'var(--ink-40)', padding: '8px 10px' }}>Sin resultados</p>
          ) : (
            filtered.map(item => (
              <NavLink key={item.path} to={item.path}
                className={({ isActive }) => 'sb-link' + (isActive ? ' active' : '')}>
                {({ isActive }) => (
                  <>
                    <div className="sb-icon"><item.icon /></div>
                    <span style={{ flex: 1 }}>{item.name}</span>
                    {item.badge && <span className="sb-badge">{item.badge}</span>}
                  </>
                )}
              </NavLink>
            ))
          )}
        </nav>

        {/* Sistema */}
        <div className="sb-divider" />
        <p className="sb-section" style={{ paddingTop: 8 }}>Sistema</p>
        <div className="sb-bottom">
          {bottomItems.map(item => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) => 'sb-link' + (isActive ? ' active' : '')}
              style={{ marginBottom: 1 }}>
              {({ isActive }) => (
                <>
                  <div className="sb-icon"><item.icon /></div>
                  <span style={{ flex: 1 }}>{item.name}</span>
                  {item.badge && <span className="sb-badge">{item.badge}</span>}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Botón carrito — solo admin y cliente */}
        {['admin', 'cliente'].includes(user?.rol) && (
          <>
            <div className="sb-divider" />
            <div style={{ padding: '8px' }}>
              <button onClick={onCartOpen} style={{
                display: 'flex', alignItems: 'center', gap: 9,
                width: '100%', padding: '8px 10px',
                borderRadius: 8, border: '1px solid #f0d0cb',
                background: '#f9eeec', cursor: 'pointer',
                fontFamily: "'Sora',sans-serif",
                fontSize: 12.5, fontWeight: 600, color: '#c96b5f',
              }}>
                <div className="sb-icon" style={{ background: '#fff', borderColor: '#f0d0cb', color: '#c96b5f' }}>
                  <FaShoppingCart style={{ fontSize: 12 }} />
                </div>
                <span style={{ flex: 1, textAlign: 'left' }}>Carrito</span>
                <CartBadge />
              </button>
            </div>
          </>
        )}

        {/* Footer usuario */}
        <div className="sb-footer">
          <div className="sb-avatar">
            {user?.nombre?.substring(0, 2).toUpperCase() || 'US'}
          </div>
          <div style={{ flex: 1 }}>
            <p className="sb-user-name">{user?.nombre || 'Usuario'}</p>
            <p className="sb-user-role">{user?.rol?.replace(/_/g, ' ') || 'cliente'}</p>
          </div>
          <FaSignOutAlt style={{ fontSize: 11, color: 'var(--sand-300)', cursor: 'pointer' }}
            onClick={() => { useAuthStore.getState().logout(); window.location.href = '/login'; }} />
        </div>
      </div>
    </>
  );
}