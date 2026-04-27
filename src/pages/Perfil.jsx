import React, { useState, useEffect } from 'react';
import { FaUser, FaEnvelope, FaPhone, FaLock, FaSave } from 'react-icons/fa';
import useAuthStore from '../stores/authStore';
import api from '../services/api';
import toast from 'react-hot-toast';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

  .perfil-root {
    min-height: 100vh;
    background: #faf9f7;
    font-family: 'Sora', sans-serif;
    margin-left: 240px;
    padding: 32px 36px 48px 28px;
  }
  .perfil-eyebrow {
    font-size: 10.5px; font-weight: 700;
    color: #c96b5f; letter-spacing: 0.1em;
    text-transform: uppercase; margin: 0 0 4px;
  }
  .perfil-title {
    font-size: 26px; font-weight: 800;
    color: #1c1714; letter-spacing: -0.04em;
    margin: 0 0 28px; line-height: 1;
  }

  .perfil-grid {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 24px;
    align-items: start;
  }

  .perfil-card {
    background: #fff;
    border: 1px solid #f4f1ec;
    border-radius: 20px;
    padding: 24px;
  }

  .perfil-avatar-wrap {
    display: flex; flex-direction: column;
    align-items: center; text-align: center;
    padding-bottom: 20px;
    border-bottom: 1px solid #f4f1ec;
    margin-bottom: 20px;
  }
  .perfil-avatar {
    width: 72px; height: 72px;
    border-radius: 50%;
    background: linear-gradient(135deg, #e8c5bd, #c96b5f);
    display: flex; align-items: center; justify-content: center;
    font-size: 24px; font-weight: 800; color: #fff;
    margin-bottom: 12px;
  }
  .perfil-nombre {
    font-size: 15px; font-weight: 700; color: #1c1714; margin: 0 0 4px;
  }
  .perfil-email {
    font-size: 11.5px; color: #9a9090; margin: 0 0 8px;
  }
  .perfil-rol-badge {
    display: inline-block; padding: 3px 12px;
    border-radius: 20px; font-size: 10px; font-weight: 700;
    background: #f9eeec; color: #c96b5f;
    border: 1px solid #f0d0cb; text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .perfil-info-row {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 0; border-bottom: 1px solid #f4f1ec;
    font-size: 12.5px;
  }
  .perfil-info-row:last-child { border-bottom: none; }
  .perfil-info-icon { color: #c96b5f; font-size: 12px; flex-shrink: 0; }
  .perfil-info-label { color: #9a9090; font-size: 10.5px; display: block; }
  .perfil-info-val { color: #1c1714; font-weight: 600; }

  .perfil-section-title {
    font-size: 13px; font-weight: 700; color: #1c1714;
    margin: 0 0 16px; display: flex; align-items: center; gap: 8px;
  }
  .perfil-divider {
    height: 1px; background: #f4f1ec; margin: 20px 0;
  }

  .perfil-field { margin-bottom: 14px; }
  .perfil-label {
    display: block; font-size: 10.5px; font-weight: 600;
    color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.08em; margin-bottom: 6px;
  }
  .perfil-input-wrap {
    display: flex; align-items: center; gap: 10px;
    border: 1px solid #e8e2d8; border-radius: 10px;
    padding: 10px 14px; background: #faf9f7;
    transition: border-color 0.15s, background 0.15s;
  }
  .perfil-input-wrap:focus-within {
    border-color: #c96b5f; background: #fff;
  }
  .perfil-input {
    border: none; outline: none; background: transparent;
    font-size: 13px; font-family: 'Sora', sans-serif;
    color: #1c1714; width: 100%;
  }
  .perfil-input-icon { color: #b8a898; font-size: 12px; flex-shrink: 0; }

  .perfil-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 22px; border-radius: 12px;
    font-size: 13px; font-weight: 600;
    font-family: 'Sora', sans-serif;
    cursor: pointer; transition: all 0.15s; border: none;
    background: #c96b5f; color: #fff;
    box-shadow: 0 4px 14px rgba(201,107,95,0.3);
  }
  .perfil-btn:hover { background: #b85e53; transform: translateY(-1px); }
  .perfil-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .perfil-stats {
    display: grid; grid-template-columns: 1fr 1fr 1fr;
    gap: 12px; margin-bottom: 20px;
  }
  .perfil-stat {
    background: #faf9f7; border: 1px solid #f4f1ec;
    border-radius: 12px; padding: 14px;
    text-align: center;
  }
  .perfil-stat-val {
    font-size: 20px; font-weight: 800; color: #1c1714; display: block;
  }
  .perfil-stat-label {
    font-size: 10px; color: #9a9090; text-transform: uppercase;
    letter-spacing: 0.06em; margin-top: 2px; display: block;
  }
`;

export default function Perfil() {
  const { user, login, token } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ ordenes: 0, gastado: 0, ultimo: '—' });

  const [form, setForm] = useState({
    nombre: user?.nombre || '',
    email: user?.email || '',
    telefono: user?.telefono || '',
  });

  const [passForm, setPassForm] = useState({
    password_actual: '',
    password_nuevo: '',
    password_confirm: '',
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/orders/mis-pedidos');
      if (res.data.success) {
        const orders = res.data.data;
        const gastado = orders.reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
        const ultimo = orders.length > 0
          ? new Date(orders[0].fecha).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
          : '—';
        setStats({ ordenes: orders.length, gastado, ultimo });
      }
    } catch {}
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const setPass = (key, val) => setPassForm(f => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.nombre || !form.email) return toast.error('Nombre y email son obligatorios');
    setLoading(true);
    try {
      const res = await api.put('/auth/perfil', form);
      if (res.data.success) {
        login(token, { ...user, ...form });
        toast.success('Perfil actualizado correctamente');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passForm.password_actual || !passForm.password_nuevo)
      return toast.error('Completa todos los campos');
    if (passForm.password_nuevo !== passForm.password_confirm)
      return toast.error('Las contraseñas no coinciden');
    if (passForm.password_nuevo.length < 6)
      return toast.error('Mínimo 6 caracteres');
    setLoading(true);
    try {
      await api.put('/auth/cambiar-password', passForm);
      toast.success('Contraseña actualizada');
      setPassForm({ password_actual: '', password_nuevo: '', password_confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar contraseña');
    } finally {
      setLoading(false);
    }
  };

  const fmtPrice = v => new Intl.NumberFormat('es-PE', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 2
  }).format(v || 0);

  return (
    <>
      <style>{CSS}</style>
      <div className="perfil-root">
        <p className="perfil-eyebrow">✦ Mi cuenta</p>
        <h1 className="perfil-title">Mi Perfil</h1>

        <div className="perfil-grid">

          {/* Columna izquierda — info */}
          <div>
            <div className="perfil-card">
              <div className="perfil-avatar-wrap">
                <div className="perfil-avatar">
                  {user?.nombre?.substring(0, 2).toUpperCase() || 'US'}
                </div>
                <p className="perfil-nombre">{user?.nombre}</p>
                <p className="perfil-email">{user?.email}</p>
                <span className="perfil-rol-badge">{user?.rol?.replace(/_/g, ' ')}</span>
              </div>

              <div className="perfil-info-row">
                <FaUser className="perfil-info-icon" />
                <div>
                  <span className="perfil-info-label">Nombre</span>
                  <span className="perfil-info-val">{user?.nombre}</span>
                </div>
              </div>
              <div className="perfil-info-row">
                <FaEnvelope className="perfil-info-icon" />
                <div>
                  <span className="perfil-info-label">Email</span>
                  <span className="perfil-info-val">{user?.email}</span>
                </div>
              </div>
              <div className="perfil-info-row">
                <FaPhone className="perfil-info-icon" />
                <div>
                  <span className="perfil-info-label">Teléfono</span>
                  <span className="perfil-info-val">{form.telefono || '—'}</span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="perfil-card" style={{ marginTop: 16 }}>
              <p className="perfil-section-title">📊 Mi actividad</p>
              <div className="perfil-stats">
                <div className="perfil-stat">
                  <span className="perfil-stat-val">{stats.ordenes}</span>
                  <span className="perfil-stat-label">Órdenes</span>
                </div>
                <div className="perfil-stat">
                  <span className="perfil-stat-val" style={{ fontSize: 14 }}>
                    {fmtPrice(stats.gastado)}
                  </span>
                  <span className="perfil-stat-label">Gastado</span>
                </div>
                <div className="perfil-stat">
                  <span className="perfil-stat-val" style={{ fontSize: 11 }}>
                    {stats.ultimo}
                  </span>
                  <span className="perfil-stat-label">Última compra</span>
                </div>
              </div>
            </div>
          </div>

          {/* Columna derecha — formularios */}
          <div>
            {/* Datos personales */}
            <div className="perfil-card">
              <p className="perfil-section-title">✏️ Editar datos personales</p>

              <div className="perfil-field">
                <label className="perfil-label">Nombre completo</label>
                <div className="perfil-input-wrap">
                  <FaUser className="perfil-input-icon" />
                  <input className="perfil-input" value={form.nombre}
                    onChange={e => set('nombre', e.target.value)}
                    placeholder="Tu nombre completo" />
                </div>
              </div>

              <div className="perfil-field">
                <label className="perfil-label">Email</label>
                <div className="perfil-input-wrap">
                  <FaEnvelope className="perfil-input-icon" />
                  <input className="perfil-input" type="email" value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="tu@email.com" />
                </div>
              </div>

              <div className="perfil-field">
                <label className="perfil-label">Teléfono</label>
                <div className="perfil-input-wrap">
                  <FaPhone className="perfil-input-icon" />
                  <input className="perfil-input" value={form.telefono}
                    onChange={e => set('telefono', e.target.value)}
                    placeholder="+51 999 999 999" />
                </div>
              </div>

              <button className="perfil-btn" onClick={handleSave} disabled={loading}>
                <FaSave /> {loading ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>

            {/* Cambiar contraseña */}
            <div className="perfil-card" style={{ marginTop: 16 }}>
              <p className="perfil-section-title">🔒 Cambiar contraseña</p>

              <div className="perfil-field">
                <label className="perfil-label">Contraseña actual</label>
                <div className="perfil-input-wrap">
                  <FaLock className="perfil-input-icon" />
                  <input className="perfil-input" type="password"
                    value={passForm.password_actual}
                    onChange={e => setPass('password_actual', e.target.value)}
                    placeholder="••••••••" />
                </div>
              </div>

              <div className="perfil-field">
                <label className="perfil-label">Nueva contraseña</label>
                <div className="perfil-input-wrap">
                  <FaLock className="perfil-input-icon" />
                  <input className="perfil-input" type="password"
                    value={passForm.password_nuevo}
                    onChange={e => setPass('password_nuevo', e.target.value)}
                    placeholder="Mínimo 6 caracteres" />
                </div>
              </div>

              <div className="perfil-field">
                <label className="perfil-label">Confirmar contraseña</label>
                <div className="perfil-input-wrap">
                  <FaLock className="perfil-input-icon" />
                  <input className="perfil-input" type="password"
                    value={passForm.password_confirm}
                    onChange={e => setPass('password_confirm', e.target.value)}
                    placeholder="Repite la nueva contraseña" />
                </div>
              </div>

              <button className="perfil-btn" onClick={handleChangePassword} disabled={loading}>
                <FaLock /> {loading ? 'Actualizando...' : 'Cambiar contraseña'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}