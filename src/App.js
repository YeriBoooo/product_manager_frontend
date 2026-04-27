import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Layout/Sidebar';
import CartDrawer from './components/carrito/CartDrawer';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Reports from './pages/Reports';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import SinAcceso from './pages/SinAcceso';
import MisOrdenes from './pages/MisOrdenes';
import OrdenesAdmin from './pages/OrdenesAdmin';
import OrdenesCompra from './pages/OrdenesCompra';
import Suppliers from './pages/Suppliers';
import Clients from './pages/Clients';
import Estadisticas from './pages/Estadisticas';
import Catalogo from './pages/Catalogo';
import ProductoDetalle from './pages/ProductoDetalle';
import Auditoria from './pages/Auditoria';
import Perfil from './pages/Perfil';
import MiLista from './pages/MiLista';
import ProtectedRoute from './routes/ProtectedRoute';
import useAuthStore from './stores/authStore';

const ALL_ROLES = ['admin', 'gerente_ventas', 'gerente_inventario', 'vendedor', 'cliente', 'invitado'];

function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const { token } = useAuthStore();

  if (!token) {
    return (
      <Router>
        <Routes>
          <Route path="*" element={<Login />} />
        </Routes>
        <Toaster position="top-right" />
      </Router>
    );
  }

  return (
    <Router>
      <div className="flex">
        <Sidebar onCartOpen={() => setCartOpen(true)} />
        <div className="flex-1 ml-64">
          <div className="p-8">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/login" element={<Navigate to="/dashboard" />} />
              <Route path="/sin-acceso" element={<SinAcceso />} />

              <Route path="/dashboard" element={
                <ProtectedRoute roles={['admin', 'gerente_ventas']}>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/products" element={
                <ProtectedRoute roles={['admin', 'gerente_inventario', 'vendedor']}>
                  <Products />
                </ProtectedRoute>
              } />
              <Route path="/reports" element={
                <ProtectedRoute roles={['admin', 'gerente_ventas', 'gerente_inventario']}>
                  <Reports />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={
                <ProtectedRoute roles={['admin', 'cliente']}>
                  <Checkout />
                </ProtectedRoute>
              } />
              <Route path="/mis-ordenes" element={
                <ProtectedRoute roles={['cliente', 'admin']}>
                  <MisOrdenes />
                </ProtectedRoute>
              } />
              <Route path="/ordenes" element={
                <ProtectedRoute roles={['admin', 'gerente_ventas', 'vendedor']}>
                  <OrdenesAdmin />
                </ProtectedRoute>
              } />
              <Route path="/ordenes-compra" element={
                <ProtectedRoute roles={['admin', 'gerente_inventario']}>
                  <OrdenesCompra />
                </ProtectedRoute>
              } />
              <Route path="/suppliers" element={
                <ProtectedRoute roles={['admin', 'gerente_inventario']}>
                  <Suppliers />
                </ProtectedRoute>
              } />
              <Route path="/clients" element={
                <ProtectedRoute roles={['admin', 'gerente_ventas']}>
                  <Clients />
                </ProtectedRoute>
              } />
              <Route path="/estadisticas" element={
                <ProtectedRoute roles={['admin', 'gerente_ventas', 'gerente_inventario']}>
                  <Estadisticas />
                </ProtectedRoute>
              } />
              <Route path="/catalogo" element={
                <ProtectedRoute roles={['cliente', 'admin', 'gerente_ventas', 'gerente_inventario', 'vendedor']}>
                  <Catalogo />
                </ProtectedRoute>
              } />
              <Route path="/producto/:id" element={
                <ProtectedRoute roles={['cliente', 'admin', 'gerente_ventas', 'gerente_inventario', 'vendedor']}>
                  <ProductoDetalle />
                </ProtectedRoute>
              } />
              <Route path="/auditoria" element={
                <ProtectedRoute roles={['admin']}>
                  <Auditoria />
                </ProtectedRoute>
              } />
              <Route path="/perfil" element={
                <ProtectedRoute roles={ALL_ROLES}>
                  <Perfil />
                </ProtectedRoute>
              } />
              <Route path="/mi-lista" element={
                <ProtectedRoute roles={['cliente', 'admin']}>
                  <MiLista />
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </div>
      </div>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <Toaster position="top-right" />
    </Router>
  );
}

export default App;