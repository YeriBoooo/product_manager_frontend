import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';
import useAuthStore from '../stores/authStore';
import useCartStore from '../stores/cartStore';
import toast from 'react-hot-toast';
import { FaUser, FaLock, FaEnvelope, FaSignInAlt, FaUserPlus } from 'react-icons/fa';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .login-root {
    min-height: 100vh;
    background: #faf9f7;
    font-family: 'Sora', sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  .login-card {
    background: #fff;
    border: 1px solid #f4f1ec;
    border-radius: 24px;
    box-shadow: 0 8px 32px rgba(28,23,20,0.10);
    width: 100%;
    max-width: 420px;
    padding: 36px 32px;
  }

  .login-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 28px;
  }
  .login-logo-mark {
    width: 38px; height: 38px;
    background: #f9eeec;
    border: 1px solid #f0d0cb;
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .login-logo-text {
    font-size: 14px; font-weight: 700;
    color: #1c1714; letter-spacing: -0.02em;
  }
  .login-logo-sub {
    font-size: 10px; color: #b8a898; margin-top: 1px;
  }

  .login-tabs {
    display: flex;
    gap: 4px;
    background: #faf9f7;
    border: 1px solid #f4f1ec;
    border-radius: 12px;
    padding: 4px;
    margin-bottom: 24px;
  }
  .login-tab {
    flex: 1; padding: 8px;
    border: none; background: transparent;
    border-radius: 9px;
    font-size: 12.5px; font-weight: 600;
    font-family: 'Sora', sans-serif;
    color: #9a9090; cursor: pointer;
    transition: all 0.15s;
  }
  .login-tab.active {
    background: #fff;
    color: #1c1714;
    box-shadow: 0 1px 4px rgba(28,23,20,0.08);
  }

  .login-title {
    font-size: 20px; font-weight: 800;
    color: #1c1714; margin: 0 0 4px;
    letter-spacing: -0.03em;
  }
  .login-sub {
    font-size: 12px; color: #9a9090; margin: 0 0 24px;
  }

  .login-field { margin-bottom: 14px; }
  .login-label {
    display: block;
    font-size: 10.5px; font-weight: 600;
    color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.08em; margin-bottom: 6px;
  }
  .login-input-wrap {
    display: flex; align-items: center; gap: 10px;
    border: 1px solid #e8e2d8;
    border-radius: 10px;
    padding: 10px 14px;
    background: #faf9f7;
    transition: border-color 0.15s, background 0.15s;
  }
  .login-input-wrap:focus-within {
    border-color: #c96b5f;
    background: #fff;
  }
  .login-input {
    border: none; outline: none; background: transparent;
    font-size: 13px; font-family: 'Sora', sans-serif;
    color: #1c1714; width: 100%;
  }
  .login-input-icon { color: #b8a898; font-size: 12px; flex-shrink: 0; }

  .login-select {
    width: 100%; padding: 10px 14px;
    border: 1px solid #e8e2d8;
    border-radius: 10px;
    font-size: 13px; font-family: 'Sora', sans-serif;
    color: #1c1714; background: #faf9f7;
    outline: none; cursor: pointer;
    transition: border-color 0.15s;
  }
  .login-select:focus { border-color: #c96b5f; background: #fff; }

  .login-btn {
    width: 100%; padding: 12px;
    background: #c96b5f; color: #fff;
    border: none; border-radius: 12px;
    font-size: 13.5px; font-weight: 700;
    font-family: 'Sora', sans-serif;
    cursor: pointer; margin-top: 8px;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    box-shadow: 0 4px 14px rgba(201,107,95,0.3);
    transition: all 0.15s;
  }
  .login-btn:hover { background: #b85e53; transform: translateY(-1px); }
  .login-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .login-roles {
    margin-top: 20px;
    padding: 14px;
    background: #faf9f7;
    border: 1px solid #f4f1ec;
    border-radius: 12px;
  }
  .login-roles-title {
    font-size: 10px; font-weight: 700;
    color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.08em; margin: 0 0 10px;
  }
  .login-role-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 10.5px; font-weight: 600;
    margin: 3px 3px 3px 0;
    border: 1px solid;
  }
`;

const ROLES = [
  { value: 'cliente',             label: 'Cliente',               color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  { value: 'admin',               label: 'Administrador',         color: '#c96b5f', bg: '#fdf0ed', border: '#f0d0cb' },
  { value: 'gerente_ventas',      label: 'Gerente de Ventas',     color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  { value: 'gerente_inventario',  label: 'Gerente de Inventario', color: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' },
  { value: 'vendedor',            label: 'Vendedor',              color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { value: 'invitado',            label: 'Invitado',              color: '#6b7280', bg: '#f9fafb', border: '#e5e7eb' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { items: cartItems } = useCartStore();
  const [tab, setTab]       = useState('login');
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm]     = useState({ nombre: '', email: '', password: '', rol: 'cliente' });

  const handleLogin = async () => {
    if (!loginForm.email || !loginForm.password)
      return toast.error('Completa todos los campos');
    setLoading(true);
    try {
      const res = await loginUser(loginForm);
      const { accessToken, refreshToken, user } = res.data;
      
      console.log(`📦 Carrito con ${cartItems.length} items antes de login`);
      
      // ✅ Llamar login() que ahora sincroniza automáticamente el carrito
      await login(accessToken, refreshToken, user);
      
      toast.success(`Bienvenido, ${user.nombre}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!regForm.nombre || !regForm.email || !regForm.password)
      return toast.error('Completa todos los campos');
    if (regForm.password.length < 6)
      return toast.error('La contraseña debe tener mínimo 6 caracteres');
    setLoading(true);
    try {
      await registerUser(regForm);
      toast.success('Cuenta creada. Ahora inicia sesión.');
      setTab('login');
      setLoginForm({ email: regForm.email, password: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="login-root">
        <div className="login-card">

          <div className="login-logo">
            <div className="login-logo-mark">🛍️</div>
            <div>
              <p className="login-logo-text">Gestión de Productos</p>
              <p className="login-logo-sub">PYMES Inventory</p>
            </div>
          </div>

          <div className="login-tabs">
            <button className={`login-tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => setTab('login')}>Iniciar sesión</button>
            <button className={`login-tab ${tab === 'register' ? 'active' : ''}`}
              onClick={() => setTab('register')}>Registrarse</button>
          </div>

          {tab === 'login' && (
            <>
              <h2 className="login-title">Bienvenida 👋</h2>
              <p className="login-sub">Ingresa tus credenciales para continuar</p>

              <div className="login-field">
                <label className="login-label">Email</label>
                <div className="login-input-wrap">
                  <FaEnvelope className="login-input-icon" />
                  <input className="login-input" type="email"
                    placeholder="tu@email.com"
                    value={loginForm.email}
                    onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Contraseña</label>
                <div className="login-input-wrap">
                  <FaLock className="login-input-icon" />
                  <input className="login-input" type="password"
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  />
                </div>
              </div>

              <button className="login-btn" onClick={handleLogin} disabled={loading}>
                <FaSignInAlt />
                {loading ? 'Ingresando...' : 'Ingresar'}
              </button>
            </>
          )}

          {tab === 'register' && (
            <>
              <h2 className="login-title">Crear cuenta</h2>
              <p className="login-sub">Completa los datos para registrarte</p>

              <div className="login-field">
                <label className="login-label">Nombre completo</label>
                <div className="login-input-wrap">
                  <FaUser className="login-input-icon" />
                  <input className="login-input"
                    placeholder="Yeri Rojas"
                    value={regForm.nombre}
                    onChange={e => setRegForm(f => ({ ...f, nombre: e.target.value }))}
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Email</label>
                <div className="login-input-wrap">
                  <FaEnvelope className="login-input-icon" />
                  <input className="login-input" type="email"
                    placeholder="tu@email.com"
                    value={regForm.email}
                    onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Contraseña</label>
                <div className="login-input-wrap">
                  <FaLock className="login-input-icon" />
                  <input className="login-input" type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={regForm.password}
                    onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))}
                  />
                </div>
              </div>

              <div className="login-field">
                <label className="login-label">Rol</label>
                <select className="login-select" value={regForm.rol}
                  onChange={e => setRegForm(f => ({ ...f, rol: e.target.value }))}>
                  {ROLES.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>

              <button className="login-btn" onClick={handleRegister} disabled={loading}>
                <FaUserPlus />
                {loading ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>

              <div className="login-roles">
                <p className="login-roles-title">Roles disponibles</p>
                {ROLES.map(r => (
                  <span key={r.value} className="login-role-badge"
                    style={{ color: r.color, background: r.bg, borderColor: r.border }}>
                    {r.label}
                  </span>
                ))}
              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
}